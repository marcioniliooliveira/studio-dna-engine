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
const { fidelityFixture } = require('../fixtures/mechanism-fidelity');
const g9 = require('../../src/quality/mechanism-readiness');
const store = require('../../src/quality/g9-store');
const { verifyMechanismBase } = require('../../src/quality/mechanism-fidelity');
const { createStudioDnaMcpServer } = require('../../src/mcp');
const { createV4WorkbenchApiHandler } = require('../../src/server/routes/v4-workbench-api');
const { createMechanismDirection, recordMechanismApproval } = require('../../src/design/mechanism-art-direction');
const { hashCanonical } = require('../../src/shared/canonical-json');

test('G9 end to end: measured Chromium base, same CLI/MCP/workbench artifact, current human approval', { timeout: 120000 }, async t => {
  const parent = process.env.G9_REPORT_ROOT ? path.resolve(process.env.G9_REPORT_ROOT) : os.tmpdir();
  fs.mkdirSync(parent, { recursive: true });
  const root = fs.mkdtempSync(path.join(parent, 'g9-fixture-'));
  if (!process.env.G9_REPORT_ROOT) t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { review } = fidelityFixture(root);
  const artifactDir = path.join(root, 'base'), reportDir = path.join(root, 'reports');
  const clientScope = review.direction.clientScope, dataDir = review.dataDir;
  const scopes = { dataDir, clientScope };
  const proposal = { id: 'larger-heading', hypothesis: 'Increase heading scale within the approved P1 without changing topology or dynamics.',
    values: { 'scene/size': { value: 36, unit: 'px' } } };
  const checks = [];
  const check = async (name, fn) => t.test(name, async () => { await fn(); checks.push({ scenario: name, status: 'pass' }); });
  const serverMcp = createStudioDnaMcpServer({ dataDir });
  const client = new Client({ name: 'isolated-g9-fixture', version: '1.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([client.connect(clientTransport), serverMcp.connect(serverTransport)]);
  t.after(async () => { await client.close(); await serverMcp.close(); });
  const handler = createV4WorkbenchApiHandler({ workspaceRoot: root, dataDir,
    canExecuteSection: req => req.headers['x-fixture-mutation'] === 'allowed' });
  const server = http.createServer((req, res) => handler(req, res).catch(error => { res.writeHead(500); res.end(error.message); }));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const post = (body, route = '/api/v4/mechanisms/variants', authorized = true) => fetch(origin + route, {
    method: 'POST', headers: { 'content-type': 'application/json', ...(authorized ? { 'x-fixture-mutation': 'allowed' } : {}) }, body: JSON.stringify(body) });
  const cli = (command, body) => {
    const filename = path.join(root, 'cli-request.json'); fs.writeFileSync(filename, JSON.stringify(body));
    return spawnSync(process.execPath, [path.resolve(__dirname, '../../scripts/mechanism-readiness.js'), command, filename, '--data-dir', dataDir], { encoding: 'utf8', timeout: 15000 });
  };
  await check('approval alone and fake pass flags cannot generate', async () => {
    assert.equal(g9.status(scopes).status, 'blocked');
    const fake = { clientScope, readinessId: `sha256:${'0'.repeat(64)}`, proposal };
    assert.throws(() => g9.generateVariant({ ...fake, dataDir }), /G9_READINESS_REQUIRED/);
    assert.equal(cli('generate', fake).status, 1);
    assert.equal((await post(fake)).status, 409);
    assert.equal((await client.callTool({ name: 'generate_mechanism_variant', arguments: fake })).isError, true);
    assert.throws(() => require('../../src/pipeline/dna-composer').composeFromDnaIr({ compilerContext: review.compilerContext, mechanismReview: review }), /G9_COMPILER_ACCESS_REQUIRED/);
    assert.equal(fs.existsSync(store.scopePath(dataDir, clientScope, 'variants')), false);
  });
  g9.buildRecoveryBase({ review, outputPath: path.join(artifactDir, 'index.html') });
  await check('base recovery cannot be reused for an alternative P1 proposal', () => {
    assert.throws(() => g9.buildRecoveryBase({ review: { ...review, proposal }, outputPath: path.join(root, 'bypass/index.html') }), /G9_BASE_PROPOSAL_ALREADY_PINNED/);
    assert.equal(fs.existsSync(path.join(root, 'bypass')), false);
  });
  const evaluation = await verifyMechanismBase({ review, artifactDir, reportDir });
  assert.equal(evaluation.report.status, 'pass', JSON.stringify(evaluation.report.results.filter(row => row.status !== 'pass')));
  const issueInput = { review, artifactDir, reportPath: evaluation.reportPath };
  const issued = g9.issueReadiness(issueInput);
  const request = { clientScope, readinessId: issued.id, proposal };
  let generated, candidateEvaluation;
  await check('CLI, MCP and workbench use identical immutable bytes', async () => {
    const { authorizeMechanismVariant, buildMechanismVariantSpecs } = require('../../src/design/mechanism-art-direction');
    assert.equal(authorizeMechanismVariant({ ...request, dataDir }).directionRevision, review.direction.revision);
    assert.equal(buildMechanismVariantSpecs({ ...request, dataDir, proposals: [proposal] })[0].proposalHash, hashCanonical(proposal));
    const result = cli('generate', request); assert.equal(result.status, 0, result.stderr); generated = JSON.parse(result.stdout);
    const mcp = await client.callTool({ name: 'generate_mechanism_variant', arguments: request });
    assert.ok(!mcp.isError, JSON.stringify(mcp));
    const httpResult = await post(request); assert.equal(httpResult.status, 200);
    const httpBody = await httpResult.json(), mcpBody = JSON.parse(mcp.content[0].text);
    assert.equal(mcpBody.artifactDigest, generated.artifactDigest); assert.equal(httpBody.artifactDigest, generated.artifactDigest);
    assert.equal(generated.selectionStatus, 'pending-human'); assert.equal(generated.renderingStatus, 'not-evaluated');
    assert.equal((await post(request, '/api/v4/section/variants')).status, 200);
    const preview = `/api/v4/mechanisms/artifacts/${clientScope}/${issued.id.slice(7)}/${generated.proposalHash.slice(7)}/index.html`;
    assert.equal(await (await fetch(origin + preview)).text(), fs.readFileSync(path.join(generated.artifactDir, 'index.html'), 'utf8'));
    assert.equal((await fetch(origin + preview.replace('index.html', 'publication.json'))).status, 404);
  });
  await check('remote requests cannot replace store, approval, renderer, proposal bounds or mutation authorization', async () => {
    for (const extra of [{ dataDir: root }, { approved: true }, { artifactDir }, { renderer: 'legacy' }]) assert.equal((await post({ ...request, ...extra })).status, 409);
    assert.equal((await post(request, '/api/v4/mechanisms/variants', false)).status, 403);
    const tooLarge = { ...proposal, values: { 'scene/size': { value: 999, unit: 'px' } } };
    assert.throws(() => g9.generateVariant({ ...request, dataDir, proposal: tooLarge }), /P1|RANGE/);
    assert.throws(() => g9.generateVariant({ ...request, dataDir, clientScope: 'another-fixture' }), /G9_/);
    for (const route of ['section/lock', 'section/authorize', 'section/promote']) assert.equal((await post({ approved: true }, `/api/v4/${route}`)).status, 409);
  });
  await check('generated variant is measured again before explicit human selection', async () => {
    const candidateReview = g9.authorizeVariant({ ...request, dataDir }).review;
    candidateEvaluation = await verifyMechanismBase({ review: candidateReview, artifactDir: generated.artifactDir, reportDir: path.join(root, 'candidate-reports') });
    assert.equal(candidateEvaluation.report.status, 'pass');
    assert.ok(candidateEvaluation.report.results.filter(row => row.id.startsWith('font-size@')).every(row => row.actual === 36));
    assert.throws(() => g9.selectVariant({ ...request, dataDir, reportPath: evaluation.reportPath, reviewer: 'Fixture human', confirmedArtifactDigest: generated.artifactDigest }), /FIDELITY_/);
    const selection = g9.selectVariant({ ...request, dataDir, reportPath: candidateEvaluation.reportPath, reviewer: 'Simulated isolated human', confirmedArtifactDigest: generated.artifactDigest });
    assert.equal(selection.status, 'selected'); assert.equal(selection.productionStatus, 'not-promoted');
    assert.equal(cli('select', { ...request, reportPath: candidateEvaluation.reportPath, confirmedArtifactDigest: generated.artifactDigest }).status, 1);
  });
  await check('forged report with recalculated digest cannot replace browser evidence', () => {
    const forged = structuredClone(evaluation.report); forged.environment.browserVersion = 'fabricated-browser';
    const { digest: ignored, ...payload } = forged; forged.digest = hashCanonical(payload);
    const directory = path.join(root, 'forged'); fs.mkdirSync(directory);
    const reportPath = path.join(directory, 'mechanism-fidelity.json'); fs.writeFileSync(reportPath, JSON.stringify(forged));
    fs.copyFileSync(path.join(path.dirname(evaluation.reportPath), 'mechanism-observations.json'), path.join(directory, 'mechanism-observations.json'));
    assert.throws(() => g9.issueReadiness({ ...issueInput, reportPath }), /G9_TRUSTED_BROWSER_EVIDENCE_REQUIRED/);
    assert.equal(g9.status(scopes).status, 'ready');
  });
  await check('changed source resources, L1, base artifact, report and current receipt invalidate G9', () => {
    const files = [review.direction.brief.baseProgram.resources[0].source,
      path.resolve(review.compilerContext.rootDir, review.compilerContext.l1Ref.path), path.join(artifactDir, 'base.css'), evaluation.reportPath,
      store.scopePath(dataDir, clientScope, 'current.json')];
    for (const file of files) {
      const bytes = fs.readFileSync(file);
      try { fs.appendFileSync(file, '\nchanged'); assert.equal(g9.status(scopes).status, 'blocked', file); assert.throws(() => g9.generateVariant({ ...request, dataDir })); }
      finally { fs.writeFileSync(file, bytes); }
      assert.equal(g9.status(scopes).status, 'ready');
    }
  });
  await check('revocation blocks every access; reapproving the same revision does not revive old G9', async () => {
    store.revokeApproval({ ...scopes, confirmedRevision: review.direction.revision });
    assert.equal(cli('generate', request).status, 1);
    assert.equal((await post(request)).status, 409);
    assert.equal((await client.callTool({ name: 'generate_mechanism_variant', arguments: request })).isError, true);
    assert.throws(() => g9.selectVariant({ ...request, dataDir, reportPath: candidateEvaluation.reportPath, reviewer: 'Fixture', confirmedArtifactDigest: generated.artifactDigest }), /G9_/);
    recordMechanismApproval({ ...review, reviewer: 'Isolated human reapproval', confirmedRevision: review.direction.revision });
    assert.equal(g9.status(scopes).status, 'blocked');
    assert.throws(() => g9.issueReadiness(issueInput), /G9_EVIDENCE_APPROVAL_MISMATCH/);
    const updated = createMechanismDirection({ ...review.direction, compilerContext: review.compilerContext, thesis: `${review.direction.thesis} Revised.` });
    recordMechanismApproval({ ...review, direction: updated, reviewer: 'Isolated human next revision', confirmedRevision: updated.revision });
    assert.throws(() => g9.generateVariant({ ...request, dataDir }), /G9_HUMAN_APPROVAL_NOT_CURRENT/);
  });
  const report = { kind: 'mechanism-readiness-fixture', status: checks.length === 8 ? 'pass' : 'fail', checks,
    browser: evaluation.report.environment.browserVersion, baseGates: evaluation.report.gates, baseCoverage: evaluation.report.coverage,
    candidateGates: candidateEvaluation?.report.gates, candidateCoverage: candidateEvaluation?.report.coverage,
    baseReport: evaluation.reportPath, candidateReport: candidateEvaluation?.reportPath, artifactDigest: generated?.artifactDigest,
    finalAuthorization: 'revoked/superseded by fixture; selection never promotes production' };
  fs.writeFileSync(path.join(root, 'g9-report.json'), JSON.stringify(report, null, 2));
  t.diagnostic(JSON.stringify({ report: path.join(root, 'g9-report.json'), checks: checks.length, gates: report.baseGates }));
});
