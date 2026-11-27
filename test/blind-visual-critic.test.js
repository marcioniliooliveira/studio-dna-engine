'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { compileIngestionBrief } = require('../src/extractors/ingestion-brief');
const {
  FORBIDDEN_BLIND_INPUT_KEYS,
  runBlindVisualCritic,
  evaluateVaultPromotion,
  promoteVaultSpecimen
} = require('../src/gates/blind-visual-critic');

const OP_XY_DNA_PATH = path.resolve(__dirname, '../design-vault/op-xy-76-aura-build/dna-ir.json');
const VAULT_INDEX_PATH = path.resolve(__dirname, '../design-vault/INDEX.json');

// Buffer mínimo válido com cabeçalho PNG (89 50 4E 47 0D 0A 1A 0A)
const FAKE_PNG_BUFFER_1 = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x01, 0x02, 0x03]);
const FAKE_PNG_BUFFER_2 = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x04, 0x05, 0x06]);

function loadOpXyDna() {
  return JSON.parse(fs.readFileSync(OP_XY_DNA_PATH, 'utf8'));
}

function buildValidBrief() {
  return compileIngestionBrief({ dnaIr: loadOpXyDna() });
}

function buildEphemeralSnapshots() {
  return [
    {
      label: 't0-initial',
      timeMs: 0,
      scrollRatio: 0,
      mimeType: 'image/png',
      byteLength: FAKE_PNG_BUFFER_1.length,
      buffer: FAKE_PNG_BUFFER_1
    },
    {
      label: 't1-mid-inflection',
      timeMs: 500,
      scrollRatio: 0.5,
      mimeType: 'image/png',
      byteLength: FAKE_PNG_BUFFER_2.length,
      buffer: FAKE_PNG_BUFFER_2
    }
  ];
}

function buildPassingLinterReport() {
  return {
    auditPassed: true,
    mode: 'mutate',
    structuralDistance: { evaluated: true, passed: true, score: 0.44, minRequired: 0.2 },
    gates: {
      console: { passed: true, errorsCount: 0 },
      network: { passed: true, failedRequestsCount: 0 },
      structural: { passed: true, brokenImagesCount: 0 },
      overflow: { passed: true, overflowPx: 0 },
      contrast: { passed: true, violationsCount: 0, minObservedAbsLc: 82.4 },
      structuralDistance: { passed: true, evaluated: true, score: 0.44, minRequired: 0.2 }
    }
  };
}

// ============================================================================
// 1. Isolamento Cego Estrito (Zero Vazamento de Código / DOM / Raciocínio)
// ============================================================================

test('runBlindVisualCritic: fails closed when forbidden code/DOM/reasoning keys are passed', async () => {
  const brief = buildValidBrief();
  const snapshots = buildEphemeralSnapshots();

  for (const forbiddenKey of ['html', 'css', 'dom', 'skeletonHtml', 'builderHistory', 'sourceCode']) {
    assert.ok(FORBIDDEN_BLIND_INPUT_KEYS.has(forbiddenKey));
    await assert.rejects(
      () =>
        runBlindVisualCritic({
          snapshots,
          ingestionBrief: brief,
          [forbiddenKey]: 'leaked-context',
          generateContentFn: async () => '{}'
        }),
      /isolamento cego/i
    );
  }
});

test('runBlindVisualCritic: blocks raw HTML markup leaked inside ingestionBrief and oversized L0 brief', async () => {
  const snapshots = buildEphemeralSnapshots();

  await assert.rejects(
    () =>
      runBlindVisualCritic({
        snapshots,
        ingestionBrief: '# BRIEF\n<!DOCTYPE html><html><body><div>leaked</div></body></html>',
        generateContentFn: async () => '{}'
      }),
    /markup HTML/i
  );

  await assert.rejects(
    () =>
      runBlindVisualCritic({
        snapshots,
        ingestionBrief: 'A'.repeat(2100),
        generateContentFn: async () => '{}'
      }),
    /excede o teto L0/i
  );

  await assert.rejects(
    () =>
      runBlindVisualCritic({
        snapshots: [],
        ingestionBrief: buildValidBrief(),
        generateContentFn: async () => '{}'
      }),
    /Pelo menos 1 snapshot/i
  );
});

// ============================================================================
// 2. Portão Binário (blocker/major -> rejected; minor/limpo -> approved)
// ============================================================================

test('runBlindVisualCritic: approves clean or minor-only response and sends multimodal base64 payload without code', async () => {
  let capturedCall = null;

  const report = await runBlindVisualCritic({
    snapshots: buildEphemeralSnapshots(),
    ingestionBrief: buildValidBrief(),
    brandSpec: {
      brandName: 'Acustica Lab',
      archetype: 'Tactile Industrial',
      palette: { bg: '#0c0d0e', accent: '#ff3a2f' },
      internalSecretSelector: '.should-be-stripped'
    },
    antiSlopSummary: { mode: 'mutate', passed: true, violationsCount: 0 },
    generateContentFn: async (req) => {
      capturedCall = req;
      return JSON.stringify({
        summary: 'Composição autoral consistente e tipografia legível em ambos os frames.',
        craftScore: 91,
        originalityScore: 86,
        defects: [
          {
            severity: 'minor',
            snapshotLabel: 't1-mid-inflection',
            category: 'alignment',
            evidence: 'Subtítulo deslocado ~4px abaixo do eixo óptico do bloco lateral.',
            fixDirection: 'Aplicar ajuste de margem superior de -4px no subtítulo.'
          }
        ]
      });
    }
  });

  assert.equal(report.passed, true);
  assert.equal(report.verdict, 'approved');
  assert.equal(report.blindIsolationVerified, true);
  assert.equal(report.counts.blocker, 0);
  assert.equal(report.counts.major, 0);
  assert.equal(report.counts.minor, 1);
  assert.equal(report.snapshotsAudited.length, 2);
  assert.equal(report.snapshotsDigest.length, 64);

  // Confirma que o payload multimodal continha 2 imagens base64 e filtrou chaves não-whitelist do brandSpec
  const imageParts = capturedCall.parts.filter((p) => p.inlineData);
  assert.equal(imageParts.length, 2);
  assert.equal(imageParts[0].inlineData.mimeType, 'image/png');
  assert.equal(imageParts[0].inlineData.data, FAKE_PNG_BUFFER_1.toString('base64'));
  assert.equal(capturedCall.parts[0].text.includes('internalSecretSelector'), false);
});

test('runBlindVisualCritic: rejects fail-closed on blocker or major defects even if model hallucinates approved verdict', async () => {
  const majorReport = await runBlindVisualCritic({
    snapshots: buildEphemeralSnapshots(),
    ingestionBrief: buildValidBrief(),
    generateContentFn: async () =>
      JSON.stringify({
        verdict: 'approved', // Deve ser ignorado pelo recálculo determinístico
        summary: 'Aparenta bom, mas há reskin superficial.',
        defects: [
          {
            severity: 'major',
            snapshotLabel: 't0-initial',
            category: 'reskin-slop',
            evidence: 'Grid e proporção da dobra inicial replicam silhueta genérica sem identidade.',
            fixDirection: 'Rebalancear assimetria para 5/7 e elevar contraste tipográfico.'
          }
        ]
      })
  });

  assert.equal(majorReport.passed, false);
  assert.equal(majorReport.verdict, 'rejected');
  assert.equal(majorReport.counts.major, 1);

  const blockerReport = await runBlindVisualCritic({
    snapshots: buildEphemeralSnapshots(),
    ingestionBrief: buildValidBrief(),
    generateContentFn: async () =>
      '```json\n' +
      JSON.stringify({
        summary: 'Colisão grave de texto sobre o canvas.',
        defects: [
          {
            severity: 'blocker',
            snapshotLabel: 't1-mid-inflection',
            category: 'overflow',
            evidence: 'Headline corta na borda direita e sobrepõe o botão CTA.',
            fixDirection: 'Restringir max-width da safe-area para min(38vw, 22ch).'
          }
        ]
      }) +
      '\n```'
  });

  assert.equal(blockerReport.passed, false);
  assert.equal(blockerReport.verdict, 'rejected');
  assert.equal(blockerReport.counts.blocker, 1);
});

// ============================================================================
// 3. Resiliência Zod v4 & Compatibilidade de Cliente @google/genai
// ============================================================================

test('runBlindVisualCritic: fails closed on malformed JSON, schema violation or model exception', async () => {
  const badJson = await runBlindVisualCritic({
    snapshots: buildEphemeralSnapshots(),
    ingestionBrief: buildValidBrief(),
    generateContentFn: async () => 'not valid json at all'
  });
  assert.equal(badJson.passed, false);
  assert.equal(badJson.verdict, 'rejected');
  assert.match(badJson.error, /JSON inválido/i);

  const badSchema = await runBlindVisualCritic({
    snapshots: buildEphemeralSnapshots(),
    ingestionBrief: buildValidBrief(),
    generateContentFn: async () =>
      JSON.stringify({
        summary: 'Severidade fora do enum',
        defects: [
          {
            severity: 'critical',
            snapshotLabel: 't0-initial',
            category: 'contrast',
            evidence: 'x',
            fixDirection: 'y'
          }
        ]
      })
  });
  assert.equal(badSchema.passed, false);
  assert.equal(badSchema.verdict, 'rejected');
  assert.match(badSchema.error, /Schema de resposta/i);

  const networkFail = await runBlindVisualCritic({
    snapshots: buildEphemeralSnapshots(),
    ingestionBrief: buildValidBrief(),
    generateContentFn: async () => {
      throw new Error('429 quota exceeded');
    }
  });
  assert.equal(networkFail.passed, false);
  assert.equal(networkFail.verdict, 'rejected');
  assert.match(networkFail.error, /429 quota exceeded/);
});

test('runBlindVisualCritic: integrates with @google/genai client shape (models.generateContent)', async () => {
  let receivedModel = null;
  const fakeGenAiClient = {
    models: {
      generateContent: async (args) => {
        receivedModel = args.model;
        return {
          text: JSON.stringify({
            summary: 'Visual audit clean via GoogleGenAI client.',
            defects: []
          })
        };
      }
    }
  };

  const report = await runBlindVisualCritic({
    snapshots: buildEphemeralSnapshots(),
    ingestionBrief: buildValidBrief(),
    model: 'gemini-2.5-flash',
    client: fakeGenAiClient
  });

  assert.equal(receivedModel, 'gemini-2.5-flash');
  assert.equal(report.passed, true);
  assert.equal(report.verdict, 'approved');
  assert.equal(report.counts.total, 0);
});

// ============================================================================
// 4. Promoção Fail-Closed no Design Vault (`design-vault/INDEX.json`)
// ============================================================================

test('promoteVaultSpecimen: blocks promotion without mutating INDEX.json when any gate fails, and promotes candidate -> verified when all 4 gates pass', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vault-promotion-test-'));
  try {
    const tmpIndexPath = path.join(tmpDir, 'INDEX.json');
    const indexFixture = JSON.parse(fs.readFileSync(VAULT_INDEX_PATH, 'utf8'));
    const opXyEntry = (indexFixture.templates || []).find((t) => t && t.slug === 'op-xy-76-aura-build');
    if (opXyEntry) {
      opXyEntry.status = 'candidate';
      delete opXyEntry.verification;
      if (opXyEntry.artifacts && typeof opXyEntry.artifacts === 'object') {
        delete opXyEntry.artifacts.ingestionBrief;
      }
    }
    fs.writeFileSync(tmpIndexPath, `${JSON.stringify(indexFixture, null, 2)}\n`, 'utf8');
    const initialRaw = fs.readFileSync(tmpIndexPath, 'utf8');

    const dnaIr = loadOpXyDna();
    const brief = buildValidBrief();
    const linterReport = buildPassingLinterReport();

    const rejectedCritic = await runBlindVisualCritic({
      snapshots: buildEphemeralSnapshots(),
      ingestionBrief: brief,
      generateContentFn: async () =>
        JSON.stringify({
          summary: 'Defeito major detectado.',
          defects: [
            {
              severity: 'major',
              snapshotLabel: 't0-initial',
              category: 'contrast',
              evidence: 'CTA secundário perde contraste sobre o fundo.',
              fixDirection: 'Elevar luminância do rótulo para APCA >= 75.'
            }
          ]
        })
    });

    // 1. Falha fechada: crítico reprovado não pode promover nem alterar INDEX.json
    const blocked = promoteVaultSpecimen({
      indexPath: tmpIndexPath,
      slug: 'op-xy-76-aura-build',
      dnaIr,
      ingestionBrief: brief,
      linterReport,
      criticReport: rejectedCritic
    });

    assert.equal(blocked.promoted, false);
    assert.equal(blocked.currentStatus, 'candidate');
    assert.equal(blocked.gateSummary.blindVisualCritic, false);
    assert.equal(fs.readFileSync(tmpIndexPath, 'utf8'), initialRaw);

    // 2. Falha fechada: linter reprovado também bloqueia promoção
    const evalFailLinter = evaluateVaultPromotion({
      dnaIr,
      ingestionBrief: brief,
      linterReport: { ...linterReport, auditPassed: false },
      criticReport: {
        passed: true,
        verdict: 'approved',
        blindIsolationVerified: true,
        counts: { blocker: 0, major: 0, minor: 0, total: 0 }
      }
    });
    assert.equal(evalFailLinter.eligible, false);
    assert.equal(evalFailLinter.gateSummary.boxDiffLinter, false);

    // 3. Aprovação completa: promove op-xy-76-aura-build de candidate para verified
    const approvedCritic = await runBlindVisualCritic({
      snapshots: buildEphemeralSnapshots(),
      ingestionBrief: brief,
      generateContentFn: async () =>
        JSON.stringify({
          summary: 'Acabamento industrial impecável, sem bloqueadores.',
          craftScore: 95,
          originalityScore: 90,
          defects: []
        })
    });

    const promoted = promoteVaultSpecimen({
      indexPath: tmpIndexPath,
      slug: 'op-xy-76-aura-build',
      dnaIr,
      ingestionBrief: brief,
      linterReport,
      criticReport: approvedCritic
    });

    assert.equal(promoted.promoted, true);
    assert.equal(promoted.previousStatus, 'candidate');
    assert.equal(promoted.currentStatus, 'verified');
    assert.deepStrictEqual(promoted.gateSummary, {
      dnaIr: true,
      ingestionBrief: true,
      boxDiffLinter: true,
      blindVisualCritic: true
    });

    const updatedIndex = JSON.parse(fs.readFileSync(tmpIndexPath, 'utf8'));
    const entry = updatedIndex.templates.find((t) => t.slug === 'op-xy-76-aura-build');
    assert.equal(entry.status, 'verified');
    assert.equal(entry.artifacts.dnaIr, 'dna-ir.json');
    assert.equal(entry.artifacts.ingestionBrief, 'INGESTION_BRIEF.md');
    assert.equal(entry.verification.criticVerdict, 'approved');
    assert.equal(entry.verification.structuralDistanceScore, 0.44);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
