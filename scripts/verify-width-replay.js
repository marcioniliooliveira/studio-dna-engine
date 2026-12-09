'use strict';

const assert = require('node:assert/strict');
const { createTimedMotionReplay } = require('../src/capture/motion-replay');
const { runStaticReplayVerifier } = require('./lib/static-replay-verifier');

const PROGRESS = [0, 0.25, 0.5, 0.75, 1];

function measureNativeWidth(element, { points, progress, originalStyle }) {
  const [from, to] = points;
  const width = () => parseFloat(getComputedStyle(element).width);
  element.style.setProperty('transition', 'none', 'important');
  element.style.width = from;
  width();
  element.style.cssText = originalStyle ?? '';
  element.style.width = from;
  width();
  element.style.width = to;
  width();

  const native = element.getAnimations().find(animation => animation.transitionProperty === 'width');
  if (!native) throw new Error(`Reference CSS did not create a width transition from ${from} to ${to}`);
  native.pause();
  const { duration, delay } = native.effect.getTiming();
  const endTime = duration + delay;
  const keyframes = native.effect.getKeyframes().map(frame => frame.width);
  const samples = progress.map(value => {
    const timeMs = value * endTime;
    native.currentTime = timeMs;
    return { timeMs, nativePx: width() };
  });

  native.cancel();
  // Keep the destination as the underlying width at the final checkpoint.
  element.style.setProperty('transition', 'none', 'important');
  width();
  return { duration, delay, keyframes, samples };
}

async function verifyWidthReplay({ page, dnaIr, selector, transitions, targetSelector, tolerancePx = 1 }) {
  assert.ok(Array.isArray(transitions) && transitions.length && transitions.every(pair =>
    Array.isArray(pair) && pair.length === 2 && pair.every(width => typeof width === 'string' && width.trim())),
  'Expected transitions must list independent [from, to] width keyframes');
  assert.ok(Number.isFinite(tolerancePx) && tolerancePx >= 0, 'Expected a finite, nonnegative pixel tolerance');
  const target = page.locator(selector);
  assert.equal(await target.count(), 1, 'Reference markup must contain exactly one replay target');
  const candidates = (dnaIr.motionTracks ?? []).filter(track => track.name === 'width' && !track.pseudoElement);
  const matches = await target.evaluate((element, selectors) => selectors.map(css => element.matches(css)),
    candidates.map(track => track.targetSelector === targetSelector ? selector : track.targetSelector));
  const tracks = candidates.filter((_track, index) => matches[index]);
  const report = { selector, expectedTracks: transitions.length, capturedTracks: tracks.length,
    tolerancePx, issues: [], comparisons: [] };

  const expectedCounts = new Map();
  for (const points of transitions) {
    const key = JSON.stringify(points);
    expectedCounts.set(key, (expectedCounts.get(key) ?? 0) + 1);
  }
  const tracksByPoints = new Map();
  for (const track of tracks) {
    const frames = track.keyframes ?? [];
    const points = [0, 1].map(offset => frames.find(frame => frame.offset === offset)?.properties?.width);
    for (const [offset, width] of points.entries()) {
      if (typeof width !== 'string' || !width.trim()) {
        report.issues.push({ code: 'missing-keyframe', trackId: track.id, offset });
      }
    }
    if (!points.every(width => typeof width === 'string' && width.trim())) continue;
    if (frames.length !== 2) report.issues.push({ code: 'unexpected-keyframes', trackId: track.id });
    const key = JSON.stringify(points);
    if (!tracksByPoints.has(key)) tracksByPoints.set(key, []);
    tracksByPoints.get(key).push(track);
  }
  for (const [key, expected] of expectedCounts) {
    const captured = tracksByPoints.get(key) ?? [];
    if (captured.length < expected) {
      report.issues.push({ code: 'missing-transition', points: JSON.parse(key), expected, actual: captured.length });
    }
  }
  for (const [key, captured] of tracksByPoints) {
    const expected = expectedCounts.get(key) ?? 0;
    if (!expected || captured.length > expected) {
      report.issues.push({ code: expected ? 'duplicate-track' : 'unexpected-track', points: JSON.parse(key),
        expected, trackIds: captured.map(track => track.id) });
    }
  }
  if (report.issues.length) return { status: 'failed', ...report };

  const originalStyle = await target.getAttribute('style');
  try {
    for (const points of transitions) {
      const track = tracksByPoints.get(JSON.stringify(points)).shift();
      const native = await target.evaluate(measureNativeWidth, { points, originalStyle, progress: PROGRESS });
      if (JSON.stringify(native.keyframes) !== JSON.stringify(points)) {
        report.issues.push({ code: 'reference-keyframe-mismatch', points, observed: native.keyframes });
        continue;
      }
      if (track.driver !== 'time' || track.timing?.durationMs !== native.duration ||
          (track.timing.delayMs ?? 0) !== native.delay) {
        report.issues.push({ code: 'timing-mismatch', trackId: track.id, durationMs: native.duration, delayMs: native.delay });
        continue;
      }

      await target.evaluate(createTimedMotionReplay, { track, currentTimeMs: 0 });
      const checkpoints = await target.evaluate((element, samples) => {
        const replay = element.getAnimations().find(animation => animation.constructor === Animation);
        if (!replay) throw new Error('Width replay did not create a Web Animation');
        const result = samples.map(({ timeMs, nativePx }) => {
          replay.currentTime = timeMs;
          const replayPx = parseFloat(getComputedStyle(element).width);
          return { timeMs, nativePx, replayPx, errorPx: Math.abs(nativePx - replayPx) };
        });
        replay.cancel();
        return result;
      }, native.samples);
      const maxErrorPx = Math.max(...checkpoints.map(sample => sample.errorPx));
      report.comparisons.push({ trackId: track.id, points, checkpoints, maxErrorPx });
      if (!Number.isFinite(maxErrorPx) || maxErrorPx > tolerancePx) {
        report.issues.push({ code: 'replay-width-mismatch', trackId: track.id, maxErrorPx });
      }
    }
  } finally {
    await target.evaluate((element, style) => {
      if (style === null) element.removeAttribute('style');
      else element.setAttribute('style', style);
    }, originalStyle);
  }
  return { status: report.issues.length ? 'failed' : 'passed', ...report };
}

if (require.main === module) {
  runStaticReplayVerifier({
    script: 'verify-width-replay.js', verify: verifyWidthReplay,
    scenarioHelp: 'Scenario JSON requires selector and transitions ([[from, to], ...]).\n' +
      'Optional fields: targetSelector (DNA-IR selector for isolated markup), viewport, tolerancePx.'
  }).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { verifyWidthReplay };
