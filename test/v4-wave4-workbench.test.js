'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const {
  WORKBENCH_MODES,
  DISCLOSURE_LEVELS,
  createWorkbenchStore
} = require('../src/workbench/v4-workbench-store');
const { renderModeBody } = require('../src/workbench/v4-workbench-shell');
const { runBenchmark } = require('../scripts/benchmark-v4-latency');

test('Wave4: Workbench Store enforces 5 modes, 3 disclosure levels and 70/30 authority guard', () => {
  const store = createWorkbenchStore({ clientScope: 'jean-pacheco', brandName: 'Jean Pacheco' });
  assert.equal(WORKBENCH_MODES.length, 5);
  assert.equal(Object.keys(DISCLOSURE_LEVELS).length, 3);
  assert.equal(store.getState().disclosureLevel, 1);
  assert.equal(store.getState().computed.disclosureConfig.leftWidthPx, 0);

  store.setDisclosureLevel(3);
  assert.equal(store.getState().computed.disclosureConfig.leftWidthPx, 260);
  assert.equal(store.getState().computed.disclosureConfig.rightWidthPx, 300);

  // Regra 70/30: apenas 1 Base Principal por vez
  store.addReferenceCard({ drawer: 'Hero', role: 'base', sourceUrl: 'https://site-a.com', chips: ['layout'] });
  store.addReferenceCard({ drawer: 'Cards', role: 'base', sourceUrl: 'https://site-b.com', chips: ['typography'] });
  const cards = store.getState().referenceBoard.cards;
  assert.equal(cards.filter((c) => c.role === 'base').length, 1);
  assert.equal(store.getState().referenceBoard.globalBaseHost.sourceUrl, 'https://site-b.com');

  // Undo restaura estado anterior atomicamente
  assert.equal(store.undo(), true);
  assert.equal(store.getState().referenceBoard.globalBaseHost.sourceUrl, 'https://site-a.com');
  assert.equal(store.redo(), true);
  assert.equal(store.getState().referenceBoard.globalBaseHost.sourceUrl, 'https://site-b.com');
});

test('Wave4: Conflict Gate detects media and cardinality shortages and tracks 1-click resolutions', () => {
  const store = createWorkbenchStore({ clientScope: 'jean-pacheco' });
  const before = store.getState().computed.conflictGate;
  assert.ok(before.unresolvedCount >= 2);
  assert.ok(before.conflicts.some((c) => c.type === 'MEDIA_SLOT_SHORTAGE'));
  assert.ok(before.conflicts.some((c) => c.type === 'CARDINALITY_SHORTAGE'));

  for (const c of before.conflicts) {
    store.resolveConflict(c.id, c.recommendedActions[0]);
  }
  assert.equal(store.getState().computed.conflictGate.unresolvedCount, 0);
});

test('Wave4: Capsule Lock makes locked section immutable until explicit unlock', () => {
  const store = createWorkbenchStore({ clientScope: 'jean-pacheco' });
  store.setSectionVariants('hero', [{ variantId: 'hero--variant-a-faithful' }]);
  store.lockSection('hero', { variantId: 'hero--variant-a-faithful', artifactHash: 'a'.repeat(64) });

  assert.throws(() => {
    store.selectVariant('hero', 'hero--variant-b-editorial');
  }, /SECTION_LOCKED_IMMUTABLE/);

  store.unlockSection('hero');
  store.selectVariant('hero', 'hero--variant-b-editorial');
  assert.equal(store.getState().sectionStudio.selectedVariantBySection.hero, 'hero--variant-b-editorial');
});

test('Wave4: Highlight Box and Workbench Shell compile cleanly with zero external CDNs', () => {
  const highlightPath = path.resolve(__dirname, '../src/workbench/inpage-highlight-box.js');
  const shellPath = path.resolve(__dirname, '../src/workbench/v4-workbench-shell.js');

  const highlightSrc = fs.readFileSync(highlightPath, 'utf8');
  const shellSrc = fs.readFileSync(shellPath, 'utf8');

  // Valida sintaxe JS pura sem executar
  new vm.Script(highlightSrc, { filename: 'inpage-highlight-box.js' });
  new vm.Script(shellSrc, { filename: 'v4-workbench-shell.js' });

  assert.ok(highlightSrc.includes('/__dna_live_select'));
  assert.ok(highlightSrc.includes('DNA_REFERENCE_CAPTURED'));
  assert.equal(/https?:\/\/cdn\./i.test(highlightSrc), false);
  assert.equal(/https?:\/\/cdn\./i.test(shellSrc), false);

  // Renderização SSR/string de todos os 5 modos sem lançar erro
  const store = createWorkbenchStore({ clientScope: 'test-client', brandName: 'Test Brand' });
  for (const m of WORKBENCH_MODES) {
    store.setMode(m.id);
    const html = renderModeBody(store.getState());
    assert.ok(html.includes(`data-mode-view="${m.id}"`));
  }
});

test('Wave4: real latency benchmark checks N0, exact selection and bounded MCP results', async () => {
  const report = await runBenchmark({ samples: 2 });
  assert.equal(report.metrics.n0Under200msBudget, true);
  assert.equal(report.status, 'pass');
  assert.ok(report.scenarios.some(s => s.expected === 'CONTEXT_BUDGET_EXCEEDED' && s.inputBytes > 150000));
  assert.ok(report.scenarios.some(s => s.expected === 'SECTION_AMBIGUOUS'));
  assert.ok(report.scenarios.some(s => s.expected === 'SECTION_NOT_FOUND'));
  assert.ok(report.scenarios.some(s => s.expected === 'ok'));
  assert.ok(report.scenarios.every(s => s.maxBytes < 6144 && s.p95Ms >= s.p50Ms && s.passed === s.samples));
});
