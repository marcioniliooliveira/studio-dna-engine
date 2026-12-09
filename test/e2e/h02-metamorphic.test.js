'use strict';

const assert = require('node:assert/strict');
const { createHash, randomUUID } = require('node:crypto');
const { once } = require('node:events');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { load } = require('cheerio');
const { startPreviewServer } = require('../../src/server/preview-server');
const { IMG_BYTES, startH02MediaOrigin } = require('../fixtures/h02-media-origin');
const { inspectH02Hierarchy, runH02MetamorphicGate } = require('../../src/qa/h02-metamorphic-gate');
const corpus = require('../../src/qa/fixtures/h02-metamorphic-briefs.json');
const proseCorpus = require('../../src/qa/fixtures/h02-prose-briefs.json');

function inspectHtml(artifact, brief, lead) {
  const $ = load(artifact.html);
  assert.equal(artifact.sha256, createHash('sha256').update(artifact.html).digest('hex'));
  const main = $('body > main');
  assert.equal(main.length, 1);
  const section = main.children('section');
  assert.equal(section.length, 1);
  assert.equal(section.attr('id'), brief.sectionId);
  assert.equal(section.attr('data-h02-lead'), lead);
  const message = section.children('header[data-h02-part="message"]');
  const headline = message.children('h1');
  const copy = message.children('p');
  assert.equal(headline.length, 1);
  assert.ok(headline.attr('id'));
  assert.equal(section.attr('aria-labelledby'), headline.attr('id'));
  assert.equal(copy.length, 1);
  assert.equal(headline.text(), brief.copy.headline);
  assert.equal(copy.text(), brief.copy.body);
  assert.equal($('title').text(), `${brief.copy.headline} · ${brief.brandName}`);
  const proof = section.children('ul[data-h02-part="proof"]');
  assert.equal(proof.length, 1);
  assert.deepEqual(proof.children('li').toArray().map(item => $(item).text()), brief.facts);
  const sources = section.find('img').toArray().map(image => $(image).attr('src'));
  assert.deepEqual(sources, brief.media.map(() => `data:image/png;base64,${IMG_BYTES.toString('base64')}`));
  return inspectH02Hierarchy(artifact.html);
}

test('H02 promotion corpus returns the same evidence digest on repeat execution', () => {
  const first = runH02MetamorphicGate();
  assert.match(first, /^[a-f0-9]{64}$/);
  assert.equal(runH02MetamorphicGate(), first);
});

test('H02 metamorphic regression through the preview server', async (t) => {
  const workspaceDir = fs.mkdtempSync(path.join(os.tmpdir(), 'h02-metamorphic-'));
  const origin = await startH02MediaOrigin();
  const server = startPreviewServer({ workspaceDir, port: 0, silent: true, h02MediaTransport: origin.transport });
  t.after(async () => {
    await Promise.all([server, origin.server].map(instance => new Promise(resolve => instance.close(resolve))));
    fs.rmSync(workspaceDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  });
  if (!server.listening) await once(server, 'listening');

  async function post(route, data, status = 200) {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/v4/${route}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
    });
    const result = await response.json();
    assert.equal(response.status, status, `${route}: ${JSON.stringify(result)}`);
    return result;
  }

  const authorize = selection => post('section/authorize', selection);
  const target = ({ clientScope, sectionId }) => ({ clientScope, sectionId, executeNow: true });
  async function execute(selection, { authorizationId }, lead) {
    const { input, revision } = selection;
    const { workspaceId, clientScope } = input;
    const { execution } = await post('section/variants', {
      ...target(input), h02: { ...selection, authorizationId }
    });
    assert.equal(execution.variants.length, 1);
    const artifact = execution.variants[0].value;
    assert.equal(artifact.revision, revision);
    const recordPath = path.join(workspaceDir, 'data', 'h02-artifacts', clientScope, workspaceId,
      'artifacts', 'h02-section', `${artifact.recordSha256}.json`);
    assert.equal(JSON.parse(fs.readFileSync(recordPath, 'utf8')).value.html, artifact.html);
    return { sha256: artifact.sha256, revision, html: artifact.html, ...inspectHtml(artifact, input, lead) };
  }

  async function generate(input, lead = input.priority) {
    const { revision, intent } = await post('direction/evidence', input);
    if (input.priority === undefined) {
      assert.equal(intent.status, 'inferred');
      assert.equal(intent.lead, lead);
      assert.ok(input.objective.includes(intent.evidence));
    }
    const selection = { input, revision, directionId: `brief-${lead}` };
    return execute(selection, await authorize(selection), lead);
  }

  for (const { name, brief, cosmetic, intentPriority, expectedOrder } of corpus) {
    await t.test(name, async (scenario) => {
      const input = { ...brief, workspaceId: randomUUID() };
      const baseline = await generate(input);
      assert.deepEqual(baseline.order, expectedOrder.baseline);
      await scenario.test('cosmetic edits preserve semantic structure', async () => {
        const { brandName, headline, body } = cosmetic;
        const edited = await generate({ ...input, brandName, copy: { ...input.copy, headline, body } });
        assert.notEqual(edited.sha256, baseline.sha256);
        assert.deepEqual(edited.tree, baseline.tree);
      });
      await scenario.test('intent edits reorder the existing blocks', async () => {
        const edited = await generate({ ...input, priority: intentPriority });
        assert.notEqual(edited.sha256, baseline.sha256);
        assert.deepEqual(edited.order, expectedOrder.intent);
        assert.notDeepEqual(edited.order, baseline.order);
        assert.deepEqual(edited.parts, baseline.parts);
      });
    });
  }

  for (const fixture of proseCorpus) {
    const { name, baselineOrder, changedOrder } = fixture;
    const { priority: _priority, ...shared } = corpus.find(entry => entry.name === name).brief;
    const input = { ...shared, workspaceId: randomUUID(), objective: fixture.baseline };

    await t.test(`${name} prose: paraphrases preserve HTML while a different goal changes the opening`, async () => {
      const baseline = await generate(input, baselineOrder[0]);
      const paraphrased = await generate({ ...input, objective: fixture.paraphrase }, baselineOrder[0]);
      assert.notEqual(paraphrased.revision, baseline.revision);
      assert.equal(paraphrased.html, baseline.html);
      assert.deepEqual(paraphrased.order, baselineOrder);
      const changed = await generate({ ...input, objective: fixture.changedGoal }, changedOrder[0]);
      assert.deepEqual(changed.order, changedOrder);
      assert.notEqual(changed.sha256, baseline.sha256);
      assert.deepEqual(changed.parts, baseline.parts);
    });

    await t.test(`${name} prose: ambiguity blocks authorization and generation until explicitly confirmed`, async () => {
      const { revision: previousRevision } = await post('direction/evidence', input);
      const previous = { input, revision: previousRevision, directionId: `brief-${baselineOrder[0]}` };
      const oldGrant = await authorize(previous);
      const ambiguous = { ...input, objective: fixture.ambiguous };
      const { revision, directions, intent } = await post('direction/evidence', ambiguous);
      assert.equal(intent.status, 'confirmation-required');
      assert.equal(intent.reason, 'conflicting-signals');
      assert.deepEqual(directions, []);
      assert.deepEqual(await post('section/authorize', {
        input: ambiguous, revision, directionId: previous.directionId
      }, 409), { error: 'H02_INTENT_CONFIRMATION_REQUIRED' });
      assert.deepEqual(await post('section/variants', {
        ...target(input), h02: { ...previous, authorizationId: oldGrant.authorizationId }
      }, 409), { error: 'H02_AUTHORIZATION_REQUIRED' });
      const confirmed = await generate({ ...ambiguous, priority: changedOrder[0] });
      assert.notEqual(confirmed.revision, revision);
      assert.deepEqual(confirmed.order, changedOrder);
    });
  }

  await t.test('uncertain, negated or unavailable objectives request confirmation', async () => {
    const { priority: _priority, ...shared } = corpus[0].brief;
    for (const [objective, reason] of [
      ['Make the page compelling and modern.', 'insufficient-signal'],
      ['Proof, proof, images, images, and text.', 'insufficient-signal'],
      ['Do not try to build trust with verified figures.', 'insufficient-signal'],
      ['Maybe help residents find city records.', 'insufficient-signal'],
      ['Should we help residents find city records?', 'insufficient-signal'],
      ['We might build trust with verified figures.', 'insufficient-signal'],
      ['Ainda não decidimos. Podemos ajudar moradores a localizar registros.', 'insufficient-signal'],
      ['<p>Help residents find city records.</p>', 'insufficient-signal'],
      ['"Help residents find city records and locate the documents."', 'insufficient-signal'],
      ['Let visitors see the featured maps.', 'media-unavailable']
    ]) {
      const { intent, directions } = await post('direction/evidence', { ...shared, objective, workspaceId: randomUUID() });
      assert.deepEqual(intent, { status: 'confirmation-required', reason }, objective);
      assert.deepEqual(directions, []);
    }
  });
});
