'use strict';

const { compileAndWriteDnaIr } = require('../../src/extractors/dna-ir-compiler');
const { loadCompilerContext } = require('../../src/pipeline/compiler-context');

function directionFixture(directory, { report, scope = 'direction-fixture', font = 32 } = {}) {
  const observed = { status: 'observed', evidenceIds: ['measurement'] };
  const targets = report?.inventory.map((node, index) => ({ id: `node-${index}`, kind: 'dom',
    locator: node.selector, rootPath: node.rootPath ?? [], role: node.role ?? 'Observed element' })) ??
    [{ id: 'title', kind: 'dom', locator: '#title', role: 'Primary heading' }];
  const targetId = targets.find(target => target.locator === '#title')?.id ?? targets[0].id;
  const contracts = { schemaVersion: '1.0.0',
    scenarios: [{ id: 'desktop', viewport: { width: 900, height: 600 }, inputs: ['pointer', 'keyboard'], reducedMotion: false, hover: true }],
    evidence: [{ id: 'measurement', sourceUri: report?.snapshots[0]?.sourceUrl ?? 'https://fixture.example/',
      sourceRevision: report ? require('../../src/shared/canonical-json').hashCanonical(report) : `sha256:${'a'.repeat(64)}`,
      scenarioId: 'desktop', observedAt: report?.snapshots[0]?.observedAt ?? '2026-12-08T12:00:00Z',
      method: 'fixture-computed-values', measurements: { font, allowed: false } }],
    mechanisms: [{ id: 'heading', kind: 'reference', role: 'Reading hierarchy and its semantic state',
      facets: ['structure', 'typography', 'interaction'], criticality: 'P0', scenarioIds: ['desktop'], dependencies: [], qualification: observed,
      targets, drivers: [{ id: 'flow', kind: 'static' }],
      parameters: [
        { id: 'font', targetId, driverId: 'flow', property: 'font-size', unit: 'px', coordinateSpace: 'element', value: font, qualification: observed },
        { id: 'allowed', targetId, driverId: 'flow', property: 'allowed', unit: 'boolean', coordinateSpace: 'none', value: false, qualification: observed },
        { id: 'order', targetId, driverId: 'flow', property: 'reading-order', unit: 'graph', coordinateSpace: 'document', value: targets.map(target => target.id), qualification: observed }
      ], states: [{ id: 'visible', values: { font, allowed: false, order: targets.map(target => target.id) } }], transitions: [], relations: [],
      checks: [
        { id: 'font-check', dimension: 'typography', comparator: 'numeric', scenarioIds: ['desktop'], targetIds: [targetId], parameterIds: ['font'], required: true, tolerance: { value: 1, unit: 'px' } },
        { id: 'state-check', dimension: 'interaction', comparator: 'exact', scenarioIds: ['desktop'], targetIds: [targetId], parameterIds: ['allowed'], required: true },
        { id: 'order-check', dimension: 'structure', comparator: 'graph', scenarioIds: ['desktop'], targetIds: [targetId], parameterIds: ['order'], required: true }
      ] }], derivations: [] };
  const compiled = compileAndWriteDnaIr({ specimen: 'global-direction-reference', mechanismContracts: contracts,
    ...(report ? { uiUxData: { mechanismCapture: report } } : {}) }, require('node:path').join(directory, 'dna-ir.json'));
  // Fixture-only compiler bindings. No client artifact or Vault specimen is read.
  compiled.dnaIr.parameters.push(
    { id: 'type.heading.size', category: 'typography', type: 'LengthClamp', value: `${font}px`, mutability: 'mutable', confidence: 1 },
    { id: 'interaction.allowed', category: 'interaction', type: 'Boolean', value: false, mutability: 'invariant', confidence: 1 });
  compiled.dnaIr.bindings.push({ paramId: 'type.heading.size', adapter: 'css', target: 'h1', property: 'font-size' });
  const { writeDnaIrL1 } = require('../../src/pipeline/compiler-context');
  const stored = writeDnaIrL1(compiled.dnaIr, directory);
  const compilerContext = loadCompilerContext({ rootDir: directory, l1Ref: stored.l1Ref });
  const origin = parameter => ({ kind: 'l1', pointer: `/mechanismContracts/mechanisms/0/parameters/${parameter}/value` });
  const brief = { objective: 'Preserve the reading hierarchy with original project content.',
    fontRange: [font - 4, font + 8], brandSpec: { brandName: 'Fixture own content' } };
  const mechanisms = [{ mechanismId: 'heading', disposition: 'adapt', targetRole: 'primary-heading',
    intent: 'Keep the semantic order while calibrating title size for the new content.',
    expectedGain: 'Improve reading with the actual title.', risk: 'Line wrapping can alter the reveal cadence.',
    acceptance: 'Compare reading order, heading measure and semantic state at the declared scenarios.',
    p0: [
      { id: 'semantic-state', parameterId: 'allowed', value: false, unit: 'boolean', origin: origin(1), checkId: 'state-check',
        intent: 'Preserve the semantic baseline.', compilerBinding: { paramId: 'interaction.allowed', encoding: 'json' } },
      { id: 'reading-order', parameterId: 'order', value: targets.map(target => target.id), unit: 'graph', origin: origin(2), checkId: 'order-check',
        intent: 'Keep the structural reading order.', compilerBinding: null }
    ],
    p1: [{ id: 'heading-size', parameterId: 'font', min: font - 4, max: font + 8, unit: 'px',
      origin: { kind: 'brief', pointer: '/fontRange' }, checkId: 'font-check',
      intent: 'Calibrate the heading for the project text.', expectedGain: 'Keep a clear hierarchy.',
      risk: 'Text wraps differently.', dependencies: [], compilerBinding: { paramId: 'type.heading.size', encoding: 'css-value' } }] }];
  const contentMap = [{ id: 'headline', mechanismIds: ['heading'], sourceTargetIds: [targetId],
    targetSlot: 'HERO_TITLE', kind: 'text', intent: 'Primary message of this project.',
    cardinality: { min: 1, max: 1 }, reusePolicy: 'forbid',
    items: [{ kind: 'text', clientScope: scope, availability: 'available', value: 'Conteúdo próprio do projeto' }] }];
  return { compilerContext, clientScope: scope, brief, thesis: 'Reading hierarchy calibrated to project evidence.', mechanisms, contentMap,
    proposal: { id: 'reading', hypothesis: 'A slightly larger heading improves the reading sequence.',
      values: { 'heading/heading-size': { value: font + 4, unit: 'px' } } } };
}

module.exports = { directionFixture };
