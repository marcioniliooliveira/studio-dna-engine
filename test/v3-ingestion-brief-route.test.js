'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { handleV3Persistence } = require('../src/server/routes/v3-persistence');

function createFixture(t, { content = '# Study\nA compact evidence summary.', status = 'completed', mode = 'all' } = {}) {
  const rootDir = fs.mkdtempSync(path.join(os.tmpdir(), 'v3-ingestion-brief-'));
  t.after(() => fs.rmSync(rootDir, { recursive: true, force: true }));
  const copiasDir = path.join(rootDir, 'copias');
  const siteSlug = 'case-study-example';
  const siteDir = path.join(copiasDir, siteSlug);
  fs.mkdirSync(siteDir, { recursive: true });
  fs.writeFileSync(path.join(siteDir, 'PIPELINE_STATUS.json'), JSON.stringify({
    status,
    mode,
    siteName: siteSlug,
    url: 'https://example.com/case-study',
    completedAt: '2026-12-01T10:00:00.000Z'
  }));
  fs.writeFileSync(path.join(siteDir, 'INGESTION_BRIEF.md'), content, 'utf8');
  return { rootDir, copiasDir, siteSlug };
}

async function callRoute({ rootDir, copiasDir, siteSlug, hybridRepo = {} }) {
  const response = {
    statusCode: null,
    body: null,
    writeHead(statusCode) { this.statusCode = statusCode; },
    end(body) { this.body = JSON.parse(body); }
  };
  const pathname = `/api/v3/sites/${siteSlug}/ingestion-brief`;
  const req = { method: 'GET', url: pathname };
  const handled = await handleV3Persistence(req, response, pathname, {
    rootDir,
    copiasDir,
    clientesDir: path.join(rootDir, 'clientes'),
    hybridRepo,
    urlObj: new URL(`http://localhost${pathname}`)
  });
  return { handled, ...response };
}

test('serves only the completed bounded L0 artifact with source and content hash', async (t) => {
  const fixture = createFixture(t);
  const result = await callRoute(fixture);
  const expectedContent = '# Study\nA compact evidence summary.';

  assert.equal(result.handled, true);
  assert.equal(result.statusCode, 200);
  assert.deepEqual(result.body, {
    success: true,
    siteSlug: fixture.siteSlug,
    sourceTitle: fixture.siteSlug,
    sourceUrl: 'https://example.com/case-study',
    generatedAt: '2026-12-01T10:00:00.000Z',
    payloadBytes: Buffer.byteLength(expectedContent, 'utf8'),
    sha256: crypto.createHash('sha256').update(expectedContent, 'utf8').digest('hex'),
    content: expectedContent
  });
  assert.equal('path' in result.body, false);
  assert.equal('raw' in result.body, false);
});

test('refuses incomplete pipelines and HTML or oversized L0 files', async (t) => {
  const incomplete = createFixture(t, { status: 'running' });
  const incompleteResult = await callRoute(incomplete);
  assert.equal(incompleteResult.statusCode, 409);

  const html = createFixture(t, { content: '<html><body>not L0</body></html>' });
  const htmlResult = await callRoute(html);
  assert.equal(htmlResult.statusCode, 422);

  const oversized = createFixture(t, { content: 'x'.repeat(2049) });
  const oversizedResult = await callRoute(oversized);
  assert.equal(oversizedResult.statusCode, 413);
});

test('rejects traversal-like site identifiers before reading files', async (t) => {
  const fixture = createFixture(t);
  const result = await callRoute({ ...fixture, siteSlug: '../case-study-example' });
  assert.equal(result.statusCode, 400);
});
