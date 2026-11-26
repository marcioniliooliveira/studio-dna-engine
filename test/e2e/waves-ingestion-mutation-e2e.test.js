'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const {
  STAGES,
  STAGE_CONTRACTS,
  validateDnaIr,
  validateMutation
} = require('../../icm/_core/contracts');
const { ContextRouter } = require('../../icm/_core/context-router');
const { captureKineticTimeline } = require('../../src/extractors/kinetic-capture');
const { MAX_BRIEF_BYTES, utf8ByteLength } = require('../../src/extractors/ingestion-brief');
const { createPipelineRunner } = require('../../src/pipeline/pipeline-runner');
const { composeAndWriteFromDnaIr } = require('../../src/pipeline/dna-composer');
const { AntiSlopGate, GATE_MODES } = require('../../src/qa/anti-slop-gate');
const { runBoxDiffLinter } = require('../../scripts/box-diff-linter');
const {
  runBlindVisualCritic,
  promoteVaultSpecimen
} = require('../../src/gates/blind-visual-critic');

const OP_XY_DNA_PATH = path.resolve(__dirname, '../../design-vault/op-xy-76-aura-build/dna-ir.json');
const VAULT_INDEX_PATH = path.resolve(__dirname, '../../design-vault/INDEX.json');

const REFERENCE_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <title>Reference Kinetic Specimen</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #0c0d0e; color: #e2e4e8; font-family: sans-serif; }
    @keyframes heroReveal {
      from { opacity: 0.25; transform: translateY(32px); }
      to { opacity: 1; transform: translateY(0); }
    }
    header { height: 80px; padding: 24px 40px; }
    section { min-height: 640px; padding: 48px 40px; }
    #hero-title { animation: heroReveal 750ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    footer { height: 120px; padding: 32px 40px; }
  </style>
</head>
<body>
  <header><span>Reference Studio</span></header>
  <section id="hero">
    <h1 id="hero-title">Reference Architecture</h1>
    <p>Original reference copy for deterministic Time Machine capture.</p>
  </section>
  <section id="showcase">
    <h2>Technical Showcase</h2>
    <p>Secondary section ensuring multi-section spatial grammar.</p>
  </section>
  <footer><span>Reference Footer</span></footer>
</body>
</html>`;

function listAllFilesRecursive(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listAllFilesRecursive(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

async function startReferenceServer(html) {
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  });

  await new Promise((resolve, reject) => {
    server.listen(0, '127.0.0.1', resolve);
    server.on('error', reject);
  });

  const { port } = server.address();
  return {
    server,
    url: `http://127.0.0.1:${port}/`
  };
}

async function closeServer(server) {
  if (!server || !server.listening) return;
  if (typeof server.closeAllConnections === 'function') {
    server.closeAllConnections();
  }
  await new Promise((resolve) => server.close(resolve));
}

function buildReferenceTokens() {
  return {
    name: 'E2E Reference Specimen Tokens',
    slug: 'e2e-reference-specimen',
    colors: {
      palette: {
        bg: '#0c0d0e',
        surface: '#141517',
        surfaceRaised: '#1c1d20',
        accent: '#ff3a2f',
        text: '#e2e4e8',
        textMuted: '#9aa0ac',
        border: '#23262b'
      },
      bySection: {
        hero: { bg: '#0c0d0e', surface: '#141517', text: '#e2e4e8', accent: '#ff3a2f' },
        showcase: { bg: '#0c0d0e', surface: '#1c1d20', text: '#e2e4e8', accent: '#ff3a2f' }
      }
    },
    typography: {
      fonts: {
        display: 'Geist, sans-serif',
        body: 'Geist, sans-serif',
        mono: 'Geist Mono, monospace'
      },
      scaleFormula: 'clamp(1.75rem, 3vw, 3.25rem)'
    }
  };
}

function buildMotionContract() {
  return {
    schemaVersion: '3.0.0',
    capsuleSlug: 'e2e-reference-specimen',
    taxonomy: {
      archetype: 'magnetic-rail',
      trigger: 'scroll-linked',
      criticality: 'primary',
      physicalRegime: 'cubic-bezier-spline'
    },
    layer1_physicalTruth: {
      curveType: 'cubic-bezier',
      cssCubicBezier: 'cubic-bezier(0.22, 1, 0.36, 1)',
      durationMs: 750,
      harmonicSpring: { zeta: 0.86, omegaN: 11.5 }
    },
    layer2_adaptiveSkill: {
      scaleVarName: '--scale',
      fluidMathExpression: 'calc(-1 * var(--scale))'
    }
  };
}

function createTempVaultIndex(tmpDir, extraSlug) {
  const indexData = JSON.parse(fs.readFileSync(VAULT_INDEX_PATH, 'utf8'));
  indexData.templates.push({
    slug: extraSlug,
    name: 'E2E Reference Specimen',
    path: `design-vault/${extraSlug}`,
    status: 'candidate',
    provenance: `copias/${extraSlug}`,
    archetype: 'Kinetic Editorial Showcase',
    artifacts: {
      tokens: 'tokens.json'
    }
  });
  const tmpIndexPath = path.join(tmpDir, 'INDEX.json');
  fs.writeFileSync(tmpIndexPath, JSON.stringify(indexData, null, 2), 'utf8');
  return tmpIndexPath;
}

// ============================================================================
// 1. E2E Ponta a Ponta (Ondas 1 -> 2 -> 3 -> 4) com Zero PNGs em Disco
// ============================================================================

test('Waves 1-4 E2E: Time Machine -> DNA-IR & L0 Brief -> ReferenceGenome -> Divergent Composer -> Dual Gate -> Blind Visual Critic -> Vault Promotion', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-dna-waves-e2e-'));
  const { server, url: refUrl } = await startReferenceServer(REFERENCE_HTML);

  try {
    const outDir = path.join(tmpDir, 'out');
    const vaultDir = path.join(tmpDir, 'vault');
    const specimenSlug = 'e2e-reference-specimen';

    // ------------------------------------------------------------------------
    // ONDA 2: Ingestão via Time Machine real (Playwright CDP) -> dna-ir.json + INGESTION_BRIEF.md
    // ------------------------------------------------------------------------
    const runner = createPipelineRunner({
      loadConfig: () => ({ outputDir: outDir }),
      normalizeUrl: (u) => u,
      getSiteSlug: () => specimenSlug,
      detectSiteType: async () => ({
        framework: 'static-html',
        siteType: 'kinetic-editorial',
        cloneMode: 'hybrid',
        cloneCapacity: 95,
        warning: null
      }),
      cloneSite: async () => ({ cloned: true }),
      createAssetNormalizer: () => ({ normalizeAll: async () => {} }),
      extractDesignDna: async () => buildReferenceTokens(),
      extractUiUx: async () => ({ motionContract: buildMotionContract() }),
      captureKineticTimeline: (targetUrl, opts) =>
        captureKineticTimeline(targetUrl, {
          ...opts,
          settleMs: 80,
          scrollSteps: 2,
          scrollStepDelayMs: 20
        }),
      generateStyleguide: async (_, outPath) => {
        fs.writeFileSync(outPath, '<html><body>styleguide</body></html>', 'utf8');
      },
      generateMasterSpec: async ({ outputPath }) => {
        fs.writeFileSync(outputPath, '# MASTER SPEC\n', 'utf8');
      },
      generateAssetManifest: async ({ outputPath }) => {
        const manifest = { assets: [] };
        fs.writeFileSync(outputPath, JSON.stringify(manifest), 'utf8');
        return manifest;
      },
      generatePromptCatalog: async ({ outputPath }) => {
        fs.writeFileSync(outputPath, '# AI PROMPTS\n', 'utf8');
      }
    });

    const ingestResult = await runner.run({
      url: refUrl,
      mode: 'all',
      vaultDir,
      recordExecution: true
    });

    assert.equal(ingestResult.status, 'completed');
    assert.deepStrictEqual(validateDnaIr(ingestResult.dnaIr), { valid: true });
    assert.equal(ingestResult.dnaIr.capabilities.motion.active, true);
    assert.ok(ingestResult.kineticIr.cssAnimations.length >= 1);
    assert.ok(ingestResult.ingestionBriefBytes <= MAX_BRIEF_BYTES);

    const ingestionBriefText = fs.readFileSync(ingestResult.ingestionBriefPath, 'utf8');
    assert.ok(utf8ByteLength(ingestionBriefText) <= MAX_BRIEF_BYTES);
    assert.ok(fs.existsSync(path.join(vaultDir, specimenSlug, 'dna-ir.json')));
    assert.ok(fs.existsSync(path.join(vaultDir, specimenSlug, 'INGESTION_BRIEF.md')));

    // ------------------------------------------------------------------------
    // ONDA 1: Contrato Stage 01 + Isolamento Multi-Referência (`referenceGenome`)
    // ------------------------------------------------------------------------
    const referenceGenome = {
      primary: specimenSlug,
      donors: {
        motion: 'op-xy-76-aura-build'
      }
    };

    const stage01Res = STAGE_CONTRACTS[STAGES.STAGE_01_REFERENCE_SELECTION].validateOutput({
      referenceGenome,
      compatibilityScore: 91,
      mutationBudget: { layout: 0.7, structure: 0.6, color: 0.85, motion: 0.4 }
    });
    assert.equal(stage01Res.valid, true);

    const router = new ContextRouter();
    const accessAllowed = router.validateContextAccess(
      STAGES.STAGE_02_BRAND_SPEC,
      [
        'clientes/cliente-e2e/brand-spec.json',
        `design-vault/${specimenSlug}/dna-ir.json`,
        'design-vault/op-xy-76-aura-build/dna-ir.json'
      ],
      { activeClientSlug: 'cliente-e2e', referenceGenome }
    );
    assert.equal(accessAllowed.allowed, true);

    const accessBlocked = router.validateContextAccess(
      STAGES.STAGE_02_BRAND_SPEC,
      [
        'clientes/outro-cliente/brand-spec.json',
        'design-vault/jumpflex-com/tokens.json'
      ],
      { activeClientSlug: 'cliente-e2e', referenceGenome }
    );
    assert.equal(accessBlocked.allowed, false);
    assert.equal(accessBlocked.violations.length, 2);

    const stage04Inputs = router.resolveStageInputs(STAGES.STAGE_04_BUILD_COMPILATION, {
      clientSlug: 'cliente-e2e',
      referenceGenome
    });
    assert.equal(stage04Inputs.donorReferences.motion.dnaIr, 'design-vault/op-xy-76-aura-build/dna-ir.json');
    assert.equal(stage04Inputs.donorReferences.motion.skeletonHtml, undefined);

    // ------------------------------------------------------------------------
    // ONDA 4: Composição Generativa (Baseline + 2 Variantes Divergentes)
    // ------------------------------------------------------------------------
    const opXyDonorIr = JSON.parse(fs.readFileSync(OP_XY_DNA_PATH, 'utf8'));
    const baselineDir = path.join(tmpDir, 'builds', 'baseline');
    const variantADir = path.join(tmpDir, 'builds', 'variant-a');
    const variantBDir = path.join(tmpDir, 'builds', 'variant-b');

    composeAndWriteFromDnaIr(
      {
        dnaIr: ingestResult.dnaIr,
        brandSpec: { brandName: 'Reference Studio' },
        contentSlots: {
          HERO_TITLE: 'Reference Architecture',
          HERO_CLAIM: 'Original reference copy for deterministic Time Machine capture.',
          SHOWCASE_TITLE: 'Technical Showcase',
          SHOWCASE_BODY: 'Secondary section ensuring multi-section spatial grammar.'
        }
      },
      path.join(baselineDir, 'site', 'index.html')
    );

    const mutationA = {
      mutationId: 'mut-e2e-variant-a',
      parentBuildHash: `sha256:${ingestResult.dnaIrHash}`,
      intent: {
        description: 'Divergir para grid assimétrico escuro com crossover de motion',
        strategy: 'asymmetric-crossover'
      },
      budget: {
        content: 0.9,
        color: 0.85,
        typography: 0.5,
        motion: 0.45,
        layout: 0.7,
        structure: 0.5
      },
      requestedDelta: {},
      status: 'proposed'
    };

    const variantASlots = {
      HERO_TITLE: 'Norte Engenharia Acústica',
      HERO_CLAIM: 'Sistemas eletroacústicos projetados sob encomenda para salas de masterização, auditórios contemporâneos e estúdios de gravação.',
      HERO_CTA: 'Conhecer Projetos',
      SHOWCASE_TITLE: 'Precisão Mensurável',
      SHOWCASE_BODY: 'Resposta de fase calibrada com validação física de ponta a ponta.'
    };

    const variantA = composeAndWriteFromDnaIr(
      {
        dnaIr: ingestResult.dnaIr,
        donorDnaIrs: { motion: opXyDonorIr },
        referenceGenome,
        mutation: mutationA,
        operators: [
          { id: 'invert-asymmetry', params: { direction: 'left-heavy' } },
          { id: 'rebalance-palette', params: { bg: '#0d1117', accent: '#38bdf8' } },
          { id: 'retune-motion', params: { preset: 'snappy' } }
        ],
        brandSpec: { brandName: 'Norte Engenharia Acústica' },
        contentSlots: variantASlots
      },
      path.join(variantADir, 'site', 'index.html')
    );
    assert.deepStrictEqual(validateMutation(variantA.mutation), { valid: true });

    const mutationB = {
      mutationId: 'mut-e2e-variant-b',
      parentBuildHash: `sha256:${ingestResult.dnaIrHash}`,
      intent: {
        description: 'Transpor para trilho sticky claro com banda extra de cadência',
        strategy: 'sticky-rail-editorial'
      },
      budget: {
        content: 0.9,
        color: 0.9,
        typography: 0.6,
        motion: 0.3,
        layout: 0.75,
        structure: 0.65
      },
      requestedDelta: {},
      status: 'proposed'
    };

    const variantBSlots = {
      HERO_TITLE: 'Estúdio Monólito',
      HERO_CLAIM: 'Arquitetura editorial com matéria exposta.',
      HERO_CTA: 'Falar com a Equipe',
      SHOWCASE_TITLE: 'Espaço e Luz',
      SHOWCASE_BODY: 'Concreto aparente, madeira natural e proporções calibradas.',
      CADENCE_PROOF_TITLE: 'Portfólio Certificado',
      CADENCE_PROOF_BODY: 'Obras residenciais e culturais com rastreabilidade integral de projeto.'
    };

    const variantB = composeAndWriteFromDnaIr(
      {
        dnaIr: ingestResult.dnaIr,
        mutation: mutationB,
        operators: [
          { id: 'transpose-axis', params: { ratio: '4-8' } },
          { id: 'reorder-cadence', params: { bandId: 'cadence-proof' } },
          { id: 'rebalance-palette', params: { bg: '#f6f4ef', text: '#14171c', accent: '#1d4ed8' } },
          { id: 'scale-typography', params: { displayFamily: 'Space Grotesk', fallback: 'sans-serif' } }
        ],
        brandSpec: { brandName: 'Estúdio Monólito' },
        contentSlots: variantBSlots
      },
      path.join(variantBDir, 'site', 'index.html')
    );
    assert.deepStrictEqual(validateMutation(variantB.mutation), { valid: true });

    // ------------------------------------------------------------------------
    // ONDA 1 + 3: AntiSlopGate (mutate) + Box-Diff Linter Dual + Ephemeral Snapshots
    // ------------------------------------------------------------------------
    const refSlots = {
      HERO_CLAIM: 'Original reference copy for deterministic Time Machine capture.'
    };
    const slopA = AntiSlopGate.audit({
      htmlContent: variantA.html,
      contentSlots: variantASlots,
      referenceSlots: refSlots,
      originalBrandKeywords: ['Reference Studio', 'OP-XY'],
      mutation: variantA.mutation
    });
    assert.equal(slopA.mode, GATE_MODES.MUTATE);
    assert.equal(slopA.passed, true);
    assert.equal(slopA.stats.budgetBypassed, true);

    const baselineReport = await runBoxDiffLinter(baselineDir, { silent: true, settleMs: 50 });
    assert.equal(baselineReport.auditPassed, true);

    const reportA = await runBoxDiffLinter(variantADir, {
      silent: true,
      settleMs: 50,
      mutation: variantA.mutation,
      baselineBoxes: baselineReport.layoutBoxes,
      minStructuralDistance: 0.2,
      captureEphemeralSnapshots: true
    });
    assert.equal(reportA.auditPassed, true);
    assert.equal(reportA.gates.overflow.passed, true);
    assert.equal(reportA.gates.contrast.passed, true);
    assert.equal(reportA.gates.structuralDistance.passed, true);
    assert.ok(reportA.structuralDistance.score >= 0.25);
    assert.equal(reportA.ephemeralSnapshots.length, 3);

    const reportB = await runBoxDiffLinter(variantBDir, {
      silent: true,
      settleMs: 50,
      mutation: variantB.mutation,
      baselineBoxes: baselineReport.layoutBoxes,
      minStructuralDistance: 0.2
    });
    assert.equal(reportB.auditPassed, true);
    assert.ok(reportB.structuralDistance.score >= 0.25);

    const reportBvsA = await runBoxDiffLinter(variantBDir, {
      silent: true,
      settleMs: 50,
      mutation: variantB.mutation,
      baselineBoxes: reportA.layoutBoxes,
      minStructuralDistance: 0.2,
      writeReport: false
    });
    assert.equal(reportBvsA.auditPassed, true);
    assert.ok(reportBvsA.structuralDistance.score >= 0.2);

    // ------------------------------------------------------------------------
    // ONDA 3: Blind Visual Critic (buffers reais da Time Machine) + Promoção no Vault
    // ------------------------------------------------------------------------
    let criticImageCount = 0;
    const mockGenAiClient = {
      models: {
        generateContent: async (req) => {
          const parts = req.contents[0].parts;
          criticImageCount = parts.filter((p) => p.inlineData && p.inlineData.mimeType === 'image/png').length;
          return {
            text: JSON.stringify({
              summary: 'Composição autoral divergente com hierarquia clara e contraste APCA consistente.',
              craftScore: 93,
              originalityScore: 89,
              defects: [
                {
                  severity: 'minor',
                  snapshotLabel: 't1-mid-inflection',
                  category: 'alignment',
                  evidence: 'Espaçamento inferior do CTA pode ganhar +4px de respiro.',
                  fixDirection: 'Ajustar margin-top do CTA em +4px.'
                }
              ]
            })
          };
        }
      }
    };

    const criticReport = await runBlindVisualCritic({
      snapshots: reportA.ephemeralSnapshots,
      ingestionBrief: ingestionBriefText,
      brandSpec: { brandName: 'Norte Engenharia Acústica', palette: variantA.palette },
      antiSlopSummary: slopA,
      auditMode: 'mutate',
      client: mockGenAiClient
    });

    assert.equal(criticImageCount, 3);
    assert.equal(criticReport.passed, true);
    assert.equal(criticReport.verdict, 'approved');
    assert.equal(criticReport.blindIsolationVerified, true);
    assert.equal(criticReport.counts.blocker, 0);
    assert.equal(criticReport.counts.major, 0);

    const tmpIndexPath = createTempVaultIndex(tmpDir, specimenSlug);
    const promotion = promoteVaultSpecimen({
      indexPath: tmpIndexPath,
      slug: specimenSlug,
      dnaIr: ingestResult.dnaIr,
      ingestionBrief: ingestionBriefText,
      linterReport: reportA,
      criticReport
    });

    assert.equal(promotion.promoted, true);
    assert.equal(promotion.previousStatus, 'candidate');
    assert.equal(promotion.currentStatus, 'verified');
    assert.deepStrictEqual(promotion.gateSummary, {
      dnaIr: true,
      ingestionBrief: true,
      boxDiffLinter: true,
      blindVisualCritic: true
    });

    const updatedIndex = JSON.parse(fs.readFileSync(tmpIndexPath, 'utf8'));
    const promotedEntry = updatedIndex.templates.find((t) => t.slug === specimenSlug);
    assert.equal(promotedEntry.status, 'verified');
    assert.equal(promotedEntry.verification.snapshotsCount, 3);

    // Garantia final da arquitetura Time Machine: zero arquivos .png persistidos em disco
    const allDiskFiles = listAllFilesRecursive(tmpDir);
    assert.equal(
      allDiskFiles.some((f) => f.toLowerCase().endsWith('.png')),
      false,
      'Fluxo completo (Ingestão + Dual Gate + Blind Critic) jamais deve gravar PNGs em disco'
    );
  } finally {
    await closeServer(server);
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ============================================================================
// 2. Cenário Negativo Fail-Closed: Reskin + Major Defect Bloqueiam Promoção
// ============================================================================

test('Waves 1-4 E2E (Fail-Closed): reskin in mutate mode and major visual defect block vault promotion without mutating INDEX.json', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-dna-waves-fail-'));
  try {
    const specimenIr = JSON.parse(fs.readFileSync(OP_XY_DNA_PATH, 'utf8'));
    const baseDir = path.join(tmpDir, 'base');

    composeAndWriteFromDnaIr(
      {
        dnaIr: specimenIr,
        brandSpec: { brandName: 'Clone Disfarçado' },
        contentSlots: {
          HERO_TITLE: 'Clone Disfarçado',
          HERO_CLAIM: 'Mesma silhueta sem operadores estruturais.'
        }
      },
      path.join(baseDir, 'site', 'index.html')
    );

    const baselineReport = await runBoxDiffLinter(baseDir, { silent: true, settleMs: 50 });

    // Mesma geometria avaliada em modo `mutate` -> reprova por Reskin Excessivo
    const reskinReport = await runBoxDiffLinter(baseDir, {
      silent: true,
      settleMs: 50,
      mode: 'mutate',
      baselineBoxes: baselineReport.layoutBoxes,
      minStructuralDistance: 0.2,
      captureEphemeralSnapshots: true
    });
    assert.equal(reskinReport.auditPassed, false);
    assert.equal(reskinReport.gates.structuralDistance.passed, false);
    assert.match(reskinReport.structuralDistance.reason, /Reskin Excessivo/i);

    const brief = [
      '# INGESTION BRIEF (L0) — op-xy-76-aura-build',
      '## OBJECTIVE',
      'Diverge structurally from raw clone.',
      '## DONE WHEN',
      '- [ ] Zero blocker or major defects'
    ].join('\n');

    const rejectedCritic = await runBlindVisualCritic({
      snapshots: reskinReport.ephemeralSnapshots,
      ingestionBrief: brief,
      generateContentFn: async () =>
        JSON.stringify({
          verdict: 'approved', // Deve ser ignorado pelo portão binário
          summary: 'Silhueta idêntica ao template base.',
          defects: [
            {
              severity: 'major',
              snapshotLabel: 't0-initial',
              category: 'reskin-slop',
              evidence: 'Estrutura vertical sem divergência visível em modo mutate.',
              fixDirection: 'Aplicar operador invert-asymmetry ou transpose-axis.'
            }
          ]
        })
    });
    assert.equal(rejectedCritic.passed, false);
    assert.equal(rejectedCritic.verdict, 'rejected');

    const tmpIndexPath = createTempVaultIndex(tmpDir, 'e2e-fail-specimen');
    const beforeRaw = fs.readFileSync(tmpIndexPath, 'utf8');

    const blocked = promoteVaultSpecimen({
      indexPath: tmpIndexPath,
      slug: 'e2e-fail-specimen',
      dnaIr: specimenIr,
      ingestionBrief: brief,
      linterReport: reskinReport,
      criticReport: rejectedCritic
    });

    assert.equal(blocked.promoted, false);
    assert.equal(blocked.currentStatus, 'candidate');
    assert.equal(blocked.gateSummary.boxDiffLinter, false);
    assert.equal(blocked.gateSummary.blindVisualCritic, false);
    assert.equal(fs.readFileSync(tmpIndexPath, 'utf8'), beforeRaw);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
