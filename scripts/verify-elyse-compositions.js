'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { chromium } = require('playwright');
const { calcAPCA } = require('../src/constraints/contrast');
const { sha256Canonical } = require('../src/intake/intake-shield');
const { loadContract, readApproval, ELYSE_SLUG } = require('../src/design/reference-art-direction');
const { assertEditorialCoverage } = require('../src/compiler/editorial-recovery');
const { EphemeralPreviewServer } = require('../test/e2e/e2e-harness');

const root = path.resolve(__dirname, '..');
const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 680 };
const round = n => Math.round(n * 10000) / 10000;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function inspectPage() {
  const one = selector => document.querySelector(selector);
  const get = (selector, property) => getComputedStyle(one(selector))[property];
  const rgb = value => value.match(/[\d.]+/g)?.map(Number) ?? [];
  const contrastPairs = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const element = walker.currentNode.parentElement;
    if (!walker.currentNode.textContent.trim() || !element.getClientRects().length ||
        getComputedStyle(element).visibility !== 'visible') continue;
    let background;
    for (let ancestor = element; ancestor; ancestor = ancestor.parentElement) {
      const color = rgb(getComputedStyle(ancestor).backgroundColor);
      if (color.length === 3 || color[3] === 1) { background = color.slice(0, 3); break; }
    }
    const foreground = rgb(getComputedStyle(element).color).slice(0, 3);
    contrastPairs.push({ foreground, background, label: walker.currentNode.textContent.trim().slice(0, 70) });
  }
  const grid = one('.hero-grid');
  const [first, second] = Array.from(grid.children, el => el.getBoundingClientRect().width);
  const stage = grid.getBoundingClientRect();
  const occupied = ['.hero-copy h1', '.hero-copy p', '.hero-copy .link', '.hero-media'].reduce((sum, selector) => {
    const r = one(selector).getBoundingClientRect();
    return sum + r.width * r.height;
  }, 0);
  const measureProbe = document.createElement('span');
  measureProbe.style.cssText = 'position:absolute;visibility:hidden;inline-size:1ch';
  one('.pause .body-text').append(measureProbe);
  const ch = measureProbe.getBoundingClientRect().width;
  measureProbe.remove();
  return {
    title: one('h1').textContent,
    visibleCopy: Array.from(document.querySelectorAll('main h1, main h2, main p, main li')).map(el => el.textContent.trim()).sort(),
    sectionOrder: Array.from(document.querySelectorAll('main > section'), el => el.id),
    heroOrder: Array.from(grid.children, el => el.tagName),
    proofOrder: Array.from(one('#projeto').children, el => el.tagName),
    overflowPx: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    fontsReady: document.fonts.check('700 18px Bricolage') && Array.from(document.fonts).some(font => font.status === 'loaded'),
    brokenImages: Array.from(document.images).filter(img => !img.closest('dialog:not([open])') &&
      (!img.complete || img.naturalWidth === 0)).map(img => img.getAttribute('src')),
    contrastPairs,
    metrics: {
      typeScaleRatio: parseFloat(get('h1', 'fontSize')) / parseFloat(get('.hero-copy p', 'fontSize')),
      gridPrimaryShare: first / (first + second),
      whitespaceRatio: 1 - occupied / (stage.width * stage.height),
      bodyMeasureCh: parseFloat(get('.pause .body-text', 'maxWidth')) / ch,
      mobileGutterPx: stage.left,
      mobileSectionGapPx: parseFloat(get('.pause', 'paddingTop'))
    }
  };
}

function contrastMinimum(pairs) {
  assert.ok(pairs.length && pairs.every(({ foreground, background }) => foreground.length === 3 && background?.length === 3),
    'Every visible text node must have a measurable foreground and opaque surface');
  return pairs.map(pair => ({ lc: round(Math.abs(calcAPCA(pair.foreground, pair.background))), label: pair.label }))
    .sort((a, b) => a.lc - b.lc)[0];
}

async function inspectDialog(page, reducedMotion) {
  const trigger = page.getByRole('button', { name: 'Abrir detalhes' });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.focus();
  const pageY = await page.evaluate(() => window.scrollY);
  await trigger.press('Enter');
  const dialog = page.getByRole('dialog');
  await dialog.waitFor({ state: 'visible' });
  const duration = await dialog.evaluate(el => ({ name: getComputedStyle(el).animationName,
    ms: parseFloat(getComputedStyle(el).animationDuration) * 1000 }));
  await page.evaluate(async () => {
    const animations = document.querySelector('dialog').getAnimations();
    await Promise.all(animations.map(animation => animation.finished));
    const photo = document.querySelector('.dialog-photo img');
    await photo.decode();
  });
  const contrast = contrastMinimum((await page.evaluate(inspectPage)).contrastPairs);
  const firstFocus = await dialog.getByRole('button', { name: 'Fechar' }).evaluate(el => document.activeElement === el);
  const range = await page.locator('.dialog-scroll').evaluate(el => el.scrollHeight - el.clientHeight);
  const values = [Math.round(range * .25), Math.round(range * .63), range, Math.round(range * .42), 0];
  const samples = [];
  for (const target of values) {
    samples.push(await page.locator('.dialog-scroll').evaluate(async (el, top) => {
      el.scrollTop = top;
      await new Promise(resolve => requestAnimationFrame(resolve));
      return { target: top, scrollTop: el.scrollTop, pageY: window.scrollY };
    }, target));
  }
  const focusInside = [];
  for (const key of ['Shift+Tab', 'Tab', 'Tab', 'Tab', 'Tab']) {
    await page.keyboard.press(key);
    focusInside.push(await dialog.evaluate(el => el.contains(document.activeElement)));
  }
  const gallery = dialog.locator('[data-modal-gallery]');
  const thumbnails = [];
  if (await gallery.count()) {
    await gallery.getByRole('button', { name: 'Pátio' }).click();
    thumbnails.push(await gallery.getAttribute('data-selected-index'));
    await gallery.getByRole('button', { name: 'Pátio' }).press('Home');
    thumbnails.push(await gallery.getAttribute('data-selected-index'));
  }
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const restored = await trigger.evaluate(el => document.activeElement === el);
  const finalY = await page.evaluate(() => window.scrollY);
  return { reducedMotion, duration, contrast, firstFocus, focusInside, restored, range, samples, thumbnails,
    errorPx: Math.max(...samples.map(sample => Math.abs(sample.scrollTop - sample.target))),
    rootStable: finalY === pageY && samples.every(sample => sample.pageY === pageY) };
}

async function measureFrames(page) {
  const session = await page.context().newCDPSession(page);
  try {
    await session.send('Performance.enable');
    await page.locator('#projeto').scrollIntoViewIfNeeded();
    const readTaskTime = async () => (await session.send('Performance.getMetrics')).metrics.find(x => x.name === 'TaskDuration').value;
    const start = await readTaskTime();
    const intervals = await page.evaluate(async () => {
      const target = document.querySelector('[data-open-details]');
      target.click();
      const times = [];
      for (let i = 0; i < 30; i++) times.push(await new Promise(resolve => requestAnimationFrame(resolve)));
      document.querySelector('dialog').close();
      return times.slice(1).map((time, i) => time - times[i]).sort((a, b) => a - b);
    });
    const end = await readTaskTime();
    return { samples: intervals.length, medianIntervalMs: round(intervals[Math.floor(intervals.length / 2)]),
      p95IntervalMs: round(intervals[Math.ceil(intervals.length * .95) - 1]),
      averageRendererTaskMs: round((end - start) * 1000 / intervals.length) };
  } finally {
    await session.detach();
  }
}

async function inspectRecovery(page, reducedMotion) {
  const initial = await page.evaluate(() => ({
    ctaBottomPx: document.querySelector('.hero-copy .link').getBoundingClientRect().bottom,
    heroRange: Number(document.querySelector('#abertura').dataset.heroRange) * innerHeight
  }));
  if (reducedMotion !== 'reduce') {
    await page.waitForFunction(() => document.querySelector('.hero-film').currentTime > 0, null, { timeout: 6000 });
  }
  const scrollMotion = [];
  for (const y of [0, Math.round(initial.heroRange * .65), 0]) {
    scrollMotion.push(await page.evaluate(async target => {
      window.scrollTo({ top: target, behavior: 'instant' });
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const translation = selector => {
        const transform = getComputedStyle(document.querySelector(selector)).transform;
        return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m42;
      };
      return { actualY: window.scrollY, titleY: translation('[data-hero-title]'), mediaY: translation('.hero-film') };
    }, y));
  }
  const video = await page.locator('.hero-film').evaluate(element => ({
    duration: Number.isFinite(element.duration) ? element.duration : null, paused: element.paused,
    hasFrames: element.videoWidth > 0, visible: getComputedStyle(element).visibility === 'visible'
  }));
  const firstChapter = page.locator('[data-chapter-frame]').first();
  const chapterCuts = [];
  for (const at of [.87, .46, .87]) {
    chapterCuts.push(await firstChapter.evaluate(async (frame, fraction) => {
      window.scrollTo({ top: Math.round(window.scrollY + frame.getBoundingClientRect().top - innerHeight * fraction), behavior: 'instant' });
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return getComputedStyle(frame).clipPath;
    }, at));
  }
  const gallery = page.locator('[data-project-gallery]');
  const states = [await gallery.getAttribute('data-selected-index')];
  const patio = gallery.getByRole('button', { name: 'Pátio de chuva' });
  await patio.click();
  states.push(await gallery.getAttribute('data-selected-index'));
  await patio.press('ArrowLeft');
  states.push(await gallery.getAttribute('data-selected-index'));
  const shown = await gallery.locator('[data-gallery-panel]:not([hidden])').count();
  const faq = page.locator('#perguntas details').first();
  const summary = faq.locator('summary');
  await summary.focus();
  await summary.press('Enter');
  const questionOpen = await faq.evaluate(element => element.open);
  await summary.press('Space');
  const questionClosed = await faq.evaluate(element => !element.open);
  const select = page.locator('[data-visit-form] select');
  const invalidEmpty = await select.evaluate(element => element.validity.valueMissing);
  const beforeUrl = page.url();
  await select.selectOption({ index: 2 });
  await page.getByRole('button', { name: 'Montar roteiro' }).click();
  const plan = await page.locator('[data-visit-result]').textContent();
  return { ...initial, scrollMotion, video, chapterCuts, states, shown, questionOpen, questionClosed, invalidEmpty,
    plan, staysOnPage: page.url() === beforeUrl };
}

async function sample(browser, url, viewport, reducedMotion, screenshot, recovery) {
  const page = await browser.newPage({ viewport, reducedMotion });
  const failures = [];
  page.on('pageerror', error => failures.push(error.message));
  page.on('response', response => { if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`); });
  page.on('requestfailed', request => failures.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText}`));
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 12000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.querySelectorAll('main img'), img => {
        img.loading = 'eager';
        return img.decode();
      }));
    });
    const { contrastPairs, ...geometry } = await page.evaluate(inspectPage);
    if (screenshot) await page.screenshot({ path: screenshot, fullPage: true, animations: 'disabled' });
    const mechanisms = recovery ? await inspectRecovery(page, reducedMotion) : null;
    const dialog = await inspectDialog(page, reducedMotion);
    const frame = viewport.width === 1440 ? await measureFrames(page) : null;
    return { viewport, reducedMotion, ...geometry, minimumAPCA: contrastMinimum(contrastPairs), dialog, frame, failures,
      ...(mechanisms ? { mechanisms } : {}) };
  } finally {
    await page.close();
  }
}

function evaluateVariant(variant, samples, contract) {
  const issues = [];
  const require = (ok, code, value) => { if (!ok) issues.push({ code, value }); };
  for (const measurement of samples) {
    const { viewport, metrics, dialog, minimumAPCA: apca, failures, frame } = measurement;
    const desktopMode = viewport.width >= 768;
    const axes = desktopMode ? ['typeScaleRatio', 'gridPrimaryShare', 'whitespaceRatio', 'bodyMeasureCh']
      : ['mobileGutterPx', 'mobileSectionGapPx'];
    for (const axis of axes) {
      const { min, max } = contract.p1[axis];
      const value = metrics[axis];
      require(value >= min - .005 && value <= max + .005, `P1:${axis}`, { value: round(value), min, max, viewport });
    }
    require(measurement.overflowPx === 0, 'horizontal-overflow', measurement.overflowPx);
    require(apca.lc >= 60 && dialog.contrast.lc >= 60, 'apca', { apca, dialog: dialog.contrast });
    require(measurement.fontsReady && !measurement.brokenImages.length && !failures.length, 'runtime-assets', failures);
    require(dialog.range > 0 && dialog.errorPx === 0 && dialog.rootStable, 'inner-scroll', dialog);
    require(dialog.firstFocus && dialog.restored && dialog.focusInside.every(Boolean), 'keyboard-focus', dialog.focusInside);
    const durationMatches = dialog.reducedMotion === 'reduce' ? dialog.duration.name === 'none' :
      dialog.duration.name === 'reveal' && dialog.duration.ms === Math.round(360 * variant.variation.motionDurationScale);
    require(durationMatches, 'motion-duration', dialog.duration);
    if (frame) require(frame.averageRendererTaskMs <= 16.7, 'renderer-task-budget', frame);
    const recovered = measurement.mechanisms;
    if (!recovered) continue;
    const reduced = measurement.reducedMotion === 'reduce';
    const [atStart, moving, atReturn] = recovered.scrollMotion;
    require(atStart.titleY === 0 && atReturn.titleY === 0 && atReturn.mediaY === 0 &&
      (reduced ? moving.titleY === 0 && moving.mediaY === 0 : moving.titleY < -10 && moving.mediaY > 7),
    'hero-scroll-recovery', recovered.scrollMotion);
    require(reduced ? recovered.video.paused && !recovered.video.visible :
      recovered.video.hasFrames && recovered.video.visible && recovered.video.duration === 5, 'hero-video', recovered.video);
    const [chapterStart, chapterOpen, chapterReturn] = recovered.chapterCuts;
    require(reduced ? recovered.chapterCuts.every(value => value === 'none') :
      chapterStart !== chapterOpen && chapterStart === chapterReturn, 'chapter-reveal', recovered.chapterCuts);
    require(recovered.states.join() === '0,1,0' && recovered.shown === 1, 'gallery-keyboard', recovered.states);
    require(dialog.thumbnails.join() === '1,0', 'modal-thumbnails', dialog.thumbnails);
    require(recovered.questionOpen && recovered.questionClosed, 'faq-disclosure', recovered);
    require(recovered.invalidEmpty && recovered.plan.startsWith('Pátio de chuva →') && recovered.staysOnPage,
      'visit-plan', recovered.plan);
    if (!desktopMode) require(recovered.ctaBottomPx <= viewport.height - 24, 'hero-action-fold', recovered.ctaBottomPx);
  }
  return { id: variant.id, status: issues.length ? 'failed' : 'passed', issues, samples };
}

async function main([buildPath, reportPath]) {
  assert.ok(buildPath && reportPath, 'Use: node scripts/verify-elyse-compositions.js <build-dir> <report-dir>');
  const buildDir = path.resolve(buildPath);
  const evidenceDir = path.resolve(reportPath);
  const { buildId, ...manifest } = JSON.parse(fs.readFileSync(path.join(buildDir, 'build-manifest.json'), 'utf8'));
  assert.equal(sha256Canonical(manifest), buildId);
  const contract = loadContract(path.join(root, 'design-vault', ELYSE_SLUG, 'art-direction.json'));
  assert.equal(manifest.artDirectionHash, contract.contractHash);
  assert.ok(readApproval({ dataDir: path.join(root, 'data'), contract, clientScope: manifest.clientScope }));
  const brief = JSON.parse(fs.readFileSync(path.join(root, 'clientes', manifest.clientScope, 'briefing.json'), 'utf8'));
  assert.equal(manifest.briefHash, sha256Canonical(brief));
  fs.mkdirSync(evidenceDir, { recursive: true });
  const server = new EphemeralPreviewServer({ staticDir: buildDir });
  await server.start();
  const browser = await chromium.launch({ headless: true });
  try {
    const variants = [];
    for (const variant of manifest.variants) {
      for (const [file, digest] of Object.entries(variant.files)) {
        assert.equal(sha256(fs.readFileSync(path.join(buildDir, variant.id, file))), digest);
      }
      const recovery = manifest.recovery;
      if (recovery) assertEditorialCoverage(fs.readFileSync(path.join(buildDir, variant.entry), 'utf8'), recovery.factors);
      const url = server.getUrl('/' + variant.entry);
      const measurements = [
        await sample(browser, url, desktop, 'no-preference', path.join(evidenceDir, `${variant.id}-desktop.png`), recovery),
        await sample(browser, url, { width: 1024, height: 800 }, 'no-preference', null, recovery),
        await sample(browser, url, mobile, 'no-preference', path.join(evidenceDir, `${variant.id}-mobile.png`), recovery),
        await sample(browser, url, { width: 320, height: 640 }, 'reduce', null, recovery)
      ];
      variants.push(evaluateVariant(variant, measurements, contract));
    }
    const [first, second] = variants.map(variant => variant.samples[0]);
    const sharedBrief = JSON.stringify(first.visibleCopy) === JSON.stringify(second.visibleCopy);
    const expectedArc = manifest.recovery ? ['abertura', 'pausa', 'projeto', 'percurso', 'perguntas', 'visita'] :
      ['abertura', 'pausa', 'projeto', 'visita'];
    const sharedArc = JSON.stringify(first.sectionOrder) === JSON.stringify(expectedArc) &&
      JSON.stringify(first.sectionOrder) === JSON.stringify(second.sectionOrder);
    const structuralDifference = first.heroOrder[0] !== second.heroOrder[0] && first.proofOrder[0] !== second.proofOrder[0];
    const passed = variants.every(entry => entry.status === 'passed') && sharedBrief && sharedArc && structuralDifference;
    const report = { status: passed ? 'passed' : 'failed', browser: browser.version(), headless: true, buildId,
      sharedBrief, sharedArc, structuralDifference, variants, ...(manifest.recovery ? { recovery: manifest.recovery } : {}) };
    fs.writeFileSync(path.join(evidenceDir, 'comparison.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
    console.log(JSON.stringify({ ...report, variants: variants.map(({ samples, ...entry }) => entry) }, null, 2));
    if (!passed) process.exitCode = 1;
  } finally {
    await browser.close();
    await server.close();
  }
}

if (require.main === module) main(process.argv.slice(2)).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
