'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { spawnSync } = require('node:child_process');
const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { InMemoryTransport } = require('@modelcontextprotocol/sdk/inMemory.js');
const { createStudioDnaMcpServer } = require('../../src/mcp');
const { createV4WorkbenchApiHandler } = require('../../src/server/routes/v4-workbench-api');
const { variationFixture } = require('../fixtures/mechanism-variation');
const g9 = require('../../src/quality/mechanism-readiness');
const { verifyMechanismBase } = require('../../src/quality/mechanism-fidelity');
const variation = require('../../src/design/mechanism-variation');
const g10 = require('../../src/quality/mechanism-variation-evaluation');
const store = require('../../src/quality/g9-store');

test('mechanism operators and G10 use a current measured base', { timeout: 180000 }, async t => {
  const parent = process.env.VARIATION_REPORT_ROOT ? path.resolve(process.env.VARIATION_REPORT_ROOT) : os.tmpdir();
  fs.mkdirSync(parent, { recursive: true });
  const root = fs.mkdtempSync(path.join(parent, 'variation-fixture-'));
  if (!process.env.VARIATION_REPORT_ROOT) t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { review, requests } = variationFixture(root);
  const artifactDir = path.join(root, 'base');
  g9.buildRecoveryBase({ review, outputPath: path.join(artifactDir, 'index.html') });
  const base = await verifyMechanismBase({ review, artifactDir, reportDir: path.join(root, 'reports') });
  assert.equal(base.report.status, 'pass', JSON.stringify(base.report.results.filter(row => row.status !== 'pass')));
  const ready = g9.issueReadiness({ review, artifactDir, reportPath: base.reportPath });
  const scope = { dataDir: review.dataDir, clientScope: review.direction.clientScope, readinessId: ready.id };
  const publicScope = { clientScope: scope.clientScope, readinessId: scope.readinessId };
  const mcpServer = createStudioDnaMcpServer({ dataDir: scope.dataDir });
  const client = new Client({ name: 'variation-isolated-fixture', version: '1.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([client.connect(clientTransport), mcpServer.connect(serverTransport)]);
  t.after(async () => { await client.close(); await mcpServer.close(); });
  const handler = createV4WorkbenchApiHandler({ workspaceRoot: root, dataDir: scope.dataDir, canExecuteSection: req => req.headers['x-fixture'] === 'allowed' });
  const server = http.createServer((req, res) => handler(req, res).catch(error => { res.writeHead(500); res.end(error.message); }));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const post = (route, body, authorized = true) => fetch(`${origin}/api/v4/mechanisms/${route}`, { method: 'POST',
    headers: { 'content-type': 'application/json', ...(authorized ? { 'x-fixture': 'allowed' } : {}) }, body: JSON.stringify(body) });
  const cli = (command, body) => {
    const filename = path.join(root, 'cli-request.json'); fs.writeFileSync(filename, JSON.stringify(body));
    return spawnSync(process.execPath, [path.resolve(__dirname, '../../scripts/mechanism-variation.js'), command, filename, '--data-dir', scope.dataDir],
      { encoding: 'utf8', timeout: 20000 });
  };
  const checks = [];
  const check = (name, fn) => t.test(name, async () => { await fn(); checks.push({ scenario: name, status: 'pass' }); });
  await check('removing the operator plan cannot bypass the approved policy', () => {
    assert.throws(() => g9.generateVariant({ ...scope, proposal: { ...review.proposal, id: requests.reading.id } }), /VARIATION_PLAN_REQUIRED/);
  });
  await check('solver rejects dependencies, P1 bounds, ratios, unapproved hypotheses and no-op choices', () => {
    const cases = [
      [{ ...requests.reading, dependencies: [] }, /DEPENDENCY_DECISION_REQUIRED/],
      [{ ...requests.reading, hypothesisId: 'unapproved' }, /HYPOTHESIS_NOT_APPROVED/],
      [{ ...requests.reading, operations: requests.reading.operations.map(op => op.operatorId === 'type-scale' ? { ...op, factor: 1 } : op) }, /NO_CHANGE/],
      [{ ...requests.reading, operations: requests.reading.operations.map(op => op.operatorId === 'leading' ? { ...op, value: 38 } : op) }, /CONSTRAINT_FAILED/],
      [{ ...requests.evidence, operations: [{ operatorId: 'flow', choiceIndex: 1 }, { operatorId: 'type-value', value: 29 }] }, /P1_OUT_OF_RANGE/]
    ];
    for (const [input, expected] of cases) assert.throws(() => variation.planVariation({ ...scope, ...input }), expected);
    assert.equal(fs.existsSync(store.scopePath(scope.dataDir, scope.clientScope, 'variants')), false);
  });
  const readingPlan = variation.planVariation({ ...scope, ...requests.reading });
  const evidencePlan = variation.planVariation({ ...scope, ...requests.evidence });
  let readingArtifact, evidenceArtifact, readingEvaluation, evidenceEvaluation;
  await check('plans are deterministic, bound to G9 and retained in immutable artifacts', () => {
    const reordered = variation.planVariation({ ...scope, ...requests.reading, operations: [...requests.reading.operations].reverse() });
    assert.equal(reordered.id, readingPlan.id);
    readingArtifact = variation.generatePlannedVariation({ ...scope, planId: readingPlan.id });
    evidenceArtifact = variation.generatePlannedVariation({ ...scope, planId: evidencePlan.id });
    assert.notEqual(readingArtifact.artifactDigest, evidenceArtifact.artifactDigest);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(readingArtifact.artifactDir, 'variation-plan.json'))), readingPlan);
    const request = { ...scope, proposal: readingPlan.proposal, variationPlanId: readingPlan.id };
    assert.throws(() => g9.generateVariant({ ...request, proposal: { ...readingPlan.proposal, id: 'tampered' } }), /PLAN_PROPOSAL_MISMATCH/);
    assert.throws(() => g9.selectVariant({ ...request, reviewer: 'Fixture', confirmedArtifactDigest: readingArtifact.artifactDigest }), /G10_EVALUATION_REQUIRED/);
  });
  await check('CLI, MCP and workbench share plans, bytes, current evidence and approval boundaries', async () => {
    const request = { ...publicScope, ...requests.reading }, ref = { ...publicScope, planId: readingPlan.id };
    const cliPlan = cli('plan', request); assert.equal(cliPlan.status, 0, cliPlan.stderr);
    assert.equal(JSON.parse(cliPlan.stdout).id, readingPlan.id);
    const mcpPlan = await client.callTool({ name: 'plan_mechanism_variation', arguments: request });
    assert.ok(!mcpPlan.isError, JSON.stringify(mcpPlan)); assert.equal(JSON.parse(mcpPlan.content[0].text).id, readingPlan.id);
    assert.equal((await (await post('variation-plans', request)).json()).id, readingPlan.id);
    const generated = cli('generate', ref); assert.equal(generated.status, 0, generated.stderr);
    const mcpArtifact = await client.callTool({ name: 'generate_planned_variation', arguments: ref });
    assert.ok(!mcpArtifact.isError, JSON.stringify(mcpArtifact));
    assert.equal(JSON.parse(mcpArtifact.content[0].text).artifactDigest, readingArtifact.artifactDigest);
    assert.equal(JSON.parse(generated.stdout).artifactDigest, readingArtifact.artifactDigest);
    assert.equal((await (await post('planned-variants', ref)).json()).artifactDigest, readingArtifact.artifactDigest);
    const raw = { ...publicScope, proposal: readingPlan.proposal };
    assert.equal((await post('variants', raw)).status, 409);
    assert.equal((await client.callTool({ name: 'generate_mechanism_variant', arguments: raw })).isError, true);
    for (const extra of [{ approved: true }, { dataDir: root }, { artifactDir }, { reviewer: 'automatic' }]) {
      assert.equal((await post('variation-plans', { ...request, ...extra })).status, 409);
    }
    assert.equal((await post('planned-variants', ref, false)).status, 403);
    assert.equal((await post('variation-reviews', { ...ref, approved: true })).status, 404);
    const preview = `${origin}/api/v4/mechanisms/artifacts/${scope.clientScope}/${ready.id.slice(7)}/${readingArtifact.proposalHash.slice(7)}/index.html`;
    assert.equal(await (await fetch(preview)).text(), fs.readFileSync(path.join(readingArtifact.artifactDir, 'index.html'), 'utf8'));
    assert.throws(() => variation.readVariationPlan({ ...scope, clientScope: 'another-fixture', planId: readingPlan.id }), /G9_/);
  });
  await check('two hypotheses are measured by breakpoint and state while all other contracts remain enforced', async () => {
    const result = await client.callTool({ name: 'evaluate_mechanism_variation', arguments: { ...publicScope, planId: readingPlan.id } });
    assert.ok(!result.isError, JSON.stringify(result)); readingEvaluation = JSON.parse(result.content[0].text);
    const evaluated = await post('variation-evaluations', { ...publicScope, planId: evidencePlan.id });
    assert.equal(evaluated.status, 200); evidenceEvaluation = await evaluated.json();
    for (const evaluation of [readingEvaluation, evidenceEvaluation]) {
      assert.equal(evaluation.technicalStatus, 'pass', JSON.stringify({ objectives: evaluation.objectives, comparisons: evaluation.comparisons.filter(row => row.status !== 'pass') }));
      assert.equal(evaluation.gates.G10, 'pending-human');
      assert.equal(evaluation.comparisons.length, 246);
      assert.equal(evaluation.frames.length, 4);
      assert.ok(evaluation.frames.every(frame => frame.base && frame.candidate));
      assert.ok(evaluation.comparisons.filter(row => row.disposition === 'preserved').every(row => row.preservationMatches));
    }
    assert.ok(readingEvaluation.objectives.filter(row => row.criterionId === 'larger-heading').every(row => row.gain === 4));
    assert.ok(evidenceEvaluation.objectives.filter(row => row.criterionId === 'image-before-heading').every(row => row.before === false && row.after === true));
    const rows = evidenceEvaluation.comparisons.filter(row => row.id.startsWith('reading-order@'));
    assert.equal(rows.length, 3);
    assert.ok(rows.every(row => row.after[0] === 'mediaMask'));
    const ref = { ...publicScope, evaluationId: readingEvaluation.id };
    assert.equal(JSON.parse(cli('status', ref).stdout).status, 'pending-human');
    assert.equal(cli('review', ref).status, 1);
    const current = await client.callTool({ name: 'get_variation_evaluation', arguments: ref });
    assert.equal(JSON.parse(current.content[0].text).status, 'pending-human');
    const httpStatus = await fetch(`${origin}/api/v4/mechanisms/variation-evaluation?${new URLSearchParams(ref)}`);
    assert.equal((await httpStatus.json()).status, 'pending-human');
  });
  const selection = () => ({ ...scope, proposal: readingPlan.proposal, variationPlanId: readingPlan.id,
    evaluationId: readingEvaluation.id, reviewer: 'Simulated fixture selection', confirmedArtifactDigest: readingArtifact.artifactDigest });
  const humanReview = evaluation => ({ ...scope, evaluationId: evaluation.id, confirmedEvaluationId: evaluation.id,
    reviewer: 'Simulated independent fixture reviewer', answers: evaluation.hypothesis.perceptualCriteria.map(criterion => ({
      criterionId: criterion.id, verdict: 'accept', rationale: 'Synthetic workflow receipt; no real artistic approval.', frameIds: criterion.frameIds })) });
  await check('technical pass does not approve perception or select a variant', () => {
    assert.throws(() => g9.selectVariant(selection()), /G10_HUMAN_REVIEW_REQUIRED/);
    const input = humanReview(readingEvaluation);
    assert.throws(() => g10.recordPerceptualReview({ ...input, answers: [{ ...input.answers[0], frameIds: ['desktop-end'] }] }), /G10_HUMAN_FRAMES_INCOMPLETE/);
    assert.equal(g10.recordPerceptualReview(input).status, 'accepted');
    assert.equal(g9.selectVariant(selection()).productionStatus, 'not-promoted');
    const rejected = humanReview(evidenceEvaluation); rejected.answers[0].verdict = 'reject';
    assert.equal(g10.recordPerceptualReview(rejected).status, 'rejected');
    assert.throws(() => g9.selectVariant({ ...selection(), proposal: evidencePlan.proposal, variationPlanId: evidencePlan.id,
      evaluationId: evidenceEvaluation.id, confirmedArtifactDigest: evidenceArtifact.artifactDigest }), /G10_HUMAN_REVIEW_NOT_ACCEPTED/);
  });
  await check('a P1-valid candidate can still fail its declared gain', async () => {
    const intent = { ...requests.reading, id: 'weak-gain', operations: requests.reading.operations.map(op =>
      op.operatorId === 'type-scale' ? { ...op, factor: 33 / 32 } : op.operatorId === 'leading' ? { ...op, value: 42 } : op) };
    const plan = variation.planVariation({ ...scope, ...intent });
    variation.generatePlannedVariation({ ...scope, planId: plan.id });
    const evaluation = await g10.evaluateVariation({ ...scope, planId: plan.id });
    assert.equal(evaluation.gates.G4, 'pass'); assert.equal(evaluation.gates.G8, 'pass');
    assert.equal(evaluation.technicalStatus, 'fail'); assert.equal(evaluation.gates.G10, 'fail');
    assert.ok(evaluation.objectives.filter(row => row.criterionId === 'larger-heading').every(row => row.gain === 1 && row.status === 'fail'));
    assert.throws(() => g10.recordPerceptualReview(humanReview(evaluation)), /G10_TECHNICAL_CRITERIA_FAILED/);
  });
  await check('changed evidence, signed plans and artifact bytes invalidate selection and previews', () => {
    const files = [readingEvaluation.frames[0].candidate.path, readingEvaluation.frames[0].base.path,
      path.join(readingArtifact.artifactDir, 'variation-plan.json'),
      store.scopePath(scope.dataDir, scope.clientScope, 'variation-plans', `${readingPlan.id.slice(7)}.json`),
      store.scopePath(scope.dataDir, scope.clientScope, 'variation-evaluations', readingEvaluation.id.slice(7), 'evaluation.json')];
    for (const file of files) {
      const bytes = fs.readFileSync(file);
      try { fs.appendFileSync(file, '\nchanged'); assert.throws(() => g9.selectVariant(selection()), undefined, file); }
      finally { fs.writeFileSync(file, bytes); }
    }
    assert.equal(g10.evaluationStatus({ ...scope, evaluationId: readingEvaluation.id }).status, 'qualified-for-selection');
  });
  await check('a new evaluation expires the earlier perceptual review without recompiling', async () => {
    const previousId = readingEvaluation.id, previousDigest = readingArtifact.artifactDigest;
    const next = await g10.evaluateVariation({ ...scope, planId: readingPlan.id });
    assert.notEqual(next.id, previousId); assert.equal(next.candidateArtifactDigest, previousDigest);
    assert.throws(() => g9.selectVariant(selection()), /G10_EVALUATION_NOT_CURRENT/);
    readingEvaluation = next;
    assert.throws(() => g9.selectVariant(selection()), /G10_HUMAN_REVIEW_REQUIRED/);
  });
  const report = { kind: 'mechanism-variation-fixture', base: { reportPath: base.reportPath, gates: base.report.gates, coverage: base.report.coverage },
    candidates: [readingEvaluation, evidenceEvaluation].map(e => ({ id: e.id, hypothesis: e.hypothesis.id, gates: e.gates, objectives: e.objectives,
      comparisonPath: e.comparisonPath, comparisonSamples: e.comparisons.length, frames: e.frames.length, reportPath: e.candidateReportPath })), checks };
  await check('revocation blocks plans, generation, comparison and selection', () => {
    store.revokeApproval({ ...scope, confirmedRevision: review.direction.revision });
    assert.throws(() => variation.planVariation({ ...scope, ...requests.reading }), /G9_/);
    assert.throws(() => variation.generatePlannedVariation({ ...scope, planId: readingPlan.id }), /G9_/);
    assert.throws(() => g10.evaluationStatus({ ...scope, evaluationId: readingEvaluation.id }), /G9_/);
    assert.throws(() => g9.selectVariant(selection()), /G9_/);
  });
  report.status = checks.length === 10 ? 'pass' : 'fail';
  assert.equal(report.status, 'pass');
  fs.writeFileSync(path.join(root, 'variation-report.json'), JSON.stringify(report, null, 2));
  t.diagnostic(JSON.stringify({ report: path.join(root, 'variation-report.json'), checks: checks.length }));
});
