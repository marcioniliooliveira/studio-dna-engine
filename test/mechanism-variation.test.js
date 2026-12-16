'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { fidelityFixture } = require('./fixtures/mechanism-fidelity');
const { createMechanismDirection } = require('../src/design/mechanism-art-direction');
const { variationFixture } = require('./fixtures/mechanism-variation');
const { buildRecoveryBase } = require('../src/quality/mechanism-readiness');
const { validateVariationPolicy } = require('../src/design/mechanism-variation');
const { compareHypothesis } = require('../src/quality/mechanism-variation-evaluation');

test('approved structural order compiles every child once without losing content', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'variation-order-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { review } = variationFixture(root);
  const result = buildRecoveryBase({ review, outputPath: path.join(root, 'base', 'index.html') });
  const html = fs.readFileSync(path.join(root, 'base', 'index.html'), 'utf8');
  for (const id of review.proposal.values['scene/flow'].value.children) assert.equal(html.split(`id="${id}"`).length - 1, 1);
  assert.ok(result);
});

test('policy blocks unobserved gains, P0 operators, consumer drift and dependency cycles', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'variation-policy-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { review } = variationFixture(root, { approve: false });
  const mutations = [
    [d => { d.brief.variationPolicy.operators[0].rule = 'scene/graph'; }, /P1_REQUIRED/],
    [d => { d.brief.variationPolicy.operators[0].kind = 'behavior-profile'; }, /CONSUMER_MISMATCH/],
    [d => { d.mechanisms[0].p1.find(r => r.id === 'leading').dependencies = ['scene/size']; }, /DEPENDENCY_CYCLE/],
    [d => { d.brief.variationPolicy.hypotheses[0].criteria[0].probeId = 'missing'; }, /VALUE_OBSERVER_REQUIRED/],
    [d => { d.brief.variationPolicy.hypotheses[0].criteria[0].samples[0].stepId = 'missing'; }, /SAMPLE_MISSING/],
    [d => { d.brief.variationPolicy.reviewFrames = d.brief.variationPolicy.reviewFrames.filter(f => f.scenarioId !== 'reduced'); }, /FRAME_SCENARIO_MISSING/],
    [d => { d.brief.variationPolicy.hypotheses[0].perceptualCriteria[0].frameIds.pop(); }, /PERCEPTUAL_COVERAGE_MISSING/],
    [d => { d.brief.variationPolicy.hypotheses[0].operatorIds.push('type-value'); }, /AMBIGUOUS_PATCH/]
  ];
  for (const [mutate, expected] of mutations) {
    const direction = structuredClone(review.direction); mutate(direction);
    assert.throws(() => validateVariationPolicy(direction, review.compilerContext), expected);
  }
});

test('objective gain requires independent passing measurements, not a changed declaration', () => {
  const plan = { hypothesis: { criteria: [{ id: 'gain', probeId: 'size', comparison: 'increase', threshold: 2, samples: [{ scenarioId: 'mobile', stepId: 'initial' }] }] } };
  const row = { id: 'size@mobile/initial', rule: 'scene/size', status: 'pass', unit: 'px', actual: 32 };
  const base = { results: [row] };
  for (const after of [{ ...row, actual: 33 }, { ...row, actual: 36, status: 'fail' }, { ...row, actual: 36, unit: '%' }]) {
    assert.equal(compareHypothesis(plan, base, { results: [after] })[0].status, 'fail');
  }
  assert.equal(compareHypothesis(plan, base, { results: [{ ...row, actual: 36 }] })[0].status, 'pass');
});

test('untyped operator policy cannot receive a reviewable direction revision', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'variation-red-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { review } = fidelityFixture(root, { approve: false });
  for (const policy of [{ approved: true }, { schemaVersion: '1.0.0', operators: [] }]) {
    assert.throws(() => createMechanismDirection({ ...review.direction, compilerContext: review.compilerContext,
      brief: { ...review.direction.brief, variationPolicy: policy } }), /VARIATION_POLICY/);
  }
});
