'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const { hashCanonical } = require('../shared/canonical-json');
const { VariationPolicySchema, VariationIntentSchema, PlanRequestSchema } = require('../../icm/_core/mechanism-variation');
const store = require('../quality/g9-store');

function fail(code, detail = '') { throw new Error(`VARIATION_${code}${detail ? `:${detail}` : ''}`); }
function unique(values, label) { if (new Set(values).size !== values.length) fail('DUPLICATE', label); }
function rulesFor(direction) {
  return new Map(direction.mechanisms.filter(item => item.disposition !== 'omit').flatMap(item =>
    [...item.p0, ...item.p1].map(rule => [`${item.mechanismId}/${rule.id}`, { ...rule, mechanismId: item.mechanismId, locked: Object.hasOwn(rule, 'value') }])));
}
function validateVariationPolicy(direction, context) {
  if (!Object.hasOwn(direction.brief, 'variationPolicy')) return null;
  const parsed = VariationPolicySchema.safeParse(direction.brief.variationPolicy);
  if (!parsed.success) fail('POLICY_INVALID', parsed.error.issues.map(issue => issue.path.join('.')).join(','));
  const policy = parsed.data, rules = rulesFor(direction), bindings = direction.brief.baseProgram?.bindings ?? [];
  const descriptor = direction.brief.baseVerification;
  if (!descriptor) fail('POLICY_VERIFICATION_REQUIRED');
  for (const group of ['operators', 'hypotheses', 'constraints', 'reviewFrames']) unique(policy[group].map(item => item.id), group);
  for (const op of policy.operators) {
    const rule = rules.get(op.rule), binding = bindings.filter(item => item.rule === op.rule);
    if (!rule || rule.locked) fail('POLICY_P1_REQUIRED', op.rule);
    if (binding.length !== 1) fail('POLICY_CONSUMER_REQUIRED', op.rule);
    const supported = { 'style-value': ['style'], 'style-scale': ['style'], 'behavior-profile': ['time', 'scroll', 'states'], 'structure-profile': ['order'] };
    if (!supported[op.kind].includes(binding[0].consumer)) fail('POLICY_OPERATOR_CONSUMER_MISMATCH', op.id);
    if (op.kind.endsWith('-profile') && !rule.allowedValues || op.kind === 'style-scale' && !Object.hasOwn(rule, 'min')) fail('POLICY_OPERATOR_DOMAIN_MISMATCH', op.id);
  }
  const visiting = new Set(), visited = new Set();
  function visit(key) {
    if (visiting.has(key)) fail('POLICY_DEPENDENCY_CYCLE', key);
    if (visited.has(key)) return;
    if (!rules.has(key)) fail('POLICY_DEPENDENCY_MISSING', key);
    visiting.add(key); for (const dependency of rules.get(key).dependencies ?? []) visit(dependency);
    visiting.delete(key); visited.add(key);
  }
  for (const key of rules.keys()) visit(key);
  for (const constraint of policy.constraints) {
    const first = rules.get(constraint.numerator), second = rules.get(constraint.denominator);
    if (!first || !second || first.unit !== second.unit || [first, second].some(rule => rule.locked ? typeof rule.value !== 'number' : !('min' in rule))) fail('POLICY_CONSTRAINT_DOMAIN', constraint.id);
  }
  unique(policy.reviewFrames.map(frame => `${frame.scenarioId}/${frame.stepId}`), 'frame locations');
  for (const frame of policy.reviewFrames) if (!descriptor.scenarios.find(s => s.id === frame.scenarioId)?.steps.some(step => step.id === frame.stepId)) fail('POLICY_FRAME_MISSING', frame.id);
  const scenarios = context.mechanismContracts.scenarios.map(s => s.id);
  if (scenarios.some(id => !policy.reviewFrames.some(frame => frame.scenarioId === id))) fail('POLICY_FRAME_SCENARIO_MISSING');
  for (const hypothesis of policy.hypotheses) {
    unique(hypothesis.operatorIds, 'hypothesis operators'); unique(hypothesis.criteria.map(c => c.id), 'value criteria');
    unique(hypothesis.perceptualCriteria.map(c => c.id), 'perceptual criteria');
    if (hypothesis.operatorIds.some(id => !policy.operators.some(op => op.id === id))) fail('POLICY_OPERATOR_MISSING', hypothesis.id);
    const changedRules = new Set(hypothesis.operatorIds.map(id => policy.operators.find(op => op.id === id).rule));
    if (changedRules.size !== hypothesis.operatorIds.length) fail('POLICY_AMBIGUOUS_PATCH', hypothesis.id);
    for (const criterion of hypothesis.criteria) {
      const probe = descriptor.probes.find(probe => probe.id === criterion.probeId);
      if (!probe || !changedRules.has(probe.rule)) fail('POLICY_VALUE_OBSERVER_REQUIRED', criterion.id);
      unique(criterion.samples.map(s => `${s.scenarioId}/${s.stepId}`), 'criterion samples');
      if (criterion.samples.some(s => !probe.samples.some(p => p.scenarioId === s.scenarioId && p.stepId === s.stepId))) fail('POLICY_SAMPLE_MISSING', criterion.id);
    }
    for (const criterion of hypothesis.perceptualCriteria) {
      unique(criterion.frameIds, 'perceptual frames');
      if (criterion.frameIds.some(id => !policy.reviewFrames.some(frame => frame.id === id))) fail('POLICY_PERCEPTUAL_FRAME_MISSING', criterion.id);
    }
    const coveredFrames = new Set(hypothesis.perceptualCriteria.flatMap(c => c.frameIds));
    if (policy.reviewFrames.some(frame => !coveredFrames.has(frame.id))) fail('POLICY_PERCEPTUAL_COVERAGE_MISSING', hypothesis.id);
  }
  return policy;
}
function engineDigest() {
  const { hashBytes } = require('../pipeline/mechanism-base-compiler');
  return hashCanonical([__filename, require.resolve('../../icm/_core/mechanism-variation')].map(file => ({ file: path.basename(file), digest: hashBytes(fs.readFileSync(file)) })));
}
function derive(review, record, rawIntent) {
  const intent = VariationIntentSchema.parse(rawIntent), policy = validateVariationPolicy(review.direction, review.compilerContext);
  if (!policy) fail('APPROVED_POLICY_REQUIRED');
  const hypothesis = policy.hypotheses.find(item => item.id === intent.hypothesisId);
  if (!hypothesis) fail('HYPOTHESIS_NOT_APPROVED');
  unique(intent.operations.map(op => op.operatorId), 'operation'); unique(intent.dependencies.map(dep => dep.rule), 'dependency');
  if (!isDeepStrictEqual(intent.operations.map(op => op.operatorId).sort(), [...hypothesis.operatorIds].sort())) fail('HYPOTHESIS_OPERATORS_MISMATCH');
  const rules = rulesFor(review.direction), values = structuredClone(review.proposal.values), patches = [];
  const getValue = key => rules.get(key).locked ? rules.get(key).value : values[key]?.value;
  const operations = [...intent.operations].sort((a, b) => a.operatorId.localeCompare(b.operatorId));
  for (const operation of operations) {
    const op = policy.operators.find(op => op.id === operation.operatorId), rule = rules.get(op.rule);
    const before = getValue(op.rule), binding = review.direction.brief.baseProgram.bindings.find(item => item.rule === op.rule);
    let after;
    if (op.kind === 'style-scale') {
      if (!Object.hasOwn(operation, 'factor') || typeof before !== 'number') fail('FACTOR_REQUIRED', op.id);
      after = before * operation.factor;
    } else if (op.kind === 'style-value') {
      if (!Object.hasOwn(operation, 'value')) fail('VALUE_REQUIRED', op.id); after = operation.value;
    } else {
      if (!Number.isInteger(operation.choiceIndex) || operation.choiceIndex >= rule.allowedValues.length) fail('CHOICE_REQUIRED', op.id);
      after = rule.allowedValues[operation.choiceIndex];
    }
    if (isDeepStrictEqual(before, after)) fail('NO_CHANGE', op.id);
    values[op.rule] = { unit: rule.unit, value: structuredClone(after) };
    patches.push({ operatorId: op.id, kind: op.kind, rule: op.rule, mechanismId: rule.mechanismId,
      target: binding.target, pseudo: binding.pseudo ?? null, consumer: binding.consumer, unit: rule.unit,
      before, after, checkId: rule.checkId });
  }
  const changed = new Set(patches.map(patch => patch.rule)), dependencies = new Set();
  function closure(key) {
    for (const dependency of rules.get(key).dependencies ?? []) if (!dependencies.has(dependency)) { dependencies.add(dependency); closure(dependency); }
  }
  for (const key of changed) closure(key);
  // Mechanism dependencies also remain part of the candidate's required verification domain.
  const mechanisms = review.compilerContext.mechanismContracts.mechanisms, seen = new Set();
  function mechanismClosure(id) {
    if (seen.has(id)) return; seen.add(id);
    for (const dependent of mechanisms.find(m => m.id === id)?.dependencies ?? []) {
      for (const [key, rule] of rules) if (rule.mechanismId === dependent) { dependencies.add(key); closure(key); }
      mechanismClosure(dependent);
    }
  }
  for (const patch of patches) mechanismClosure(patch.mechanismId);
  for (const key of dependencies) if (!changed.has(key) && !intent.dependencies.some(item => item.rule === key)) fail('DEPENDENCY_DECISION_REQUIRED', key);
  for (const item of intent.dependencies) if (!dependencies.has(item.rule) || changed.has(item.rule)) fail('UNEXPECTED_DEPENDENCY_DECISION', item.rule);
  for (const constraint of policy.constraints) {
    const numerator = getValue(constraint.numerator), denominator = getValue(constraint.denominator), ratio = numerator / denominator;
    if (!Number.isFinite(ratio) || !denominator || ratio < constraint.min || ratio > constraint.max) fail('CONSTRAINT_FAILED', constraint.id);
  }
  const proposal = { id: intent.id, hypothesis: `${hypothesis.intent} ${hypothesis.expectedGain}`, values };
  require('./mechanism-art-direction').resolveMechanismProposal({ ...review, proposal });
  return { schemaVersion: '1.0.0', kind: 'mechanism-variation-plan', clientScope: review.direction.clientScope,
    readinessId: record.id, directionRevision: review.direction.revision, source: review.compilerContext.l1Ref,
    baseArtifactDigest: record.artifactDigest, baseProposalHash: hashCanonical(review.proposal), policyDigest: hashCanonical(policy), engineDigest: engineDigest(),
    intent: { ...intent, operations, dependencies: [...intent.dependencies].sort((a, b) => a.rule.localeCompare(b.rule)) },
    hypothesis, proposal, patches, dependencyRules: [...dependencies].sort(),
    preservedP0Digest: hashCanonical([...rules].filter(([, rule]) => rule.locked)), reviewFrames: policy.reviewFrames };
}
function planVariation({ dataDir, ...input }) {
  const { clientScope, readinessId, ...intent } = PlanRequestSchema.parse(input);
  const { record, review } = require('../quality/mechanism-readiness').resolveReadiness({ dataDir, clientScope, readinessId });
  const payload = derive(review, record, intent), plan = { ...payload, id: hashCanonical(payload) };
  store.writeSigned(dataDir, store.scopePath(dataDir, clientScope, 'variation-plans', `${plan.id.slice(7)}.json`), plan);
  return plan;
}
function readVariationPlan({ dataDir, clientScope, readinessId, planId }) {
  if (!/^sha256:[a-f0-9]{64}$/.test(planId ?? '')) fail('PLAN_REQUIRED');
  const { record, review } = require('../quality/mechanism-readiness').resolveReadiness({ dataDir, clientScope, readinessId });
  const plan = store.readSigned(dataDir, store.scopePath(dataDir, clientScope, 'variation-plans', `${planId.slice(7)}.json`));
  const { id, ...payload } = plan;
  if (id !== planId || hashCanonical(payload) !== id || plan.clientScope !== clientScope || plan.readinessId !== readinessId ||
    !isDeepStrictEqual(derive(review, record, plan.intent), payload)) fail('PLAN_STALE_OR_CHANGED');
  return plan;
}
function authorizeVariation(request, review) {
  if (!review.direction.brief.variationPolicy && !request.variationPlanId) return null;
  const plan = readVariationPlan({ ...request, planId: request.variationPlanId });
  if (!isDeepStrictEqual(plan.proposal, request.proposal)) fail('PLAN_PROPOSAL_MISMATCH');
  return plan;
}
function generatePlannedVariation(request) {
  const plan = readVariationPlan(request);
  return require('../quality/mechanism-readiness').generateVariant({ ...request, proposal: plan.proposal, variationPlanId: plan.id });
}
module.exports = { validateVariationPolicy, planVariation, readVariationPlan, authorizeVariation, generatePlannedVariation, engineDigest };
