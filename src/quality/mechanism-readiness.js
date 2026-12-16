'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { AsyncLocalStorage } = require('node:async_hooks');
const { hashCanonical } = require('../shared/canonical-json');
const store = require('./g9-store');
const compilation = new AsyncLocalStorage();
const compiledResults = new WeakSet();
const HASH = /^sha256:[a-f0-9]{64}$/;

function denyLegacy(operation) { throw new Error(`G9_MECHANISM_MIGRATION_REQUIRED:${operation}`); }
function approval(review) {
  const direction = require('../design/mechanism-art-direction');
  direction.resolveMechanismProposal(review);
  const receipt = direction.readMechanismApproval(review);
  return store.currentApproval({ ...review, receipt });
}
function reviewIdentity(review) {
  return hashCanonical({ source: review.compilerContext.l1Ref, direction: review.direction, proposal: review.proposal, dataDir: path.resolve(review.dataDir) });
}
function pinBase(review) {
  const active = approval(review);
  const filename = store.scopePath(review.dataDir, review.direction.clientScope, `base-${review.direction.revision.slice(7)}.json`);
  const pinned = { proposalHash: hashCanonical(review.proposal), revision: review.direction.revision, purpose: 'base-recovery' };
  try {
    const existing = store.readSigned(review.dataDir, filename);
    if (existing.proposalHash !== pinned.proposalHash) throw new Error('G9_BASE_PROPOSAL_ALREADY_PINNED');
  } catch (error) { if (error.code !== 'ENOENT') throw error; store.writeSigned(review.dataDir, filename, pinned); }
  return active;
}
function buildRecoveryBase({ review, outputPath }) {
  if (!review?.direction?.brief?.baseProgram) denyLegacy('base-renderer');
  pinBase(review);
  const context = { purpose: 'base-recovery', identity: reviewIdentity(review), review };
  return compilation.run(context, () => require('../pipeline/dna-composer').composeAndWriteFromDnaIr({ compilerContext: review.compilerContext, mechanismReview: review }, outputPath));
}
function assertCompilerAccess(review) {
  const context = compilation.getStore();
  if (!context || !review || context.identity !== reviewIdentity({ ...review, compilerContext: review.compilerContext ?? context.review.compilerContext })) throw new Error('G9_COMPILER_ACCESS_REQUIRED');
  if (context.purpose === 'base-recovery') pinBase(context.review);
  else authorizeVariant(context.request);
  return context;
}
function registerCompiled(result, review) { assertCompilerAccess(review); compiledResults.add(result); return result; }
function assertArtifactWrite(result) {
  assertCompilerAccess(compilation.getStore()?.review);
  if (!compiledResults.has(result)) throw new Error('G9_UNTRUSTED_COMPILER_RESULT');
}
function validateEvaluation({ review, artifactDir, reportPath }) {
  const active = approval(review);
  const report = require('./mechanism-fidelity').readCurrentFidelity({ review, artifactDir, reportPath });
  if (report.status !== 'pass' || ['G4', 'G5', 'G6', 'G7', 'G8'].some(gate => report.gates[gate] !== 'pass') ||
    report.coverage.measuredSamples !== report.coverage.requiredSamples || report.results.some(row => !['pass', 'not-applicable'].includes(row.status))) throw new Error('G9_BASE_NOT_VERIFIED');
  let attestation;
  try { attestation = store.readSigned(review.dataDir, store.scopePath(review.dataDir, review.direction.clientScope, 'evaluations', `${report.digest.slice(7)}.json`)); }
  catch (error) { if (error.code === 'ENOENT') throw new Error('G9_TRUSTED_BROWSER_EVIDENCE_REQUIRED'); throw error; }
  if (attestation.approvalEpoch !== active.epoch || attestation.reportDigest !== report.digest || attestation.artifactDigest !== report.artifactDigest ||
    attestation.observationsDigest !== report.observationsDigest) throw new Error('G9_EVIDENCE_APPROVAL_MISMATCH');
  const artifact = require('./mechanism-artifact').loadMechanismArtifact(artifactDir);
  if (artifact.manifest.compilerDigest !== require('../pipeline/mechanism-base-compiler').compilerIdentity().digest) throw new Error('G9_COMPILER_CHANGED');
  for (const resource of review.direction.brief.baseProgram.resources) {
    const source = fs.realpathSync(resource.source), root = fs.realpathSync(review.compilerContext.rootDir);
    const relative = path.relative(root, source);
    if (relative.startsWith('..') || path.isAbsolute(relative) || require('../pipeline/mechanism-base-compiler').hashBytes(fs.readFileSync(source)) !== resource.digest) throw new Error('G9_SOURCE_RESOURCE_CHANGED');
  }
  return { report, active, artifact };
}
function serializeReview(review) {
  return { contextRoot: path.resolve(review.compilerContext.rootDir), l1Ref: review.compilerContext.l1Ref, direction: review.direction, proposal: review.proposal };
}
function hydrateReview(dataDir, value) {
  return { dataDir, direction: value.direction, proposal: value.proposal,
    compilerContext: require('../pipeline/compiler-context').loadCompilerContext({ rootDir: value.contextRoot, l1Ref: value.l1Ref }) };
}
function issueReadiness({ review, artifactDir, reportPath }) {
  pinBase(review);
  const { report, active, artifact } = validateEvaluation({ review, artifactDir, reportPath });
  const input = JSON.parse(artifact.files.get('index.html.inputs.json'));
  if (input.generation?.purpose !== 'base-recovery') throw new Error('G9_VERIFIED_BASE_REQUIRED');
  const gaps = require('../design/mechanism-art-direction').inspectMechanismDirection(review).captureGaps;
  if (gaps.length) throw new Error('G9_UNRESOLVED_CAPTURE_GAPS');
  const payload = { schemaVersion: '1.0.0', kind: 'mechanism-readiness', clientScope: review.direction.clientScope,
    review: serializeReview(review), artifactDir: path.resolve(artifactDir), reportPath: path.resolve(reportPath),
    approvalEpoch: active.epoch, reportDigest: report.digest, artifactDigest: report.artifactDigest,
    environmentHash: hashCanonical({ browser: report.environment.browserVersion, evaluator: report.environment.evaluatorDigest,
      scenarios: report.environment.scenarios, clock: report.environment.clock }), compilerDigest: artifact.manifest.compilerDigest };
  const id = hashCanonical(payload), record = { ...payload, id };
  store.writeSigned(review.dataDir, store.scopePath(review.dataDir, record.clientScope, 'receipts', `${id.slice(7)}.json`), record);
  store.writeSigned(review.dataDir, store.scopePath(review.dataDir, record.clientScope, 'current.json'), { id }, false);
  return { id, clientScope: record.clientScope, artifactDigest: record.artifactDigest, status: 'ready', purpose: 'variants-only' };
}
function resolveReadiness(request) {
  if (!request || !HASH.test(request.readinessId ?? '')) throw new Error('G9_READINESS_REQUIRED');
  const { dataDir, clientScope, readinessId } = request;
  let record, current;
  try {
    current = store.readSigned(dataDir, store.scopePath(dataDir, clientScope, 'current.json'));
    record = store.readSigned(dataDir, store.scopePath(dataDir, clientScope, 'receipts', `${readinessId.slice(7)}.json`));
  } catch (error) { if (error.code === 'ENOENT') throw new Error('G9_READINESS_REQUIRED'); throw error; }
  if (record.schemaVersion !== '1.0.0' || record.kind !== 'mechanism-readiness') throw new Error('G9_RECEIPT_VERSION_UNSUPPORTED');
  if (current.id !== readinessId || record.id !== readinessId || record.clientScope !== clientScope) throw new Error('G9_READINESS_NOT_CURRENT');
  const { id, ...payload } = record;
  if (hashCanonical(payload) !== id) throw new Error('G9_RECEIPT_INTEGRITY');
  const review = hydrateReview(dataDir, record.review), { report, active } = validateEvaluation({ review, artifactDir: record.artifactDir, reportPath: record.reportPath });
  if (active.epoch !== record.approvalEpoch || report.digest !== record.reportDigest || report.artifactDigest !== record.artifactDigest) throw new Error('G9_DEPENDENCY_CHANGED');
  return { record, review };
}
function authorizeVariant(request) {
  const { record, review } = resolveReadiness(request);
  const variationPlan = require('../design/mechanism-variation').authorizeVariation(request, review);
  const candidateReview = { ...review, proposal: request.proposal };
  const spec = require('../design/mechanism-art-direction').resolveMechanismProposal(candidateReview);
  return { record, review: candidateReview, spec, variationPlan };
}
function generateVariant(request) {
  const { record, review, variationPlan } = authorizeVariant(request);
  const proposalHash = hashCanonical(review.proposal);
  const output = store.scopePath(request.dataDir, request.clientScope, 'variants', record.id.slice(7), proposalHash.slice(7));
  // Destination is selected by the authority, not a supplied writePath/client root.
  return compilation.run({ purpose: 'variant', identity: reviewIdentity(review), review, request, variationPlan }, () => {
    const result = require('../pipeline/dna-composer').composeFromDnaIr({ compilerContext: review.compilerContext, mechanismReview: review });
    resolveReadiness(request);
    const written = require('./mechanism-artifact').writeMechanismArtifact(result, path.join(output, 'index.html'));
    resolveReadiness(request);
    store.writeSigned(request.dataDir, path.join(output, 'publication.json'), { proposal: review.proposal,
      readinessId: record.id, artifactDigest: written.artifactManifest.digest, ...(variationPlan ? { variationPlanId: variationPlan.id } : {}) });
    return { status: 'generated', readinessId: record.id, proposalHash, artifactDir: output, artifactDigest: written.artifactManifest.digest,
      renderingStatus: 'not-evaluated', selectionStatus: 'pending-human' };
  });
}
function readVariant({ dataDir, clientScope, readinessId, proposalHash }) {
  if (!HASH.test(proposalHash ?? '')) throw new Error('G9_INVALID_PROPOSAL_HASH');
  resolveReadiness({ dataDir, clientScope, readinessId });
  const artifactDir = store.scopePath(dataDir, clientScope, 'variants', readinessId.slice(7), proposalHash.slice(7));
  const publication = store.readSigned(dataDir, path.join(artifactDir, 'publication.json'));
  if (publication.readinessId !== readinessId || hashCanonical(publication.proposal) !== proposalHash) throw new Error('G9_VARIANT_PUBLICATION_MISMATCH');
  const { review } = authorizeVariant({ dataDir, clientScope, readinessId, proposal: publication.proposal, variationPlanId: publication.variationPlanId });
  const artifact = require('./mechanism-artifact').loadMechanismArtifact(artifactDir);
  if (artifact.manifest.digest !== publication.artifactDigest) throw new Error('G9_VARIANT_ARTIFACT_CHANGED');
  return { artifactDir, artifact, review };
}
function status({ dataDir, clientScope }) {
  try {
    const current = store.readSigned(dataDir, store.scopePath(dataDir, clientScope, 'current.json'));
    const { record } = resolveReadiness({ dataDir, clientScope, readinessId: current.id });
    return { status: 'ready', readinessId: record.id, clientScope, baseArtifactDigest: record.artifactDigest };
  } catch (error) { return { status: 'blocked', clientScope, code: error.code === 'ENOENT' ? 'G9_READINESS_REQUIRED' : error.message }; }
}
function selectVariant({ confirmedArtifactDigest, reviewer, ...request }) {
  const { record, review } = authorizeVariant(request);
  if (!reviewer || !HASH.test(confirmedArtifactDigest ?? '')) throw new Error('G9_HUMAN_SELECTION_REQUIRED');
  const { artifactDir } = readVariant({ ...request, proposalHash: hashCanonical(review.proposal) });
  const qualification = review.direction.brief.variationPolicy ? require('./mechanism-variation-evaluation').assertQualified(request) : null;
  const { report } = validateEvaluation({ review, artifactDir, reportPath: qualification?.candidateReportPath ?? request.reportPath });
  if (report.artifactDigest !== confirmedArtifactDigest) throw new Error('G9_SELECTION_ARTIFACT_MISMATCH');
  const selected = { schemaVersion: '1.0.0', kind: 'human-variant-selection', clientScope: request.clientScope,
    readinessId: record.id, artifactDigest: report.artifactDigest, reportDigest: report.digest, proposalHash: hashCanonical(review.proposal), reviewer,
    ...(qualification ? { evaluationId: qualification.id, variationPlanId: qualification.planId } : {}) };
  store.writeSigned(request.dataDir, store.scopePath(request.dataDir, request.clientScope, 'selected.json'), selected, false);
  return { ...selected, status: 'selected', productionStatus: 'not-promoted' };
}
module.exports = { denyLegacy, buildRecoveryBase, assertCompilerAccess, registerCompiled, assertArtifactWrite,
  issueReadiness, resolveReadiness, authorizeVariant, generateVariant, readVariant, status, selectVariant, validateEvaluation };
