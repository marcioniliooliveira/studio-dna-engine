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

const DEFAULT_VIEWPORT = Object.freeze({ width: 1440, height: 900 });
const DEFAULT_SCROLL_STEPS = 4;

async function runInMemoryScrollSweep(page, steps = DEFAULT_SCROLL_STEPS, stepDelayMs = 40) {
  if (!page || typeof page.evaluate !== 'function' || steps <= 0) return;

  try {
    const scrollHeight = await page.evaluate(() => {
      const doc = document.documentElement;
      const body = document.body;
      return Math.max(
        doc ? doc.scrollHeight : 0,
        body ? body.scrollHeight : 0,
        window.innerHeight || 0
      );
    });

    const maxScrollY = Math.max(0, Number(scrollHeight) - (DEFAULT_VIEWPORT.height || 900));
    if (maxScrollY <= 0) return;

    for (let step = 1; step <= steps; step += 1) {
      const targetY = Math.round((maxScrollY * step) / steps);
      await page.evaluate((y) => window.scrollTo(0, y), targetY);
      if (stepDelayMs > 0 && typeof page.waitForTimeout === 'function') {
        await page.waitForTimeout(stepDelayMs);
      }
    }

    await page.evaluate(() => window.scrollTo(0, 0));
  } catch (_) {
    // Scroll sweep é best-effort; falhas em páginas restritas não abortam a extração do IR
  }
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
 * @param {object} [options.chromium] Injeção de launcher Playwright para testes determinísticos
 * @param {Function} [options.interceptorFactory] Injeção de fábrica de interceptor para testes
 */
async function captureKineticTimeline(url, options = {}) {
  if (typeof url !== 'string' || !url.trim()) {
    throw new Error('[Kinetic Capture] URL obrigatória para captura cinética via Time Machine');
  }

  const headless = options.headless !== false;
  const viewport = options.viewport || DEFAULT_VIEWPORT;
  const timeoutMs = typeof options.timeoutMs === 'number' && options.timeoutMs > 0
    ? options.timeoutMs
    : 30000;
  const settleMs = typeof options.settleMs === 'number' && options.settleMs >= 0
    ? options.settleMs
    : 250;
  const scrollSteps = typeof options.scrollSteps === 'number' && options.scrollSteps >= 0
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

    await runInMemoryScrollSweep(page, scrollSteps, scrollStepDelayMs);

    return await interceptor.extractKineticTimelineIR(url);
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
