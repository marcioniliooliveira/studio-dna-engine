'use strict';

const { createHash } = require('node:crypto');
const { readRootScrollLimit } = require('./scroll-track-capture');
const { sha256Canonical } = require('../intake/intake-shield');
const { buildInpageVirtualClockScript } = require('./inpage-virtual-clock');
const { buildInpageGpuTracerScript, analyzeGpuSnapshot } = require('./gpu-scene-tracer');
const { installPlaywrightOffloadHook, resolveLaunchOptions } = require('../utils/playwright-offload');

function createCaptureEnvironment(options = {}) {
  const env = {
    viewport: options.viewport || { width: 1440, height: 900 },
    deviceScaleFactor: options.deviceScaleFactor ?? 1,
    locale: options.locale || 'pt-BR',
    timezoneId: options.timezoneId || 'America/Sao_Paulo',
    reducedMotion: options.reducedMotion || 'no-preference',
    seed: Number.isInteger(options.seed) ? options.seed : 1337,
    fps: Number.isFinite(options.fps) ? options.fps : 60
  };

  return {
    env,
    contextOptions() {
      return {
        viewport: env.viewport,
        deviceScaleFactor: env.deviceScaleFactor,
        locale: env.locale,
        timezoneId: env.timezoneId,
        reducedMotion: env.reducedMotion,
        storageState: { cookies: [], origins: [] }
      };
    },
    manifestHash() {
      return sha256Canonical(env);
    }
  };
}

// Serialized by Playwright to read a checkpoint in the page.
function readVisualTargets(selectors) {
  return selectors.map((sel) => {
    const el = document.querySelector(sel);
    if (!el) return { selector: sel, found: false };
    const cs = window.getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return {
      selector: sel,
      found: true,
      opacity: Number(parseFloat(cs.opacity).toFixed(3)),
      transform: cs.transform,
      clipPath: cs.clipPath,
      rect: {
        x: Math.round(r.x),
        y: Math.round(r.y),
        w: Math.round(r.width),
        h: Math.round(r.height)
      }
    };
  });
}

class DeterministicCapturePool {
  constructor(options = {}) {
    this.chromium = options.chromium || null;
    this.launchArgs = options.launchArgs || [
      '--disable-gpu-vsync',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
      '--font-render-hinting=none'
    ];
    this.browser = null;
  }

  async ensureBrowser() {
    if (this.browser && this.browser.isConnected()) return this.browser;
    const pw = this.chromium || require('playwright').chromium;
    installPlaywrightOffloadHook({ chromium: pw });
    this.browser = await pw.launch(resolveLaunchOptions({ headless: true, args: this.launchArgs }));
    return this.browser;
  }

  /**
   * Executa captura imutável (raw-first, sem normalização invasiva) sob Virtual Clock + GPU Tracer.
   * Coleta checkpoints temporais [0ms, midMs, endMs] para provar transição real (nunca só frame final).
   */
  async captureDeterministicSequence({
    url,
    environmentOptions = {},
    checkpointsMs = [0, 350, 900],
    probeSelectors = [],
    scrollSteps = [0, 0.5, 1.0],
    captureScreenshots = false
  }) {
    const captureEnv = createCaptureEnvironment(environmentOptions);
    const browser = await this.ensureBrowser();
    const context = await browser.newContext(captureEnv.contextOptions());

    await context.addInitScript(buildInpageVirtualClockScript({
      seed: captureEnv.env.seed,
      fps: captureEnv.env.fps
    }));
    await context.addInitScript(buildInpageGpuTracerScript());

    const page = await context.newPage();
    const consoleErrors = [];
    const failedRequests = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(String(err)));
    page.on('requestfailed', (req) => {
      failedRequests.push({ url: req.url(), reason: req.failure()?.errorText || 'failed' });
    });

    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));

      const sortedCheckpoints = [...checkpointsMs].sort((a, b) => a - b);
      let currentMs = 0;
      const timelineStates = [];

      for (const targetMs of sortedCheckpoints) {
        if (targetMs > currentMs) {
          await page.evaluate((delta) => window.__DNA_CLOCK__.advance(delta), targetMs - currentMs);
          currentMs = targetMs;
        }

        const stateSample = {
          virtualTimeMs: await page.evaluate(() => Math.round(window.__DNA_CLOCK__.now())),
          targets: await page.evaluate(readVisualTargets, probeSelectors)
        };

        if (captureScreenshots) {
          stateSample.screenshotPng = await page.screenshot({ type: 'png', animations: 'allow' });
        }
        timelineStates.push(stateSample);
      }

      // Coleta de estados de scroll (se solicitados)
      const scrollStates = [];
      for (const progress of scrollSteps) {
        const maxScroll = await page.evaluate(readRootScrollLimit);
        const s = await page.evaluate(async ({ progress: p, maxScroll }) => {
          window.scrollTo({ top: Math.round(maxScroll * p), behavior: 'instant' });
          window.__DNA_CLOCK__.advance(64);
          await window.__DNA_CLOCK__.afterPaint();
          return {
            progress: p,
            scrollY: window.scrollY,
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            hasHorizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1
          };
        }, { progress, maxScroll });
        scrollStates.push({ ...s, targets: await page.evaluate(readVisualTargets, probeSelectors) });
      }

      const rawHtml = await page.content();
      const gpuSnapshot = await page.evaluate(() => window.__DNA_GPU_TRACER__?.snapshot() || null);
      const gpuReport = analyzeGpuSnapshot(gpuSnapshot);

      const deterministicCore = {
        environmentHash: captureEnv.manifestHash(),
        timelineStates: timelineStates.map(({ screenshotPng, ...rest }) => rest),
        scrollStates,
        gpuChannels: gpuReport.channels,
        gpuConstants: gpuReport.constants
      };

      return {
        environment: captureEnv.env,
        environmentHash: captureEnv.manifestHash(),
        structuralHash: sha256Canonical(deterministicCore),
        rawHtml,
        htmlSha256: createHash('sha256').update(rawHtml).digest('hex'),
        timelineStates,
        scrollStates,
        gpuReport,
        consoleErrors,
        failedRequests
      };
    } finally {
      await context.close();
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

module.exports = {
  createCaptureEnvironment,
  DeterministicCapturePool
};
