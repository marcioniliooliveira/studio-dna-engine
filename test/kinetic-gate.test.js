'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { summarizeKineticGate } = require('../scripts/run-kinetic-gate');

const scenarios = [{ id: 'width', name: 'width fixture', file: __filename, expectedChecks: 2 }];
const event = (type, name, nesting, extra = {}) => ({ type,
  data: { name, nesting, file: __filename, details: { duration_ms: 10 }, ...extra } });
const start = event('test:start', 'width fixture', 0);
const parentPass = event('test:pass', 'width fixture', 0);
const evidence = event('test:diagnostic', undefined, 0, { message: 'kinetic-evidence {"maxErrorPx":0}' });

test('the gate preserves measured evidence and separates the checks for each scenario', async () => {
  const report = await summarizeKineticGate([start, event('test:pass', 'intact', 1),
    event('test:pass', 'lost keyframe is rejected', 1), parentPass, evidence], scenarios);
  assert.equal(report.status, 'passed');
  assert.deepEqual(report.scenarios[0].checks.map(check => check.status), ['passed', 'passed']);
  assert.deepEqual(report.scenarios[0].evidence, [{ maxErrorPx: 0 }]);
});

test('the gate fails closed on a missing scenario, a skipped check or a silently removed check', async () => {
  const absent = await summarizeKineticGate([], scenarios);
  assert.equal(absent.status, 'failed');
  assert.equal(absent.scenarios[0].status, 'not-run');

  const skipped = await summarizeKineticGate([start, event('test:pass', 'intact', 1),
    event('test:pass', 'lost keyframe is rejected', 1, { skip: true }), parentPass, evidence], scenarios);
  assert.equal(skipped.status, 'failed');
  assert.equal(skipped.scenarios[0].checks.at(-1).status, 'skipped');

  const removed = await summarizeKineticGate([start, event('test:pass', 'intact', 1), parentPass, evidence], scenarios);
  assert.equal(removed.status, 'failed');
  assert.equal(removed.scenarios[0].checks.length, 1);
});
