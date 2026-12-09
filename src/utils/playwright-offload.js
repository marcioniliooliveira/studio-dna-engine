'use strict';

/**
 * Shared Playwright launch/offload utility for Studio DNA Engine & client E2E suites.
 * Supports:
 * - Native Colab GPU/CPU Chromium args via PLAYWRIGHT_LAUNCH_ARGS_JSON + COLAB_GPU=1
 * - Remote Colab browser tunneling via PLAYWRIGHT_WS_ENDPOINT (with loopback HTTP proxy)
 * - Fail-closed local Chromium guard via PLAYWRIGHT_REQUIRE_COLAB=1
 */

const LOOPBACK_URL_RE = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i;

function parseExtraArgs(env = process.env) {
  const raw = env && env.PLAYWRIGHT_LAUNCH_ARGS_JSON;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function shouldAllowGpu(env = process.env) {
  return env?.COLAB_GPU === '1' || env?.PLAYWRIGHT_ALLOW_GPU === '1';
}

function isRunningInColab(env = process.env) {
  return Boolean(
    env?.COLAB_E2E === '1' ||
    env?.COLAB_RELEASE_TAG ||
    env?.COLAB_GPU === '1'
  );
}

function shouldRequireColab(env = process.env) {
  return env?.PLAYWRIGHT_REQUIRE_COLAB === '1' &&
    !isRunningInColab(env) &&
    !env?.PLAYWRIGHT_WS_ENDPOINT;
}

function resolveLaunchOptions(options = {}, env = process.env) {
  const allowGpu = shouldAllowGpu(env);
  const callerArgs = Array.isArray(options.args) ? options.args.map(String) : [];
  const envArgs = parseExtraArgs(env);

  const merged = [];
  const seen = new Set();
  for (const arg of [...callerArgs, ...envArgs]) {
    if (allowGpu && arg === '--disable-gpu') continue;
    if (seen.has(arg)) continue;
    seen.add(arg);
    merged.push(arg);
  }

  const next = { ...options };
  if (merged.length > 0 || Array.isArray(options.args)) {
    next.args = merged;
  }
  return next;
}

async function installLoopbackProxy(target) {
  if (!target || typeof target.route !== 'function' || target.__colabLoopbackInstalled) return;
  target.__colabLoopbackInstalled = true;
  await target.route(LOOPBACK_URL_RE, async (route) => {
    const req = route.request();
    const url = req.url();
    try {
      const headers = { ...(await req.allHeaders?.() || req.headers?.() || {}) };
      delete headers.host;
      delete headers['content-length'];
      const method = req.method ? req.method() : 'GET';
      const body = method !== 'GET' && method !== 'HEAD' ? req.postDataBuffer?.() : undefined;
      const resp = await fetch(url, { method, headers, body });
      const buf = Buffer.from(await resp.arrayBuffer());
      const outHeaders = {};
      resp.headers.forEach((v, k) => {
        if (k.toLowerCase() !== 'content-encoding' && k.toLowerCase() !== 'transfer-encoding') {
          outHeaders[k] = v;
        }
      });
      await route.fulfill({ status: resp.status, headers: outHeaders, body: buf });
    } catch {
      await route.continue().catch(() => {});
    }
  });
}

function wrapRemoteBrowser(browser, env) {
  if (!browser || typeof browser.newContext !== 'function') return browser;
  const origNewContext = browser.newContext.bind(browser);
  const origNewPage = typeof browser.newPage === 'function' ? browser.newPage.bind(browser) : null;
  const proxyLoopback = env?.PLAYWRIGHT_PROXY_LOCALHOST !== '0';

  browser.newContext = async (ctxOpts, ...rest) => {
    const ctx = await origNewContext(ctxOpts, ...rest);
    if (proxyLoopback) await installLoopbackProxy(ctx);
    return ctx;
  };

  if (origNewPage) {
    browser.newPage = async (pageOpts, ...rest) => {
      const page = await origNewPage(pageOpts, ...rest);
      if (proxyLoopback && page && typeof page.context === 'function') {
        const ctx = page.context();
        await installLoopbackProxy(ctx);
      }
      return page;
    };
  }
  return browser;
}

function installPlaywrightOffloadHook(pwModule, envProvider = () => process.env) {
  const chromium = pwModule && (pwModule.chromium || pwModule);
  if (!chromium || typeof chromium.launch !== 'function') return pwModule;

  const baseLaunch = chromium.__colabOrigLaunch || chromium.launch.bind(chromium);
  const baseConnect = chromium.__colabOrigConnect || (typeof chromium.connect === 'function' ? chromium.connect.bind(chromium) : null);
  chromium.__colabOrigLaunch = baseLaunch;
  chromium.__colabOrigConnect = baseConnect;

  chromium.launch = async function patchedLaunch(options = {}) {
    const env = typeof envProvider === 'function' ? envProvider() : (envProvider || process.env);

    if (shouldRequireColab(env)) {
      throw new Error(
        '[Colab Offload Guard] Local Chromium execution blocked because PLAYWRIGHT_REQUIRE_COLAB=1. ' +
        'Run via Google Colab (`npm run colab:offload`) or provide PLAYWRIGHT_WS_ENDPOINT from your Colab runtime.'
      );
    }

    if (env?.PLAYWRIGHT_WS_ENDPOINT) {
      if (typeof baseConnect !== 'function') {
        throw new Error('[Colab Offload] chromium.connect is unavailable for PLAYWRIGHT_WS_ENDPOINT');
      }
      const remoteBrowser = await baseConnect(env.PLAYWRIGHT_WS_ENDPOINT, {
        timeout: Number(env.PLAYWRIGHT_WS_TIMEOUT_MS || 30000)
      });
      return wrapRemoteBrowser(remoteBrowser, env);
    }

    const resolved = resolveLaunchOptions(options, env);
    return baseLaunch(resolved);
  };

  chromium.__colabOffloadPatched = true;
  return pwModule;
}

module.exports = {
  parseExtraArgs,
  shouldAllowGpu,
  isRunningInColab,
  shouldRequireColab,
  resolveLaunchOptions,
  installLoopbackProxy,
  installPlaywrightOffloadHook
};
