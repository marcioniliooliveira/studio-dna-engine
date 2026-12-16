'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const { hashCanonical, canonicalize } = require('../shared/canonical-json');
const { hashBytes } = require('../pipeline/mechanism-base-compiler');
const { readVariationPlan } = require('../design/mechanism-variation');
const { PlanRefSchema, EvaluationRefSchema, PerceptualReviewSchema } = require('../../icm/_core/mechanism-variation');
const { immutableWrite } = require('./mechanism-artifact');
const { verifyMechanismBase, readCurrentFidelity } = require('./mechanism-fidelity');
const g9 = require('./mechanism-readiness');
const store = require('./g9-store');

const fail = code => { throw new Error(`G10_${code}`); };
const evaluatorDigest = () => hashBytes(fs.readFileSync(__filename));
const evaluationPath = (request, id = request.evaluationId) => store.scopePath(request.dataDir, request.clientScope, 'variation-evaluations', id.slice(7), 'evaluation.json');
const currentPath = (request, planId) => store.scopePath(request.dataDir, request.clientScope, 'variation-evaluations', `current-${planId.slice(7)}.json`);
const reviewPath = request => store.scopePath(request.dataDir, request.clientScope, 'variation-reviews', `${request.evaluationId.slice(7)}.json`);

function compareHypothesis(plan, base, candidate) {
  return plan.hypothesis.criteria.flatMap(criterion => criterion.samples.map(sample => {
    const id = `${criterion.probeId}@${sample.scenarioId}/${sample.stepId}`;
    const before = base.results.find(row => row.id === id), after = candidate.results.find(row => row.id === id);
    let gain = null, passed = false;
    if (before?.status === 'pass' && after?.status === 'pass' && before.unit === after.unit && before.rule === after.rule) {
      if (criterion.comparison === 'target') passed = isDeepStrictEqual(after.actual, criterion.target) && !isDeepStrictEqual(before.actual, after.actual);
      else if ([before.actual, after.actual].every(value => typeof value === 'number' && Number.isFinite(value))) {
        gain = criterion.comparison === 'increase' ? after.actual - before.actual : before.actual - after.actual;
        passed = gain >= criterion.threshold;
      }
    }
    return { criterionId: criterion.id, observationId: id, ...sample, rule: after?.rule ?? before?.rule ?? null,
      status: passed ? 'pass' : 'fail', comparison: criterion.comparison, threshold: criterion.threshold ?? null,
      target: Object.hasOwn(criterion, 'target') ? criterion.target : null,
      before: before?.actual ?? null, after: after?.actual ?? null, unit: after?.unit ?? null, gain };
  }));
}

async function evaluateVariation({ dataDir, ...input }) {
  const request = { ...PlanRefSchema.parse(input), dataDir }, plan = readVariationPlan(request);
  const { record, review: baseReview } = g9.resolveReadiness(request);
  const proposalHash = hashCanonical(plan.proposal);
  const candidate = g9.readVariant({ ...request, proposalHash });
  const base = g9.validateEvaluation({ review: baseReview, artifactDir: record.artifactDir, reportPath: record.reportPath }).report;
  const candidateEvaluation = await verifyMechanismBase({ review: candidate.review, artifactDir: candidate.artifactDir,
    reportDir: store.scopePath(dataDir, request.clientScope, 'variation-browser-reports', plan.id.slice(7)) });
  // A revocation, replaced base or changed plan during browser work invalidates the whole evaluation.
  readVariationPlan(request);
  const checkedBase = g9.resolveReadiness(request).record;
  if (checkedBase.id !== record.id) fail('BASE_CHANGED');
  const report = readCurrentFidelity({ review: candidate.review, artifactDir: candidate.artifactDir, reportPath: candidateEvaluation.reportPath });
  const objectives = compareHypothesis(plan, base, report);
  const changedRules = new Set(plan.patches.map(patch => patch.rule));
  const comparisons = base.results.filter(row => row.stepId && row.rule).map(before => {
    const after = report.results.find(row => row.id === before.id);
    const patch = plan.patches.find(item => item.rule === before.rule);
    return { id: before.id, rule: before.rule, scenarioId: before.scenarioId, stepId: before.stepId,
      disposition: changedRules.has(before.rule) ? 'varied-p1' : 'preserved', operatorId: patch?.operatorId ?? null,
      before: before.actual, after: after?.actual ?? null, beforeExpected: before.expected, afterExpected: after?.expected ?? null,
      unit: before.unit, status: after?.status ?? 'not-evaluated', error: after?.error ?? null,
      preservationMatches: changedRules.has(before.rule) ? null : Boolean(after && isDeepStrictEqual(before.expected, after.expected)) };
  });
  const frames = plan.reviewFrames.map(frame => {
    const first = base.environment.reviewFrames.find(item => item.id === frame.id), second = report.environment.reviewFrames.find(item => item.id === frame.id);
    return { ...frame, base: first ? { ...first, path: path.resolve(path.dirname(record.reportPath), first.path) } : null,
      candidate: second ? { ...second, path: path.resolve(path.dirname(candidateEvaluation.reportPath), second.path) } : null };
  });
  const sameEnvironment = base.environment.browserVersion === report.environment.browserVersion &&
    base.environment.evaluatorDigest === report.environment.evaluatorDigest &&
    isDeepStrictEqual(base.environment.scenarios, report.environment.scenarios);
  const technicalStatus = report.status === 'pass' && sameEnvironment && objectives.every(row => row.status === 'pass') &&
    comparisons.every(row => row.status === 'pass' && row.preservationMatches !== false) && frames.every(frame => frame.base && frame.candidate) ? 'pass' : 'fail';
  const payload = { schemaVersion: '1.0.0', kind: 'mechanism-variation-evaluation', clientScope: request.clientScope, readinessId: record.id,
    planId: plan.id, proposalHash, directionRevision: plan.directionRevision, source: plan.source, hypothesis: plan.hypothesis,
    baseArtifactDigest: base.artifactDigest, candidateArtifactDigest: report.artifactDigest,
    baseReportPath: record.reportPath, candidateReportPath: candidateEvaluation.reportPath,
    baseReportDigest: base.digest, candidateReportDigest: report.digest, evaluatorDigest: evaluatorDigest(),
    gates: { ...report.gates, G9: 'pass', G10: technicalStatus === 'pass' ? 'pending-human' : 'fail' },
    technicalStatus, sameEnvironment, objectives, comparisons, frames,
    limitations: ['Discrete contract samples and viewport frames; continuous behavior is not certified.',
      'Numeric gains are hypothesis criteria, not evidence of aesthetic superiority. Perceptual judgment and final selection require separate human decisions.',
      'Operators support native 2D styles, approved kinetic profiles and sibling order. Unsupported consumers remain blocked.'] };
  const evaluation = { ...payload, id: hashCanonical(payload) }, filename = evaluationPath(request, evaluation.id);
  store.writeSigned(dataDir, filename, evaluation);
  immutableWrite(path.join(path.dirname(filename), 'comparison.json'), canonicalize(evaluation));
  immutableWrite(path.join(path.dirname(filename), 'comparison.md'), renderComparison(evaluation));
  store.writeSigned(dataDir, currentPath(request, plan.id), { evaluationId: evaluation.id, planId: plan.id }, false);
  return { ...evaluation, comparisonPath: path.join(path.dirname(filename), 'comparison.md'), selectionStatus: 'pending-human' };
}

function readEvaluation({ dataDir, ...input }) {
  const request = { ...EvaluationRefSchema.parse(input), dataDir };
  const evaluation = store.readSigned(dataDir, evaluationPath(request));
  const { id, ...payload } = evaluation;
  if (id !== request.evaluationId || hashCanonical(payload) !== id || evaluation.clientScope !== request.clientScope ||
    evaluation.readinessId !== request.readinessId || evaluation.evaluatorDigest !== evaluatorDigest()) fail('EVALUATION_STALE_OR_CHANGED');
  const exported = path.dirname(evaluationPath(request));
  if (fs.readFileSync(path.join(exported, 'comparison.json'), 'utf8') !== canonicalize(evaluation) ||
    fs.readFileSync(path.join(exported, 'comparison.md'), 'utf8') !== renderComparison(evaluation)) fail('COMPARISON_EXPORT_CHANGED');
  const plan = readVariationPlan({ ...request, planId: evaluation.planId });
  if (hashCanonical(plan.proposal) !== evaluation.proposalHash) fail('PROPOSAL_CHANGED');
  const current = store.readSigned(dataDir, currentPath(request, plan.id));
  if (current.evaluationId !== id) fail('EVALUATION_NOT_CURRENT');
  const { record } = g9.resolveReadiness(request);
  const candidate = g9.readVariant({ ...request, proposalHash: evaluation.proposalHash });
  const report = readCurrentFidelity({ review: candidate.review, artifactDir: candidate.artifactDir, reportPath: evaluation.candidateReportPath });
  if (report.digest !== evaluation.candidateReportDigest || report.artifactDigest !== evaluation.candidateArtifactDigest ||
    record.reportDigest !== evaluation.baseReportDigest || record.artifactDigest !== evaluation.baseArtifactDigest) fail('DEPENDENCY_CHANGED');
  if (report.status === 'pass') g9.validateEvaluation({ review: candidate.review, artifactDir: candidate.artifactDir, reportPath: evaluation.candidateReportPath });
  return evaluation;
}

// Privileged local human channel, analogous to the existing direction approval receipt. Never exposed as an MCP/HTTP mutation.
function recordPerceptualReview({ dataDir, ...input }) {
  const parsed = PerceptualReviewSchema.parse(input);
  const evaluation = readEvaluation({ dataDir, clientScope: parsed.clientScope, readinessId: parsed.readinessId, evaluationId: parsed.evaluationId });
  if (parsed.confirmedEvaluationId !== evaluation.id) fail('HUMAN_CONFIRMATION_MISMATCH');
  if (evaluation.technicalStatus !== 'pass') fail('TECHNICAL_CRITERIA_FAILED');
  const criteria = evaluation.hypothesis.perceptualCriteria;
  if (new Set(parsed.answers.map(answer => answer.criterionId)).size !== criteria.length || parsed.answers.length !== criteria.length) fail('HUMAN_CRITERIA_INCOMPLETE');
  for (const answer of parsed.answers) {
    const criterion = criteria.find(item => item.id === answer.criterionId);
    if (!criterion || !isDeepStrictEqual([...answer.frameIds].sort(), [...criterion.frameIds].sort())) fail('HUMAN_FRAMES_INCOMPLETE');
  }
  const receipt = { schemaVersion: '1.0.0', kind: 'human-variation-review', ...parsed,
    status: parsed.answers.every(answer => answer.verdict === 'accept') ? 'accepted' : 'rejected',
    candidateArtifactDigest: evaluation.candidateArtifactDigest, framesDigest: hashCanonical(evaluation.frames) };
  store.writeSigned(dataDir, reviewPath({ ...parsed, dataDir }), receipt);
  return receipt;
}
function assertQualified(request) {
  if (!/^sha256:[a-f0-9]{64}$/.test(request.evaluationId ?? '')) fail('EVALUATION_REQUIRED');
  const evaluation = readEvaluation({ dataDir: request.dataDir, clientScope: request.clientScope, readinessId: request.readinessId, evaluationId: request.evaluationId });
  if (evaluation.technicalStatus !== 'pass') fail('TECHNICAL_CRITERIA_FAILED');
  if (evaluation.planId !== request.variationPlanId || evaluation.proposalHash !== hashCanonical(request.proposal)) fail('SELECTION_PLAN_MISMATCH');
  let receipt;
  try { receipt = store.readSigned(request.dataDir, reviewPath(request)); }
  catch (error) { if (error.code === 'ENOENT') fail('HUMAN_REVIEW_REQUIRED'); throw error; }
  if (receipt.status !== 'accepted' || receipt.evaluationId !== evaluation.id || receipt.candidateArtifactDigest !== evaluation.candidateArtifactDigest ||
    receipt.framesDigest !== hashCanonical(evaluation.frames)) fail('HUMAN_REVIEW_NOT_ACCEPTED');
  return evaluation;
}
function evaluationStatus(request) {
  const evaluation = readEvaluation(request);
  let humanStatus = 'pending';
  try { humanStatus = store.readSigned(request.dataDir, reviewPath(request)).status; }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  return { ...evaluation, humanStatus, status: evaluation.technicalStatus !== 'pass' ? 'fail' : humanStatus === 'accepted' ? 'qualified-for-selection' : humanStatus === 'rejected' ? 'rejected' : 'pending-human' };
}
function renderComparison(evaluation) {
  const lines = ['# G10 — comparison for human review', '', `Evaluation: ${evaluation.id}`, `L1: ${evaluation.source.digest}`, `Direction: ${evaluation.directionRevision}`,
    `Plan: ${evaluation.planId}`, `Technical criteria: ${evaluation.technicalStatus}`, 'Perceptual review and selection: pending human decision.', '',
    evaluation.hypothesis.intent, `Expected gain: ${evaluation.hypothesis.expectedGain}`, `Risk: ${evaluation.hypothesis.risk}`, '',
    '| Criterion | Scenario / state | Base | Candidate | Gain | Status |', '| --- | --- | --- | --- | --- | --- |',
    ...evaluation.objectives.map(row => `| ${row.criterionId} | ${row.scenarioId} / ${row.stepId} | ${JSON.stringify(row.before)} | ${JSON.stringify(row.after)} | ${row.gain ?? 'n/a'} | ${row.status} |`), '', '## Perceptual questions', '',
    ...evaluation.hypothesis.perceptualCriteria.map(item => `- ${item.id}: ${item.question} Frames: ${item.frameIds.join(', ')}.`)];
  for (const frame of evaluation.frames) lines.push('', `## ${frame.id} — ${frame.scenarioId} / ${frame.stepId}`, '',
    frame.base ? `Base (${frame.base.digest}):\n\n![Base](<${frame.base.path.replace(/\\/g, '/')}>)` : 'Base frame missing.', '',
    frame.candidate ? `Candidate (${frame.candidate.digest}):\n\n![Candidate](<${frame.candidate.path.replace(/\\/g, '/')}>)` : 'Candidate frame missing.');
  lines.push('', '## Preserved and changed samples', '', '[All observations and comparisons](comparison.json)', '', ...evaluation.limitations.map(item => `- ${item}`), '');
  return lines.join('\n');
}
module.exports = { evaluateVariation, readEvaluation, recordPerceptualReview, assertQualified, evaluationStatus, compareHypothesis };
