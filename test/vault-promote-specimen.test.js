'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { validateDnaIr } = require('../icm/_core/contracts');
const { MAX_BRIEF_BYTES, utf8ByteLength } = require('../src/extractors/ingestion-brief');
const {
  parseCliArgs,
  runVaultSpecimenPromotion
} = require('../scripts/vault-promote-specimen');

const REPO_VAULT_DIR = path.resolve(__dirname, '../design-vault');

function copyVaultFixture(tmpDir, specimenSlugs) {
  const vaultDir = path.join(tmpDir, 'design-vault');
  fs.mkdirSync(vaultDir, { recursive: true });

  const indexData = JSON.parse(fs.readFileSync(path.join(REPO_VAULT_DIR, 'INDEX.json'), 'utf8'));
  if (Array.isArray(indexData.templates)) {
    for (const tpl of indexData.templates) {
      if (tpl && specimenSlugs.includes(tpl.slug)) {
        tpl.status = 'candidate';
        delete tpl.verification;
        if (tpl.artifacts && typeof tpl.artifacts === 'object') {
          delete tpl.artifacts.ingestionBrief;
        }
      }
    }
  }
  fs.writeFileSync(path.join(vaultDir, 'INDEX.json'), `${JSON.stringify(indexData, null, 2)}\n`, 'utf8');

  for (const slug of specimenSlugs) {
    const srcDir = path.join(REPO_VAULT_DIR, slug);
    const dstDir = path.join(vaultDir, slug);
    fs.mkdirSync(dstDir, { recursive: true });
    for (const file of ['dna-ir.json', 'tokens.json']) {
      const srcFile = path.join(srcDir, file);
      if (fs.existsSync(srcFile)) {
        fs.copyFileSync(srcFile, path.join(dstDir, file));
      }
    }
  }
  return vaultDir;
}

function listPngFilesRecursive(dir) {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...listPngFilesRecursive(full));
    else if (entry.name.toLowerCase().endsWith('.png')) found.push(full);
  }
  return found;
}

// ============================================================================
// 1. CLI Parser
// ============================================================================

test('parseCliArgs: parses slug, dry-run, mode, model, min-distance and json flags', () => {
  const parsed = parseCliArgs([
    'op-xy-76-aura-build',
    '--dry-run',
    '--mode',
    'mutate',
    '--model',
    'gemini-2.5-pro',
    '--min-distance',
    '0.3',
    '--refresh-brief',
    '--json'
  ]);

  assert.equal(parsed.slug, 'op-xy-76-aura-build');
  assert.equal(parsed.dryRun, true);
  assert.equal(parsed.mode, 'mutate');
  assert.equal(parsed.model, 'gemini-2.5-pro');
  assert.equal(parsed.minStructuralDistance, 0.3);
  assert.equal(parsed.refreshBrief, true);
  assert.equal(parsed.json, true);
});

// ============================================================================
// 2. Dry-Run vs. Live Promotion em `op-xy-76-aura-build` (com Zero PNGs)
// ============================================================================

test('runVaultSpecimenPromotion: dry-run validates all 4 gates without mutating disk, and live run persists L0 brief + promotes candidate -> verified', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vault-promote-opxy-'));
  try {
    const vaultDir = copyVaultFixture(tmpDir, ['op-xy-76-aura-build']);
    const indexPath = path.join(vaultDir, 'INDEX.json');
    const briefPath = path.join(vaultDir, 'op-xy-76-aura-build', 'INGESTION_BRIEF.md');
    const initialIndexRaw = fs.readFileSync(indexPath, 'utf8');

    const mockApprovedCritic = async (req) => {
      const imageParts = req.parts.filter((p) => p.inlineData && p.inlineData.mimeType === 'image/png');
      assert.equal(imageParts.length, 3);
      return JSON.stringify({
        summary: 'Calibração visual limpa, contraste APCA forte e divergência clara.',
        craftScore: 94,
        originalityScore: 88,
        defects: [
          {
            severity: 'minor',
            snapshotLabel: 't1-mid-inflection',
            category: 'alignment',
            evidence: 'Respiro lateral levemente ajustável.',
            fixDirection: 'Ajustar padding horizontal em +4px.'
          }
        ]
      });
    };

    // 1. Dry-run: aprova mas não cria INGESTION_BRIEF.md nem altera INDEX.json
    const dryRes = await runVaultSpecimenPromotion({
      slug: 'op-xy-76-aura-build',
      vaultDir,
      dryRun: true,
      silent: true,
      generateContentFn: mockApprovedCritic
    });

    assert.equal(dryRes.dryRun, true);
    assert.equal(dryRes.dnaIrSource, 'vault-existing');
    assert.equal(dryRes.briefSource, 'compiled-on-demand');
    assert.ok(dryRes.ingestionBriefBytes <= MAX_BRIEF_BYTES);
    assert.equal(dryRes.antiSlop.passed, true);
    assert.equal(dryRes.linter.auditPassed, true);
    assert.ok(dryRes.linter.structuralDistance.score >= 0.25);
    assert.equal(dryRes.critic.passed, true);
    assert.equal(dryRes.promotion.promoted, true);
    assert.equal(dryRes.persistedArtifacts.length, 0);
    assert.equal(fs.existsSync(briefPath), false);
    assert.equal(fs.readFileSync(indexPath, 'utf8'), initialIndexRaw);

    // 2. Live run: persiste INGESTION_BRIEF.md (<= 2 KB) e promove status para verified
    const liveRes = await runVaultSpecimenPromotion({
      slug: 'op-xy-76-aura-build',
      vaultDir,
      dryRun: false,
      silent: true,
      generateContentFn: mockApprovedCritic
    });

    assert.equal(liveRes.promotion.promoted, true);
    assert.equal(liveRes.promotion.previousStatus, 'candidate');
    assert.equal(liveRes.promotion.currentStatus, 'verified');
    assert.equal(fs.existsSync(briefPath), true);
    assert.ok(utf8ByteLength(fs.readFileSync(briefPath, 'utf8')) <= MAX_BRIEF_BYTES);

    const updatedIndex = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    const entry = updatedIndex.templates.find((t) => t.slug === 'op-xy-76-aura-build');
    assert.equal(entry.status, 'verified');
    assert.equal(entry.artifacts.dnaIr, 'dna-ir.json');
    assert.equal(entry.artifacts.ingestionBrief, 'INGESTION_BRIEF.md');
    assert.equal(entry.verification.criticVerdict, 'approved');

    // Zero PNGs persistidos no vault ou diretório temporário
    assert.deepStrictEqual(listPngFilesRecursive(tmpDir), []);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ============================================================================
// 3. Fail-Closed: Defeito Major do Crítico Bloqueia Escrita no Vault
// ============================================================================

test('runVaultSpecimenPromotion: fails closed without writing brief or mutating INDEX.json when Blind Visual Critic reports major defect', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vault-promote-fail-'));
  try {
    const vaultDir = copyVaultFixture(tmpDir, ['op-xy-76-aura-build']);
    const indexPath = path.join(vaultDir, 'INDEX.json');
    const briefPath = path.join(vaultDir, 'op-xy-76-aura-build', 'INGESTION_BRIEF.md');
    const initialIndexRaw = fs.readFileSync(indexPath, 'utf8');

    const failRes = await runVaultSpecimenPromotion({
      slug: 'op-xy-76-aura-build',
      vaultDir,
      dryRun: false,
      silent: true,
      generateContentFn: async () =>
        JSON.stringify({
          summary: 'Desequilíbrio visual na dobra principal.',
          defects: [
            {
              severity: 'major',
              snapshotLabel: 't0-initial',
              category: 'hierarchy',
              evidence: 'Contraste insuficiente entre eyebrow e superfície.',
              fixDirection: 'Elevar luminância do eyebrow.'
            }
          ]
        })
    });

    assert.equal(failRes.critic.passed, false);
    assert.equal(failRes.promotion.promoted, false);
    assert.equal(failRes.persistedArtifacts.length, 0);
    assert.equal(fs.existsSync(briefPath), false);
    assert.equal(fs.readFileSync(indexPath, 'utf8'), initialIndexRaw);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ============================================================================
// 4. Compilação Sob Demanda para Espécimes sem `dna-ir.json` (ex.: `elyse-residence`)
// ============================================================================

test('runVaultSpecimenPromotion: compiles dna-ir.json on demand from tokens.json for specimens missing dna-ir.json', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vault-promote-ondemand-'));
  try {
    const vaultDir = copyVaultFixture(tmpDir, ['elyse-residence-dev-webflow-io']);
    const dnaPath = path.join(vaultDir, 'elyse-residence-dev-webflow-io', 'dna-ir.json');
    const briefPath = path.join(vaultDir, 'elyse-residence-dev-webflow-io', 'INGESTION_BRIEF.md');

    assert.equal(fs.existsSync(dnaPath), false);

    const res = await runVaultSpecimenPromotion({
      slug: 'elyse-residence-dev-webflow-io',
      vaultDir,
      dryRun: false,
      skipTimeMachine: true,
      silent: true,
      generateContentFn: async () =>
        JSON.stringify({
          summary: 'Espécime compilado de tokens aprovado sem bloqueadores.',
          craftScore: 90,
          originalityScore: 85,
          defects: []
        })
    });

    assert.equal(res.dnaIrSource, 'compiled-from-tokens');
    assert.equal(res.linter.auditPassed, true);
    assert.ok(res.linter.structuralDistance.score >= 0.2);
    assert.equal(res.promotion.promoted, true);
    assert.equal(fs.existsSync(dnaPath), true);
    assert.equal(fs.existsSync(briefPath), true);
    assert.deepStrictEqual(validateDnaIr(JSON.parse(fs.readFileSync(dnaPath, 'utf8'))), { valid: true });
    assert.deepStrictEqual(listPngFilesRecursive(tmpDir), []);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ============================================================================
// 5. Protocolo de Troca Cega do Modelo Isolado do IDE (--ide-export / --ide-verdict)
// ============================================================================

test('runVaultSpecimenPromotion: IDE isolated blind exchange blocks repo export, verifies buildOutputHash and promotes fail-closed', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vault-promote-ide-'));
  const externalExchangeDir = path.join(tmpDir, 'ide-exchange');
  try {
    const vaultDir = copyVaultFixture(tmpDir, ['op-xy-76-aura-build']);
    const indexPath = path.join(vaultDir, 'INDEX.json');

    // 1. Exportar dentro do repositório deve falhar fechado (zero PNGs no workspace)
    await assert.rejects(
      () =>
        runVaultSpecimenPromotion({
          slug: 'op-xy-76-aura-build',
          vaultDir,
          ideExportDir: path.resolve(__dirname, '../tmp-forbidden-export'),
          silent: true
        }),
      /fora do repositório/i
    );

    // 2. Exportação limpa em os.tmpdir() gera pacote cego + 3 PNGs externos sem código/DOM
    const exportedRes = await runVaultSpecimenPromotion({
      slug: 'op-xy-76-aura-build',
      vaultDir,
      ideExportDir: externalExchangeDir,
      silent: true
    });
    assert.equal(exportedRes.awaitingIdeCritic, true);
    assert.ok(fs.existsSync(exportedRes.ideBlindExchange.packetPath));

    const packet = JSON.parse(fs.readFileSync(exportedRes.ideBlindExchange.packetPath, 'utf8'));
    assert.equal(packet.snapshots.length, 3);
    assert.equal(packet.html, undefined);
    assert.equal(packet.css, undefined);
    assert.equal(packet.dom, undefined);
    assert.equal(packet.buildOutputHash, exportedRes.buildOutputHash);

    // 3. Parecer com buildOutputHash adulterado falha fechado
    const tamperedVerdictPath = path.join(externalExchangeDir, 'tampered-verdict.json');
    fs.writeFileSync(
      tamperedVerdictPath,
      JSON.stringify({
        dnaIrHash: packet.dnaIrHash,
        buildOutputHash: '0'.repeat(64),
        summary: 'Adulterado',
        defects: []
      }),
      'utf8'
    );
    await assert.rejects(
      () =>
        runVaultSpecimenPromotion({
          slug: 'op-xy-76-aura-build',
          vaultDir,
          ideVerdictPath: tamperedVerdictPath,
          silent: true
        }),
      /Falha de integridade/i
    );

    // 4. Parecer válido do subagente isolado promove candidate -> verified sem PNGs no vaultDir
    const validVerdictPath = packet.expectedVerdictFile;
    fs.writeFileSync(
      validVerdictPath,
      JSON.stringify({
        dnaIrHash: packet.dnaIrHash,
        buildOutputHash: packet.buildOutputHash,
        snapshotsDigest: packet.snapshotsDigest,
        summary: 'Subagente isolado do IDE aprovou hierarquia, contraste e divergência.',
        craftScore: 92,
        originalityScore: 87,
        defects: []
      }),
      'utf8'
    );

    const promotedRes = await runVaultSpecimenPromotion({
      slug: 'op-xy-76-aura-build',
      vaultDir,
      ideVerdictPath: validVerdictPath,
      dryRun: false,
      silent: true
    });

    assert.equal(promotedRes.criticProvider, 'ide-isolated');
    assert.equal(promotedRes.critic.model, 'ide-isolated-subagent');
    assert.equal(promotedRes.promotion.promoted, true);
    assert.equal(promotedRes.promotion.currentStatus, 'verified');

    const updatedIndex = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    const entry = updatedIndex.templates.find((t) => t.slug === 'op-xy-76-aura-build');
    assert.equal(entry.status, 'verified');
    assert.equal(entry.verification.criticModel, 'ide-isolated-subagent');
    assert.deepStrictEqual(listPngFilesRecursive(vaultDir), []);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
