'use strict';

const assert = require('node:assert/strict');
const http = require('node:http');
const test = require('node:test');
const { createV4WorkbenchApiHandler } = require('../../src/server/routes/v4-workbench-api');

function input(overrides = {}) {
  return {
    workspaceId: '0de197f0-5d94-493f-a39f-79d4ebafc03a',
    clientScope: 'archive',
    sectionId: 'sec-home-hero',
    brandName: 'Arquivo Municipal',
    objective: 'Ajudar visitantes a encontrar documentos históricos.',
    facts: ['O acervo tem 2 mil documentos catalogados.'],
    media: [],
    priority: 'message',
    reference: {
      url: 'https://museum.example.org/exhibitions',
      locator: 'main > section:first-child',
      observation: 'Uma prova de acervo vem antes do título.',
      lead: 'proof'
    },
    ...overrides
  };
}

async function withApi(run) {
  const executed = [];
  const handler = createV4WorkbenchApiHandler({
    variantExecutor: async (spec) => {
      executed.push(spec);
      return { received: spec.variantId };
    }
  });
  const server = http.createServer((req, res) => handler(req, res, req.url));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const post = async (path, payload) => {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/v4/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return { status: response.status, body: await response.json() };
  };
  try {
    await run(post, executed);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

const { analyzeH02Input, createH02SectionGate } = require('../../src/design/h02-section-gate');

test('read-only H02 analysis binds reference and briefing without issuing a grant', () => {
  const first = analyzeH02Input(input());
  assert.equal(first.status, 200);
  assert.deepEqual(first.payload.directions.map(d => d.lead), ['message', 'proof']);
  assert.equal(first.payload.directions[1].evidence.locator, input().reference.locator);
  const cosmetic = analyzeH02Input(input({ brandName: 'Arquivo da Cidade' }));
  assert.deepEqual(cosmetic.payload.directions.map(d => d.order), first.payload.directions.map(d => d.order));
  assert.notEqual(cosmetic.payload.revision, first.payload.revision);
  assert.deepEqual(analyzeH02Input(input({ priority: 'proof' })).payload.directions.map(d => d.lead), ['proof']);
  assert.equal(first.payload.authorizationId, undefined);
});

test('H02 refuses missing or synthetic reference, read-only brief and media without assets', () => {
  for (const [patch, error] of [
    [{ reference: null }, 'H02_INVALID_INPUT'],
    [{ reference: { ...input().reference, url: 'https://example.com' } }, 'H02_REFERENCE_REQUIRED'],
    [{ objective: 'Analyze only, do not modify anything.' }, 'H02_READ_ONLY'],
    [{ priority: 'media' }, 'H02_MEDIA_REQUIRED']
  ]) assert.deepEqual(analyzeH02Input(input(patch)), { status: 422, payload: { error } });
});

test('H02 analysis cannot authorize, execute or lock a build on the workbench', () => withApi(async (post, executed) => {
  const brief = input();
  const selection = { input: brief, revision: analyzeH02Input(brief).payload.revision, directionId: 'brief-message' };
  const target = { clientScope: brief.clientScope, sectionId: brief.sectionId, executeNow: true };
  for (const [route, payload, error] of [
    ['direction/evidence', brief, 'G9_MECHANISM_MIGRATION_REQUIRED:h02-direction-presets'],
    ['section/authorize', selection, 'G9_MECHANISM_MIGRATION_REQUIRED:/api/v4/section/authorize'],
    ['section/lock', target, 'G9_MECHANISM_MIGRATION_REQUIRED:/api/v4/section/lock'],
    ['section/variants', target, 'G9_INVALID_REQUEST'],
    ['section/variants', { ...target, h02: { ...selection, authorizationId: brief.workspaceId } }, 'G9_INVALID_REQUEST']
  ]) assert.deepEqual(await post(route, payload), { status: 409, body: { error } });
  assert.deepEqual(executed, []);
}));

test('neither current nor revoked H02 revisions replace G9', () => withApi(async post => {
  const gate = createH02SectionGate();
  for (const brief of [input(), input({ objective: 'Ajudar pesquisadores a localizar manuscritos.' })]) {
    const { revision } = analyzeH02Input(brief).payload;
    const request = { input: brief, revision, directionId: 'brief-message' };
    assert.throws(() => gate.propose(brief), /G9_MECHANISM_MIGRATION_REQUIRED:h02-direction-presets/);
    assert.throws(() => gate.authorize(request), /G9_MECHANISM_MIGRATION_REQUIRED:authorize/);
    assert.throws(() => gate.claim({ h02: request }), /G9_MECHANISM_MIGRATION_REQUIRED:claim/);
    const revoke = await post('direction/revoke', { workspaceId: brief.workspaceId, revision });
    assert.equal(revoke.status, 200);
    assert.equal((await post('section/authorize', request)).status, 409);
  }
}));
