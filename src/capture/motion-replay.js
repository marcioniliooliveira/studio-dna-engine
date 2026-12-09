'use strict';

// Runs in the browser (for example through Locator.evaluate). Use on the
// authored replay target, where a live source animation cannot compete.
function createTimedMotionReplay(element, { track, currentTimeMs }) {
  const { driver, timing, keyframes, pseudoElement } = track;
  if (driver !== 'time' || !Number.isFinite(timing.durationMs) || !keyframes.length ||
      !Number.isFinite(currentTimeMs) || currentTimeMs < 0) {
    throw new Error('Replay requires a time-driven track with timing, keyframes and a valid checkpoint');
  }
  const animation = element.animate(
    keyframes.map(({ offset, properties }) => ({ ...properties, offset })),
    {
      duration: timing.durationMs,
      delay: timing.delayMs,
      endDelay: timing.endDelayMs,
      iterations: timing.iterations === 'infinite' ? Infinity : timing.iterations,
      iterationStart: timing.iterationStart,
      direction: timing.direction,
      fill: timing.fill,
      easing: timing.easing,
      pseudoElement
    }
  );
  animation.pause();
  animation.currentTime = currentTimeMs;
}

module.exports = { createTimedMotionReplay };
