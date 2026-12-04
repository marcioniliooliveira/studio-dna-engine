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

test('H02 grounds distinct section hierarchies in briefing and reference', () => withApi(async (post) => {
  const first = await post('direction/evidence', input());
  assert.equal(first.status, 200);
  assert.deepEqual(first.body.directions.map((d) => d.lead), ['message', 'proof']);
  assert.equal(first.body.directions[1].evidence.locator, input().reference.locator);
  const cosmetic = await post('direction/evidence', input({ brandName: 'Arquivo da Cidade' }));
  assert.deepEqual(cosmetic.body.directions.map((d) => d.order), first.body.directions.map((d) => d.order));
  const different = await post('direction/evidence', input({ priority: 'proof' }));
  assert.deepEqual(different.body.directions.map((d) => d.lead), ['proof']);
}));

test('H02 refuses missing or synthetic reference, read-only brief and media without assets', () => withApi(async (post) => {
  assert.equal((await post('direction/evidence', input({ reference: null }))).status, 422);
  assert.equal((await post('direction/evidence', input({ reference: { ...input().reference, url: 'https://example.com' } }))).status, 422);
  assert.equal((await post('direction/evidence', input({ objective: 'Analyze only, do not modify anything.' }))).status, 422);
  assert.equal((await post('direction/evidence', input({ priority: 'media' }))).status, 422);
}));

test('generation requires one matching current H02 authorization and uses its evidence', () => withApi(async (post, executed) => {
  const brief = input();
  const proposal = (await post('direction/evidence', brief)).body;
  const selection = { input: brief, revision: proposal.revision, directionId: 'brief-message' };
  const target = { executeNow: true, clientScope: brief.clientScope, sectionId: brief.sectionId };
  assert.equal((await post('section/variants', target)).status, 409);
  assert.equal((await post('section/authorize', { ...selection, directionId: 'unknown' })).status, 409);
  assert.equal((await post('section/authorize', { ...selection, input: { ...brief, sectionId: 'other' } })).status, 409);
  const { body, status } = await post('section/authorize', selection);
  assert.equal(status, 200);
  const authorized = { ...target, h02: { ...selection, authorizationId: body.authorizationId } };
  assert.equal((await post('section/variants', { ...authorized, sectionId: 'other' })).status, 409);
  assert.equal((await post('section/variants', {
    ...authorized, h02: { ...authorized.h02, input: { ...brief, objective: 'Nova finalidade editorial.' } }
  })).status, 409);
  assert.equal((await post('section/variants', authorized)).status, 200);
  assert.equal(executed.length, 1);
  assert.deepEqual(executed[0].direction.order, ['message', 'proof']);
  assert.deepEqual(executed[0].clientFactsP0, brief.facts);
  assert.equal((await post('section/variants', authorized)).status, 409);
  const newest = { ...brief, objective: 'Nova finalidade editorial.' };
  assert.equal((await post('direction/evidence', newest)).status, 200);
  assert.equal((await post('section/authorize', selection)).status, 409);
}));

test('revokes the current revision and does not revoke its successor', () => withApi(async (post) => {
  const brief = input();
  const first = (await post('direction/evidence', brief)).body;
  assert.equal((await post('direction/revoke', { workspaceId: brief.workspaceId, revision: first.revision })).status, 200);
  assert.equal((await post('section/authorize', { input: brief, revision: first.revision, directionId: 'brief-message' })).status, 409);

  const revised = input({ objective: 'Ajudar pesquisadores a localizar manuscritos.' });
  const second = (await post('direction/evidence', revised)).body;
  assert.equal((await post('direction/revoke', { workspaceId: brief.workspaceId, revision: first.revision })).status, 200);
  assert.equal((await post('section/authorize', { input: revised, revision: second.revision, directionId: 'brief-message' })).status, 200);
}));
