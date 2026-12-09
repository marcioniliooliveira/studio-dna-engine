'use strict';

const { z } = require('zod');

const text = z.string().regex(/\S/, 'A nonblank value is required');
const id = z.string().regex(/^[a-z][a-z0-9]*(?:[.-][a-z0-9]+)*$/).max(120);
const ids = z.array(id).refine(values => new Set(values).size === values.length, 'Duplicate references')
  .meta({ uniqueItems: true });
const hash = z.string().regex(/^sha256:[a-f0-9]{64}$/);
const relativeUnits = new Set(['%', 'em', 'rem', 'ch', 'ex', 'lh', 'rlh', 'vw', 'vh', 'vmin', 'vmax',
  'svw', 'svh', 'lvw', 'lvh', 'dvw', 'dvh', 'cqw', 'cqh', 'cqi', 'cqb', 'cqmin', 'cqmax']);

function issue(context, path, message) {
  context.addIssue({ code: 'custom', path, message });
}

const QualificationSchema = z.strictObject({
  status: z.enum(['observed', 'inferred', 'unknown', 'unsupported', 'not-applicable']),
  evidenceIds: ids,
  reason: text.optional()
}).superRefine((value, context) => {
  if (['observed', 'inferred', 'not-applicable'].includes(value.status) && !value.evidenceIds.length) {
    issue(context, ['evidenceIds'], 'This qualification requires evidence');
  }
  if (value.status !== 'observed' && !value.reason) issue(context, ['reason'], 'Explain the qualification reason');
});

const ScenarioSchema = z.strictObject({
  id,
  viewport: z.strictObject({ width: z.number().int().positive(), height: z.number().int().positive() }),
  inputs: z.array(z.enum(['pointer', 'keyboard', 'touch', 'none'])).min(1)
    .refine(values => new Set(values).size === values.length && !(values.includes('none') && values.length > 1),
      'Input modalities must be distinct and none must stand alone'),
  reducedMotion: z.boolean(),
  hover: z.boolean()
});

const MechanismEvidenceSchema = z.strictObject({
  id,
  sourceUri: text,
  sourceRevision: hash,
  scenarioId: id,
  method: text,
  observedAt: z.iso.datetime({ offset: true }),
  measurements: z.record(text, z.json()).refine(values => Object.keys(values).length > 0,
    'Evidence must contain measurements').meta({ minProperties: 1 })
});

const TargetSchema = z.strictObject({
  id,
  kind: z.enum(['dom', 'pseudo-element', 'svg', 'canvas', 'webgl', 'data']),
  locator: text,
  role: text,
  rootPath: z.array(z.strictObject({ kind: z.enum(['frame', 'shadow']), locator: text })).optional(),
  pseudoElement: z.string().regex(/^::\S+$/).optional()
}).superRefine((target, context) => {
  if ((target.kind === 'pseudo-element') !== Boolean(target.pseudoElement)) {
    issue(context, ['pseudoElement'], 'A pseudo-element target requires its pseudoElement identity');
  }
});

const DriverSchema = z.strictObject({
  id,
  kind: z.enum(['static', 'time', 'scroll', 'pointer', 'keyboard', 'gesture', 'state', 'data']),
  sourceTargetId: id.optional(),
  axis: z.enum(['x', 'y', 'z']).optional(),
  range: z.strictObject({ start: z.number(), end: z.number(), unit: text })
    .refine(range => range.end > range.start, 'The driver range must increase').optional()
});

const ParameterSchema = z.strictObject({
  id,
  targetId: id,
  driverId: id,
  property: text,
  unit: text.nullable(),
  coordinateSpace: z.enum(['element', 'parent', 'viewport', 'scroll-container', 'document', 'scene', 'data', 'none']),
  basis: z.strictObject({ targetId: id, dimension: text }).optional(),
  value: z.json(),
  qualification: QualificationSchema
}).superRefine((parameter, context) => {
  if (!['observed', 'inferred'].includes(parameter.qualification.status)) return;
  if (parameter.unit === null) issue(context, ['unit'], 'A measured or inferred parameter must identify its unit');
  if (relativeUnits.has(parameter.unit) && !parameter.basis) {
    issue(context, ['basis'], 'A relative unit requires an explicit basis target and dimension');
  }
});

const CheckSchema = z.strictObject({
  id,
  dimension: z.enum(['structure', 'typography', 'motion', 'interaction', 'media', 'surface', 'audio', 'accessibility', 'performance']),
  comparator: z.enum(['exact', 'graph', 'numeric', 'trajectory', 'perceptual', 'manual']),
  scenarioIds: ids.refine(values => values.length > 0, 'A check must identify its scenarios'),
  targetIds: ids.refine(values => values.length > 0, 'A check must identify its targets'),
  parameterIds: ids,
  required: z.boolean(),
  tolerance: z.strictObject({ value: z.number().nonnegative(), unit: text }).optional()
}).superRefine((check, context) => {
  const numeric = ['numeric', 'trajectory'].includes(check.comparator);
  if (numeric && !check.tolerance) {
    issue(context, ['tolerance'], 'A numeric comparison requires an explicit tolerance');
  }
  if (numeric && !check.parameterIds.length) issue(context, ['parameterIds'], 'A numeric comparison requires parameters');
});

const MechanismSchema = z.strictObject({
  id,
  kind: z.enum(['reference', 'target']),
  role: text,
  facets: z.array(z.enum(['structure', 'typography', 'motion', 'interaction', 'media', 'surface', 'audio'])).min(1)
    .refine(values => new Set(values).size === values.length, 'Duplicate facets'),
  criticality: z.enum(['P0', 'P1', 'optional']),
  scenarioIds: ids.refine(values => values.length > 0, 'A mechanism must identify its scenarios'),
  dependencies: ids,
  qualification: QualificationSchema,
  targets: z.array(TargetSchema),
  drivers: z.array(DriverSchema),
  parameters: z.array(ParameterSchema),
  states: z.array(z.strictObject({ id, values: z.record(id, z.json()) })),
  transitions: z.array(z.strictObject({
    id, from: id, to: id, driverId: id, input: text, parameterIds: ids,
    reversible: z.boolean(), interruptible: z.boolean(),
    timing: z.strictObject({ durationMs: z.number().nonnegative().optional(), delayMs: z.number().optional(),
      staggerMs: z.number().optional(), easing: text.optional() }).optional()
  })),
  relations: z.array(z.strictObject({
    fromTargetId: id, toTargetId: id,
    type: z.enum(['contains', 'overlaps', 'precedes', 'controls', 'masks', 'scrolls', 'synchronizes', 'depends-on'])
  })),
  checks: z.array(CheckSchema)
});

const MechanismDerivationSchema = z.strictObject({
  id,
  sourceMechanismId: id,
  targetMechanismId: id.nullable(),
  action: z.enum(['preserve', 'adapt', 'replace', 'omit', 'repair']),
  reason: text,
  expectedGain: text,
  evidenceIds: ids.refine(values => values.length > 0, 'A derivation requires evidence'),
  targetCheckIds: ids,
  decision: z.strictObject({
    status: z.enum(['proposed', 'approved', 'rejected']),
    actor: text.optional(),
    decidedAt: z.iso.datetime({ offset: true }).optional()
  }).superRefine((decision, context) => {
    if (decision.status !== 'proposed' && (!decision.actor || !decision.decidedAt)) {
      issue(context, [], 'A recorded decision requires actor and decidedAt');
    }
  })
});

function indexItems(items, context, path) {
  const entries = new Map();
  items.forEach((item, index) => {
    if (entries.has(item.id)) issue(context, [...path, index, 'id'], `Duplicate ID: ${item.id}`);
    entries.set(item.id, item);
  });
  return entries;
}

function reference(context, entries, value, path, label) {
  if (!entries.has(value)) issue(context, path, `Unknown ${label} reference: ${value}`);
}

function validateQualification(qualification, evidence, scenarioIds, context, path) {
  const coveredScenarios = new Set();
  qualification.evidenceIds.forEach((id, index) => {
    const item = evidence.get(id);
    reference(context, evidence, id, [...path, 'evidenceIds', index], 'evidence');
    if (item) coveredScenarios.add(item.scenarioId);
    if (item && !scenarioIds.includes(item.scenarioId)) {
      issue(context, [...path, 'evidenceIds', index], 'Evidence belongs to a different scenario');
    }
  });
  if (['observed', 'not-applicable'].includes(qualification.status)) {
    for (const scenarioId of scenarioIds) {
      if (!coveredScenarios.has(scenarioId)) issue(context, path, `Missing evidence for scenario: ${scenarioId}`);
    }
  }
}

function validateMechanism(mechanism, evidence, scenarios, context, path) {
  const targets = indexItems(mechanism.targets, context, [...path, 'targets']);
  const drivers = indexItems(mechanism.drivers, context, [...path, 'drivers']);
  const parameters = indexItems(mechanism.parameters, context, [...path, 'parameters']);
  const states = indexItems(mechanism.states, context, [...path, 'states']);
  indexItems(mechanism.transitions, context, [...path, 'transitions']);
  indexItems(mechanism.checks, context, [...path, 'checks']);
  mechanism.scenarioIds.forEach((id, i) => reference(context, scenarios, id, [...path, 'scenarioIds', i], 'scenario'));
  validateQualification(mechanism.qualification, evidence, mechanism.scenarioIds, context, [...path, 'qualification']);
  const observed = mechanism.qualification.status === 'observed';
  if (observed && (!targets.size || !drivers.size || !states.size || !mechanism.checks.length)) {
    issue(context, path, 'An observed mechanism requires targets, drivers, states and checks');
  }
  if (observed && mechanism.criticality === 'P0' && !mechanism.checks.some(check => check.required)) {
    issue(context, [...path, 'checks'], 'A P0 mechanism requires a required check');
  }
  mechanism.drivers.forEach((driver, i) => {
    if (driver.sourceTargetId) reference(context, targets, driver.sourceTargetId, [...path, 'drivers', i], 'driver source target');
    if (observed && driver.kind === 'scroll' && (!driver.sourceTargetId || !driver.axis || !driver.range)) {
      issue(context, [...path, 'drivers', i], 'An observed scroll driver requires source target, axis and range');
    }
  });
  mechanism.parameters.forEach((parameter, i) => {
    const location = [...path, 'parameters', i];
    reference(context, targets, parameter.targetId, [...location, 'targetId'], 'target');
    reference(context, drivers, parameter.driverId, [...location, 'driverId'], 'driver');
    if (parameter.basis) reference(context, targets, parameter.basis.targetId, [...location, 'basis'], 'basis target');
    validateQualification(parameter.qualification, evidence, mechanism.scenarioIds, context, [...location, 'qualification']);
    if (observed && parameter.qualification.status !== 'observed') {
      issue(context, location, 'An observed mechanism cannot contain an unobserved parameter');
    }
  });
  mechanism.states.forEach((state, i) => Object.keys(state.values).forEach(id =>
    reference(context, parameters, id, [...path, 'states', i, 'values', id], 'parameter')));
  mechanism.transitions.forEach((transition, i) => {
    const location = [...path, 'transitions', i];
    reference(context, states, transition.from, [...location, 'from'], 'state');
    reference(context, states, transition.to, [...location, 'to'], 'state');
    reference(context, drivers, transition.driverId, [...location, 'driverId'], 'driver');
    transition.parameterIds.forEach((id, j) => reference(context, parameters, id, [...location, 'parameterIds', j], 'parameter'));
  });
  mechanism.relations.forEach((relation, i) => {
    reference(context, targets, relation.fromTargetId, [...path, 'relations', i, 'fromTargetId'], 'target');
    reference(context, targets, relation.toTargetId, [...path, 'relations', i, 'toTargetId'], 'target');
  });
  mechanism.checks.forEach((check, i) => {
    const location = [...path, 'checks', i];
    check.scenarioIds.forEach((id, j) => {
      if (!mechanism.scenarioIds.includes(id)) issue(context, [...location, 'scenarioIds', j], 'Check scenario is outside the mechanism');
    });
    check.targetIds.forEach((id, j) => reference(context, targets, id, [...location, 'targetIds', j], 'target'));
    check.parameterIds.forEach((id, j) => reference(context, parameters, id, [...location, 'parameterIds', j], 'parameter'));
    if (['numeric', 'trajectory'].includes(check.comparator) && check.tolerance) {
      for (const id of check.parameterIds) {
        const parameter = parameters.get(id);
        if (parameter?.unit && parameter.unit !== check.tolerance.unit) {
          issue(context, [...location, 'tolerance', 'unit'], 'Tolerance unit must match the compared parameter unit');
        }
      }
    }
  });
}

function validateDependencies(mechanisms, context) {
  const visited = new Set();
  const active = new Set();
  function visit(id) {
    if (active.has(id)) {
      issue(context, ['mechanisms'], `Dependency cycle at ${id}`);
      return;
    }
    if (visited.has(id)) return;
    active.add(id);
    for (const dependency of mechanisms.get(id)?.dependencies ?? []) visit(dependency);
    active.delete(id);
    visited.add(id);
  }
  for (const id of mechanisms.keys()) visit(id);
}

const MechanismContractsSchema = z.strictObject({
  schemaVersion: z.literal('1.0.0'),
  scenarios: z.array(ScenarioSchema),
  evidence: z.array(MechanismEvidenceSchema),
  mechanisms: z.array(MechanismSchema),
  derivations: z.array(MechanismDerivationSchema)
}).superRefine((bundle, context) => {
  const scenarios = indexItems(bundle.scenarios, context, ['scenarios']);
  const evidence = indexItems(bundle.evidence, context, ['evidence']);
  const mechanisms = indexItems(bundle.mechanisms, context, ['mechanisms']);
  indexItems(bundle.derivations, context, ['derivations']);
  bundle.evidence.forEach((item, i) => reference(context, scenarios, item.scenarioId, ['evidence', i, 'scenarioId'], 'scenario'));
  bundle.mechanisms.forEach((mechanism, i) => {
    validateMechanism(mechanism, evidence, scenarios, context, ['mechanisms', i]);
    mechanism.dependencies.forEach((id, j) => reference(context, mechanisms, id, ['mechanisms', i, 'dependencies', j], 'mechanism'));
  });
  validateDependencies(mechanisms, context);
  bundle.derivations.forEach((derivation, i) => {
    const location = ['derivations', i];
    const source = mechanisms.get(derivation.sourceMechanismId);
    const target = mechanisms.get(derivation.targetMechanismId);
    if (source?.kind !== 'reference') issue(context, [...location, 'sourceMechanismId'], 'Derivation requires a reference mechanism');
    if (derivation.action === 'omit') {
      if (derivation.targetMechanismId !== null || derivation.targetCheckIds.length) {
        issue(context, location, 'An omit decision cannot declare a target or target checks');
      }
    } else {
      if (target?.kind !== 'target') issue(context, [...location, 'targetMechanismId'], 'Derivation requires a target mechanism');
      if (!derivation.targetCheckIds.length) issue(context, [...location, 'targetCheckIds'], 'A derivation requires target checks');
      const checks = new Map((target?.checks ?? []).map(check => [check.id, check]));
      derivation.targetCheckIds.forEach((id, j) => reference(context, checks, id, [...location, 'targetCheckIds', j], 'target check'));
    }
    derivation.evidenceIds.forEach((id, j) => reference(context, evidence, id, [...location, 'evidenceIds', j], 'evidence'));
  });
});

module.exports = { MechanismContractsSchema, MechanismEvidenceSchema, MechanismSchema, MechanismDerivationSchema };
