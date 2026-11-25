'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const {
  computeStructuralDistance,
  evaluateContrastSamples,
  evaluateStructuralDistanceGate,
  runBoxDiffLinter
} = require('../scripts/box-diff-linter');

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

function writeSiteFixture(rootDir, name, html) {
  const siteDir = path.join(rootDir, name, 'site');
  fs.mkdirSync(siteDir, { recursive: true });
  fs.writeFileSync(path.join(siteDir, 'index.html'), html, 'utf8');
  return path.join(rootDir, name);
}

// ============================================================================
// 1. Testes Unitários: Distância Estrutural & Contraste APCA
// ============================================================================

test('computeStructuralDistance: returns 0 for identical silhouette, low for minor jitter and high for divergent layouts', () => {
  const baseline = [
    { tag: 'header', top: 0, left: 0, width: 1440, height: 80 },
    { tag: 'section', top: 80, left: 0, width: 1440, height: 600 },
    { tag: 'section', top: 680, left: 0, width: 1440, height: 600 },
    { tag: 'footer', top: 1280, left: 0, width: 1440, height: 120 }
  ];

  const identical = computeStructuralDistance(baseline, baseline);
  assert.equal(identical.score, 0);
  assert.equal(identical.meanIoU, 1);

  // Reskin com variação mínima de altura (+10px)
  const reskinJitter = [
    { tag: 'header', top: 0, left: 0, width: 1440, height: 84 },
    { tag: 'section', top: 84, left: 0, width: 1440, height: 610 },
    { tag: 'section', top: 694, left: 0, width: 1440, height: 605 },
    { tag: 'footer', top: 1299, left: 0, width: 1440, height: 120 }
  ];
  const jitterDist = computeStructuralDistance(reskinJitter, baseline);
  assert.ok(jitterDist.score < 0.1, `Jitter mínimo deveria ser < 0.1, obtido ${jitterDist.score}`);

  // Layout divergente (grid assimétrico 2 colunas + outra cadência)
  const divergent = [
    { tag: 'header', top: 0, left: 0, width: 1440, height: 96 },
    { tag: 'section', top: 96, left: 0, width: 520, height: 820 },
    { tag: 'section', top: 96, left: 520, width: 920, height: 820 },
    { tag: 'section', top: 916, left: 0, width: 1440, height: 320 },
    { tag: 'footer', top: 1236, left: 0, width: 1440, height: 160 }
  ];
  const divDist = computeStructuralDistance(divergent, baseline);
  assert.ok(divDist.score >= 0.35, `Layout divergente deveria ter score >= 0.35, obtido ${divDist.score}`);

  // Edge cases vazios
  assert.equal(computeStructuralDistance([], []).score, 0);
  assert.equal(computeStructuralDistance([], baseline).score, 1);
});

test('evaluateStructuralDistanceGate: allows clone in clone mode, blocks reskin in mutate mode and fails closed when baseline is required', () => {
  const boxes = [
    { tag: 'header', top: 0, left: 0, width: 1440, height: 80 },
    { tag: 'section', top: 80, left: 0, width: 1440, height: 700 }
  ];

  const cloneRes = evaluateStructuralDistanceGate({
    mode: 'clone',
    candidateBoxes: boxes,
    baselineBoxes: boxes
  });
  assert.equal(cloneRes.passed, true);

  const reskinMutateRes = evaluateStructuralDistanceGate({
    mode: 'mutate',
    candidateBoxes: boxes,
    baselineBoxes: boxes,
    minStructuralDistance: 0.2
  });
  assert.equal(reskinMutateRes.passed, false);
  assert.match(reskinMutateRes.reason, /Reskin Excessivo/i);

  const missingBaselineStrict = evaluateStructuralDistanceGate({
    mode: 'mutate',
    candidateBoxes: boxes,
    baselineBoxes: null,
    requireBaseline: true
  });
  assert.equal(missingBaselineStrict.passed, false);
  assert.match(missingBaselineStrict.reason, /fail-closed/i);
});

test('evaluateContrastSamples: passes legible APCA contrast and rejects low-contrast text', () => {
  const clean = evaluateContrastSamples([
    {
      selector: 'h1.hero',
      textPreview: 'Arquitetura Autoral',
      fontSizePx: 48,
      fontWeight: 600,
      textRgb: { r: 226, g: 228, b: 232 },
      bgRgb: { r: 12, g: 13, b: 14 }
    },
    {
      selector: 'p.lead',
      textPreview: 'Corpo de texto com alta legibilidade',
      fontSizePx: 16,
      fontWeight: 400,
      textRgb: { r: 18, g: 20, b: 24 },
      bgRgb: { r: 248, g: 249, b: 250 }
    }
  ]);
  assert.equal(clean.passed, true);
  assert.equal(clean.violationsCount, 0);
  assert.ok(clean.minObservedAbsLc >= 75);

  const lowContrast = evaluateContrastSamples([
    {
      selector: 'p.muted',
      textPreview: 'Texto ilegível cinza sobre cinza',
      fontSizePx: 16,
      fontWeight: 400,
      textRgb: { r: 130, g: 130, b: 130 },
      bgRgb: { r: 150, g: 150, b: 150 }
    }
  ]);
  assert.equal(lowContrast.passed, false);
  assert.equal(lowContrast.violationsCount, 1);
  assert.ok(lowContrast.minObservedAbsLc < 15);
});

// ============================================================================
// 2. Testes E2E Headless Playwright: Dual-Axis Gate (Craft x Anti-Reskin)
// ============================================================================

test('runBoxDiffLinter (Playwright): rejects identical reskin in mutate mode and approves structurally divergent clean build', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'box-diff-dual-'));
  try {
    const baselineHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #0c0d0e; color: #e2e4e8; font-family: sans-serif; }
    header { height: 80px; width: 100%; padding: 24px; }
    section { height: 600px; width: 100%; padding: 48px; }
    footer { height: 120px; width: 100%; padding: 32px; }
  </style>
</head>
<body>
  <header><h1>Marca Referência</h1></header>
  <section id="hero"><p>Bloco hero em coluna única padrão.</p></section>
  <section id="features"><p>Bloco de recursos em largura total.</p></section>
  <footer><p>Rodapé padrão</p></footer>
</body>
</html>`;

    const reskinHtml = baselineHtml
      .replace('#0c0d0e', '#111418')
      .replace('Marca Referência', 'Cliente Reskin')
      .replace('Bloco hero em coluna única padrão.', 'Novo texto com a mesma silhueta.');

    const divergentHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #f8f9fa; color: #111318; font-family: sans-serif; }
    header { height: 96px; width: 100%; padding: 28px; }
    .split-grid { display: grid; grid-template-columns: 5fr 7fr; width: 100%; }
    .split-grid section { height: 820px; padding: 48px; }
    section.band { height: 300px; width: 100%; padding: 48px; }
    footer { height: 160px; width: 100%; padding: 36px; }
  </style>
</head>
<body>
  <header><h1>Estúdio Autoral</h1></header>
  <div class="split-grid">
    <section id="manifesto"><p>Coluna editorial assimétrica à esquerda.</p></section>
    <section id="stage"><p>Palco interativo expandido à direita.</p></section>
  </div>
  <section class="band"><p>Faixa de métricas e evidência técnica.</p></section>
  <footer><p>Rodapé autoral</p></footer>
</body>
</html>`;

    const baselineDir = writeSiteFixture(tmpDir, 'baseline', baselineHtml);
    const reskinDir = writeSiteFixture(tmpDir, 'reskin', reskinHtml);
    const divergentDir = writeSiteFixture(tmpDir, 'divergent', divergentHtml);

    const baselineReport = await runBoxDiffLinter(baselineDir, {
      silent: true,
      settleMs: 50
    });
    assert.equal(baselineReport.auditPassed, true);
    assert.equal(baselineReport.layoutBoxes.length, 4);

    // 1. Mesmo esqueleto em modo mutate (budget.layout > 0.25) deve reprovar por Reskin Excessivo
    const reskinReport = await runBoxDiffLinter(reskinDir, {
      silent: true,
      settleMs: 50,
      mutationBudget: { layout: 0.6 },
      baselineBoxes: baselineReport.layoutBoxes,
      minStructuralDistance: 0.2
    });
    assert.equal(reskinReport.mode, 'mutate');
    assert.equal(reskinReport.auditPassed, false);
    assert.equal(reskinReport.gates.structuralDistance.passed, false);
    assert.ok(reskinReport.structuralDistance.score < 0.05);
    assert.match(reskinReport.structuralDistance.reason, /Reskin Excessivo/i);

    // 2. Layout divergente e com craft limpo em modo mutate deve aprovar
    const divergentReport = await runBoxDiffLinter(divergentDir, {
      silent: true,
      settleMs: 50,
      mutationBudget: { layout: 0.6 },
      baselineBoxes: baselineReport.layoutBoxes,
      minStructuralDistance: 0.2
    });
    assert.equal(divergentReport.mode, 'mutate');
    assert.equal(divergentReport.auditPassed, true);
    assert.equal(divergentReport.gates.structuralDistance.passed, true);
    assert.equal(divergentReport.gates.overflow.passed, true);
    assert.equal(divergentReport.gates.contrast.passed, true);
    assert.ok(divergentReport.structuralDistance.score >= 0.3);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ============================================================================
// 3. Piso de Craft Fail-Closed: Overflow Horizontal + Baixo Contraste APCA
// ============================================================================

test('runBoxDiffLinter (Playwright): fails closed on horizontal overflow and APCA low contrast', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'box-diff-craft-fail-'));
  try {
    const brokenCraftHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <style>
    body { margin: 0; background: #888888; color: #7a7a7a; font-family: sans-serif; }
    section { width: 2200px; height: 400px; padding: 32px; }
    p { font-size: 16px; }
  </style>
</head>
<body>
  <section><p>Texto com baixo contraste APCA e estouro horizontal.</p></section>
</body>
</html>`;

    const brokenDir = writeSiteFixture(tmpDir, 'broken-craft', brokenCraftHtml);
    const report = await runBoxDiffLinter(brokenDir, {
      silent: true,
      settleMs: 50
    });

    assert.equal(report.auditPassed, false);
    assert.equal(report.gates.overflow.passed, false);
    assert.ok(report.overflow.overflowPx > 500);
    assert.equal(report.gates.contrast.passed, false);
    assert.ok(report.contrast.violationsCount >= 1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ============================================================================
// 4. Time Machine Sob Demanda: Snapshots Efêmeros em Memória (Zero PNGs em Disco)
// ============================================================================

test('runBoxDiffLinter (Playwright + Time Machine): captures ephemeral PNG buffers in memory without writing PNG files to disk', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'box-diff-ephemeral-'));
  try {
    const animatedHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #0c0d0e; color: #e2e4e8; font-family: sans-serif; }
    @keyframes riseIn {
      from { opacity: 0.2; transform: translateY(40px); }
      to { opacity: 1; transform: translateY(0); }
    }
    section { height: 900px; padding: 48px; }
    #kinetic-title { animation: riseIn 1000ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
  </style>
</head>
<body>
  <section><h1 id="kinetic-title">Time Machine Seek Check</h1></section>
  <section><p>Segunda dobra de rolagem determinística.</p></section>
</body>
</html>`;

    const animDir = writeSiteFixture(tmpDir, 'animated-specimen', animatedHtml);
    const report = await runBoxDiffLinter(animDir, {
      silent: true,
      settleMs: 50,
      captureEphemeralSnapshots: true,
      snapshotCheckpoints: [
        { label: 't0-start', scrollRatio: 0, timeMs: 0 },
        { label: 't1-mid', scrollRatio: 0.5, timeMs: 500 },
        { label: 't2-end', scrollRatio: 1.0, timeMs: 1000 }
      ]
    });

    assert.equal(report.auditPassed, true);
    assert.equal(report.ephemeralSnapshots.length, 3);
    assert.equal(report.ephemeralSnapshotsSummary.length, 3);

    for (const snap of report.ephemeralSnapshots) {
      assert.equal(Buffer.isBuffer(snap.buffer), true);
      assert.ok(snap.byteLength > 100);
      assert.equal(snap.sha256.length, 64);
      // Magic bytes PNG: 89 50 4E 47
      assert.deepEqual(Array.from(snap.buffer.subarray(0, 4)), [0x89, 0x50, 0x4e, 0x47]);
    }

    // Relatório em disco não serializa buffers brutos e zero .png existem no diretório
    const diskReportPath = path.join(animDir, 'linter-report.json');
    assert.ok(fs.existsSync(diskReportPath));
    const diskReport = JSON.parse(fs.readFileSync(diskReportPath, 'utf8'));
    assert.equal(diskReport.ephemeralSnapshots, undefined);
    assert.equal(diskReport.ephemeralSnapshotsSummary.length, 3);

    const allFiles = listAllFilesRecursive(tmpDir);
    assert.equal(
      allFiles.some((f) => f.toLowerCase().endsWith('.png')),
      false,
      'Snapshots efêmeros da Time Machine jamais devem ser gravados como .png em disco'
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
