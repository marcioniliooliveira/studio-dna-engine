'use strict';

const assert = require('node:assert/strict');
const { createTimedMotionReplay } = require('../src/capture/motion-replay');
const { runStaticReplayVerifier } = require('./lib/static-replay-verifier');

const PROPERTIES = ['transform', 'opacity'];

// The caller supplies a disposable page containing the reference CSS animations.
function samplePseudoAnimation(element, { pseudoElement, name, seekTimes }) {
  const effects = element.getAnimations({ subtree: true }).filter(animation =>
    animation.effect?.target === element && animation.effect.pseudoElement === pseudoElement);
  const [animation] = effects;
  if (effects.length !== 1 || (seekTimes ? animation.constructor !== Animation : animation.animationName !== name)) {
    return { found: effects.map(effect => effect.animationName ?? effect.constructor.name) };
  }
  animation.pause();
  try {
    const timing = animation.effect.getTiming();
    const end = Math.min(timing.delay + timing.duration, animation.effect.getComputedTiming().endTime);
    if (!seekTimes && (!Number.isFinite(end) || end <= 0)) return { found: [name], timing };
    const times = seekTimes ?? [0, 0.25, 0.5, 0.75, 0.999].map(progress => progress * end);
    const keyframes = animation.effect.getKeyframes().map(({ computedOffset, opacity, transform }) =>
      ({ offset: computedOffset, opacity, transform }));
    const samples = times.map(timeMs => {
      animation.currentTime = timeMs;
      const style = getComputedStyle(element, pseudoElement);
      const matrix = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform);
      return { timeMs, transform: Array.from(matrix.toFloat64Array()), opacity: Number(style.opacity) };
    });
    return { keyframes, samples, timing: { ...timing, iterations: timing.iterations === Infinity ? 'infinite' : timing.iterations } };
  } finally {
    // The reference animation must be gone before reading the replayed pseudo.
    animation.cancel();
  }
}

async function verifyPseudoReplay({ page, dnaIr, selector, animations, targetSelector, tolerance = 1e-5 }) {
  const expected = Object.entries(animations ?? {});
  assert.ok(expected.length && expected.every(([pseudo, name]) =>
    ['::before', '::after'].includes(pseudo) && typeof name === 'string' && name.trim()),
  'Expected one named CSS animation per selected ::before or ::after');
  assert.ok(Number.isFinite(tolerance) && tolerance >= 0, 'Expected a finite, nonnegative tolerance');
  const host = page.locator(selector);
  assert.equal(await host.count(), 1, 'Reference markup must contain exactly one pseudo-element host');
  const candidates = (dnaIr.motionTracks ?? []).filter(track => Object.hasOwn(animations, track.pseudoElement));
  const matches = await host.evaluate((element, selectors) => selectors.map(css => element.matches(css)),
    candidates.map(track => track.targetSelector === targetSelector ? selector : track.targetSelector));
  const tracks = candidates.filter((_track, index) => matches[index]);
  const report = { selector, expectedTracks: expected.length, capturedTracks: tracks.length,
    tolerance, issues: [], comparisons: [] };

  for (const [pseudoElement, name] of expected) {
    const captured = tracks.filter(track => track.pseudoElement === pseudoElement && track.name === name);
    if (captured.length !== 1) {
      report.issues.push({ code: captured.length ? 'duplicate-track' : 'missing-track',
        pseudoElement, name, trackIds: captured.map(track => track.id) });
    }
  }
  for (const track of tracks) {
    if (animations[track.pseudoElement] !== track.name) {
      report.issues.push({ code: 'unexpected-track', pseudoElement: track.pseudoElement, name: track.name, trackId: track.id });
    }
  }
  if (report.issues.length) return { status: 'failed', ...report };

  for (const [pseudoElement, name] of expected) {
    const track = tracks.find(item => item.pseudoElement === pseudoElement);
    const details = { trackId: track.id, pseudoElement, name };
    const native = await host.evaluate(samplePseudoAnimation, { pseudoElement, name });
    if (!native.samples) {
      report.issues.push({ code: 'reference-animation-mismatch', ...details, found: native.found });
      continue;
    }
    const priorIssueCount = report.issues.length;
    for (const nativeFrame of native.keyframes) {
      const frame = track.keyframes?.find(item => item.offset === nativeFrame.offset);
      if (!frame) {
        report.issues.push({ code: 'missing-keyframe', ...details, offset: nativeFrame.offset });
        continue;
      }
      for (const property of PROPERTIES) {
        if (nativeFrame[property] !== undefined && frame.properties?.[property] == null) {
          report.issues.push({ code: 'missing-keyframe-property', ...details, offset: nativeFrame.offset, property });
        }
      }
    }
    if (track.driver !== 'time' || !Number.isFinite(track.timing?.durationMs)) {
      report.issues.push({ code: 'timing-mismatch', ...details, driver: track.driver, timing: track.timing });
    }
    if (report.issues.length > priorIssueCount) continue;

    await host.evaluate(createTimedMotionReplay, { track, currentTimeMs: 0 });
    const replay = await host.evaluate(samplePseudoAnimation, {
      pseudoElement, seekTimes: native.samples.map(sample => sample.timeMs)
    });
    if (!replay.samples) {
      report.issues.push({ code: 'replay-animation-mismatch', ...details, found: replay.found });
      continue;
    }
    const checkpoints = native.samples.map(({ timeMs, ...original }, index) => {
      const { transform, opacity } = replay.samples[index];
      const transformError = Math.max(...original.transform.map((value, i) => Math.abs(value - transform[i])));
      return { timeMs, native: original, replay: { transform, opacity },
        transformError, opacityError: Math.abs(original.opacity - opacity) };
    });
    const maxTransformError = Math.max(...checkpoints.map(sample => sample.transformError));
    const maxOpacityError = Math.max(...checkpoints.map(sample => sample.opacityError));
    report.comparisons.push({ ...details, checkpoints, maxTransformError, maxOpacityError });
    const maxError = Math.max(maxTransformError, maxOpacityError);
    if (!Number.isFinite(maxError) || maxError > tolerance) {
      report.issues.push({ code: 'replay-style-mismatch', ...details, maxTransformError, maxOpacityError });
    }
    if (Object.keys(native.timing).some(key => native.timing[key] !== replay.timing[key])) {
      report.issues.push({ code: 'timing-mismatch', ...details, native: native.timing, replay: replay.timing });
    }
  }
  return { status: report.issues.length ? 'failed' : 'passed', ...report };
}

if (require.main === module) {
  runStaticReplayVerifier({
    script: 'verify-pseudo-replay.js', verify: verifyPseudoReplay,
    scenarioHelp: 'Scenario JSON requires selector and animations (for example, {"::before":"pulse","::after":"pulse"}).\n' +
      'Optional fields: targetSelector (DNA-IR selector for isolated markup), viewport, tolerance.'
  }).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { verifyPseudoReplay };
