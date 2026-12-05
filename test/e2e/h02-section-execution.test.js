'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');
const test = require('node:test');
const { load } = require('cheerio');
const { startPreviewServer } = require('../../src/server/preview-server');

test('preview daemon builds one immutable H02 section and rejects stale and used grants before writing', async (t) => {
  const workspaceDir = fs.mkdtempSync(path.join(os.tmpdir(), 'h02-execution-'));
  const server = startPreviewServer({ workspaceDir, port: 0, silent: true });
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(workspaceDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  });
  if (!server.listening) await once(server, 'listening');
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/v4/`;
  async function post(route, body) {
    const response = await fetch(baseUrl + route, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    return { status: response.status, body: await response.json() };
  }

  const registry = path.join(workspaceDir, 'data', 'h02-artifacts');
  const input = {
    workspaceId: '0de197f0-5d94-493f-a39f-79d4ebafc03a',
    clientScope: 'archive',
    sectionId: 'sec-home-hero',
    brandName: 'Municipal Archive',
    objective: 'Explore the collection of city documents.',
    copy: { headline: 'The city archive', body: 'Browse historical records and printed maps.' },
    facts: ['2,000 records are catalogued.', 'Maps & photographs are available.'],
    media: [],
    priority: 'message',
    reference: {
      url: 'https://museum.example.org/exhibitions',
      locator: 'main > section:first-child',
      observation: 'The catalogued count appears before the heading.',
      lead: 'proof'
    }
  };

  async function grant(brief) {
    const proposal = await post('direction/evidence', brief);
    assert.equal(proposal.status, 200);
    const selection = { input: brief, revision: proposal.body.revision, directionId: 'reference-proof' };
    const authorization = await post('section/authorize', selection);
    assert.equal(authorization.status, 200);
    return {
      clientScope: brief.clientScope, sectionId: brief.sectionId, executeNow: true,
      h02: { ...selection, authorizationId: authorization.body.authorizationId }
    };
  }
  const old = await grant(input);
  const current = await grant({
    ...input,
    objective: 'Find historical records from the city archive.',
    copy: { ...input.copy, body: 'Find historical records in the public collection.' }
  });

  const stale = await post('section/variants', old);
  assert.deepEqual(stale, { status: 409, body: { error: 'H02_AUTHORIZATION_REQUIRED' } });
  assert.equal(fs.existsSync(registry), false);

  const responses = await Promise.all([post('section/variants', current), post('section/variants', current)]);
  assert.deepEqual(responses.map(({ status }) => status).sort(), [200, 409]);
  const success = responses.find(({ status }) => status === 200);
  const artifact = success.body.execution.variants[0].value;
  assert.equal(artifact.revision, current.h02.revision);
  assert.equal(artifact.directionId, 'reference-proof');
  assert.equal(artifact.sha256, createHash('sha256').update(artifact.html).digest('hex'));
  const document = load(artifact.html);
  assert.equal(document('main > section').length, 1);
  assert.deepEqual(document('main > section > [data-h02-part]').map((_, element) =>
    document(element).attr('data-h02-part')).get(), ['proof', 'message']);
  assert.match(artifact.html, /2,000 records are catalogued/);
  assert.match(artifact.html, /Find historical records in the public collection/);
  assert.doesNotMatch(artifact.html, /Find historical records from the city archive/);
  assert.match(artifact.html, /Maps &amp; photographs/);

  const artifactDir = path.join(registry, input.clientScope, input.workspaceId, 'artifacts', 'h02-section');
  const files = fs.readdirSync(artifactDir);
  assert.deepEqual(files, [`${artifact.recordSha256}.json`]);
  const stored = fs.readFileSync(path.join(artifactDir, files[0]), 'utf8');
  assert.equal(createHash('sha256').update(stored).digest('hex'), artifact.recordSha256);
  assert.equal(JSON.parse(stored).value.html, artifact.html);
  assert.equal(JSON.parse(stored).value.specHash, success.body.specs[0].specHash);

  const used = await post('section/variants', current);
  assert.deepEqual(used, { status: 409, body: { error: 'H02_AUTHORIZATION_REQUIRED' } });
  assert.deepEqual(fs.readdirSync(artifactDir), files);
  assert.equal(fs.readFileSync(path.join(artifactDir, files[0]), 'utf8'), stored);
});
