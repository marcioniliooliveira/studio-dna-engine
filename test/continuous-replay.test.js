'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');

test('continuous model rejects missing knots, duplicate outputs and endpoint-only evidence', () => {
  const { compileContinuousModel } = require('../src/capture/continuous-model');
  const capture = { schemaVersion: '1.0.0', id: 'curve', driver: { kind: 'time', durationMs: 1000 },
    outputs: [{ id: 'x', property: 'opacity', unit: 'ratio', tolerance: 0.001 }],
    grid: [0, 0.5, 1], knots: [0, 0.5, 1].map(progress => ({ progress, values: [String(progress ** 2)] })) };
  assert.equal(compileContinuousModel(capture).tracks.length, 1);
  const lost = structuredClone(capture); lost.knots.splice(1, 1);
  assert.throws(() => compileContinuousModel(lost), /KNOT/);
  const duplicated = structuredClone(capture); duplicated.outputs.push(duplicated.outputs[0]);
  assert.throws(() => compileContinuousModel(duplicated), /KNOT/);
  const endpoints = structuredClone(capture); endpoints.grid = [0, 1]; endpoints.knots.splice(1, 1);
  assert.throws(() => compileContinuousModel(endpoints), /GRID/);
});

test('easing qualification measures the live curve and refuses unstable or endpoint-only substitutes', () => {
  const { qualifyEase } = require('../src/capture/continuous-model');
  const quadratic = qualifyEase(t => t * t);
  assert.equal(quadratic.status, 'qualified-in-sampled-domain');
  assert.ok(quadratic.maxInterpolationError < 0.0001);
  assert.equal(quadratic.knots[64].value, 0.25);
  let toggle = 0;
  assert.equal(qualifyEase(t => t + (toggle++ % 2) / 20).status, 'unqualified');
});

test('alpha-gradient normalization preserves masks when source stop counts change', () => {
  const { sampleAlphaGradient, renderAlphaGradient, compareContinuousValue } = require('../src/capture/continuous-model');
  const partial = 'linear-gradient(0deg, black 0% 20%, transparent 20% 100%, black 100% 100%)';
  const complete = 'linear-gradient(0deg, black 0% 100%)';
  const a = sampleAlphaGradient(partial), b = sampleAlphaGradient(complete);
  assert.equal(a.values.length, 257);
  assert.equal(b.values.every(value => value === 1), true);
  assert.equal(a.values[128], 0);
  assert.equal(a.values[256], 1);
  assert.equal(compareContinuousValue(partial, renderAlphaGradient(a.direction, a.values),
    { unit: 'alpha-gradient', tolerance: 0.01 }).pass, true);
  assert.notDeepEqual(a.values, b.values);
});
