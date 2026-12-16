'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { fixturePlan, markup } = require('../fixtures/reference-validation');
const { validateReferences, readReferenceValidation, buildTransferMatrix } = require('../../src/quality/reference-validation');
const { loadCompilerContext } = require('../../src/pipeline/compiler-context');
const { ContextRouter } = require('../../icm/_core/context-router');
const { STAGES } = require('../../icm/_core/contracts');
const { recordMechanismApproval } = require('../../src/design/mechanism-art-direction');
const { hashBytes } = require('../../src/pipeline/mechanism-base-compiler');

function structuralContracts(sourceUri, sourceRevision) {
  return { schemaVersion: '1.0.0', scenarios: [{ id: 'desktop', viewport: { width: 900, height: 650 }, inputs: ['pointer'], reducedMotion: false, hover: true }],
    evidence: [{ id: 'capture', sourceUri, sourceRevision,
      scenarioId: 'desktop', method: 'browser-observation', observedAt: '2026-12-11T12:00:00.000Z', measurements: { childCount: 3 } }],
    mechanisms: [{ id: 'main-structure', kind: 'reference', role: 'Main content structure', facets: ['structure'], criticality: 'P0',
      scenarioIds: ['desktop'], dependencies: [], qualification: { status: 'observed', evidenceIds: ['capture'] },
      targets: [{ id: 'main', kind: 'dom', locator: '#main', role: 'Main content' }], drivers: [{ id: 'static', kind: 'static' }],
      parameters: [], states: [{ id: 'present', values: {} }], transitions: [], relations: [],
      checks: [{ id: 'reading-order', dimension: 'structure', comparator: 'graph', scenarioIds: ['desktop'], targetIds: ['main'], parameterIds: [], required: true }] }],
    derivations: [] };
}

test('two native families retain source observations, scopes and pending direction through the actual pipeline', { timeout: 60000 }, async t => {
  const root = fs.mkdtempSync(path.join(process.env.GENERALIZATION_REPORT_ROOT || os.tmpdir(), 'reference-matrix-'));
  if (!process.env.GENERALIZATION_REPORT_ROOT) t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const server = http.createServer((req, res) => { res.setHeader('content-type', 'text/html'); res.end(markup(req.url === '/grid')); });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const plan = fixturePlan(`http://127.0.0.1:${server.address().port}`);
  plan.references[0].mechanismContracts = structuralContracts(plan.references[0].sourceUrl, hashBytes(Buffer.from(markup(false))));
  Object.assign(plan.references[0].scenarios[0].probes[0], { mechanismId: 'main-structure', checkId: 'reading-order' });
  const { report, reportPath } = await validateReferences({ plan, outputRoot: root });
  assert.equal(report.status, 'pass', JSON.stringify(report.runs.map(run => ({ errors: run.errors, probes: run.probes.filter(p => p.status !== 'pass'), changes: run.changes }))));
  assert.equal(report.runs.length, 4);
  assert.equal(report.authorization.approvalsCreated, 0);
  const matrixRows = report.matrix.coverage.scenarios.find(row => row.reference === 'native-flow' && row.scenarioId === 'desktop').probes;
  const linkedStructure = matrixRows.find(row => row.probeId === 'structure' && row.stepId === 'initial');
  assert.equal(linkedStructure.contractLink, 'linked');
  assert.equal(linkedStructure.contractEvidence, 'pass');
  assert.equal(linkedStructure.mechanismId, 'main-structure');
  assert.deepEqual(matrixRows.find(row => row.probeId === 'type' && row.stepId === 'initial'), {
    probeId: 'type', stepId: 'initial', facet: 'typography', kind: 'typography', adapter: 'computed-typography',
    capture: 'pass', contractLink: 'unlinked', contractEvidence: 'not-evaluated', consumer: 'not-evaluated', qualification: 'not-evaluated', replay: 'not-evaluated',
    gaps: ['MECHANISM_CONTRACT_UNLINKED']
  });
  assert.ok(matrixRows.every(row => row.replay === 'not-evaluated'), 'source retention must not be promoted to replay evidence');
  assert.equal(report.matrix.coverage.summary.replay.notEvaluated, report.matrix.coverage.summary.probes);
  assert.equal(report.matrix.coverage.summary.contractLink.linked, 2);
  assert.equal(report.matrix.coverage.summary.contractLink.unlinked, report.matrix.coverage.summary.probes - 2);
  assert.equal(report.matrix.coverage.summary.consumer.notEvaluated, report.matrix.coverage.summary.probes);
  assert.ok(report.matrix.transfer.filter(rule => !rule.rule.startsWith('media')).every(rule => rule.status === 'observed-in-two-or-more-families'));
  assert.throws(() => buildTransferMatrix(plan, report.runs.slice(1)), /REFERENCE_MATRIX_INCOMPLETE/);
  assert.equal(readReferenceValidation(reportPath).digest, report.digest);
  const runRoot = path.dirname(reportPath);
  for (const run of report.runs) {
    assert.equal(run.retention.status, 'pass'); assert.equal(run.readiness.status, 'blocked');
    const raw = JSON.parse(fs.readFileSync(path.join(runRoot, run.directory, 'capture.json'), 'utf8'));
    assert.ok(raw.kinetic.cssAnimations.some(track => track.name === 'headline'));
    const brief = fs.readFileSync(path.join(runRoot, run.directory, 'INGESTION_BRIEF.md'), 'utf8');
    assert.match(brief, /G9 blocked/);
    assert.doesNotMatch(brief, /Recompose|mutation budget|OKLCH synthesis/);
    const contextRoot = path.join(runRoot, run.directory), compilerContext = loadCompilerContext({ rootDir: contextRoot, l1Ref: run.l1Ref });
    if (run.reference === 'native-flow' && run.scenarioId === 'desktop') {
      assert.deepEqual(compilerContext.mechanismContracts, plan.references[0].mechanismContracts);
      assert.equal(run.retention.contractRetention.status, 'pass');
    }
    const direction = JSON.parse(fs.readFileSync(path.join(contextRoot, run.directionRef.path), 'utf8'));
    assert.throws(() => recordMechanismApproval({ dataDir: path.join(root, 'authority'), compilerContext, direction, reviewer: 'Not approved', confirmedRevision: direction.revision }), /DIRECTION_.*(UNRESOLVED|NOT_REVIEWABLE)/);
    const router = new ContextRouter(root), mechanismContext = { rootDir: contextRoot, l1Ref: run.l1Ref, directionRef: run.directionRef };
    const projection = router.resolveStageInputs(STAGES.STAGE_04_BUILD_COMPILATION, { clientSlug: direction.clientScope, refSlug: run.reference, mechanismContext, purpose: 'base-recovery' });
    assert.equal(projection.authorization.status, 'requires-current-authority-check');
    assert.equal(projection.l1Ref.digest, run.l1Ref.digest);
    assert.throws(() => router.resolveStageInputs(STAGES.STAGE_04_BUILD_COMPILATION, { clientSlug: 'other', mechanismContext }), /DIRECTION_SCOPE_MISMATCH/);
    assert.throws(() => router.resolveStageInputs(STAGES.STAGE_04_BUILD_COMPILATION, { clientSlug: direction.clientScope, mechanismContext, purpose: 'variant' }), /VARIATION_AUTHORITY_REQUIRED/);
  }
  const file = path.join(runRoot, report.files.find(file => file.path.endsWith('capture.json')).path), original = fs.readFileSync(file);
  try { fs.appendFileSync(file, 'changed'); assert.throws(() => readReferenceValidation(reportPath), /REFERENCE_EVIDENCE_CHANGED/); }
  finally { fs.writeFileSync(file, original); }
  const broken = structuredClone(plan); broken.references[0].scenarios[0].probes[0].target = '#missing';
  broken.references[0].mechanismContracts.mechanisms[0].targets[0].locator = '#missing';
  const negative = await validateReferences({ plan: broken, outputRoot: root });
  assert.equal(negative.report.status, 'fail');
  assert.ok(negative.report.runs[0].probes.some(p => p.reason === 'SOURCE_TARGET_CARDINALITY'));
  const missing = negative.report.matrix.coverage.scenarios.find(row => row.reference === 'native-flow' && row.scenarioId === 'desktop')
    .probes.find(row => row.probeId === 'structure' && row.stepId === 'initial');
  assert.equal(missing.capture, 'fail');
  assert.ok(missing.gaps.includes('SOURCE_TARGET_CARDINALITY'));
  const stale = structuredClone(plan);
  stale.references[0].mechanismContracts.evidence[0].sourceRevision = hashBytes(Buffer.from('stale-source-revision'));
  const staleRun = await validateReferences({ plan: stale, outputRoot: root });
  const staleLink = staleRun.report.matrix.coverage.scenarios.find(row => row.reference === 'native-flow' && row.scenarioId === 'desktop')
    .probes.find(row => row.probeId === 'structure' && row.stepId === 'initial');
  assert.equal(staleRun.report.status, 'fail');
  assert.equal(staleLink.contractEvidence, 'fail');
  assert.ok(staleLink.gaps.includes('MECHANISM_SOURCE_EVIDENCE_MISMATCH'));
  fs.writeFileSync(path.join(root, 'fixture-report.json'), JSON.stringify({ status: 'pass', browser: 'Chromium headless',
    positive: { path: reportPath, digest: report.digest, scenarios: report.runs.length },
    negative: { path: negative.reportPath, digest: negative.report.digest, detected: 'SOURCE_TARGET_CARDINALITY' },
    checks: ['capture-l1-context-retention', 'missing-target', 'incomplete-matrix', 'evidence-tampering', 'client-scope', 'pending-human-direction', 'variant-authority-required'] }, null, 2));
});
