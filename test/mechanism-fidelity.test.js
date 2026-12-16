'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { directionFixture } = require('./fixtures/mechanism-direction');
const { createMechanismDirection, recordMechanismApproval } = require('../src/design/mechanism-art-direction');
const { createVerificationPlan } = require('../src/quality/mechanism-fidelity-plan');
const { fidelityFixture } = require('./fixtures/mechanism-fidelity');
const { buildRecoveryBase } = require('../src/quality/mechanism-readiness');
const { verifyMechanismBase } = require('../src/quality/mechanism-fidelity');
const { buildMechanismCoverage } = require('../src/quality/mechanism-fidelity');
const { writeDnaIrL1, loadCompilerContext } = require('../src/pipeline/compiler-context');

function freshReview(review, change) {
  const input = structuredClone(review.direction);
  change(input);
  const direction = createMechanismDirection({ ...input, compilerContext: review.compilerContext });
  const revised = { ...review, direction };
  recordMechanismApproval({ ...revised, reviewer: 'Isolated revised fixture', confirmedRevision: direction.revision });
  return revised;
}

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fidelity-unit-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const input = directionFixture(root);
  const direction = createMechanismDirection(input);
  const review = { ...input, direction, dataDir: path.join(root, 'operator') };
  return { root, review };
}

test('mechanism capability coverage keeps consumer and replay evidence separate and exposes failures', () => {
  const contracts = { mechanisms: [{ id: 'scene', role: 'Scroll rail', facets: ['motion'], criticality: 'P0',
    qualification: { status: 'observed', evidenceIds: ['source'] } }] };
  const plan = { obligations: [{ id: 'scene/rail@desktop', rule: 'scene/rail', mechanismId: 'scene', scenarioId: 'desktop' }],
    descriptor: { probes: [{ id: 'rail-position', rule: 'scene/rail', samples: [{ scenarioId: 'desktop', stepId: 'middle' }] }] } };
  const coverage = buildMechanismCoverage(contracts, plan, [
    { id: 'consumption:scene/rail@desktop', status: 'fail' },
    { id: 'target:scene/rail@desktop', status: 'pass' },
    { id: 'rail-position@desktop/middle', status: 'insufficient-evidence' }
  ])[0];
  assert.equal(coverage.consumer, 'fail');
  assert.equal(coverage.application, 'pass');
  assert.equal(coverage.sampledReplay, 'insufficient-evidence');
  assert.equal(coverage.continuousReplay, 'not-evaluated');
  assert.deepEqual(coverage.gaps, ['consumption:scene/rail@desktop', 'rail-position@desktop/middle']);
});

test('F01: existing human receipt is required; a caller approved flag is not authority', t => {
  const { review } = fixture(t);
  assert.throws(() => createVerificationPlan({ ...review, approved: true }), /HUMAN_APPROVAL_REQUIRED/);
});

test('F12: missing scenarios, static observations of motion and unsupported checks stay blocking', t => {
  const { root } = fixture(t), { review } = fidelityFixture(root);
  for (const [code, change] of [
    ['REQUIRED_SCENARIO_OR_PROBE_MISSING', direction => { direction.brief.baseVerification.scenarios.pop(); }],
    ['DYNAMIC_VALUE_OBSERVER_MISSING', direction => { direction.brief.baseVerification.probes = direction.brief.baseVerification.probes.filter(probe => !['style', 'rect'].includes(probe.kind) || probe.rule !== 'scene/bar'); }],
    ['DYNAMIC_EXPECTATIONS_ARE_STATIC', direction => { direction.brief.baseVerification.probes.find(probe => probe.id === 'rail-position').samples.forEach(sample => { sample.expectedPointer = '/expected/pauseA'; });
      direction.brief.baseVerification.probes = direction.brief.baseVerification.probes.filter(probe => !['rail-isolated', 'rail-resize'].includes(probe.id)); }],
    ['EXPECTED_VALUE_MISSING', direction => { direction.brief.baseVerification.probes[0].samples[0].expectedPointer = '/lost'; }]
  ]) {
    const changed = freshReview(review, change), plan = createVerificationPlan(changed);
    assert.ok(plan.gaps.some(gap => gap.code === code), `${code}: ${JSON.stringify(plan.gaps)}`);
    assert.throws(() => buildRecoveryBase({ review: changed, outputPath: path.join(root, code, 'index.html') }), /FIDELITY_PLAN_BLOCKED/);
    assert.equal(fs.existsSync(path.join(root, code, 'index.html')), false);
  }
});

test('F01: changed P1 choice invalidates old evaluation without altering the human direction receipt', async t => {
  const { root } = fixture(t), { review } = fidelityFixture(root);
  const compiled = buildRecoveryBase({ review: review, outputPath: path.join(root, 'build/index.html') });
  const next = { ...review, proposal: { ...review.proposal, values: { 'scene/size': { value: 34, unit: 'px' } } } };
  assert.equal(createVerificationPlan(next).authority.receiptHash, compiled.verificationPlan.authority.receiptHash);
  const { report } = await verifyMechanismBase({ review: next, artifactDir: path.join(root, 'build') });
  assert.equal(report.status, 'fail');
  assert.match(report.results[0].detail, /AUTHORITY_OR_PLAN_CHANGED/);
  assert.equal(report.environment.browserVersion, null);
});

test('F01/F11: changed font bytes and unreviewed content aliases cannot pass provenance', async t => {
  const { root } = fixture(t), { review } = fidelityFixture(root);
  const compiled = buildRecoveryBase({ review: review, outputPath: path.join(root, 'build/index.html') });
  const fontPath = path.join(root, 'build/fixture.ttf'), bytes = fs.readFileSync(fontPath); bytes[bytes.length - 1] ^= 1; fs.writeFileSync(fontPath, bytes);
  const { report } = await verifyMechanismBase({ review, artifactDir: path.join(root, 'build') });
  assert.equal(report.status, 'fail'); assert.match(report.results[0].detail, /ARTIFACT_CHANGED:fixture.ttf/);
  const alias = freshReview(review, direction => { direction.brief.baseProgram.nodes.find(node => node.id === 'line').slot = 'TITLE'; });
  assert.throws(() => buildRecoveryBase({ review: alias, outputPath: path.join(root, 'alias/index.html') }), /CONTENT_CONSUMER_AMBIGUOUS/);
  assert.equal(compiled.inputManifest.renderingStatus, 'not-evaluated');
});

test('F02: every required consumer is unique, mapped and evaluated without changing legacy DNA-IR', t => {
  const { root } = fixture(t), { review } = fidelityFixture(root);
  const original = JSON.stringify(review.compilerContext.dnaIr);
  for (const [message, change] of [
    [/REQUIRED_CONSUMER_MISSING/, direction => { direction.brief.baseProgram.bindings.pop(); }],
    [/AMBIGUOUS_CONSUMER/, direction => { direction.brief.baseProgram.bindings.push(direction.brief.baseProgram.bindings[0]); }]
  ]) {
    const next = freshReview(review, change);
    assert.throws(() => buildRecoveryBase({ review: next, outputPath: path.join(root, 'invalid/index.html') }), message);
  }
  assert.equal(JSON.stringify(review.compilerContext.dnaIr), original);
});

test('required manual checks remain unsupported and cannot be silently skipped', t => {
  const { root } = fixture(t), { review } = fidelityFixture(root);
  const dnaIr = structuredClone(review.compilerContext.dnaIr);
  dnaIr.mechanismContracts.mechanisms[0].checks[0].comparator = 'manual';
  const stored = writeDnaIrL1(dnaIr, root);
  const compilerContext = loadCompilerContext({ rootDir: root, l1Ref: stored.l1Ref });
  const revised = { ...review, compilerContext, direction: createMechanismDirection({ ...review.direction, compilerContext }) };
  recordMechanismApproval({ ...revised, reviewer: 'Isolated manual-check fixture', confirmedRevision: revised.direction.revision });
  const plan = createVerificationPlan(revised);
  assert.ok(plan.gaps.some(gap => gap.code === 'OBSERVER_UNSUPPORTED' && gap.status === 'unsupported'));
  assert.throws(() => buildRecoveryBase({ review: revised, outputPath: path.join(root, 'unsupported/index.html') }), /OBSERVER_UNSUPPORTED/);
});

test('artifact writes reject a dependency directory redirected outside the package', t => {
  const { root } = fixture(t), { review } = fidelityFixture(root);
  const revised = freshReview(review, direction => {
    direction.brief.baseProgram.resources.find(resource => resource.kind === 'font').path = 'fonts/fixture.ttf';
    direction.brief.baseProgram.fonts[0].resource = 'fonts/fixture.ttf';
  });
  const build = path.join(root, 'linked-build'), outside = path.join(root, 'outside-package');
  fs.mkdirSync(build); fs.mkdirSync(outside);
  fs.symlinkSync(outside, path.join(build, 'fonts'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.throws(() => buildRecoveryBase({ review: revised, outputPath: path.join(build, 'index.html') }), /ARTIFACT_SYMLINK/);
  assert.deepEqual(fs.readdirSync(outside), []);
  assert.equal(fs.existsSync(path.join(build, 'index.html')), false);
});

test('unimplemented time semantics cannot disappear behind a claimed consumer', t => {
  const { root } = fixture(t), { review } = fidelityFixture(root);
  const revised = freshReview(review, direction => {
    const rule = direction.mechanisms[0].p0.find(rule => rule.id === 'bar');
    rule.origin = { kind: 'direction', pointer: null };
    rule.value = { ...rule.value, iterations: 2 };
  });
  assert.throws(() => buildRecoveryBase({ review: revised, outputPath: path.join(root, 'loops/index.html') }), /BASE_TIME_TRACK_UNSUPPORTED/);
  assert.equal(fs.existsSync(path.join(root, 'loops/index.html')), false);
});

test('F02/F12: received inputs and an approved direction do not prove rendered fidelity', t => {
  const { review } = fixture(t);
  recordMechanismApproval({ ...review, reviewer: 'Isolated regression', confirmedRevision: review.direction.revision });
  const plan = createVerificationPlan(review);
  assert.equal(plan.purpose, 'base-recovery');
  assert.equal(plan.authority.revision, review.direction.revision);
  assert.equal(plan.obligations.length, 3);
  assert.ok(plan.gaps.some(gap => gap.code === 'VERIFICATION_DESCRIPTOR_MISSING'));
  assert.ok(plan.obligations.every(item => item.status === 'not-evaluated'));
  assert.ok(plan.obligations.every(item => item.sourcePointer.startsWith('/mechanismContracts/')));
  assert.equal(plan.obligations.find(item => item.rule === 'heading/heading-size').expected, 36);
});
