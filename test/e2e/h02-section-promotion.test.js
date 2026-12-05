'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { once } = require('node:events');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { startPreviewServer } = require('../../src/server/preview-server');
const { createArtifactRegistry } = require('../../src/orchestration/artifact-registry');
const compiler = require('../../src/compiler/h02-section-executor');
const { forceMessageFirst } = require('../fixtures/h02-hierarchy-regression');

test('H02 promotion requires intact captures and an approved review for exactly the registered build', async (t) => {
  const workspaceDir = fs.mkdtempSync(path.join(os.tmpdir(), 'h02-promotion-'));
  const server = startPreviewServer({ workspaceDir, port: 0, silent: true });
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    fs.rmSync(workspaceDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  });
  if (!server.listening) await once(server, 'listening');

  async function post(route, data) {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/v4/${route}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return { status: response.status, body: await response.json() };
  }

  const workspaceId = '0de197f0-5d94-493f-a39f-79d4ebafc03a';
  const clientScope = 'archive';
  const sectionId = 'sec-home-hero';
  const artifactRoot = path.join(workspaceDir, 'data', 'h02-artifacts', clientScope, workspaceId, 'artifacts');
  const exists = type => fs.existsSync(path.join(artifactRoot, type));
  async function build(headline, objective = 'Help readers find city documents.') {
    const input = {
      workspaceId, clientScope, sectionId, brandName: 'Municipal Archive', objective,
      copy: { headline, body: 'Browse the catalog of maps and records.' },
      facts: ['The archive has 2,000 catalogued items.'], media: [], priority: 'message',
      reference: {
        url: 'https://museum.example.org/exhibitions',
        locator: 'main > section', observation: 'The collection is shown before the introduction.', lead: 'proof'
      }
    };
    const proposal = await post('direction/evidence', input);
    assert.equal(proposal.status, 200);
    const selection = { input, revision: proposal.body.revision, directionId: 'reference-proof' };
    const auth = await post('section/authorize', selection);
    assert.equal(auth.status, 200);
    const execution = await post('section/variants', {
      clientScope, sectionId, executeNow: true, h02: { ...selection, authorizationId: auth.body.authorizationId }
    });
    assert.equal(execution.status, 200);
    const { sha256, recordSha256 } = execution.body.execution.variants[0].value;
    return { clientScope, workspaceId, buildSha256: sha256, buildRecordSha256: recordSha256 };
  }

  const a = await build('City archive');
  const b = await build('Maps and photographs');
  const sameHtml = await build('City archive', 'Help researchers search for municipal records.');
  assert.notEqual(a.buildSha256, b.buildSha256);
  assert.notEqual(a.buildRecordSha256, sameHtml.buildRecordSha256);
  assert.equal(a.buildSha256, sameHtml.buildSha256);

  async function blocked(payload, error) {
    const response = await post('section/promote', payload);
    assert.deepEqual(response, { status: 409, body: { error } });
    assert.equal(exists('h02-promotion'), false);
  }
  await blocked(a, 'H02_CAPTURE_REQUIRED');
  await blocked({ ...a, captureRecordSha256: 'f'.repeat(64) }, 'H02_CAPTURE_REQUIRED');

  const capturesA = await post('section/capture', a);
  assert.equal(capturesA.status, 200);
  assert.equal(capturesA.body.buildSha256, a.buildSha256);
  assert.deepEqual(capturesA.body.frames.map(frame => [frame.id, frame.width, frame.height]), [
    ['desktop', 1440, 900], ['mobile', 390, 844]
  ]);
  for (const frame of capturesA.body.frames) {
    const png = Buffer.from(frame.pngBase64, 'base64');
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(createHash('sha256').update(png).digest('hex'), frame.sha256);
  }
  const chainA = { ...a, captureRecordSha256: capturesA.body.captureRecordSha256 };
  await blocked(chainA, 'H02_REVIEW_REQUIRED');
  await blocked({ ...chainA, reviewRecordSha256: 'f'.repeat(64) }, 'H02_REVIEW_REQUIRED');
  await blocked({ ...b, captureRecordSha256: chainA.captureRecordSha256 }, 'H02_EVIDENCE_BUILD_MISMATCH');
  await blocked({ ...sameHtml, captureRecordSha256: chainA.captureRecordSha256 }, 'H02_EVIDENCE_BUILD_MISMATCH');

  const decision = { reviewer: 'Reviewer A', notes: 'Checked the hierarchy on both viewports.' };
  const rejected = await post('section/review', { ...chainA, ...decision, decision: 'rejected' });
  assert.equal(rejected.status, 200);
  await blocked({ ...chainA, reviewRecordSha256: rejected.body.reviewRecordSha256 }, 'H02_REVIEW_REJECTED');
  const approved = await post('section/review', { ...chainA, ...decision, decision: 'approved' });
  assert.equal(approved.status, 200);
  const capturesB = await post('section/capture', b);
  assert.equal(capturesB.status, 200);
  await blocked({
    ...b, captureRecordSha256: capturesB.body.captureRecordSha256,
    reviewRecordSha256: approved.body.reviewRecordSha256
  }, 'H02_EVIDENCE_BUILD_MISMATCH');

  const promotionInput = { ...chainA, reviewRecordSha256: approved.body.reviewRecordSha256 };

  const registry = createArtifactRegistry({ rootDir: path.join(workspaceDir, 'data', 'h02-artifacts') });
  const identity = { clientId: clientScope, runId: workspaceId, type: 'h02-section' };
  const stored = registry.read({ ...identity, sha256: a.buildRecordSha256,
    relativePath: `${clientScope}/${workspaceId}/artifacts/h02-section/${a.buildRecordSha256}.json` });
  for (const html of [
    stored.value.html.replace(/(<ul data-h02-part="proof">.*?<\/ul>)\s*(<header data-h02-part="message">.*?<\/header>)/s, '$2\n$1'),
    stored.value.html.replace('</style>', '[data-h02-part="message"] { order: -1; }</style>')
  ]) {
    assert.notEqual(html, stored.value.html);
    const sha256 = createHash('sha256').update(html).digest('hex');
    const regressed = registry.putJson({ ...identity, sources: stored.sources, value: { ...stored.value, html, sha256 } });
    const badBuild = { ...a, buildSha256: sha256, buildRecordSha256: regressed.sha256 };
    const badCaptures = await post('section/capture', badBuild);
    assert.equal(badCaptures.status, 200);
    assert.ok(badCaptures.body.frames.every(frame => frame.visualOrder[0] === 'message'));
    const badChain = { ...badBuild, captureRecordSha256: badCaptures.body.captureRecordSha256 };
    const badReview = await post('section/review', { ...badChain, ...decision, decision: 'approved' });
    assert.equal(badReview.status, 200);
    await blocked({ ...badChain, reviewRecordSha256: badReview.body.reviewRecordSha256 }, 'H02_BUILD_HIERARCHY_REGRESSION');
  }

  const compile = compiler.compileSection;
  const mutant = t.mock.method(compiler, 'compileSection', (spec, media) => forceMessageFirst(compile, spec, media));
  try {
    await blocked(promotionInput, 'H02_METAMORPHIC_REGRESSION');
    assert.ok(mutant.mock.callCount() > 0);
  } finally {
    mutant.mock.restore();
  }

  const capturePath = path.join(artifactRoot, 'h02-capture', `${chainA.captureRecordSha256}.json`);
  const intact = fs.readFileSync(capturePath);
  fs.writeFileSync(capturePath, '{}');
  await blocked(promotionInput, 'H02_EVIDENCE_INTEGRITY');
  fs.writeFileSync(capturePath, intact);
  const verified = await post('section/promote', promotionInput);
  assert.equal(verified.status, 200);
  assert.equal(verified.body.status, 'verified');
  assert.equal(verified.body.buildSha256, a.buildSha256);
  assert.match(verified.body.hierarchyGateSha256, /^[a-f0-9]{64}$/);
  const receipt = fs.readFileSync(path.join(artifactRoot, 'h02-promotion', `${verified.body.promotionRecordSha256}.json`), 'utf8');
  assert.equal(createHash('sha256').update(receipt).digest('hex'), verified.body.promotionRecordSha256);
  assert.deepEqual(JSON.parse(receipt).sources, {
    buildRecordSha256: a.buildRecordSha256,
    captureRecordSha256: chainA.captureRecordSha256,
    reviewRecordSha256: approved.body.reviewRecordSha256,
    hierarchyGateSha256: verified.body.hierarchyGateSha256
  });

  const { frames, buildSha256, buildRecordSha256 } = capturesA.body;
  const legacyCaptures = registry.putJson({
    ...identity,
    type: 'h02-capture',
    sources: { buildRecordSha256 },
    value: { buildSha256, buildRecordSha256, frames: frames.map(({ visualOrder: _order, ...frame }) => frame) }
  });
  const legacyChain = { ...a, captureRecordSha256: legacyCaptures.sha256 };
  const legacyReview = await post('section/review', { ...legacyChain, ...decision, decision: 'approved' });
  assert.equal(legacyReview.status, 200);
  const legacyPromotion = await post('section/promote', {
    ...legacyChain, reviewRecordSha256: legacyReview.body.reviewRecordSha256
  });
  assert.equal(legacyPromotion.status, 200);
  assert.equal(legacyPromotion.body.hierarchyGateSha256, verified.body.hierarchyGateSha256);
});
