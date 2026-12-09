/**
 * Time Machine Kinetic Capture Wrapper (Onda 2 — Zero Keyframe PNGs on Disk)
 *
 * Encapsula o ciclo de vida determinístico Playwright + `KineticTimelineInterceptor`
 * para extrair `KineticTimelineIR` diretamente em memória:
 * - Intercepta CSS/WAAPI, GSAP/ScrollTrigger e câmeras WebGL via CDP e hooks in-memory.
 * - Percorre scroll progressivo em memória para ativar triggers lazy sem gravar PNGs.
 * - Garante teardown completo (`detach`, `context.close`, `browser.close`) em `finally`.
 */

'use strict';

const { KineticTimelineInterceptor } = require('../cdp/kinetic-timeline-interceptor');
const { captureScrollTracks, readRootScrollLimit } = require('../capture/scroll-track-capture');
const { STATE_ATTRIBUTES, readSceneObservations, waitForScenePaint, discoverSceneCandidates } = require('../capture/scene-observation');
const { MechanismCapture } = require('../capture/mechanism-discovery');

const DEFAULT_VIEWPORT = Object.freeze({ width: 1440, height: 900 });
const DEFAULT_SCROLL_STEPS = 4;
const MAX_SCROLL_EXTENSION_ATTEMPTS = 2;
const SCROLL_POSITION_TOLERANCE = 0.5;

async function runInMemoryScrollSweep(page, steps, stepDelayMs, onCheckpoint) {
  if (steps <= 0) return { status: 'skipped', positions: [] };
  const positions = [];
  try {
    let maxScrollY = await page.evaluate(readRootScrollLimit);
    const missedCheckpoints = [];
    let attemptedScroll = false;
    const atLimit = () => Math.abs((positions.at(-1) ?? 0) - maxScrollY) <= SCROLL_POSITION_TOLERANCE;
    const samplePosition = async targetY => {
      attemptedScroll = true;
      await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), targetY);
      if (stepDelayMs > 0) await page.waitForTimeout(stepDelayMs);
      const actualY = await page.evaluate(async () => {
        await new Promise(resolve => {
          // A throttled or replaced frame callback must not hold the sweep open.
          const timeout = setTimeout(resolve, 80);
          requestAnimationFrame(() => requestAnimationFrame(() => {
            clearTimeout(timeout);
            resolve();
          }));
        });
        return window.scrollY;
      });
      positions.push(actualY);
      if (onCheckpoint) await onCheckpoint(actualY);
      maxScrollY = await page.evaluate(readRootScrollLimit);
      if (Math.abs(actualY - targetY) > SCROLL_POSITION_TOLERANCE) missedCheckpoints.push({ targetY, actualY });
    };

    try {
      for (let step = 1; maxScrollY > 0 && step <= steps; step++) {
        const targetY = Math.min(maxScrollY, Math.max(positions.at(-1) ?? 0, Math.round(maxScrollY * step / steps)));
        await samplePosition(targetY);
      }
      // Lazy loading can move the bottom after the last planned checkpoint.
      for (let retry = 0; retry < MAX_SCROLL_EXTENSION_ATTEMPTS && !atLimit(); retry++) {
        const previousY = positions.at(-1);
        const previousLimit = maxScrollY;
        await samplePosition(maxScrollY);
        if (positions.at(-1) === previousY && maxScrollY === previousLimit) break;
      }
    } finally {
      if (attemptedScroll) await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    }

    if (!atLimit() || missedCheckpoints.length) {
      return { status: 'partial', maxScrollY, positions,
        reason: atLimit() ? 'checkpoints-not-reached' : 'root-limit-not-reached',
        ...(missedCheckpoints.length ? { missedCheckpoints } : {}) };
    }
    return { status: 'captured', maxScrollY, positions };
  } catch (error) {
    return { status: 'unavailable', positions, reason: error.message };
  }
}

function validateActions(actions) {
  if (!Array.isArray(actions)) throw new TypeError('Kinetic actions must be an array');
  for (const action of actions) {
    if (!action || typeof action.selector !== 'string' || !action.selector.trim() ||
        !['click', 'scroll'].includes(action.type) ||
        (action.type === 'scroll' && !Number.isFinite(action.top)) ||
        (action.settleMs !== undefined && (!Number.isFinite(action.settleMs) || action.settleMs < 0)) ||
        (action.observe !== undefined && (!Array.isArray(action.observe) ||
          action.observe.some(selector => typeof selector !== 'string' || !selector.trim()))) ||
        (action.stateClasses !== undefined && (!Array.isArray(action.stateClasses) ||
          action.stateClasses.some(name => typeof name !== 'string' || !name || /\s/.test(name))))) {
      throw new TypeError('Kinetic actions require a click or scroll with a selector, a scroll top and optional observation selectors');
    }
  }
}

function validateScrollTracks(tracks) {
  if (!Array.isArray(tracks)) throw new TypeError('Kinetic scroll tracks must be an array');
  const targets = new Set();
  for (const track of tracks) {
    if (!track || typeof track.targetSelector !== 'string' || !track.targetSelector.trim() ||
        typeof track.rangeSelector !== 'string' || !track.rangeSelector.trim() ||
        (track.scrollContainerSelector !== undefined &&
          (typeof track.scrollContainerSelector !== 'string' || !track.scrollContainerSelector.trim())) ||
        (track.steps !== undefined && (!Number.isSafeInteger(track.steps) || track.steps < 1)) ||
        targets.has(track.targetSelector)) {
      throw new TypeError('A kinetic scroll track requires a distinct target, a range and a positive step count');
    }
    if (track.adaptive !== undefined && (!Number.isFinite(track.adaptive?.tolerancePx) || track.adaptive.tolerancePx < 0 ||
        !Number.isSafeInteger(track.adaptive.maxProbes) || track.adaptive.maxProbes < (track.steps ?? 4) + 1)) {
      throw new TypeError('Adaptive scroll tracks require a nonnegative pixel tolerance and a probe budget covering the initial checkpoints');
    }
    targets.add(track.targetSelector);
  }
}

function collectStateChanges(selectors, before, after, stateClasses) {
  return selectors.flatMap((selector, index) => {
    const initial = before[index];
    const final = after[index];
    if (!initial.found || !final.found) return [];
    const attributes = STATE_ATTRIBUTES.flatMap(name =>
      initial.attributes[name] === final.attributes[name] ? [] :
        [{ name, before: initial.attributes[name], after: final.attributes[name] }]
    );
    const classes = stateClasses.flatMap(name =>
      initial.classes[name] === final.classes[name] ? [] :
        [{ name, before: initial.classes[name], after: final.classes[name] }]
    );
    return attributes.length || classes.length ? [{ selector, attributes, classes }] : [];
  });
}

async function captureAction(page, action, timeout, scenarioStep) {
  const { type, selector, top, observe = [], settleMs = 0 } = action;
  const selectors = [...new Set([selector, ...observe])];
  const stateClasses = [...new Set(action.stateClasses ?? [])];
  const target = page.locator(`css=${selector}`);
  const read = () => page.evaluate(readSceneObservations, { selectors, stateClasses,
    attributes: STATE_ATTRIBUTES, measureTranslateX: scenarioStep?.measureTranslateX ?? [] });
  if (type === 'click' && !scenarioStep) await target.waitFor({ state: 'visible', timeout });
  const before = type === 'click' || scenarioStep || stateClasses.length ? await read() : null;
  if (!scenarioStep || before[0].visible) {
    if (type === 'click') await target.click({ timeout });
    else await target.evaluate((element, top) => element.scrollTo({ top, behavior: 'instant' }), top, { timeout });
  }
  if (settleMs > 0) await page.waitForTimeout(settleMs);
  await page.evaluate(waitForScenePaint);
  const observations = await read();
  const changes = before ? collectStateChanges(selectors, before, observations, stateClasses) : [];
  const gaps = [];
  if (scenarioStep) {
    if (!before[0].visible) gaps.push('target-unavailable');
    if (observations.some(item => !item.found)) gaps.push('observation-unavailable');
    if (observations.some(item => item.translateXPx === null)) gaps.push('translation-unavailable');
    if (type === 'scroll' && Math.abs((observations[0].scrollTop ?? Infinity) - top) > SCROLL_POSITION_TOLERANCE) {
      gaps.push('checkpoint-unreachable');
    } else if (type === 'scroll' && before[0].scrollTop === observations[0].scrollTop) {
      gaps.push('checkpoint-did-not-move');
    }
    if (type === 'click' && !changes.length) gaps.push('state-change-unobserved');
  }
  return {
    type, selector, ...(type === 'scroll' ? { top } : {}),
    ...(scenarioStep ? { sequence: scenarioStep.sequence, gaps,
      ...(type === 'scroll' && before[0].found ? { fromTop: before[0].scrollTop } : {}) } : {}),
    observations: scenarioStep ? observations : observations.map(({ attributes, classes, ...item }) => item),
    ...(changes.length ? { changes } : {})
  };
}

/**
 * Executa a Time Machine em memória contra uma URL e devolve `KineticTimelineIR`.
 *
 * @param {string} url URL alvo já normalizada
 * @param {object} [options]
 * @param {boolean} [options.headless=true]
 * @param {{ width: number, height: number }} [options.viewport]
 * @param {number} [options.timeoutMs=30000]
 * @param {number} [options.settleMs=250]
 * @param {number} [options.scrollSteps=4]
 * @param {number} [options.scrollStepDelayMs=40]
 * @param {Array<{type: 'click'|'scroll', selector: string, top?: number, observe?: string[], stateClasses?: string[], settleMs?: number}>} [options.actions]
 * @param {{id: string, scopeSelector: string}} [options.scenario] Discover and capture an ordered sequence of actions.
 * @param {Array<{targetSelector: string, rangeSelector: string, scrollContainerSelector?: string, steps?: number, adaptive?: {tolerancePx: number, maxProbes: number}}>} [options.scrollTracks]
 * @param {object} [options.chromium] Injeção de launcher Playwright para testes determinísticos
 * @param {Function} [options.interceptorFactory] Injeção de fábrica de interceptor para testes
 */
async function captureKineticTimeline(url, options = {}) {
  if (typeof url !== 'string' || !url.trim()) {
    throw new Error('[Kinetic Capture] URL obrigatória para captura cinética via Time Machine');
  }

  const actions = options.actions ?? [];
  validateActions(actions);
  const { scenario } = options;
  if (scenario !== undefined && (typeof scenario?.id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(scenario.id) ||
      typeof scenario.scopeSelector !== 'string' || !scenario.scopeSelector.trim() || !actions.length)) {
    throw new TypeError('A kinetic scenario requires an id, a scope selector and ordered actions');
  }
  const scrollTracks = options.scrollTracks ?? [];
  validateScrollTracks(scrollTracks);
  const discovery = new MechanismCapture(options.discovery);
  const headless = options.headless !== false;
  const viewport = options.viewport || options.config?.viewport || DEFAULT_VIEWPORT;
  const timeoutMs = typeof options.timeoutMs === 'number' && options.timeoutMs > 0
    ? options.timeoutMs
    : 30000;
  const settleMs = typeof options.settleMs === 'number' && options.settleMs >= 0
    ? options.settleMs
    : 250;
  const scrollSteps = Number.isSafeInteger(options.scrollSteps) && options.scrollSteps >= 0
    ? options.scrollSteps
    : DEFAULT_SCROLL_STEPS;
  const scrollStepDelayMs = typeof options.scrollStepDelayMs === 'number' && options.scrollStepDelayMs >= 0
    ? options.scrollStepDelayMs
    : 40;

  const launcher = options.chromium || require('playwright').chromium;
  const createInterceptor = typeof options.interceptorFactory === 'function'
    ? options.interceptorFactory
    : () => new KineticTimelineInterceptor();

  let browser = null;
  let context = null;
  let interceptor = null;

  try {
    browser = await launcher.launch({ headless });
    context = await browser.newContext({ viewport });
    const page = await context.newPage();

    interceptor = createInterceptor();
    await interceptor.attach(page);

    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: timeoutMs });
    } catch (_) {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: timeoutMs });
    }

    if (settleMs > 0 && typeof page.waitForTimeout === 'function') {
      await page.waitForTimeout(settleMs);
    }

    await discovery.sample(page, 'initial');
    const rootScroll = await runInMemoryScrollSweep(page, scrollSteps, scrollStepDelayMs,
      top => discovery.sample(page, `root-scroll:${top}`));
    await discovery.sample(page, 'root-scroll:restored');
    const sampledTracks = await captureScrollTracks(page, scrollTracks, scrollStepDelayMs,
      checkpoint => discovery.sample(page, `scroll-track:${checkpoint.scrollContainerSelector ?? 'html'}:${checkpoint.y}`));
    const interactionStates = [];
    const measureTranslateX = scrollTracks.map(track => track.targetSelector);
    const inventory = new Map();
    let truncated = false;
    const discover = async () => {
      const scope = page.locator(`css=${scenario.scopeSelector}`);
      const result = await scope.evaluate(discoverSceneCandidates, { actions, limit: 400 }, { timeout: timeoutMs });
      truncated ||= result.truncated;
      for (const item of result.candidates) inventory.set(`${item.type}:${item.selector}`, item);
    };
    if (scenario) {
      await page.evaluate(waitForScenePaint);
      await discover();
    }
    for (const [sequence, action] of actions.entries()) {
      await discovery.sample(page, `action:${sequence}:before`);
      interactionStates.push(await captureAction(page, action, timeoutMs, scenario ? { sequence, measureTranslateX } : null));
      await discovery.sample(page, `action:${sequence}:after`);
      if (scenario) await discover();
      await interceptor.sampleDocumentAnimations();
    }
    const kineticIr = await interceptor.extractKineticTimelineIR(url);
    await discovery.probeResponsive(page);
    return {
      ...kineticIr, rootScroll, mechanismCapture: discovery.report(),
      ...(scenario ? { kineticScenario: { id: scenario.id, scopeSelector: scenario.scopeSelector, viewport,
        plannedSteps: actions.length, candidates: [...inventory.values()], truncated } } : {}),
      ...(sampledTracks.length ? { scrollTracks: sampledTracks } : {}),
      ...(actions.length ? { interactionStates } : {})
    };
  } finally {
    if (interceptor && typeof interceptor.detach === 'function') {
      try {
        await interceptor.detach();
      } catch (_) {}
    }
    if (context && typeof context.close === 'function') {
      try {
        await context.close();
      } catch (_) {}
    }
    if (browser && typeof browser.close === 'function') {
      try {
        await browser.close();
      } catch (_) {}
    }
  }
}

module.exports = {
  DEFAULT_VIEWPORT,
  DEFAULT_SCROLL_STEPS,
  captureKineticTimeline
};
