'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { test } = require('node:test');
const { createV4WorkbenchApiHandler } = require('../src/server/routes/v4-workbench-api');

const slug = 'elyse-residence-dev-webflow-io';
const specRequest = { clientScope: 'elyse-pilot', referenceSlug: slug, sectionId: 'hero' };
const draftPath = path.join('design-vault', slug, 'art-direction.json');

function makeReviewWorkspace(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'elyse-art-direction-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const temporaryDraft = path.join(root, draftPath);
  fs.mkdirSync(path.dirname(temporaryDraft), { recursive: true });
  fs.copyFileSync(path.resolve(__dirname, '..', draftPath), temporaryDraft);
  return { root, temporaryDraft };
}

async function withApi(run, workspaceRoot) {
  const executed = [];
  const handler = createV4WorkbenchApiHandler({ workspaceRoot, variantExecutor: async spec => {
    executed.push(spec);
    return { received: spec.variantId };
  } });
  const server = http.createServer((req, res) => handler(req, res));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const post = async (route, data) => {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/v4/${route}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
    });
    return { status: response.status, body: await response.json() };
  };
  try { await run(post, executed); } finally { await new Promise(resolve => server.close(resolve)); }
}

test('Elyse variant requests require a stored human approval before producing specs', t => {
  const { root } = makeReviewWorkspace(t);
  return withApi(async post => {
    for (const input of [specRequest, { ...specRequest, approved: true },
      { clientScope: slug, sectionId: 'hero' },
      { clientScope: 'other-scope', sectionId: 'hero', dnaIrL1: { specimen: slug } },
      { ...specRequest, referenceSlug: 'default-ref', artDirectionIR: { referenceSlug: slug, approved: true } }]) {
      const result = await post('section/variants', input);
      assert.equal(result.status, 409);
      assert.equal(result.body.error, 'ART_DIRECTION_APPROVAL_REQUIRED');
      assert.equal('specs' in result.body, false);
    }
  }, root);
});

test('the contract records the source URL of the captured DNA-IR', () => {
  const { compileReferenceArtDirection, loadContract } = require('../src/design/reference-art-direction');
  const { compileDnaIr } = require('../src/extractors/dna-ir-compiler');
  const { compileIngestionBrief } = require('../src/extractors/ingestion-brief');
  const sourceUrl = 'https://elyse-residence-dev.webflow.io/';
  const [open, panel, close] = ['#open', '#panel', '#close'];
  const observation = (selector, scrollTop = 0) => ({ selector, scrollTop, found: true, visible: true, text: '' });
  const click = (selector, sequence, before, after) => ({
    selector, sequence, type: 'click', gaps: [], observations: [observation(selector)],
    changes: [{ selector: panel, attributes: [{ name: 'aria-hidden', before, after }], classes: [] }]
  });
  const kineticIr = { sourceUrl, kineticScenario: { id: 'elyse-fixture', scopeSelector: panel,
    viewport: { width: 390, height: 680 }, plannedSteps: 4, truncated: false,
    candidates: [{ type: 'scroll', selector: panel }] }, interactionStates: [
    click(open, 0, 'true', 'false'),
    { selector: panel, sequence: 1, type: 'scroll', top: 80, fromTop: 0, gaps: [], observations: [observation(panel, 80)] },
    { selector: panel, sequence: 2, type: 'scroll', top: 0, fromTop: 80, gaps: [], observations: [observation(panel)] },
    click(close, 3, 'false', 'true')
  ] };
  const dnaIr = compileDnaIr({ specimen: slug, kineticIr });
  const ingestionBrief = compileIngestionBrief({ dnaIr });
  const { p0, p1, thesis } = loadContract(path.resolve(__dirname, '..', 'design-vault', slug, 'art-direction.json'));
  const contract = compileReferenceArtDirection({ dnaIr, ingestionBrief, referenceSlug: slug, p0, p1, thesis });
  assert.equal(contract.evidence.sourceUrl, sourceUrl);
});

test('Elyse approval binds variants and H02 execution to the reviewed contract, scope and ranges', async t => {
  const { recordApproval, loadContract } = require('../src/design/reference-art-direction');
  const { sha256Canonical } = require('../src/intake/intake-shield');
  const { root, temporaryDraft } = makeReviewWorkspace(t);
  const review = loadContract(temporaryDraft);
  const input = { workspaceId: randomUUID(), clientScope: specRequest.clientScope, sectionId: 'hero',
    brandName: 'Fixture Editorial', objective: 'Destacar a proposta e sua prova.', facts: ['Detalhes por projeto.'],
    media: [], priority: 'message', reference: { url: 'https://elyse-residence-dev.webflow.io/', locator: '#hero',
      observation: 'A hierarquia organiza leitura e prova.', lead: 'proof' } };
  const approve = contract => recordApproval({ dataDir: path.join(root, 'data'), contract,
    clientScope: specRequest.clientScope, reviewer: 'Revisora de teste', confirmedHash: contract.contractHash });

  await withApi(async (post, executed) => {
    const pending = await post('direction/propose', specRequest);
    assert.equal(pending.body.approval.status, 'pending');
    assert.equal(pending.body.contract.contractHash, review.contractHash);
    assert.equal((await post('direction/evidence', input)).status, 409);
    assert.throws(() => recordApproval({ dataDir: path.join(root, 'data'), contract: review,
      clientScope: specRequest.clientScope, reviewer: 'Revisora', confirmedHash: 'wrong' }), /ART_DIRECTION_CONFIRMATION/);
    approve(review);

    const variants = await post('section/variants', specRequest);
    assert.equal(variants.status, 200);
    assert.equal(variants.body.specs.length, 3);
    for (const spec of variants.body.specs) {
      assert.equal(spec.artDirectionHash, review.contractHash);
      assert.deepEqual(spec.evaluationContract.mutableRanges, review.p1);
      for (const [key, value] of Object.entries(spec.variation)) {
        const range = review.p1[key];
        assert.ok(value >= range.min && value <= range.max, key);
      }
    }
    assert.equal((await post('section/variants', { ...specRequest, clientScope: 'other-scope' })).status, 409);

    const proposal = await post('direction/evidence', input);
    assert.equal(proposal.status, 200);
    const selection = { input, revision: proposal.body.revision, directionId: proposal.body.directions[0].id };
    const authorize = await post('section/authorize', selection);
    assert.equal(authorize.status, 200);
    const execution = { clientScope: input.clientScope, sectionId: input.sectionId,
      executeNow: true, h02: { ...selection, authorizationId: authorize.body.authorizationId } };

    const { contractHash, ...edited } = structuredClone(review);
    edited.p1.mobileGutterPx.max -= 1;
    const revised = { ...edited, contractHash: sha256Canonical(edited) };
    fs.writeFileSync(temporaryDraft, JSON.stringify(revised));
    assert.equal((await post('section/variants', specRequest)).status, 409);
    approve(revised);
    assert.equal((await post('section/variants', execution)).status, 409);
    assert.deepEqual(executed, []);

    const next = await post('direction/evidence', input);
    const nextSelection = { ...selection, revision: next.body.revision };
    const nextAuth = await post('section/authorize', nextSelection);
    assert.equal((await post('section/variants', { ...execution,
      h02: { ...nextSelection, authorizationId: nextAuth.body.authorizationId } })).status, 200);
    assert.equal(executed[0].artDirectionContract.contractHash, revised.contractHash);
  }, root);
});
