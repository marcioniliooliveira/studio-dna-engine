'use strict';

/**
 * CommonJS preload script (`node --require ./scripts/playwright-colab-preload.js ...`)
 * Automatically routes all `playwright` & `@playwright/test` chromium.launch calls
 * through src/utils/playwright-offload.js (Colab GPU flags, WS offload, or fail-closed guard).
 */

const { installPlaywrightOffloadHook } = require('../src/utils/playwright-offload');

for (const pkgName of ['playwright', 'playwright-core', '@playwright/test']) {
  try {
    const mod = require(pkgName);
    if (mod && mod.chromium) {
      installPlaywrightOffloadHook(mod);
    }
  } catch {
    // Package may not be resolvable in minimal contexts; skip silently
  }
}
