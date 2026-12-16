/**
 * Canonical Design Vault Specimen Promotion CLI (exec-009 / exec-010)
 *
 * Executa o ciclo completo de certificação fail-closed para promover um espécime
 * `candidate` -> `verified` em `design-vault/INDEX.json`:
 * 1. Carrega `dna-ir.json` existente (ou compila via `tokens.json` + Time Machine em `copias/<slug>/site`).
 * 2. Carrega ou compila `INGESTION_BRIEF.md` (Camada L0 <= 2.048 bytes UTF-8).
 * 3. Compõe em `os.tmpdir()` um baseline + uma variante divergente via `dna-composer.js`.
 * 4. Executa `AntiSlopGate` + `box-diff-linter.js` Dual (overflow, APCA, distância estrutural e
 *    snapshots efêmeros em memória via Time Machine — zero PNGs no repositório).
 * 5. Executa `runBlindVisualCritic` com isolamento estrito via API (`@google/genai`) OU via
 *    protocolo de troca cega do modelo isolado do IDE (`--ide-export` -> subagente -> `--ide-verdict`).
 * 6. Promove atomicamente em `design-vault/INDEX.json` somente quando os 4 portões passam
 *    (ou apenas relata o diagnóstico em `--dry-run`, sem mutar o disco).
 */

'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const { validateDnaIr, validateMutation } = require('../icm/_core/contracts');
const { compileDnaIr, computeDnaIrHash } = require('../src/extractors/dna-ir-compiler');
const {
  MAX_BRIEF_BYTES,
  utf8ByteLength,
  compileIngestionBrief
} = require('../src/extractors/ingestion-brief');
const { captureKineticTimeline } = require('../src/extractors/kinetic-capture');
const { composeAndWriteFromDnaIr } = require('../src/pipeline/dna-composer');
const { AntiSlopGate, GATE_MODES } = require('../src/qa/anti-slop-gate');
const { runBoxDiffLinter, DEFAULT_MIN_STRUCTURAL_DISTANCE } = require('./box-diff-linter');
const {
  DEFAULT_CRITIC_MODEL,
  SYSTEM_INSTRUCTION,
  assertBlindIsolation,
  runBlindVisualCritic,
  promoteVaultSpecimen
} = require('../src/gates/blind-visual-critic');

const REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_VAULT_DIR = path.join(REPO_ROOT, 'design-vault');
const DEFAULT_COPIAS_DIR = path.join(REPO_ROOT, 'copias');
const IDE_CRITIC_MODEL = 'ide-isolated-subagent';

const STATIC_MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff'
};

function isPathInsideDir(targetPath, baseDir) {
  const rel = path.relative(path.resolve(baseDir), path.resolve(targetPath));
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function parseCliArgs(argv = []) {
  const args = {
    slug: null,
    dryRun: false,
    mode: GATE_MODES.MUTATE,
    model: DEFAULT_CRITIC_MODEL,
    modelExplicit: false,
    minStructuralDistance: DEFAULT_MIN_STRUCTURAL_DISTANCE,
    refreshBrief: false,
    skipTimeMachine: false,
    targetStatus: 'verified',
    ideExportDir: null,
    ideVerdictPath: null,
    json: false,
    help: false
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--help' || token === '-h') {
      args.help = true;
    } else if (token === '--dry-run') {
      args.dryRun = true;
    } else if (token === '--refresh-brief') {
      args.refreshBrief = true;
    } else if (token === '--skip-time-machine') {
      args.skipTimeMachine = true;
    } else if (token === '--json') {
      args.json = true;
    } else if (token === '--mode' && argv[i + 1]) {
      args.mode = argv[i + 1];
      i += 1;
    } else if (token === '--model' && argv[i + 1]) {
      args.model = argv[i + 1];
      args.modelExplicit = true;
      i += 1;
    } else if (token === '--min-distance' && argv[i + 1]) {
      args.minStructuralDistance = Number(argv[i + 1]);
      i += 1;
    } else if (token === '--target-status' && argv[i + 1]) {
      args.targetStatus = argv[i + 1];
      i += 1;
    } else if (token === '--ide-export' && argv[i + 1]) {
      args.ideExportDir = argv[i + 1];
      i += 1;
    } else if (token === '--ide-verdict' && argv[i + 1]) {
      args.ideVerdictPath = argv[i + 1];
      i += 1;
    } else if (!token.startsWith('-') && !args.slug) {
      args.slug = token.trim();
    }
  }

  return args;
}

function writeFileAtomically(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.tmp`;
  fs.writeFileSync(tempPath, content, 'utf8');
  try {
    fs.renameSync(tempPath, filePath);
  } catch (_) {
    fs.copyFileSync(tempPath, filePath);
    try { fs.unlinkSync(tempPath); } catch (__) {}
  }
}

async function startStaticDirServer(siteDir) {
  const server = http.createServer((req, res) => {
    let reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
    if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
    const filePath = path.join(siteDir, reqPath);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': STATIC_MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    } else {
      res.writeHead(404);
      res.end('Not Found');
    }
  });

  await new Promise((resolve, reject) => {
    server.listen(0, '127.0.0.1', resolve);
    server.on('error', reject);
  });

  return {
    server,
    url: `http://127.0.0.1:${server.address().port}/index.html`
  };
}

async function closeServer(server) {
  if (!server || !server.listening) return;
  if (typeof server.closeAllConnections === 'function') {
    server.closeAllConnections();
  }
  await new Promise((resolve) => server.close(resolve));
}

function buildCalibrationSlots(dnaIr, brandName) {
  const slots = {
    HERO_TITLE: `${brandName} — Precision Acoustic Metrology`,
    HERO_CLAIM: 'Laboratory-grade acoustic transducer systems calibrated for extreme spatial fidelity, transparent dispersion and linear phase response.',
    HERO_CTA: 'Access Calibration Telemetry'
  };

  const sections = Array.isArray(dnaIr && dnaIr.sections) ? dnaIr.sections : [];
  sections.forEach((sec, idx) => {
    const key = String(sec.id || `section_${idx + 1}`).toUpperCase().replace(/[^A-Z0-9]+/g, '_');
    if (idx === 0) {
      slots[`${key}_TITLE`] = `${brandName} — Signal Architecture`;
      slots[`${key}_HEADLINE`] = `${brandName} — Signal Architecture`;
      slots[`${key}_BODY`] = 'High-frequency dispersion waveguides paired with direct-radiating low frequency arrays for transparent spatial imaging across all listening axes.';
      slots[`${key}_CLAIM`] = slots[`${key}_BODY`];
      slots[`${key}_CTA`] = 'Access Calibration Telemetry';
    } else {
      slots[`${key}_TITLE`] = `Module 0${idx + 1} — Acoustic Analysis`;
      slots[`${key}_HEADLINE`] = `Module 0${idx + 1} — Acoustic Analysis`;
      slots[`${key}_BODY`] = 'Continuous dynamic phase monitoring, harmonic distortion threshold verification and impedance measurement under nominal operating conditions.';
      slots[`${key}_CAPTION`] = slots[`${key}_BODY`];
    }
  });

  slots.CADENCE_PROOF_TITLE = 'Acoustic Verification Matrix';
  slots.CADENCE_PROOF_BODY = 'Precision laboratory telemetry measured in anechoic chambers with calibrated instrumentation and verified polar response curves.';

  return slots;
}

function extractOriginalBrandKeywords(slug, indexEntry, dnaIr) {
  const keywords = new Set();
  if (typeof slug === 'string' && slug.trim()) {
    const firstToken = slug.split('-')[0];
    if (firstToken && firstToken.length >= 4) keywords.add(firstToken);
  }
  if (indexEntry && typeof indexEntry.name === 'string') {
    const cleanName = indexEntry.name.replace(/\([^)]*\)/g, '').trim();
    if (cleanName.length >= 4) keywords.add(cleanName);
  }
  if (dnaIr && typeof dnaIr.name === 'string') {
    const firstPart = dnaIr.name.split(/\s+/).slice(0, 2).join(' ').trim();
    if (firstPart.length >= 4) keywords.add(firstPart);
  }
  return Array.from(keywords);
}

/**
 * Exporta pacote puramente visual (zero código/DOM) para um diretório externo
 * fora do repositório, para avaliação por subagente isolado do IDE.
 */
function exportIdeBlindPacket({
  exportDir,
  slug,
  mode,
  dnaIrHash,
  buildOutputHash,
  ingestionBrief,
  brandSpecSummary,
  antiSlopSummary,
  ephemeralSnapshots
}) {
  const resolvedExportDir = path.resolve(exportDir);
  if (isPathInsideDir(resolvedExportDir, REPO_ROOT)) {
    throw new Error(
      `[Vault Promote] --ide-export deve apontar para fora do repositório (ex.: os.tmpdir()) para manter zero PNGs no workspace: ${resolvedExportDir}`
    );
  }

  assertBlindIsolation({ ingestionBrief });

  fs.mkdirSync(resolvedExportDir, { recursive: true });

  const exportedSnapshots = ephemeralSnapshots.map((snap, idx) => {
    const safeLabel = String(snap.label || `snapshot-${idx}`).replace(/[^a-z0-9_-]/gi, '-');
    const filePath = path.join(resolvedExportDir, `${safeLabel}.png`);
    fs.writeFileSync(filePath, snap.buffer);
    return {
      label: snap.label,
      timeMs: snap.timeMs,
      scrollRatio: snap.scrollRatio,
      mimeType: snap.mimeType || 'image/png',
      byteLength: snap.byteLength,
      sha256: snap.sha256,
      filePath
    };
  });

  const snapshotsDigest = crypto
    .createHash('sha256')
    .update(exportedSnapshots.map((s) => `${s.label}:${s.sha256}`).join('|'))
    .digest('hex');

  const packetPath = path.join(resolvedExportDir, 'blind-critic-packet.json');
  const expectedVerdictFile = path.join(resolvedExportDir, 'ide-verdict.json');

  const packet = {
    schemaVersion: 1,
    slug,
    auditMode: mode,
    dnaIrHash,
    buildOutputHash,
    snapshotsDigest,
    blindIsolationNotice: 'Subagente do IDE: leia SOMENTE este pacote e as imagens em snapshots[].filePath. NUNCA leia arquivos do repositório, HTML, CSS, JS ou DOM.',
    systemInstruction: SYSTEM_INSTRUCTION,
    ingestionBrief,
    brandSpecSummary,
    antiSlopSummary,
    snapshots: exportedSnapshots,
    expectedVerdictFile,
    verdictTemplate: {
      dnaIrHash,
      buildOutputHash,
      snapshotsDigest,
      summary: 'concise visual verdict',
      craftScore: 0,
      originalityScore: 0,
      defects: []
    }
  };

  writeFileAtomically(packetPath, `${JSON.stringify(packet, null, 2)}\n`);

  return {
    exportDir: resolvedExportDir,
    packetPath,
    expectedVerdictFile,
    snapshotsDigest,
    snapshots: exportedSnapshots
  };
}

/**
 * Carrega e valida criptograficamente o parecer JSON emitido pelo subagente isolado do IDE.
 */
function loadIdeVerdictForBuild({ verdictPath, expectedDnaIrHash, expectedBuildOutputHash }) {
  const resolvedPath = path.resolve(verdictPath);
  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`[Vault Promote] Arquivo --ide-verdict não encontrado: ${resolvedPath}`);
  }

  const rawText = fs.readFileSync(resolvedPath, 'utf8');
  let parsed = null;
  try {
    const fenceMatch = rawText.trim().match(/```(?:json)?\s*([\s\S]*?)```/i);
    parsed = JSON.parse(fenceMatch ? fenceMatch[1].trim() : rawText.trim());
  } catch (err) {
    throw new Error(`[Vault Promote] --ide-verdict contém JSON inválido: ${err.message}`);
  }

  if (parsed && typeof parsed.dnaIrHash === 'string' && parsed.dnaIrHash !== expectedDnaIrHash) {
    throw new Error(
      `[Vault Promote] Falha de integridade em --ide-verdict: dnaIrHash (${parsed.dnaIrHash}) diverge do espécime atual (${expectedDnaIrHash})`
    );
  }

  if (
    parsed &&
    typeof parsed.buildOutputHash === 'string' &&
    parsed.buildOutputHash !== expectedBuildOutputHash
  ) {
    throw new Error(
      `[Vault Promote] Falha de integridade em --ide-verdict: buildOutputHash (${parsed.buildOutputHash}) diverge do build determinístico atual (${expectedBuildOutputHash})`
    );
  }

  return rawText;
}

/**
 * Executa o fluxo completo de certificação e promoção de um espécime do Design Vault.
 */
async function runVaultSpecimenPromotion({
  slug,
  vaultDir = DEFAULT_VAULT_DIR,
  copiasDir = DEFAULT_COPIAS_DIR,
  indexPath = null,
  dryRun = false,
  mode = GATE_MODES.MUTATE,
  model = DEFAULT_CRITIC_MODEL,
  modelExplicit = false,
  minStructuralDistance = DEFAULT_MIN_STRUCTURAL_DISTANCE,
  refreshBrief = false,
  skipTimeMachine = false,
  targetStatus = 'verified',
  ideExportDir = null,
  ideVerdictPath = null,
  client = null,
  generateContentFn = null,
  apiKey = null,
  captureKineticFn = captureKineticTimeline,
  silent = false
} = {}) {
  if (mode !== GATE_MODES.CLONE) require('../src/quality/mechanism-readiness').denyLegacy('vault-mutate');
  if (typeof slug !== 'string' || !slug.trim()) {
    throw new Error('[Vault Promote] slug do espécime é obrigatório (ex.: op-xy-76-aura-build)');
  }

  if (ideExportDir && ideVerdictPath) {
    throw new Error('[Vault Promote] Use --ide-export ou --ide-verdict separadamente (não simultaneamente)');
  }

  const resolvedVaultDir = path.resolve(vaultDir);
  const resolvedIndexPath = indexPath
    ? path.resolve(indexPath)
    : path.join(resolvedVaultDir, 'INDEX.json');

  if (!fs.existsSync(resolvedIndexPath)) {
    throw new Error(`[Vault Promote] INDEX.json não encontrado: ${resolvedIndexPath}`);
  }

  const indexData = JSON.parse(fs.readFileSync(resolvedIndexPath, 'utf8'));
  const entry = (Array.isArray(indexData.templates) ? indexData.templates : []).find(
    (t) => t && t.slug === slug
  );
  if (!entry) {
    throw new Error(`[Vault Promote] Espécime "${slug}" não registrado em ${resolvedIndexPath}`);
  }

  const specimenDir = path.join(resolvedVaultDir, slug);
  if (!fs.existsSync(specimenDir)) {
    throw new Error(`[Vault Promote] Diretório do espécime não encontrado: ${specimenDir}`);
  }

  const dnaIrPath = path.join(specimenDir, 'dna-ir.json');
  const tokensPath = path.join(specimenDir, 'tokens.json');
  const briefPath = path.join(specimenDir, 'INGESTION_BRIEF.md');

  // 1. Carregar ou compilar `dna-ir.json`
  let dnaIr = null;
  let dnaIrSource = 'vault-existing';
  let compiledDnaIrOnDemand = false;

  if (fs.existsSync(dnaIrPath)) {
    dnaIr = JSON.parse(fs.readFileSync(dnaIrPath, 'utf8'));
  } else {
    if (!fs.existsSync(tokensPath)) {
      throw new Error(
        `[Vault Promote] Espécime "${slug}" sem dna-ir.json e sem tokens.json em ${specimenDir}`
      );
    }
    const tokens = JSON.parse(fs.readFileSync(tokensPath, 'utf8'));
    let kineticIr = null;
    const copiaSiteDir = path.join(path.resolve(copiasDir), slug, 'site');

    if (!skipTimeMachine && fs.existsSync(path.join(copiaSiteDir, 'index.html'))) {
      const staticSrv = await startStaticDirServer(copiaSiteDir);
      try {
        kineticIr = await captureKineticFn(staticSrv.url, {
          headless: true,
          settleMs: 120,
          scrollSteps: 3,
          scrollStepDelayMs: 30
        });
      } finally {
        await closeServer(staticSrv.server);
      }
      dnaIrSource = 'compiled-with-time-machine';
    } else {
      dnaIrSource = 'compiled-from-tokens';
    }

    dnaIr = compileDnaIr({
      specimen: slug,
      name: entry.name || tokens.name,
      tokens,
      kineticIr
    });
    compiledDnaIrOnDemand = true;
  }

  const dnaValidation = validateDnaIr(dnaIr);
  if (!dnaValidation.valid) {
    throw new Error(`[Vault Promote] dna-ir.json inválido (fail-closed): ${dnaValidation.error}`);
  }
  const dnaIrHash = computeDnaIrHash(dnaIr);

  // 2. Carregar ou compilar `INGESTION_BRIEF.md` (Camada L0 <= 2.048 bytes)
  let ingestionBrief = '';
  let briefSource = 'vault-existing';
  let compiledBriefOnDemand = false;

  if (!refreshBrief && fs.existsSync(briefPath)) {
    const existingBrief = fs.readFileSync(briefPath, 'utf8');
    if (existingBrief.trim().length > 0 && utf8ByteLength(existingBrief) <= MAX_BRIEF_BYTES) {
      ingestionBrief = existingBrief;
    }
  }

  if (!ingestionBrief) {
    ingestionBrief = compileIngestionBrief({ dnaIr });
    briefSource = 'compiled-on-demand';
    compiledBriefOnDemand = true;
  }

  const ingestionBriefBytes = utf8ByteLength(ingestionBrief);

  // 3. Calibração em diretório efêmero (`os.tmpdir()` — zero poluição em clientes/ ou copias/)
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `vault-promote-${slug}-`));
  try {
    const baselineDir = path.join(tmpDir, 'baseline');
    const candidateDir = path.join(tmpDir, 'candidate');

    const calibrationBrand = {
      brandName: 'Kinetik Calibration Lab',
      archetype: entry.archetype || 'Architectural Calibration',
      colors: {
        bg: '#0b0f14',
        accent: '#38bdf8'
      }
    };
    const calibrationSlots = buildCalibrationSlots(dnaIr, calibrationBrand.brandName);
    const originalKeywords = extractOriginalBrandKeywords(slug, entry, dnaIr);

    composeAndWriteFromDnaIr(
      {
        dnaIr,
        brandSpec: { brandName: 'Baseline Reference' },
        contentSlots: buildCalibrationSlots(dnaIr, 'Baseline Reference')
      },
      path.join(baselineDir, 'site', 'index.html')
    );

    const isMutate = mode === GATE_MODES.MUTATE;
    let candidateMutation = null;
    let candidateOperators = [];

    if (isMutate) {
      candidateMutation = {
        mutationId: `vault-cert-${slug}`,
        parentBuildHash: `sha256:${dnaIrHash}`,
        intent: {
          description: `Calibração divergente de certificação do espécime ${slug}`,
          strategy: 'asymmetric-vault-certification'
        },
        budget: {
          content: 0.9,
          color: 0.85,
          typography: 0.6,
          material: 0.5,
          motion: 0.4,
          layout: 0.7,
          interaction: 0.3,
          structure: 0.6
        },
        requestedDelta: {},
        status: 'proposed'
      };
      const mutCheck = validateMutation(candidateMutation);
      if (!mutCheck.valid) {
        throw new Error(`[Vault Promote] Mutation de calibração inválida: ${mutCheck.error}`);
      }

      candidateOperators = [
        { id: 'reorder-cadence', params: { bandId: 'cadence-proof' } },
        { id: 'invert-asymmetry', params: { direction: 'left-heavy' } },
        { id: 'rebalance-palette', params: { bg: '#0b0f14', accent: '#38bdf8' } },
        { id: 'retune-motion', params: { preset: 'snappy' } }
      ];
    }

    const candidateBuild = composeAndWriteFromDnaIr(
      {
        dnaIr,
        mutation: candidateMutation,
        operators: candidateOperators,
        brandSpec: calibrationBrand,
        contentSlots: calibrationSlots
      },
      path.join(candidateDir, 'site', 'index.html')
    );

    // 4. AntiSlopGate + Box-Diff Linter Dual + Snapshots Efêmeros via Time Machine
    const antiSlopReport = AntiSlopGate.audit({
      htmlContent: candidateBuild.html,
      contentSlots: calibrationSlots,
      originalBrandKeywords: originalKeywords,
      mode,
      mutation: candidateBuild.mutation
    });

    const baselineLinter = await runBoxDiffLinter(baselineDir, {
      silent: true,
      settleMs: 60,
      writeReport: false
    });

    const candidateLinter = await runBoxDiffLinter(candidateDir, {
      silent: true,
      settleMs: 60,
      mode,
      mutation: candidateBuild.mutation,
      baselineBoxes: baselineLinter.layoutBoxes,
      minStructuralDistance,
      requireBaseline: isMutate,
      captureEphemeralSnapshots: true,
      writeReport: false
    });

    const brandSpecSummary = {
      brandName: calibrationBrand.brandName,
      archetype: calibrationBrand.archetype,
      palette: candidateBuild.palette
    };
    const antiSlopSummary = {
      mode: antiSlopReport.mode,
      passed: antiSlopReport.passed,
      violationsCount: antiSlopReport.violations.length
    };

    // Fase A do Modo IDE Isolado (`--ide-export <external-tmp-dir>`)
    if (ideExportDir) {
      if (!antiSlopReport.passed || !candidateLinter.auditPassed) {
        return {
          slug,
          dryRun: true,
          mode,
          awaitingIdeCritic: false,
          dnaIrSource,
          dnaIrHash,
          buildOutputHash: candidateBuild.outputHash,
          briefSource,
          ingestionBriefBytes,
          antiSlop: {
            passed: antiSlopReport.passed,
            mode: antiSlopReport.mode,
            violations: antiSlopReport.violations
          },
          linter: {
            auditPassed: candidateLinter.auditPassed,
            gates: candidateLinter.gates,
            structuralDistance: candidateLinter.structuralDistance,
            ephemeralSnapshotsCount: candidateLinter.ephemeralSnapshots.length
          },
          promotion: {
            promoted: false,
            reasons: ['Gates técnicos (Anti-Slop ou Box-Diff Dual) falharam antes da exportação do pacote cego']
          },
          persistedArtifacts: []
        };
      }

      const exported = exportIdeBlindPacket({
        exportDir: ideExportDir,
        slug,
        mode,
        dnaIrHash,
        buildOutputHash: candidateBuild.outputHash,
        ingestionBrief,
        brandSpecSummary,
        antiSlopSummary,
        ephemeralSnapshots: candidateLinter.ephemeralSnapshots
      });

      return {
        slug,
        dryRun: true,
        mode,
        awaitingIdeCritic: true,
        dnaIrSource,
        dnaIrHash,
        buildOutputHash: candidateBuild.outputHash,
        briefSource,
        ingestionBriefBytes,
        antiSlop: {
          passed: antiSlopReport.passed,
          mode: antiSlopReport.mode,
          violations: antiSlopReport.violations
        },
        linter: {
          auditPassed: candidateLinter.auditPassed,
          gates: candidateLinter.gates,
          structuralDistance: candidateLinter.structuralDistance,
          ephemeralSnapshotsCount: candidateLinter.ephemeralSnapshots.length
        },
        ideBlindExchange: exported,
        promotion: {
          promoted: false,
          awaitingIdeCritic: true,
          reasons: ['Pacote visual cego exportado fora do repositório; aguarda parecer do subagente isolado do IDE']
        },
        persistedArtifacts: []
      };
    }

    // Fase B do Modo IDE Isolado (`--ide-verdict <file>`) ou Modo API / Mock
    let effectiveGenerateFn = generateContentFn;
    let effectiveModel = model;

    if (ideVerdictPath) {
      const rawIdeVerdict = loadIdeVerdictForBuild({
        verdictPath: ideVerdictPath,
        expectedDnaIrHash: dnaIrHash,
        expectedBuildOutputHash: candidateBuild.outputHash
      });
      effectiveGenerateFn = async () => rawIdeVerdict;
      effectiveModel = modelExplicit ? model : IDE_CRITIC_MODEL;
    }

    // 5. Blind Visual Critic (isolado: somente snapshots efêmeros + L0 Brief + resumo de marca)
    const criticReport = await runBlindVisualCritic({
      snapshots: candidateLinter.ephemeralSnapshots,
      ingestionBrief,
      brandSpec: brandSpecSummary,
      antiSlopSummary,
      auditMode: mode,
      model: effectiveModel,
      client,
      generateContentFn: effectiveGenerateFn,
      apiKey
    });

    // 6. Promoção Fail-Closed no Design Vault (`design-vault/INDEX.json`)
    const promotion = promoteVaultSpecimen({
      indexPath: resolvedIndexPath,
      slug,
      dnaIr,
      ingestionBrief,
      linterReport: candidateLinter,
      criticReport,
      targetStatus,
      dryRun
    });

    const persistedArtifacts = [];
    if (!dryRun && promotion.promoted) {
      if (compiledDnaIrOnDemand) {
        writeFileAtomically(dnaIrPath, `${JSON.stringify(dnaIr, null, 2)}\n`);
        persistedArtifacts.push(dnaIrPath);
      }
      if (compiledBriefOnDemand) {
        writeFileAtomically(briefPath, ingestionBrief);
        persistedArtifacts.push(briefPath);
      }
      persistedArtifacts.push(resolvedIndexPath);
    }

    const result = {
      slug,
      dryRun,
      mode,
      model: effectiveModel,
      criticProvider: ideVerdictPath ? 'ide-isolated' : 'api',
      dnaIrSource,
      dnaIrHash,
      buildOutputHash: candidateBuild.outputHash,
      briefSource,
      ingestionBriefBytes,
      antiSlop: {
        passed: antiSlopReport.passed,
        mode: antiSlopReport.mode,
        violations: antiSlopReport.violations
      },
      linter: {
        auditPassed: candidateLinter.auditPassed,
        gates: candidateLinter.gates,
        structuralDistance: candidateLinter.structuralDistance,
        ephemeralSnapshotsCount: candidateLinter.ephemeralSnapshots.length
      },
      critic: {
        passed: criticReport.passed,
        verdict: criticReport.verdict,
        model: criticReport.model,
        summary: criticReport.summary,
        craftScore: criticReport.craftScore,
        originalityScore: criticReport.originalityScore,
        counts: criticReport.counts,
        defects: criticReport.defects,
        snapshotsDigest: criticReport.snapshotsDigest,
        error: criticReport.error
      },
      promotion,
      persistedArtifacts
    };

    if (!silent) {
      console.log('\n🏛️  =========== VAULT PROMOTION REPORT ===========');
      console.log(`- Espécime: ${slug} (${dryRun ? 'DRY-RUN' : 'LIVE'})`);
      console.log(`- DNA-IR: ${dnaIrSource} (sha256:${dnaIrHash.slice(0, 12)}...)`);
      console.log(`- L0 Brief: ${briefSource} (${ingestionBriefBytes}/${MAX_BRIEF_BYTES} bytes)`);
      console.log(`- Anti-Slop (${antiSlopReport.mode}): ${antiSlopReport.passed ? 'PASS' : 'FAIL'}`);
      console.log(
        `- Box-Diff Dual: ${candidateLinter.auditPassed ? 'PASS' : 'FAIL'} ` +
        `(dist=${candidateLinter.structuralDistance.score}, overflow=${candidateLinter.overflow.overflowPx}px, ` +
        `apcaViolations=${candidateLinter.contrast.violationsCount}, snaps=${candidateLinter.ephemeralSnapshots.length})`
      );
      console.log(
        `- Blind Visual Critic (${criticReport.model}): ${criticReport.verdict.toUpperCase()} ` +
        `(blocker=${criticReport.counts.blocker}, major=${criticReport.counts.major}, minor=${criticReport.counts.minor})`
      );
      if (criticReport.summary) {
        console.log(`- Parecer do Crítico: ${criticReport.summary}`);
      }
      if (criticReport.error) {
        console.log(`- Erro do Crítico: ${criticReport.error}`);
      }
      console.log(
        `- Promoção: ${promotion.promoted ? `✅ ${promotion.previousStatus} -> ${promotion.currentStatus}` : `❌ BLOQUEADA (${promotion.reasons.join(' | ')})`}`
      );
      console.log('=================================================\n');
    }

    return result;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

if (require.main === module) {
  const args = parseCliArgs(process.argv.slice(2));
  if (args.help || !args.slug) {
    console.log(
      'Uso: node scripts/vault-promote-specimen.js <specimen-slug> [--dry-run] [--mode mutate|clone] [--model gemini-3.8-flash] [--min-distance 0.2] [--ide-export <tmpDir> | --ide-verdict <file>] [--refresh-brief] [--skip-time-machine] [--json]'
    );
    process.exit(args.help ? 0 : 1);
  }

  runVaultSpecimenPromotion({
    slug: args.slug,
    dryRun: args.dryRun,
    mode: args.mode,
    model: args.model,
    modelExplicit: args.modelExplicit,
    minStructuralDistance: args.minStructuralDistance,
    refreshBrief: args.refreshBrief,
    skipTimeMachine: args.skipTimeMachine,
    targetStatus: args.targetStatus,
    ideExportDir: args.ideExportDir,
    ideVerdictPath: args.ideVerdictPath,
    silent: args.json
  })
    .then((result) => {
      if (args.json) {
        console.log(JSON.stringify(result, null, 2));
      }
      if (result.awaitingIdeCritic) {
        process.exit(0);
      }
      process.exit(result.promotion && result.promotion.promoted ? 0 : 2);
    })
    .catch((err) => {
      console.error(`[Vault Promote] Erro fatal: ${err.message}`);
      process.exit(1);
    });
}

module.exports = {
  IDE_CRITIC_MODEL,
  parseCliArgs,
  buildCalibrationSlots,
  exportIdeBlindPacket,
  loadIdeVerdictForBuild,
  runVaultSpecimenPromotion
};
