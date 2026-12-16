const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const os = require('os');


const {
  createCompositionSpec,
  runDeterministicTransmutation,
  computeHash
} = require('../src/pipeline/transmuter');
const {
  AntiSlopGate,
  GATE_MODES,
  DEFAULT_LAYOUT_MUTATION_THRESHOLD
} = require('../src/qa/anti-slop-gate');

const { applyBindingAdapters } = require('../src/pipeline/adapters/binding-adapters');

test('composition projections keep sparse slots, metadata, brand scope and CTA identity', () => {
  const slots = { NAV_CTA: 'Navigation', HERO_CTA: 'Hero', RESULTS_CARD_2_TITLE: 'Second', SERVICE_5_TITLE: 'Last' };
  const options = { refSlug: 'test', contentSlots: slots, brandSpec: { brandName: 'Local', meta: { title: 'Fixture' } } };
  const { createdAt, ...spec } = createCompositionSpec(options);
  const { createdAt: nextTime, ...again } = createCompositionSpec(options);
  assert.ok(createdAt && nextTime);
  assert.deepEqual(spec, again);
  assert.deepEqual(spec.slots, slots);
  assert.equal(spec.meta.title, 'Fixture');
  assert.equal(spec.brandName, 'Local');
  assert.equal(spec.options.enforceAntiSlop, true);
  assert.equal(spec.options.enforceBudget, true);
  assert.deepEqual(createCompositionSpec({ refSlug: 'other' }).slots, {});
  assert.doesNotMatch(JSON.stringify(spec), /scalex/i);
});

test('binding adapters keep sparse slot targets, escape text and ignore undeclared inputs', () => {
  const ids = ['NAV_CTA', 'HERO_CTA', 'RESULTS_CARD_1_TITLE', 'RESULTS_CARD_2_TITLE'];
  const dnaIr = { parameters: ids.map(id => ({ id, value: id })), bindings: ids.map(paramId =>
    ({ adapter: 'dom', paramId, target: '#hero [data-slot="' + paramId + '"]', property: 'textContent' })) };
  const result = applyBindingAdapters({ dnaIr, contentSlots: { NAV_CTA: 'Navigation', HERO_CTA: 'Hero',
    RESULTS_CARD_2_TITLE: '<img src=x onerror=alert(1)>', UNDECLARED: 'extra' } });
  assert.deepEqual(Object.fromEntries(result.domBindingsBySection.hero.map(item => [item.paramId, item.safeText])),
    { NAV_CTA: 'Navigation', HERO_CTA: 'Hero', RESULTS_CARD_1_TITLE: 'RESULTS_CARD_1_TITLE',
      RESULTS_CARD_2_TITLE: '&lt;img src=x onerror=alert(1)&gt;' });
});

test('legacy transmutation refuses repeated calls before reading or writing client files', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'transmuter-block-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const skeletonPath = path.join(root, 'skeleton.html');
  const outputPath = path.join(root, 'site', 'index.html');
  const compositionSpec = createCompositionSpec({ refSlug: 'fixture', contentSlots: { HERO_TITLE: 'Local' } });
  assert.throws(() => runDeterministicTransmutation({ skeletonPath, outputPath, compositionSpec }),
    { message: 'G9_MECHANISM_MIGRATION_REQUIRED:runDeterministicTransmutation' });
  fs.writeFileSync(skeletonPath, '<h1>{SLOT_HERO_TITLE}</h1>');
  const hash = computeHash(fs.readFileSync(skeletonPath));
  assert.throws(() => runDeterministicTransmutation({ skeletonPath, outputPath, compositionSpec, clientDir: root }),
    { message: 'G9_MECHANISM_MIGRATION_REQUIRED:runDeterministicTransmutation' });
  assert.deepEqual(fs.readdirSync(root), ['skeleton.html']);
  assert.equal(computeHash(fs.readFileSync(skeletonPath)), hash);
});

test('AntiSlopGate: blocks banned meta-language and placeholders', () => {
  const badHtml = '<html><body><h1>Chunk Cognitivo e Lorem Ipsum</h1></body></html>';
  const report = AntiSlopGate.audit({ htmlContent: badHtml });

  assert.equal(report.passed, false);
  assert.ok(report.violations.some(v => v.includes('Metalinguagem ou placeholder proibido')));
  assert.ok(report.stats.slopMatches >= 2);
});

test('AntiSlopGate: blocks original brand residuals', () => {
  const leakyHtml = '<html><body><h1>Bem-vindo à Elyse Residence</h1></body></html>';
  const report = AntiSlopGate.audit({
    htmlContent: leakyHtml,
    originalBrandKeywords: ['Elyse Residence', 'elyse-dev.com']
  });

  assert.equal(report.passed, false);
  assert.ok(report.violations.some(v => v.includes('Resíduo da marca original')));
  assert.equal(report.stats.residualMatches, 1);
});

test('AntiSlopGate: blocks unfilled slot placeholders', () => {
  const incompleteHtml = '<html><body><h1>{SLOT_HERO_TITLE}</h1></body></html>';
  const report = AntiSlopGate.audit({ htmlContent: incompleteHtml });

  assert.equal(report.passed, false);
  assert.ok(report.violations.some(v => v.includes('Variável de slot não preenchida')));
  assert.equal(report.stats.unfilledSlots, 1);
});

test('AntiSlopGate: blocks character budget violations (+/- 15%)', () => {
  const report = AntiSlopGate.audit({
    htmlContent: '<html><body><p>Conteúdo curto</p></body></html>',
    contentSlots: {
      DESCRIPTION: 'Texto muito curto' // 17 chars
    },
    referenceSlots: {
      DESCRIPTION: 'Este é um texto original bastante detalhado e extenso sobre o empreendimento que possui 100 caracteres.' // 106 chars
    },
    budgetTolerance: 0.15
  });

  assert.equal(report.passed, false);
  assert.ok(report.violations.some(v => v.includes('Character Budget Violation')));
  assert.equal(report.stats.budgetWarnings, 1);
});

test('AntiSlopGate: passes clean, well-budgeted content', () => {
  const cleanHtml = '<!DOCTYPE html><html><head><title>Alpha</title></head><body><h1>Empreendimento Exclusivo</h1></body></html>';
  const report = AntiSlopGate.audit({
    htmlContent: cleanHtml,
    contentSlots: {
      TITLE: 'Empreendimento Exclusivo' // 24 chars
    },
    referenceSlots: {
      TITLE: 'Residencial Panorâmico' // 22 chars (dentro de +/- 15%)
    },
    originalBrandKeywords: ['Elyse'],
    budgetTolerance: 0.15
  });

  assert.equal(report.passed, true);
  assert.equal(report.violations.length, 0);
});

// ============================================================================
// AntiSlopGate: Modos `clone` vs. `mutate` via budget dimensional
// ============================================================================

test('AntiSlopGate: enforces +/- 15% budget in clone mode when mutationBudget.layout <= 0.25', () => {
  assert.equal(DEFAULT_LAYOUT_MUTATION_THRESHOLD, 0.25);

  const report = AntiSlopGate.audit({
    htmlContent: '<!DOCTYPE html><html><body><p>Headline objetiva</p></body></html>',
    contentSlots: {
      DESCRIPTION: 'Headline objetiva'
    },
    referenceSlots: {
      DESCRIPTION: 'Este é um texto original bastante detalhado e extenso sobre o empreendimento que possui 100 caracteres.'
    },
    mutationBudget: { layout: 0.25, structure: 0.1 }
  });

  assert.equal(report.mode, GATE_MODES.CLONE);
  assert.equal(report.passed, false);
  assert.equal(report.stats.budgetBypassed, false);
  assert.equal(report.stats.budgetWarnings, 1);
});

test('AntiSlopGate: switches to mutate mode when mutationBudget.layout > 0.25 or mutation.budget.structure > 0.25 and allows divergent copy lengths', () => {
  const layoutMutate = AntiSlopGate.audit({
    htmlContent: '<!DOCTYPE html><html><body><p>Arquitetura autoral sob medida.</p></body></html>',
    contentSlots: {
      DESCRIPTION: 'Arquitetura autoral sob medida.'
    },
    referenceSlots: {
      DESCRIPTION: 'Este é um texto original bastante detalhado e extenso sobre o empreendimento que possui 100 caracteres.'
    },
    mutationBudget: { layout: 0.55 }
  });

  assert.equal(layoutMutate.mode, GATE_MODES.MUTATE);
  assert.equal(layoutMutate.passed, true);
  assert.equal(layoutMutate.violations.length, 0);
  assert.equal(layoutMutate.stats.budgetBypassed, true);
  assert.equal(layoutMutate.stats.budgetWarnings, 0);
  assert.equal(layoutMutate.stats.budgetDivergences, 1);

  const structureMutate = AntiSlopGate.audit({
    htmlContent: '<!DOCTYPE html><html><body><p>Nova narrativa concisa.</p></body></html>',
    contentSlots: {
      DESCRIPTION: 'Nova narrativa concisa.'
    },
    referenceSlots: {
      DESCRIPTION: 'Este é um texto original bastante detalhado e extenso sobre o empreendimento que possui 100 caracteres.'
    },
    mutation: {
      mutationId: 'mut-002',
      budget: { layout: 0.2, structure: 0.6 }
    }
  });

  assert.equal(structureMutate.mode, GATE_MODES.MUTATE);
  assert.equal(structureMutate.passed, true);
  assert.equal(structureMutate.stats.budgetBypassed, true);
  assert.equal(structureMutate.stats.budgetDivergences, 1);
});

test('AntiSlopGate: respects explicit mode override (clone or mutate) and fails closed on invalid mode/budget', () => {
  const forcedClone = AntiSlopGate.audit({
    htmlContent: '<!DOCTYPE html><html><body><p>Curto demais</p></body></html>',
    contentSlots: { DESCRIPTION: 'Curto demais' },
    referenceSlots: {
      DESCRIPTION: 'Este é um texto original bastante detalhado e extenso sobre o empreendimento que possui 100 caracteres.'
    },
    mode: 'clone',
    mutationBudget: { layout: 0.9 }
  });
  assert.equal(forcedClone.mode, GATE_MODES.CLONE);
  assert.equal(forcedClone.passed, false);
  assert.equal(forcedClone.stats.budgetWarnings, 1);

  const forcedMutate = AntiSlopGate.audit({
    htmlContent: '<!DOCTYPE html><html><body><p>Curto demais</p></body></html>',
    contentSlots: { DESCRIPTION: 'Curto demais' },
    referenceSlots: {
      DESCRIPTION: 'Este é um texto original bastante detalhado e extenso sobre o empreendimento que possui 100 caracteres.'
    },
    mode: 'mutate',
    mutationBudget: { layout: 0.0 }
  });
  assert.equal(forcedMutate.mode, GATE_MODES.MUTATE);
  assert.equal(forcedMutate.passed, true);

  const invalidMode = AntiSlopGate.audit({
    htmlContent: '<!DOCTYPE html><html><body><p>Ok</p></body></html>',
    mode: 'creative'
  });
  assert.equal(invalidMode.passed, false);
  assert.match(invalidMode.violations[0], /Modo inválido/i);

  const invalidBudget = AntiSlopGate.audit({
    htmlContent: '<!DOCTYPE html><html><body><p>Ok</p></body></html>',
    mutationBudget: { layout: 1.5 }
  });
  assert.equal(invalidBudget.passed, false);
  assert.match(invalidBudget.violations[0], /Orçamento de mutação inválido/i);
});

test('AntiSlopGate: still blocks slop, brand residuals, unfilled slots and empty declared slots in mutate mode', () => {
  const badMutate = AntiSlopGate.audit({
    htmlContent: '<!DOCTYPE html><html><body><h1>Lorem Ipsum na Elyse Residence {SLOT_CTA}</h1></body></html>',
    contentSlots: {
      HERO_TITLE: '   ',
      DESCRIPTION: 'Texto livre em modo mutate.'
    },
    referenceSlots: {
      DESCRIPTION: 'Este é um texto original bastante detalhado e extenso sobre o empreendimento que possui 100 caracteres.'
    },
    originalBrandKeywords: ['Elyse Residence'],
    mutationBudget: { layout: 0.8 }
  });

  assert.equal(badMutate.mode, GATE_MODES.MUTATE);
  assert.equal(badMutate.passed, false);
  assert.ok(badMutate.stats.slopMatches >= 1);
  assert.equal(badMutate.stats.residualMatches, 1);
  assert.ok(badMutate.stats.unfilledSlots >= 2);
  assert.equal(badMutate.stats.budgetWarnings, 0);
  assert.ok(badMutate.violations.some(v => v.includes('[Empty Slot]')));
});
