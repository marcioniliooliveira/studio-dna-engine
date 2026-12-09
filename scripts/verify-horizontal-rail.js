'use strict';

const assert = require('node:assert/strict');
const { installSceneReplay } = require('../src/capture/scene-replay');
const { readScrollTrackBounds } = require('../src/capture/scroll-track-capture');
const { runStaticReplayVerifier } = require('./lib/static-replay-verifier');

async function sampleReplayPath(element, { positions, scrollContainerSelector }) {
  const scroller = scrollContainerSelector ? element.ownerDocument.querySelector(scrollContainerSelector) : null;
  const samples = [];
  for (const y of positions) {
    (scroller ?? window).scrollTo({ top: y, behavior: 'instant' });
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const transform = getComputedStyle(element).transform;
    const matrix = new DOMMatrixReadOnly(transform === 'none' ? undefined : transform);
    const horizontal = matrix.is2D && matrix.a === 1 && matrix.b === 0 && matrix.c === 0 &&
      matrix.d === 1 && matrix.f === 0;
    samples.push({ y: scroller?.scrollTop ?? window.scrollY, translateXPx: horizontal ? matrix.e : null });
  }
  return samples;
}

async function verifyHorizontalRail({ page, dnaIr, targetSelector, rangeSelector, scrollContainerSelector,
  captureSteps, reference, tolerancePx = 1 }) {
  assert.ok(typeof targetSelector === 'string' && targetSelector.trim() &&
    typeof rangeSelector === 'string' && rangeSelector.trim(), 'Expected CSS selectors for the track and its range');
  assert.ok(scrollContainerSelector === undefined || (typeof scrollContainerSelector === 'string' && scrollContainerSelector.trim()),
    'Expected a CSS selector for the optional scroll container');
  const { startY, endY, samples } = reference ?? {};
  assert.ok(Number.isSafeInteger(startY) && startY >= 0 && Number.isSafeInteger(endY) && endY > startY,
    'Expected a reachable reference range with integer startY and endY');
  const distance = endY - startY;
  assert.ok(Number.isSafeInteger(captureSteps) && captureSteps > 0 && captureSteps <= distance,
    'Expected captureSteps from the capture scenario, with at least one pixel per step');
  assert.ok(Number.isFinite(tolerancePx) && tolerancePx >= 0, 'Expected a finite, nonnegative pixel tolerance');
  assert.ok(Array.isArray(samples) && samples.every(sample => Number.isSafeInteger(sample?.y) &&
    Number.isFinite(sample.translateXPx)), 'Expected independent browser samples with y and translateXPx');
  const turn = samples.findIndex(sample => sample.y === endY);
  assert.ok(samples[0]?.y === startY && samples.at(-1)?.y === startY && turn >= 2 && turn < samples.length - 2 &&
    samples.every(({ y }, i) => i === 0 || (i <= turn ? y > samples[i - 1].y : y < samples[i - 1].y)),
  'Reference samples must go start → end → start, with an interior probe in each direction');
  assert.ok(samples.some(sample => sample.translateXPx !== samples[0].translateXPx), 'The reference rail must move');

  const report = { status: 'failed', targetSelector, rangeSelector, tolerancePx,
    ...(scrollContainerSelector ? { scrollContainerSelector } : {}),
    expectedCheckpoints: captureSteps + 1, capturedCheckpoints: 0, maxErrorPx: { forward: null, reverse: null },
    issues: [], comparisons: [] };
  const tracks = (dnaIr.scrollTracks ?? []).filter(track =>
    track.targetSelector === targetSelector && track.rangeSelector === rangeSelector);
  if (tracks.length !== 1) {
    report.issues.push({ code: tracks.length ? 'duplicate-track' : 'missing-track', actual: tracks.length });
    return report;
  }

  const [track] = tracks;
  if (track.scrollContainerSelector !== scrollContainerSelector) {
    report.issues.push({ code: 'captured-scroll-container-mismatch', expected: scrollContainerSelector ?? null,
      actual: track.scrollContainerSelector ?? null });
    return report;
  }
  if (track.startY !== startY || track.endY !== endY) {
    report.issues.push({ code: 'captured-range-mismatch', startY: track.startY, endY: track.endY,
      expectedStartY: startY, expectedEndY: endY });
  }
  const saved = Array.isArray(track.samples) ? track.samples : [];
  report.capturedCheckpoints = saved.length;
  const savedProgress = new Set(saved.map(sample => sample?.progress));
  for (let step = 0; step <= captureSteps; step++) {
    // Capture rounds the actual browser coordinates before normalizing the checkpoint.
    const y = Math.round(startY + distance * step / captureSteps);
    const progress = (y - startY) / distance;
    if (!savedProgress.has(progress)) report.issues.push({ code: 'missing-checkpoint', y, progress });
  }
  if (saved[0]?.progress !== 0 || saved.at(-1)?.progress !== 1 || saved.some((sample, index) =>
    !Number.isFinite(sample?.progress) || !Number.isFinite(sample.translateXPx) ||
    (index > 0 && !(sample.progress > saved[index - 1]?.progress)))) {
    report.issues.push({ code: 'invalid-replay-checkpoints' });
    return report;
  }

  const target = page.locator(`css=${targetSelector}`);
  const range = page.locator(`css=${rangeSelector}`);
  assert.equal(await target.count(), 1, 'Replay markup must contain exactly one target');
  assert.equal(await range.count(), 1, 'Replay markup must contain exactly one range');
  if (scrollContainerSelector) {
    assert.equal(await page.locator(`css=${scrollContainerSelector}`).count(), 1,
      'Replay markup must contain exactly one scroll container');
  }
  const geometry = await range.evaluate(readScrollTrackBounds, scrollContainerSelector);
  if (geometry.startY !== startY || geometry.endY !== endY) {
    report.issues.push({ code: 'replay-range-mismatch', ...geometry, expectedStartY: startY, expectedEndY: endY });
  }
  if (geometry.endY <= geometry.startY) return report;

  await page.locator('body').evaluate(installSceneReplay, { scrollTracks: [track] });
  const replay = await target.evaluate(sampleReplayPath, { positions: samples.map(sample => sample.y), scrollContainerSelector });
  for (const [index, sample] of samples.entries()) {
    const direction = index <= turn ? 'forward' : 'reverse';
    const point = { direction, y: sample.y, progress: (sample.y - startY) / distance };
    const { y, translateXPx } = replay[index];
    if (y !== sample.y) {
      report.issues.push({ code: 'unreachable-replay-position', ...point, actualY: y });
    } else if (!Number.isFinite(translateXPx)) {
      report.issues.push({ code: 'invalid-replay-transform', ...point });
    } else {
      const errorPx = Math.abs(sample.translateXPx - translateXPx);
      const comparison = { ...point, referencePx: sample.translateXPx, replayPx: translateXPx, errorPx };
      report.comparisons.push(comparison);
      report.maxErrorPx[direction] = Math.max(report.maxErrorPx[direction] ?? 0, errorPx);
      if (errorPx > tolerancePx) report.issues.push({ code: 'replay-x-mismatch', ...comparison });
    }
  }
  report.status = report.issues.length ? 'failed' : 'passed';
  return report;
}

if (require.main === module) {
  runStaticReplayVerifier({
    script: 'verify-horizontal-rail.js', verify: verifyHorizontalRail,
    scenarioHelp: 'Use replay markup and a scenario with targetSelector, rangeSelector, captureSteps, and ' +
      'reference {startY, endY, samples: [{y, translateXPx}, ...]} measured from start to end and back.\n' +
      'Optional fields: scrollContainerSelector, viewport and tolerancePx.'
  }).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { verifyHorizontalRail };
