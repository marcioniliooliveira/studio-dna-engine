'use strict';

const assert = require('node:assert/strict');
const { isDeepStrictEqual } = require('node:util');
const { createHash } = require('node:crypto');
const { load } = require('cheerio');
const { createH02SectionGate } = require('../design/h02-section-gate');
const compiler = require('../compiler/h02-section-executor');
const { sha256Canonical } = require('../intake/intake-shield');
const corpus = require('./fixtures/h02-metamorphic-briefs.json');
const proseCorpus = require('./fixtures/h02-prose-briefs.json');

const WORKSPACE_ID = 'e8852ef0-fb38-4726-b69d-97f1a4527c50';
const CANONICAL_PARTS = ['message', 'proof', 'media'];
const PROBE_IMAGE = {
  mimeType: 'image/png',
  base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jvFYAAAAASUVORK5CYII='
};

function inspectH02Hierarchy(html) {
  const $ = load(html);
  const main = $('body > main');
  const section = main.children('section');
  if (main.length !== 1 || section.length !== 1) return null;
  function tree(element) {
    const { id, role, 'aria-labelledby': labelledBy, 'data-h02-part': part } = element.attribs;
    return [element.tagName, id, role, labelledBy, part, $(element).children().toArray().map(tree)];
  }
  const blocks = section.children().toArray();
  return {
    sectionId: section.attr('id'),
    lead: section.attr('data-h02-lead'),
    order: blocks.map(block => block.attribs['data-h02-part']),
    tree: tree(main[0]),
    parts: Object.fromEntries(blocks.map(block => [block.attribs['data-h02-part'], tree(block)]))
  };
}

function matchesH02Hierarchy(actual, sectionId, order, hasMedia) {
  if (!actual || !Array.isArray(order) || actual.sectionId !== sectionId || actual.lead !== order[0]) return false;
  const expectedParts = hasMedia ? CANONICAL_PARTS : CANONICAL_PARTS.slice(0, 2);
  if (order.length !== expectedParts.length || expectedParts.some(part => !order.includes(part))) return false;
  return isDeepStrictEqual(actual.order, order) && actual.parts.message[0] === 'header' &&
    actual.parts.proof[0] === 'ul' && (!hasMedia || actual.parts.media[0] === 'div');
}

function runH02MetamorphicGate() {
  const observations = [];
  assert.ok(corpus.length && proseCorpus.length, 'H02 corpus is empty');
  function render(goal, label, input, order) {
    const gate = createH02SectionGate();
    const proposal = gate.propose(input);
    assert.equal(proposal.status, 200, label);
    const selection = {
      input, revision: proposal.payload.revision, directionId: `brief-${order[0]}`
    };
    const authorization = gate.authorize(selection);
    assert.equal(authorization.status, 200, label);
    const { workspaceId: _workspaceId, clientScope, sectionId } = input;
    const claim = gate.claim({
      clientScope, sectionId, h02: { ...selection, authorizationId: authorization.payload.authorizationId }
    });
    assert.ok(claim, label);
    try {
      const html = compiler.compileSection(claim.spec, input.media.map(() => PROBE_IMAGE));
      const actual = inspectH02Hierarchy(html);
      assert.ok(matchesH02Hierarchy(actual, sectionId, order, input.media.length > 0), label);
      observations.push({ goal, label, order: actual.order, sha256: createHash('sha256').update(html).digest('hex') });
      return { html, ...actual };
    } finally {
      claim.release();
    }
  }

  for (const { name, brief, cosmetic, intentPriority, expectedOrder } of corpus) {
    const input = { ...brief, workspaceId: WORKSPACE_ID };
    const baseline = render(name, 'baseline', input, expectedOrder.baseline);
    const { brandName, headline, body } = cosmetic;
    const edited = render(name, 'cosmetic', { ...input, brandName, copy: { ...input.copy, headline, body } }, expectedOrder.baseline);
    assert.notEqual(edited.html, baseline.html, name);
    assert.deepEqual(edited.tree, baseline.tree, name);
    const changed = render(name, 'explicit intent', { ...input, priority: intentPriority }, expectedOrder.intent);
    assert.notDeepEqual(changed.order, baseline.order, name);
    assert.deepEqual(changed.parts, baseline.parts, name);
  }

  for (const fixture of proseCorpus) {
    const { name, baselineOrder, changedOrder } = fixture;
    const { priority: _priority, ...brief } = corpus.find(entry => entry.name === name).brief;
    const input = { ...brief, workspaceId: WORKSPACE_ID };
    const baseline = render(name, 'prose baseline', { ...input, objective: fixture.baseline }, baselineOrder);
    const paraphrase = render(name, 'paraphrase', { ...input, objective: fixture.paraphrase }, baselineOrder);
    assert.equal(paraphrase.html, baseline.html, name);
    const changed = render(name, 'changed goal', { ...input, objective: fixture.changedGoal }, changedOrder);
    assert.notDeepEqual(changed.order, baseline.order, name);
    assert.deepEqual(changed.parts, baseline.parts, name);
    const ambiguous = { ...input, objective: fixture.ambiguous };
    const gate = createH02SectionGate();
    const proposal = gate.propose(ambiguous);
    assert.equal(proposal.payload.intent?.status, 'confirmation-required', name);
    const denied = gate.authorize({ input: ambiguous, revision: proposal.payload.revision, directionId: `brief-${changedOrder[0]}` });
    assert.equal(denied.payload.error, 'H02_INTENT_CONFIRMATION_REQUIRED', name);
    render(name, 'confirmed goal', { ...ambiguous, priority: changedOrder[0] }, changedOrder);
  }
  return sha256Canonical({ corpus, proseCorpus, observations });
}

module.exports = { inspectH02Hierarchy, matchesH02Hierarchy, runH02MetamorphicGate };
