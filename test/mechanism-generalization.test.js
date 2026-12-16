'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ContextRouter } = require('../icm/_core/context-router');
const { STAGES } = require('../icm/_core/contracts');

test('ICM refuses client and specimen reads without an explicit active scope', () => {
  const router = new ContextRouter();
  for (const file of ['clientes/example/DNA.md', 'copias/example/site/index.html', 'design-vault/example/tokens.json']) {
    assert.equal(router.validateContextAccess(STAGES.STAGE_05_QUALITY_GATE, [file]).allowed, false, file);
  }
  assert.equal(router.validateContextAccess(STAGES.STAGE_01_REFERENCE_SELECTION, ['design-vault/INDEX.json']).allowed, true);
});

test('ICM build stage admits the named active client instead of a literal active-client folder', () => {
  assert.equal(new ContextRouter().validateContextAccess(STAGES.STAGE_04_BUILD_COMPILATION,
    ['clientes/example/site/index.html'], { activeClientSlug: 'example' }).allowed, true);
});

test('reference validation refuses incomplete matrices and identifies a lost checkpoint', () => {
  const { ReferenceValidationPlanSchema } = require('../icm/_core/reference-validation');
  const { compareRetention } = require('../src/quality/reference-validation');
  assert.equal(ReferenceValidationPlanSchema.safeParse({ schemaVersion: '1.0.0', references: [] }).success, false);
  assert.deepEqual(compareRetention({ steps: [{ value: 0 }, { value: 7 }] }, { steps: [{ value: 0 }] }).map(row => row.pointer), ['/steps/1']);
});

test('reference probes can link only to a matching scoped mechanism contract and check', () => {
  const { ReferenceValidationPlanSchema } = require('../icm/_core/reference-validation');
  const { fixturePlan } = require('./fixtures/reference-validation');
  const plan = fixturePlan('https://fixture.example');
  plan.references[0].mechanismContracts = {
    schemaVersion: '1.0.0', scenarios: [{ id: 'desktop', viewport: { width: 900, height: 650 }, inputs: ['pointer'], reducedMotion: false, hover: true }],
    evidence: [{ id: 'capture', sourceUri: 'https://fixture.example/', sourceRevision: `sha256:${'a'.repeat(64)}`,
      scenarioId: 'desktop', method: 'browser-observation', observedAt: '2026-12-11T12:00:00.000Z', measurements: { childCount: 3 } }],
    mechanisms: [{ id: 'main-structure', kind: 'reference', role: 'Main content structure', facets: ['structure'], criticality: 'P0',
      scenarioIds: ['desktop'], dependencies: [], qualification: { status: 'observed', evidenceIds: ['capture'] },
      targets: [{ id: 'main', kind: 'dom', locator: '#main', role: 'Main content' }], drivers: [{ id: 'static', kind: 'static' }],
      parameters: [], states: [{ id: 'present', values: {} }], transitions: [], relations: [],
      checks: [{ id: 'reading-order', dimension: 'structure', comparator: 'graph', scenarioIds: ['desktop'], targetIds: ['main'], parameterIds: [], required: true }] }],
    derivations: []
  };
  const structuralProbe = plan.references[0].scenarios[0].probes[0];
  structuralProbe.mechanismId = 'main-structure'; structuralProbe.checkId = 'reading-order';
  const linked = ReferenceValidationPlanSchema.safeParse(plan);
  assert.equal(linked.success, true, JSON.stringify(linked.error?.issues));
  const { buildTransferMatrix } = require('../src/quality/reference-validation');
  const runs = plan.references.flatMap(reference => reference.scenarios.map(scenario => ({ reference: reference.slug, scenarioId: scenario.id,
    retention: { status: 'pass' }, probes: scenario.probes.flatMap(probe => probe.steps.map(stepId => ({ id: probe.id, stepId,
      facet: probe.facet, status: 'pass' }))) })));
  const matrix = buildTransferMatrix(linked.data, runs);
  const linkedRow = matrix.coverage.scenarios.find(item => item.reference === plan.references[0].slug && item.scenarioId === 'desktop')
    .probes.find(item => item.probeId === 'structure' && item.stepId === 'initial');
  assert.equal(linkedRow.contractLink, 'linked');
  assert.equal(linkedRow.mechanismId, 'main-structure');
  assert.ok(!linkedRow.gaps.includes('MECHANISM_CONTRACT_UNLINKED'));
  structuralProbe.target = '#rail';
  assert.equal(ReferenceValidationPlanSchema.safeParse(plan).success, false);
});

test('global ScrollTrigger without an element stays losslessly JSON serializable', t => {
  const previous = global.window;
  t.after(() => { if (previous === undefined) delete global.window; else global.window = previous; });
  const trigger = { vars: {}, start: 0, end: 500 };
  global.window = { ScrollTrigger: { getAll: () => [trigger] } };
  const snapshot = require('../src/cdp/gsap-observation').readGsapSnapshot({ globalTimeline: { getChildren: () => [] } });
  assert.deepEqual(snapshot, JSON.parse(JSON.stringify(snapshot)));
  assert.equal(snapshot.scrollTriggers[0].triggerSelector, null);
  assert.equal(snapshot.scrollTriggers[0].triggerScope, 'document');
});

test('ICM scope checks follow Windows case folding and junction destinations', t => {
  const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'icm-scope-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'clientes', 'other'), { recursive: true });
  fs.symlinkSync(path.join(root, 'clientes', 'other'), path.join(root, 'shortcut'), process.platform === 'win32' ? 'junction' : 'dir');
  const router = new ContextRouter(root), options = { activeClientSlug: 'active' };
  assert.equal(router.validateContextAccess(STAGES.STAGE_05_QUALITY_GATE, ['shortcut/new.json'], options).allowed, false);
  if (process.platform === 'win32') assert.equal(router.validateContextAccess(STAGES.STAGE_05_QUALITY_GATE, ['CLIENTES/other/new.json'], options).allowed, false);
  if (process.platform === 'win32') assert.equal(router.validateContextAccess(STAGES.STAGE_05_QUALITY_GATE, ['Z:\\icm-absent-drive\\new.json'], options).allowed, false);
});

test('transfer cannot be inferred from a partial set of the required samples', () => {
  const { fixturePlan } = require('./fixtures/reference-validation');
  const { buildTransferMatrix } = require('../src/quality/reference-validation');
  const plan = fixturePlan('http://127.0.0.1');
  const runs = plan.references.flatMap(ref => ref.scenarios.map(scenario => ({ reference: ref.slug, scenarioId: scenario.id,
    retention: { status: 'pass' }, probes: [{ id: scenario.probes[0].id, stepId: scenario.probes[0].steps[0], facet: 'structure', status: 'pass' }], changes: [] })));
  assert.equal(buildTransferMatrix(plan, runs).transfer.find(rule => rule.rule === 'structure-capture-retention').status, 'unverified');
});

test('single-reference observation is allowed but never claims cross-reference transfer', () => {
  const { ReferenceValidationPlanSchema } = require('../icm/_core/reference-validation');
  const { fixturePlan } = require('./fixtures/reference-validation');
  const { buildTransferMatrix } = require('../src/quality/reference-validation');
  const input = fixturePlan('http://127.0.0.1');
  input.references = input.references.slice(0, 1);
  assert.equal(ReferenceValidationPlanSchema.safeParse(input).success, false);
  input.mode = 'single-reference-observation';
  const plan = ReferenceValidationPlanSchema.parse(input);
  const runs = plan.references.flatMap(reference => reference.scenarios.map(scenario => ({ reference: reference.slug, scenarioId: scenario.id,
    retention: { status: 'pass' }, probes: scenario.probes.flatMap(probe => probe.steps.map(stepId => ({ id: probe.id, stepId,
      facet: probe.facet, status: 'pass' }))), changes: [] })));
  const matrix = buildTransferMatrix(plan, runs);
  assert.equal(matrix.scope, 'single-reference-observation');
  assert.ok(matrix.facets.filter(facet => facet.references[0].required > 0).every(facet => facet.references[0].status === 'observed-in-sampled-domain'));
  assert.equal(matrix.facets.find(facet => facet.facet === 'media').references[0].status, 'not-evaluated');
  assert.ok(matrix.transfer.every(rule => rule.status === 'unverified'));
});

test('the Elyse observation profile scopes one source and preserves transfer as unverified', () => {
  const { elyseObservationPlan } = require('../scripts/reference-validation-plans');
  const { ReferenceValidationPlanSchema } = require('../icm/_core/reference-validation');
  const plan = ReferenceValidationPlanSchema.parse(elyseObservationPlan());
  assert.equal(plan.mode, 'single-reference-observation');
  assert.equal(plan.references.length, 1);
  assert.equal(plan.references[0].slug, 'elyse-residence-dev-webflow-io');
  assert.ok(plan.references[0].scenarios.some(scenario => scenario.touch));
  assert.ok(plan.references[0].scenarios.some(scenario => !scenario.touch));
});

test('GSAP animation targets retain identity without recursively expanding the engine graph', t => {
  const previous = global.window;
  t.after(() => { if (previous === undefined) delete global.window; else global.window = previous; });
  global.window = {};
  const timeline = { vars: {}, duration: () => 1, getChildren: () => [] };
  timeline.engine = { timeline };
  const tween = { vars: { progress: 1, ease: 'none' }, duration: () => 1, targets: () => [timeline] };
  const snapshot = require('../src/cdp/gsap-observation').readGsapSnapshot({ globalTimeline: { getChildren: () => [timeline, tween] } });
  const target = snapshot.tweens[0].targets[0];
  assert.equal(target.kind, 'animation-reference');
  assert.equal(target.id, snapshot.timelines[0].id);
  assert.equal(target.values, undefined);
  assert.ok(snapshot.gaps.some(gap => gap.code === 'animation-target-replay-unverified'));
});

test('translation probes report pixel error and reject drift or unqualified rotation', () => {
  const { compareProbeValue } = require('../src/quality/reference-validation');
  assert.deepEqual(compareProbeValue('matrix(1, 0, 0, 1, -1165.79, 0)', 'matrix(1, 0, 0, 1, -1165.77, 0)', 1).status, 'pass');
  assert.equal(compareProbeValue('matrix(1, 0, 0, 1, 0, 0)', 'matrix(1, 0, 0, 1, 2, 0)', 1).status, 'fail');
  assert.equal(compareProbeValue('matrix(1, 0, 0, 1, 0, 0)', 'matrix(0.9, 0, 0, 1, 0, 0)', 1).status, 'fail');
  assert.equal(compareProbeValue('matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,5,0,0,1)', 'matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,5.25,0,0,1)', 1).error, 0.25);
});

test('versioned L0 defaults require contract decisions instead of prescribing generic variation', () => {
  const { compileDnaIr } = require('../src/extractors/dna-ir-compiler');
  const { compileIngestionBrief } = require('../src/extractors/ingestion-brief');
  const dnaIr = compileDnaIr({ specimen: 'brief-boundary', mechanismContracts: {
    schemaVersion: '1.0.0', scenarios: [], evidence: [], mechanisms: [], derivations: [] } });
  const modern = compileIngestionBrief({ dnaIr });
  assert.doesNotMatch(modern, /OKLCH synthesis|mutation budget|overflow-x: clip|diverging structurally/);
  assert.match(modern, /G9|approval/);
  const legacy = compileDnaIr({ specimen: 'legacy-brief' });
  assert.match(compileIngestionBrief({ dnaIr: legacy }), /Recompose/);
});
