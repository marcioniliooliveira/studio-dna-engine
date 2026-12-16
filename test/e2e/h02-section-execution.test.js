'use strict';

const assert = require('node:assert/strict');

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');
const test = require('node:test');

const { startPreviewServer } = require('../../src/server/preview-server');

test('preview denies stale, concurrent and replayed H02 grants without writes', async (t) => {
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

  function grant(brief) {
    const { revision } = require('../../src/design/h02-section-gate').analyzeH02Input(brief).payload;
    return { clientScope, sectionId, executeNow: true,
      h02: { input: brief, revision, directionId: 'reference-proof', authorizationId: brief.workspaceId } };
  }
  const { clientScope, sectionId } = input;
  const old = await grant(input);
  const current = await grant({
    ...input,
    objective: 'Find historical records from the city archive.',
    copy: { ...input.copy, body: 'Find historical records in the public collection.' }
  });

  for (const body of [old, current]) {
    assert.equal((await post('section/authorize', body.h02)).status, 409);
  }
  const responses = await Promise.all([old, current, current].map(body => post('section/variants', body)));
  responses.push(await post('section/variants', current));
  for (const result of responses) assert.deepEqual(result, { status: 409, body: { error: 'G9_INVALID_REQUEST' } });
  assert.equal(fs.existsSync(registry), false);
});
