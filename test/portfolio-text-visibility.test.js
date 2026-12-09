const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const url = process.env.PORTFOLIO_RELEASE_URL;
const about = '[data-section="home-about"]';
const aboutText = [
  '.ch1-kicker', '.ch1-label', '.ch1-quote-mono', '.ch1-intro',
  '.ch1-intro em', '.ch1-principles', '.ch1-cta'
].map(selector => `${about} ${selector}`);
const reducedMotionText = [
  '[data-hero-display-first]', '[data-hero-display-second]', '[data-loading-tagline]',
  ...aboutText,
  '[data-more-work-more]', '[data-more-work-work]',
  '.ch3-entry-headline', '.ch3-entry-p1-title',
  '[data-char-line-heading]', '[data-contact-tagline]', '[data-contact-social]'
];

async function countDarkPixels(page, target) {
  const image = await target.screenshot({ scale: 'css' });
  return page.evaluate(async data => {
    const bitmap = new Image();
    bitmap.src = `data:image/png;base64,${data}`;
    await bitmap.decode();
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let dark = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i] < 190 && pixels[i + 1] < 190 && pixels[i + 2] < 190) dark++;
    }
    return dark;
  }, image.toString('base64'));
}

test('portfolio text remains visible under both motion preferences', { skip: !url }, async t => {
  const browser = await chromium.launch({ headless: true });
  t.after(() => browser.close());
  for (const [width, reducedMotion] of [[1440, 'reduce'], [390, 'reduce'], [1440, 'no-preference']]) {
    await t.test(`${width}px with ${reducedMotion}`, async () => {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion });
      try {
        const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
        assert.equal(response.status(), 200);
        await page.waitForFunction(() => window.__HERO_SETTLED__ && window.__CH3_STAGE_STATE__, null, { timeout: 30000 });

        if (width < 768) {
          await page.locator(about).scrollIntoViewIfNeeded();
        } else {
          await page.evaluate(x => {
            if (window.__ACTIVE_LENIS__) window.__ACTIVE_LENIS__.scrollTo(x, { immediate: true });
            else window.scrollTo(0, x);
          }, width);
        }
        await page.waitForFunction(selector => {
          const rect = document.querySelector(selector).getBoundingClientRect();
          return rect.right > innerWidth / 2 && rect.left < innerWidth / 2 && rect.bottom > 0 && rect.top < innerHeight;
        }, about);

        const selectors = reducedMotion === 'reduce' ? reducedMotionText : aboutText;
        if (reducedMotion === 'no-preference') {
          await page.waitForFunction(selectors => selectors.every(selector => [...document.querySelectorAll(selector)]
            .every(element => getComputedStyle(element).opacity === '1')), selectors, { timeout: 10000 });
        }
        const hidden = await page.evaluate(selectors => selectors.flatMap(selector => {
          const elements = [...document.querySelectorAll(selector)];
          if (elements.length === 0) return [`missing: ${selector}`];
          return elements.filter(element => !element.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
            .map(element => `${selector}: ${element.textContent.trim().slice(0, 45)}`);
        }), selectors);
        assert.deepEqual(hidden, []);
      } finally {
        await page.close();
      }
    });
  }
});

test('the desktop Chapter I quote renders even if the scroll reveal event never reaches the module', { skip: !url }, async t => {
  const channel = process.env.PORTFOLIO_BROWSER_CHANNEL;
  const browser = await chromium.launch({ headless: true, ...(channel && { channel }) });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1440, height: 690 },
    deviceScaleFactor: 4 / 3,
    reducedMotion: 'no-preference'
  });
  await page.addInitScript(() => {
    window.addEventListener('portfolio:section-reveal', event => {
      if (event.detail?.section === 'about') event.stopImmediatePropagation();
    }, true);
  });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__HERO_SETTLED__, null, { timeout: 30000 });
  await page.evaluate(() => {
    const x = innerWidth;
    if (window.__ACTIVE_LENIS__) window.__ACTIVE_LENIS__.scrollTo(x, { immediate: true });
    else window.scrollTo(0, x);
  });
  const quote = page.locator(`${about} .ch1-quote-mono`);
  await page.waitForFunction(selector => {
    const element = document.querySelector(selector);
    const rect = element?.getBoundingClientRect();
    return rect && rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= innerHeight;
  }, `${about} .ch1-quote-mono`);
  await page.waitForFunction(selector => {
    const style = getComputedStyle(document.querySelector(selector));
    return style.opacity === '1' && style.filter === 'none';
  }, about + ' .ch1-quote-mono', { timeout: 6000 });
  const darkPixels = await countDarkPixels(page, quote);
  assert.ok(darkPixels > 200, `Expected rendered quote glyphs, found ${darkPixels} dark pixels`);
});

test('chapter copy reveals on entry without relying on scroll-timeline notifications', { skip: !url }, async t => {
  const channel = process.env.PORTFOLIO_BROWSER_CHANNEL;
  const browser = await chromium.launch({ headless: true, ...(channel && { channel }) });
  t.after(() => browser.close());
  for (const viewport of [{ width: 944, height: 900 }, { width: 390, height: 844 }]) {
    await t.test(`${viewport.width}px`, async () => {
      const page = await browser.newPage({ viewport, reducedMotion: 'no-preference' });
      try {
        await page.addInitScript(() => {
          window.renderedReveals = [];
          new MutationObserver(records => {
            for (const { target } of records) {
              if (!target.hasAttribute('data-dissolving')) continue;
              const filterId = target.style.filter.match(/#([^"')]+)/)?.[1];
              const filter = document.getElementById(filterId);
              const base = filter?.querySelector('feComposite[operator="arithmetic"][in="SourceGraphic"]');
              const matrix = filter?.querySelector('feColorMatrix')?.getAttribute('values');
              if (!matrix || !filter.querySelector('feImage')) continue;
              window.renderedReveals.push({ text: target.textContent.trim(), baseLayer: Boolean(base), matrix });
            }
          }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-dissolving'] });
          window.addEventListener('portfolio:section-reveal', event => event.stopImmediatePropagation(), true);
        });
        await page.goto(url, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => window.__HERO_SETTLED__ && window.__TEST_SCROLL_TO_PORTAL_PROGRESS__ && window.__TEST_SCROLL_TO_CH3_STAGE__, null, { timeout: 30000 });

        const verifyCopy = async (selector, expected) => {
          const text = page.locator(selector).first();
          assert.match(await text.textContent(), expected);
          await page.waitForFunction(selector => {
            const element = document.querySelector(selector);
            const rect = element?.getBoundingClientRect();
            return rect && rect.right > 0 && rect.left < innerWidth && rect.bottom > 0 && rect.top < innerHeight &&
              element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
              getComputedStyle(element).opacity === '1' && getComputedStyle(element).filter === 'none';
          }, selector, { timeout: 6000 });
        };
        const verifyReveal = async expected => {
          await page.waitForFunction(pattern => {
            const matching = window.renderedReveals.filter(item => new RegExp(pattern).test(item.text) && !item.baseLayer);
            return new Set(matching.map(item => item.matrix)).size >= 2;
          }, expected.source, { timeout: 6000 });
        };

        if (viewport.width >= 768) {
          await page.mouse.move(100, 300);
          await page.mouse.wheel(0, viewport.width);
        } else {
          await page.locator(`${about} .ch1-quote-mono`).scrollIntoViewIfNeeded();
        }
        await verifyCopy(`${about} .ch1-quote-mono`, /Vida calma/);
        await verifyReveal(/Vida calma/);

        const workSelectors = ['[data-more-work-more]', '[data-more-work-work]'];
        for (const selector of workSelectors) {
          assert.equal(await page.locator(selector).evaluate(element => getComputedStyle(element).opacity), '0',
            selector + ' must begin hidden before reaching the portal');
        }
        await page.evaluate(() => window.__TEST_SCROLL_TO_PORTAL_PROGRESS__(0));
        await verifyCopy('[data-more-work-more]', /THE/);
        await verifyCopy('[data-more-work-work]', /WORK/);
        await verifyReveal(/^THE$/);
        await verifyReveal(/^WORK$/);
        assert.ok(await countDarkPixels(page, page.locator('[data-more-work-work]')) > 100, 'WORK must paint text on the light panel');

        await page.evaluate(() => window.__TEST_SCROLL_TO_PORTAL_PROGRESS__(1, 0.12));
        const index = page.getByRole('button', { name: /Índice/ });
        await index.click();
        const projects = page.getByRole('dialog', { name: 'Todos os projetos' });
        await projects.waitFor();
        assert.equal(await projects.getByRole('button').count(), 8);
        await projects.getByRole('button').first().click();
        await page.locator('.vx-case.is-open').waitFor();
        await verifyCopy('#vx-case-title', /Project 01/);
        await page.getByRole('button', { name: 'Fechar estudo' }).click();
        await page.locator('.vx-case.is-open').waitFor({ state: 'detached' });

        await page.evaluate(() => window.__TEST_SCROLL_TO_CH3_STAGE__('entry'));
        await verifyCopy('.ch3-entry-headline', /Desenho interfaces/);
        await verifyCopy('.ch3-entry-p1-title', /Web Design/);
        await verifyReveal(/Desenho interfaces/);

        await page.evaluate(() => window.__TEST_SCROLL_TO_CH3_STAGE__('ch2'));
        await verifyCopy('[data-ch3-panel="1"] .ch3-chapter-title', /Física de movimento/);
        await verifyReveal(/Física de movimento/);
        await page.evaluate(() => window.__TEST_SCROLL_TO_CH3_STAGE__('ch5-card3'));
        await verifyCopy('[data-ch5-info="2"] .ch5-project-title', /Botânica/);
        await verifyReveal(/Botânica/);

        await page.evaluate(() => {
          const destination = document.documentElement.scrollHeight - innerHeight;
          if (window.__ACTIVE_LENIS__) window.__ACTIVE_LENIS__.scrollTo(destination, { immediate: true, force: true });
          else window.scrollTo(0, destination);
        });
        await verifyCopy('[data-section="home-footer"] [data-char-line-heading]', /Próximo\s+capítulo/);
        await verifyReveal(/Próximo\s+capítulo/);
      } finally {
        await page.close();
      }
    });
  }
});


test('the default opening ignores saved lab timing and unlocks scrolling at hero settlement', { skip: !url }, async t => {
  const browser = await chromium.launch({ headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => {
    localStorage.setItem('marcionilio_intro_timing_preset', '3');
    window.opening = {};
    const timing = window.opening;
    window.addEventListener('portfolio:hero-settled', () => { timing.settled = performance.now(); });
    function sample() {
      const time = performance.now();
      const overlay = document.querySelector('[data-hello-slot]')?.closest('[data-done]');
      const hero = document.querySelector('[data-hero-display-first]');
      const lenis = window.__ACTIVE_LENIS__;
      if (overlay?.dataset.done === 'false') timing.start ??= time;
      if (timing.start && overlay?.dataset.done === 'true') timing.overlayDone ??= time;
      if (hero?.hasAttribute('data-dissolving')) timing.heroStart ??= time;
      if (timing.overlayDone && lenis && !lenis.isStopped && !lenis.isLocked) timing.unlock ??= time;
      if (!timing.settled || !timing.unlock) requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.opening.settled && window.opening.unlock, null, { timeout: 20000 });
  const { start, overlayDone, heroStart, unlock, settled } = await page.evaluate(() => window.opening);
  t.diagnostic(JSON.stringify({ overlayMs: Math.round(overlayDone - start), heroStartMs: Math.round(heroStart - start), settledMs: Math.round(settled - start), unlockMs: Math.round(unlock - start) }));
  assert.ok(overlayDone - start >= 5000 && overlayDone - start < 7000);
  assert.ok(heroStart >= overlayDone && heroStart - overlayDone < 250);
  assert.ok(settled - start < 10000);
  assert.ok(unlock >= settled && unlock - settled < 300);
});
