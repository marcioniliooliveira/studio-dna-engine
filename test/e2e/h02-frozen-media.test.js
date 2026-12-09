'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { once } = require('node:events');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { load } = require('cheerio');
const { startPreviewServer } = require('../../src/server/preview-server');
const { MEDIA_URL, IMG_BYTES, startH02MediaOrigin } = require('../fixtures/h02-media-origin');

test('H02 captures frozen media offline and blocks promotion when stored media is absent or altered', async (t) => {
  const workspaceDir = fs.mkdtempSync(path.join(os.tmpdir(), 'h02-frozen-media-'));
  const origin = await startH02MediaOrigin();
  const server = startPreviewServer({ workspaceDir, port: 0, silent: true, h02MediaTransport: origin.transport });
  t.after(async () => {
    await Promise.all([server, origin.server].map(instance => new Promise(resolve => instance.close(resolve))));
    fs.rmSync(workspaceDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  });
  if (!server.listening) await once(server, 'listening');
  async function post(route, data) {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/v4/${route}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
    });
    return { status: response.status, body: await response.json() };
  }

  const workspaceId = '0de197f0-5d94-493f-a39f-79d4ebafc03a';
  const clientScope = 'archive';
  const sectionId = 'sec-home-hero';
  const input = {
    workspaceId, clientScope, sectionId, brandName: 'Municipal Archive',
    objective: 'Help readers find city documents.',
    copy: { headline: 'City archive', body: 'Browse the catalog of maps and records.' },
    facts: ['The archive has 2,000 catalogued items.'],
    media: [MEDIA_URL], priority: 'media',
    reference: {
      url: 'https://museum.example.org/exhibitions', locator: 'main > section',
      observation: 'A collection photo introduces the archive.', lead: 'media'
    }
  };
  async function generate(brief) {
    const proposal = await post('direction/evidence', brief);
    assert.equal(proposal.status, 200);
    const selection = { input: brief, revision: proposal.body.revision, directionId: 'brief-media' };
    const grant = await post('section/authorize', selection);
    assert.equal(grant.status, 200);
    return post('section/variants', {
      clientScope, sectionId, executeNow: true, h02: { ...selection, authorizationId: grant.body.authorizationId }
    });
  }

  const execution = await generate(input);
  assert.equal(execution.status, 200);
  assert.equal(origin.requests(), 1);
  const artifact = execution.body.execution.variants[0].value;
  assert.equal(artifact.frozenMedia.length, 1);
  const [asset] = artifact.frozenMedia;
  assert.equal(asset.sha256, createHash('sha256').update(IMG_BYTES).digest('hex'));
  const doc = load(artifact.html);
  assert.equal(doc('img').attr('src'), `data:image/png;base64,${IMG_BYTES.toString('base64')}`);
  assert.equal(artifact.html.includes(MEDIA_URL), false);

  const target = { clientScope, workspaceId, buildSha256: artifact.sha256, buildRecordSha256: artifact.recordSha256 };
  const captures = await post('section/capture', target);
  assert.equal(captures.status, 200);
  assert.equal(captures.body.frames.length, 2);
  assert.equal(origin.requests(), 1);
  const captured = { ...target, captureRecordSha256: captures.body.captureRecordSha256 };
  const review = await post('section/review', {
    ...captured, reviewer: 'Reviewer', notes: 'The frozen image appears in both sizes.', decision: 'approved'
  });
  assert.equal(review.status, 200);
  const chain = { ...captured, reviewRecordSha256: review.body.reviewRecordSha256 };

  const records = path.join(workspaceDir, 'data', 'h02-artifacts', clientScope, workspaceId, 'artifacts');
  const stored = path.join(records, 'h02-media', `${asset.recordSha256}.json`);
  const original = fs.readFileSync(stored);
  const promotionDir = path.join(records, 'h02-promotion');
  fs.unlinkSync(stored);
  assert.deepEqual(await post('section/promote', chain), {
    status: 409, body: { error: 'H02_FROZEN_MEDIA_MISSING' }
  });
  assert.equal(fs.existsSync(promotionDir), false);

  const tampered = JSON.parse(original.toString('utf8'));
  tampered.value.base64 = Buffer.from('changed bytes').toString('base64');
  fs.writeFileSync(stored, JSON.stringify(tampered));
  assert.deepEqual(await post('section/promote', chain), {
    status: 409, body: { error: 'H02_FROZEN_MEDIA_INTEGRITY' }
  });
  assert.equal(fs.existsSync(promotionDir), false);

  fs.writeFileSync(stored, original);
  const verified = await post('section/promote', chain);
  assert.equal(verified.status, 200);
  assert.equal(verified.body.status, 'verified');
  assert.equal(origin.requests(), 1);
  assert.equal(fs.readdirSync(promotionDir).length, 1);

  const missingAtOrigin = await generate({ ...input, copy: { ...input.copy, headline: 'New edition' } });
  assert.deepEqual(missingAtOrigin, { status: 422, body: { error: 'H02_MEDIA_FETCH_FAILED' } });
  assert.equal(origin.requests(), 2);
  assert.equal(fs.readdirSync(path.join(records, 'h02-section')).length, 1);
});
