/**
 * Executa auto-scroll progressivo na página do Playwright para disparar
 * ScrollTrigger, animações CSS, lazy-loading de imagens e scripts deferidos.
 */
async function autoScroll(page, options = {}) {
  const step = options.step || 300;
  const delay = options.delay || 100;
  const maxScroll = options.maxScroll || 15000;

  if (options.onCheckpoint) {
    const { waitForScenePaint } = require('../capture/scene-observation');
    let reached = false;
    try {
      for (let total = step; total <= maxScroll; total += step) {
        await page.evaluate(distance => window.scrollBy({ top: distance, behavior: 'instant' }), step);
        if (delay > 0) await page.waitForTimeout(delay);
        await page.evaluate(waitForScenePaint);
        await options.onCheckpoint(total);
        reached = await page.evaluate(() => {
          const root = document.scrollingElement;
          return root ? root.scrollTop + root.clientHeight >= root.scrollHeight - 1 : false;
        });
        if (reached) break;
      }
      return { status: reached ? 'captured' : 'partial', ...(reached ? {} : { reason: 'scroll-budget-exhausted', maxScroll }) };
    } finally {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await options.onCheckpoint('restored');
    }
  }

  await page.evaluate(async ({ step, delay, maxScroll }) => {
    await new Promise((resolve) => {
      let totalHeight = 0;
      const timer = setInterval(() => {
        window.scrollBy(0, step);
        totalHeight += step;
        if (totalHeight >= document.body.scrollHeight || totalHeight >= maxScroll) {
          clearInterval(timer);
          window.scrollTo(0, 0);
          resolve();
        }
      }, delay);
    });
  }, { step, delay, maxScroll });
}

module.exports = {
  autoScroll
};
