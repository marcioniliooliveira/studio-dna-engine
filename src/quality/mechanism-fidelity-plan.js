'use strict';

const { resolveMechanismProposal } = require('../design/mechanism-art-direction');
const { VerificationDescriptorSchema, VerificationPlanSchema } = require('../../icm/_core/mechanism-fidelity');
const { hashCanonical } = require('../shared/canonical-json');

function pointer(value, location = '') {
  if (location === '') return value;
  if (!location.startsWith('/')) throw new Error(`FIDELITY_INVALID_POINTER:${location}`);
  for (const part of location.slice(1).split('/').map(item => item.replace(/~1/g, '/').replace(/~0/g, '~'))) {
    if (value === null || typeof value !== 'object' || !Object.hasOwn(value, part)) throw new Error(`FIDELITY_MISSING_VALUE:${location}`);
    value = value[part];
  }
  return value;
}

const dimensions = { structure: 'G5', media: 'G5', typography: 'G6', surface: 'G6', motion: 'G7', interaction: 'G7', accessibility: 'G8', performance: 'G8', audio: 'G8' };
const observationUnits = { count: 'count', children: 'ids', 'animation-count': 'count', 'animation-frames': 'keyframes', relation: 'boolean',
  focus: 'boolean', visible: 'boolean', resource: 'boolean', text: 'text', font: 'font', lines: 'lines', scroll: 'px', rect: 'px', contrast: 'Lc' };

function createVerificationPlan(review) {
  const authorization = resolveMechanismProposal(review);
  const { direction, compilerContext } = review;
  const contracts = compilerContext.mechanismContracts;
  const gaps = [], obligations = [], exclusions = direction.exclusions.map(exclusion => ({ ...exclusion, disposition: 'capture-exclusion', status: 'not-applicable', revision: direction.revision }));
  const gap = (code, detail, gate = 'G4', status = 'insufficient-evidence') => gaps.push({ code, detail, gate, status });
  let descriptor = null;
  if (!direction.brief.baseVerification) gap('VERIFICATION_DESCRIPTOR_MISSING', 'Approved brief has no executable verification descriptor.');
  else descriptor = VerificationDescriptorSchema.parse(direction.brief.baseVerification);
  const scenarioIds = new Set(contracts.scenarios.map(scenario => scenario.id));
  for (const scenario of descriptor?.scenarios ?? []) {
    if (!scenarioIds.has(scenario.id)) gap('UNKNOWN_SCENARIO', scenario.id);
    if (new Set(scenario.steps.map(step => step.id)).size !== scenario.steps.length) gap('DUPLICATE_STEP', scenario.id);
  }
  if (descriptor && new Set(descriptor.scenarios.map(scenario => scenario.id)).size !== descriptor.scenarios.length) gap('DUPLICATE_SCENARIO', 'Scenario IDs must be unique.');
  if (descriptor && new Set(descriptor.probes.map(probe => probe.id)).size !== descriptor.probes.length) gap('DUPLICATE_PROBE', 'Probe IDs must be unique.');
  for (const decision of direction.mechanisms) {
    const mechanismIndex = contracts.mechanisms.findIndex(item => item.id === decision.mechanismId);
    const mechanism = contracts.mechanisms[mechanismIndex];
    if (decision.disposition === 'omit') {
      exclusions.push({ mechanismId: mechanism.id, disposition: 'omit', reason: decision.intent, status: 'not-applicable', revision: direction.revision });
      continue;
    }
    for (const dependency of mechanism.dependencies) {
      if (direction.mechanisms.find(item => item.mechanismId === dependency)?.disposition === 'omit') gap('DEPENDENCY_OMITTED', `${mechanism.id} requires ${dependency}`);
    }
    for (const rule of [...decision.p0, ...decision.p1]) {
      const key = `${mechanism.id}/${rule.id}`;
      const checkIndex = mechanism.checks.findIndex(item => item.id === rule.checkId);
      const check = mechanism.checks[checkIndex];
      const parameter = mechanism.parameters.find(item => item.id === rule.parameterId);
      const driver = parameter ? mechanism.drivers.find(item => item.id === parameter.driverId) : null;
      const expected = Object.hasOwn(authorization.values, key) ? authorization.values[key].value : rule.value;
      for (const scenarioId of check.scenarioIds) {
        const obligation = { id: `${key}@${scenarioId}`, rule: key, mechanismId: mechanism.id, checkId: check.id,
          parameterId: rule.parameterId, sourcePointer: `/mechanismContracts/mechanisms/${mechanismIndex}/checks/${checkIndex}`,
          origin: rule.origin, gate: dimensions[check.dimension], comparator: check.comparator,
          tolerance: check.tolerance?.value ?? 0, unit: rule.unit, scenarioId, expected, targetIds: check.targetIds,
          driver: driver ?? null, status: 'not-evaluated' };
        obligations.push(obligation);
        if (check.targetIds.some(id => { const target = mechanism.targets.find(item => item.id === id);
          return target?.rootPath?.length || !['dom', 'pseudo-element', 'svg', 'data'].includes(target?.kind); })) {
          gap('TARGET_SURFACE_UNSUPPORTED', obligation.id, obligation.gate, 'unsupported');
        }
        if (['manual', 'perceptual'].includes(check.comparator) || check.dimension === 'audio') {
          gap('OBSERVER_UNSUPPORTED', obligation.id, obligation.gate, 'unsupported');
        }
        const scenario = descriptor?.scenarios.find(item => item.id === scenarioId);
        const probes = descriptor?.probes.filter(probe => probe.rule === key && probe.samples.some(sample => sample.scenarioId === scenarioId)) ?? [];
        if (!scenario || !probes.length) gap('REQUIRED_SCENARIO_OR_PROBE_MISSING', obligation.id, obligation.gate);
        for (const probe of probes) {
          if (probe.unit !== (observationUnits[probe.kind] ?? rule.unit)) gap('OBSERVER_UNIT_MISMATCH', probe.id, obligation.gate);
          if (new Set(probe.samples.map(sample => `${sample.scenarioId}/${sample.stepId}`)).size !== probe.samples.length) gap('DUPLICATE_SAMPLE', probe.id, obligation.gate);
          for (const sample of probe.samples.filter(item => item.scenarioId === scenarioId)) {
            if (!scenario?.steps.some(step => step.id === sample.stepId)) gap('SAMPLE_STEP_MISSING', `${probe.id}/${sample.stepId}`, obligation.gate);
            try { pointer(expected, sample.expectedPointer); } catch (error) { gap('EXPECTED_VALUE_MISSING', error.message, obligation.gate); }
          }
        }
        // Temporal/scroll/state checks cannot be certified by a final static screenshot.
        if (driver && ['time', 'scroll', 'state'].includes(driver.kind)) {
          const dynamicProbes = probes.filter(probe => (driver.kind === 'state' ? ['text', 'attribute', 'visible', 'style', 'rect'] : ['style', 'rect']).includes(probe.kind));
          if (!dynamicProbes.length) gap('DYNAMIC_VALUE_OBSERVER_MISSING', obligation.id, obligation.gate);
          const sampledSteps = new Set(dynamicProbes.flatMap(probe => probe.samples.filter(s => s.scenarioId === scenarioId).map(s => s.stepId)));
          const sampledActions = (scenario?.steps ?? []).filter(step => sampledSteps.has(step.id)).flatMap(step => step.actions);
          const kind = { time: 'seek', scroll: 'scroll', state: 'click' }[driver.kind];
          const count = sampledActions.filter(action => action.type === kind || driver.kind === 'state' && action.type === 'key').length;
          if (count < (driver.kind === 'state' ? Math.max(1, mechanism.transitions.length) : 3)) gap('DYNAMIC_COVERAGE_INSUFFICIENT', obligation.id, obligation.gate);
          if (!contracts.scenarios.find(item => item.id === scenarioId)?.reducedMotion) {
            const values = dynamicProbes.flatMap(probe => probe.samples.filter(sample => sample.scenarioId === scenarioId).map(sample => {
              try { return hashCanonical(pointer(expected, sample.expectedPointer)); } catch { return 'unresolved'; }
            }));
            if (new Set(values).size < 2) gap('DYNAMIC_EXPECTATIONS_ARE_STATIC', obligation.id, obligation.gate);
          }
          if (driver.kind === 'scroll') {
            const offsets = sampledActions.filter(action => action.type === 'scroll').map(action => driver.axis === 'x' ? action.x : action.y);
            if (!offsets.some((offset, i) => i && offset < offsets[i - 1])) gap('REVERSE_COVERAGE_MISSING', obligation.id, obligation.gate);
          }
        }
      }
    }
  }
  for (const probe of descriptor?.probes ?? []) {
    if (!obligations.some(item => item.rule === probe.rule)) gap('UNKNOWN_PROBE_RULE', probe.rule);
    for (const sample of probe.samples) if (!obligations.some(item => item.rule === probe.rule && item.scenarioId === sample.scenarioId)) gap('UNKNOWN_PROBE_SCENARIO', `${probe.id}/${sample.scenarioId}`);
  }
  const payload = { schemaVersion: '1.0.0', kind: 'mechanism-verification-plan', purpose: 'base-recovery',
    authority: { clientScope: authorization.clientScope, revision: authorization.revision, receiptHash: authorization.receiptHash,
      proposalHash: authorization.proposalHash, source: authorization.source },
    scenarios: contracts.scenarios, obligations, exclusions, descriptor, gaps };
  return VerificationPlanSchema.parse({ ...payload, digest: hashCanonical(payload) });
}

module.exports = { createVerificationPlan, pointer };
