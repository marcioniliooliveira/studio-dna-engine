'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Ajv = require('ajv');
const { z } = require('zod');
const contracts = require('../icm/_core/contracts');
const { compileDnaIr, computeDnaIrHash } = require('../src/extractors/dna-ir-compiler');

function qualification(status = 'observed') {
  return { status, evidenceIds: ['capture'], ...(status === 'unknown' ? { reason: 'The intermediate state is missing.' } : {}) };
}

function mechanism(id, kind) {
  return {
    id, kind, role: 'Primary text entering the reading sequence', facets: ['typography', 'motion'],
    criticality: 'P0', scenarioIds: ['desktop'], dependencies: [], qualification: qualification(),
    targets: [{ id: 'title', kind: 'dom', locator: 'h1', role: 'Primary heading' }],
    drivers: [{ id: 'entrance', kind: 'time', range: { start: 0, end: 800, unit: 'ms' } }],
    parameters: [{ id: 'travel', targetId: 'title', driverId: 'entrance', property: 'translateY',
      unit: '%', coordinateSpace: 'element', basis: { targetId: 'title', dimension: 'height' },
      value: { from: 100, to: 0 }, qualification: qualification() }],
    states: [{ id: 'hidden', values: { travel: 100 } }, { id: 'visible', values: { travel: 0 } }],
    transitions: [{ id: 'reveal', from: 'hidden', to: 'visible', driverId: 'entrance', input: 'ready',
      parameterIds: ['travel'], reversible: false, interruptible: true,
      timing: { durationMs: 800, delayMs: 0, staggerMs: 70, easing: 'linear' } }],
    relations: [],
    checks: [{ id: 'trajectory', dimension: 'motion', comparator: 'trajectory', scenarioIds: ['desktop'],
      targetIds: ['title'], parameterIds: ['travel'], required: true, tolerance: { value: 1, unit: '%' } }]
  };
}

function bundle() {
  return {
    schemaVersion: '1.0.0',
    scenarios: [{ id: 'desktop', viewport: { width: 1200, height: 800 }, inputs: ['keyboard', 'pointer'],
      reducedMotion: false, hover: true }],
    evidence: [{ id: 'capture', sourceUri: 'https://fixture.example/', sourceRevision: `sha256:${'a'.repeat(64)}`,
      scenarioId: 'desktop', method: 'runtime', observedAt: '2026-12-08T12:00:00.000Z',
      measurements: { travel: [100, 50, 0], focusRestored: false } }],
    mechanisms: [mechanism('reference.reveal', 'reference'), mechanism('client.reveal', 'target')],
    derivations: [{ id: 'own-heading', sourceMechanismId: 'reference.reveal', targetMechanismId: 'client.reveal',
      action: 'preserve', reason: 'Keep the measured reading sequence with the client text.',
      expectedGain: 'Retain a legible entrance with the client identity.', evidenceIds: ['capture'],
      targetCheckIds: ['trajectory'], decision: { status: 'proposed' } }]
  };
}

function withContracts(value = bundle()) {
  return { ...compileDnaIr({ specimen: 'mechanism-fixture' }), mechanismContracts: value };
}

function reject(change, pattern) {
  const value = bundle();
  change(value);
  const result = contracts.validateDnaIr(withContracts(value));
  assert.equal(result.valid, false, 'The normal DNA-IR validator must reject the malformed extension');
  if (pattern) assert.match(result.error, pattern);
}

test('legacy DNA-IR remains valid, unmodified and explicitly unqualified for mechanism coverage', () => {
  const dna = compileDnaIr({ specimen: 'legacy-fixture' });
  const before = JSON.stringify(dna);
  const hash = computeDnaIrHash(dna);
  assert.deepEqual(contracts.validateDnaIr(dna), { valid: true });
  assert.deepEqual(contracts.getDnaIrMechanismCoverage(dna), {
    status: 'legacy', mechanisms: 0, evidence: 0, unresolvedMechanismIds: [], pendingDerivationIds: []
  });
  assert.equal(JSON.stringify(dna), before);
  assert.equal(computeDnaIrHash(dna), hash);
});

test('the ordinary DNA-IR entry point rejects invalid mechanism contracts and unsupported versions', () => {
  assert.equal(contracts.validateDnaIr(withContracts({ schemaVersion: '1.0.0' })).valid, false);
  reject(value => { value.schemaVersion = '9.0.0'; });
  reject(value => { value.mechanisms[0].unexpected = 'must not be silently stripped'; });
});

test('typed contracts preserve evidence, units, states and derivation through a JSON round trip', () => {
  const value = withContracts();
  const before = JSON.stringify(value);
  assert.deepEqual(contracts.validateDnaIr(value), { valid: true });
  assert.deepEqual(contracts.MechanismContractsSchema.parse(value.mechanismContracts), bundle());
  assert.deepEqual(contracts.validateMechanismContracts(JSON.parse(before).mechanismContracts), { valid: true });
  assert.equal(JSON.stringify(value), before);
  assert.deepEqual(contracts.getDnaIrMechanismCoverage(value), {
    status: 'documented', mechanisms: 2, evidence: 1, unresolvedMechanismIds: [], pendingDerivationIds: ['own-heading']
  });
  value.mechanismContracts.mechanisms[0].transitions[0].timing.staggerMs = -70;
  assert.equal(contracts.validateDnaIr(value).valid, true);
});

test('observed relative motion must identify its unit and reference dimension', () => {
  reject(value => { delete value.mechanisms[0].parameters[0].basis; }, /basis/i);
  reject(value => { value.mechanisms[0].parameters[0].unit = null; }, /unit/i);
  reject(value => { value.mechanisms[0].parameters[0].basis.targetId = 'missing'; }, /target/i);
});

test('observed claims require measurements and evidence from the mechanism scenario', () => {
  reject(value => { value.mechanisms[0].qualification.evidenceIds = []; }, /evidence/i);
  reject(value => { value.evidence[0].measurements = {}; }, /measurement/i);
  reject(value => { value.evidence[0].sourceRevision = 'unversioned'; });
  reject(value => { value.mechanisms[0].parameters[0].qualification = qualification('unknown'); }, /observed/i);
  reject(value => {
    value.scenarios.push({ ...value.scenarios[0], id: 'mobile' });
    value.evidence[0].scenarioId = 'mobile';
  }, /scenario/i);
  reject(value => {
    value.scenarios.push({ ...value.scenarios[0], id: 'mobile' });
    value.mechanisms[0].scenarioIds.push('mobile');
  }, /scenario/i);
});

test('duplicate IDs, dangling references and cyclic dependencies are rejected', () => {
  reject(value => { value.evidence.push(structuredClone(value.evidence[0])); }, /duplicate/i);
  reject(value => { value.mechanisms[0].qualification.evidenceIds = ['missing']; }, /evidence/i);
  reject(value => { value.mechanisms[0].parameters[0].driverId = 'missing'; }, /driver/i);
  reject(value => { value.mechanisms[0].states[0].values = { missing: 0 }; }, /parameter/i);
  reject(value => { value.mechanisms[0].transitions[0].to = 'missing'; }, /state/i);
  reject(value => {
    value.mechanisms[0].dependencies = ['client.reveal'];
    value.mechanisms[1].dependencies = ['reference.reveal'];
  }, /cycle/i);
});

test('unknown observations remain representable and cannot become documented coverage', () => {
  const value = bundle();
  value.mechanisms[0].qualification = qualification('unknown');
  value.mechanisms[0].parameters[0].qualification = qualification('unknown');
  value.mechanisms[0].parameters[0].unit = null;
  value.mechanisms[0].parameters[0].value = null;
  delete value.mechanisms[0].parameters[0].basis;
  assert.equal(contracts.validateDnaIr(withContracts(value)).valid, true);
  assert.equal(contracts.getDnaIrMechanismCoverage(withContracts(value)).status, 'partial');
  assert.deepEqual(contracts.getDnaIrMechanismCoverage(withContracts(value)).unresolvedMechanismIds, ['reference.reveal']);
  reject(input => { input.mechanisms[0].qualification = { status: 'unsupported', evidenceIds: [] }; }, /reason/i);
  const omitted = bundle();
  omitted.mechanisms[0].qualification = { status: 'not-applicable', evidenceIds: ['capture'], reason: 'No matching source nodes.' };
  assert.deepEqual(contracts.getDnaIrMechanismCoverage(withContracts(omitted)).unresolvedMechanismIds, []);
});

test('derivation distinguishes source and target, omission and a recorded human decision', () => {
  reject(value => { value.derivations[0].sourceMechanismId = 'client.reveal'; }, /reference/i);
  reject(value => { value.derivations[0].targetMechanismId = null; }, /target/i);
  reject(value => { value.derivations[0].action = 'omit'; }, /omit/i);
  reject(value => { value.derivations[0].targetCheckIds = ['missing']; }, /check/i);
  reject(value => { value.derivations[0].decision.status = 'approved'; }, /actor|decided/i);
  const value = bundle();
  value.derivations[0].decision = { status: 'approved', actor: 'reviewer', decidedAt: '2026-12-08T13:00:00.000Z' };
  assert.equal(contracts.validateDnaIr(withContracts(value)).valid, true);
  assert.deepEqual(contracts.getDnaIrMechanismCoverage(withContracts(value)).pendingDerivationIds, []);
});

test('numeric comparators require an explicit tolerance and scroll drivers declare their coordinate range', () => {
  reject(value => { delete value.mechanisms[0].checks[0].tolerance; }, /tolerance/i);
  reject(value => { value.mechanisms[0].checks[0].tolerance.value = -1; });
  reject(value => { value.mechanisms[0].drivers[0].kind = 'scroll'; }, /scroll/i);
  reject(value => { value.mechanisms[0].parameters[0].value = Infinity; });
  reject(value => { value.mechanisms[0].checks[0].parameterIds = []; }, /parameter/i);
  reject(value => { value.mechanisms[0].checks[0].tolerance.unit = 'px'; }, /unit/i);
  reject(value => { value.mechanisms[0].checks[0].required = false; }, /required/i);
});

test('static structure contracts do not require motion and an empty bundle carries no qualification', () => {
  const value = bundle();
  value.derivations = [];
  value.mechanisms = [mechanism('document.structure', 'reference')];
  const structure = value.mechanisms[0];
  structure.facets = ['structure'];
  structure.drivers = [{ id: 'flow', kind: 'static' }];
  structure.parameters = [];
  structure.states = [{ id: 'visible', values: {} }];
  structure.transitions = [];
  structure.checks = [{ id: 'reading-order', dimension: 'structure', comparator: 'graph',
    scenarioIds: ['desktop'], targetIds: ['title'], parameterIds: [], required: true }];
  assert.equal(contracts.validateDnaIr(withContracts(value)).valid, true);
  assert.equal(contracts.getDnaIrMechanismCoverage(withContracts(value)).status, 'documented');
  value.mechanisms = [];
  value.scenarios = [];
  value.evidence = [];
  assert.equal(contracts.getDnaIrMechanismCoverage(withContracts(value)).status, 'unqualified');
});

test('pseudo-elements and non-DOM data targets keep their identity and unknowns keep their reasons', () => {
  const value = bundle();
  value.mechanisms[0].targets[0] = { id: 'title', kind: 'pseudo-element', locator: 'h1',
    pseudoElement: '::before', role: 'Heading mask', rootPath: [{ kind: 'shadow', locator: 'heading-shell' }] };
  value.mechanisms[1].targets.push({ id: 'mask-progress', kind: 'data', locator: 'mask.progress', role: 'Progress values' });
  assert.equal(contracts.validateDnaIr(withContracts(value)).valid, true);
  const parsed = contracts.MechanismContractsSchema.parse(value);
  assert.equal(parsed.mechanisms[0].targets[0].pseudoElement, '::before');
  assert.equal(parsed.mechanisms[1].targets[1].kind, 'data');
  delete value.mechanisms[0].targets[0].pseudoElement;
  assert.equal(contracts.validateDnaIr(withContracts(value)).valid, false);
});

test('the wire JSON schema is generated from the same typed extension and accepts legacy DNA-IR', () => {
  const core = path.join(__dirname, '../icm/_core');
  const wire = JSON.parse(fs.readFileSync(path.join(core, 'mechanism-contracts.schema.json'), 'utf8'));
  const generated = z.toJSONSchema(contracts.MechanismContractsSchema, { target: 'draft-7' });
  assert.deepEqual(wire, { ...generated, $id: 'urn:studio-dna:mechanism-contracts:1', title: 'Mechanism contracts v1' });
  const ajv = new Ajv({ strict: false });
  ajv.addFormat('date-time', input => z.iso.datetime({ offset: true }).safeParse(input).success);
  const dnaWire = JSON.parse(fs.readFileSync(path.join(core, 'dna-ir.schema.json'), 'utf8'));
  assert.deepEqual(dnaWire.properties.mechanismContracts, wire);
  const validate = ajv.compile(dnaWire);
  assert.equal(validate(compileDnaIr({ specimen: 'wire-legacy' })), true);
  assert.equal(validate(withContracts()), true, JSON.stringify(validate.errors));
  assert.equal(validate(withContracts({ schemaVersion: '1.0.0' })), false);
  const sharedRegistry = new Ajv({ strict: false });
  sharedRegistry.addFormat('date-time', input => z.iso.datetime({ offset: true }).safeParse(input).success);
  sharedRegistry.addSchema(wire);
  const sharedValidate = sharedRegistry.compile(JSON.parse(fs.readFileSync(path.join(core, 'dna-ir.schema.json'), 'utf8')));
  assert.equal(sharedValidate(withContracts()), true);
});
