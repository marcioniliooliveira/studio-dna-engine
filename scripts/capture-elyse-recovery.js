'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { chromium } = require('playwright');
const { KineticTimelineInterceptor } = require('../src/cdp/kinetic-timeline-interceptor');

const SOURCE = 'https://elyse-residence-dev.webflow.io/';
const viewports = [{ width: 1440, height: 900 }, { width: 390, height: 680 }];
function sourceIdentity(url, body) {
  return { url, revision: `sha256:${createHash('sha256').update(body).digest('hex')}` };
}
function summarizeSourceRevisions(samples) {
  const revisions = [...new Set(samples.map(sample => sample.source.revision))];
  return revisions.length === 1 ? { status: 'consistent', revision: revisions[0] } : { status: 'mismatch', revisions };
}

async function inspect(page) {
  return page.evaluate(() => {
    const rect = element => {
      const r = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height),
        fontSize: style.fontSize, lineHeight: style.lineHeight, display: style.display,
        objectFit: style.objectFit, objectPosition: style.objectPosition };
    };
    const sections = [...document.querySelectorAll('main section')].map(element => {
      const visible = node => node.getClientRects().length > 0 && getComputedStyle(node).visibility === 'visible';
      const roles = ['h1, h2, h3, h4', 'p', 'figcaption, small'];
      const typographicRoles = roles.flatMap(selector => [...element.querySelectorAll(selector)].filter(visible)
        .slice(0, 2).map(node => {
          const style = getComputedStyle(node);
          return { tag: node.tagName.toLowerCase(), fontSize: style.fontSize, lineHeight: style.lineHeight,
            weight: style.fontWeight, letterSpacing: style.letterSpacing, textTransform: style.textTransform };
        }));
      const frames = [...element.querySelectorAll('video, img, [role="img"]')].filter(visible).slice(0, 4)
        .map(node => ({ tag: node.tagName.toLowerCase(), ...rect(node) }));
      const surfaceCandidates = [element, ...Array.from(element.children).slice(0, 4)];
      const surfaces = surfaceCandidates.map(node => {
        const style = getComputedStyle(node);
        return { tag: node.tagName.toLowerCase(), backgroundColor: style.backgroundColor, foregroundColor: style.color,
          hasBackgroundImage: style.backgroundImage !== 'none' };
      });
      return { role: element.classList[0], ...rect(element), typographicRoles, frames, surfaces };
    });
    const hero = document.querySelector('.hero');
    const video = hero?.querySelector('video');
    const title = hero?.querySelector('h1');
    const bodyCopy = hero?.querySelector('p');
    const form = document.querySelector('form');
    return {
      sections,
      heading: title ? { ...rect(title), descendants: title.querySelectorAll('*').length,
        descendantClasses: [...new Set(Array.from(title.querySelectorAll('[class]'), item => item.className))].slice(0, 12) } : null,
      bodyCopy: bodyCopy ? rect(bodyCopy) : null,
      heroVideo: video ? { ...rect(video), autoplay: video.autoplay, muted: video.muted, loop: video.loop,
        playsInline: video.playsInline, sources: video.querySelectorAll('source').length,
        readyState: video.readyState, duration: Number.isFinite(video.duration) ? video.duration : null,
        intrinsicWidth: video.videoWidth, intrinsicHeight: video.videoHeight,
        sampledTime: video.currentTime, paused: video.paused } : null,
      form: form ? { controls: Array.from(form.elements, el => ({ type: el.type, required: el.required,
        group: el.getAttribute('name'), present: Boolean(el.getClientRects().length) })),
        emptyFormValid: Array.from(form.elements).every(el => el.validity.valid) } : null,
      galleries: Array.from(document.querySelectorAll('.projects-slider, .amenities-slider, .modal-thumb-slider'), el => ({
        name: [...el.classList].find(name => name.endsWith('slider')),
        originals: el.querySelectorAll('.splide__slide:not(.splide__slide--clone)').length,
        arrows: el.querySelectorAll('.splide__arrow').length, pagination: el.querySelectorAll('.splide__pagination__page').length,
        axis: el.classList.contains('splide--ttb') ? 'y' : 'x',
        labels: Array.from(el.querySelectorAll('.splide__slide:not(.splide__slide--clone)'), item =>
          ({ role: item.getAttribute('role'), label: item.getAttribute('aria-label'), hidden: item.getAttribute('aria-hidden') }))
      })),
      faqCount: document.querySelectorAll('.faq-dropdown-toggle').length,
      modalTriggerCount: document.querySelectorAll('[data-open-modal]').length,
      rootMaxY: document.scrollingElement.scrollHeight - innerHeight
    };
  });
}

async function readDriverRanges(page) {
  return page.evaluate(() => {
    const plugin = window.ScrollTrigger;
    return (plugin?.getAll() ?? []).flatMap((driver, index) => {
      const trigger = driver.trigger;
      const section = trigger?.closest('main section');
      if (!trigger || !section || !Number.isFinite(driver.start) || !Number.isFinite(driver.end)) return [];
      const timeline = driver.animation;
      const tweens = timeline?.getChildren?.(true, true, false) ?? (timeline?.targets ? [timeline] : []);
      return [{ index, section: section.classList[0], triggerClass: trigger.classList[0],
        startPx: driver.start, endPx: driver.end, pin: !!driver.pin, pinRequested: Boolean(driver.vars.pin),
        scrub: typeof driver.vars.scrub === 'number' ? driver.vars.scrub : Boolean(driver.vars.scrub),
        updateCallback: typeof driver.vars.onUpdate === 'function',
        timelineDurationSec: timeline?.duration() ?? null,
        timelineChildren: tweens.slice(0, 12).map(child => ({
          startSec: child.startTime(), durationSec: child.duration(),
          ease: typeof child.vars.ease === 'string' ? child.vars.ease : null
        })) }];
    });
  });
}

async function sampleDrives(page, ranges, maxY) {
  const chosen = ranges.filter(driver => ['hero', 'faq', 'amenities'].includes(driver.section) &&
    (driver.pin || driver.scrub) && driver.endPx > driver.startPx && driver.startPx >= 0 && driver.endPx <= maxY + 1);
  const groups = new Map();
  for (const driver of chosen) {
    const key = `${driver.section}:${driver.startPx}:${driver.endPx}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(driver);
  }
  const result = [];
  for (const group of groups.values()) {
    const { section, index, startPx, endPx } = group[0];
    const indices = group.map(driver => driver.index);
    const samples = [];
    for (const fraction of [0, .25, .5, .85, .5, .25, 0]) {
      const y = Math.round(startPx + fraction * (endPx - startPx));
      await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), y);
      await page.waitForTimeout(170);
      samples.push(await page.evaluate(({ index, indices, y, fraction, section }) => {
        const drivers = window.ScrollTrigger.getAll();
        const driver = drivers[index];
        const pin = driver?.pin;
        const video = document.querySelector('.hero video');
        const animationTargets = indices.flatMap(driverIndex => {
          const animation = drivers[driverIndex]?.animation;
          const children = animation?.getChildren?.(true, true, false) ?? [];
          return [...(animation?.targets?.() ?? []), ...children.flatMap(child => child.targets?.() ?? [])];
        });
        const callbackTargets = section === 'hero' ? [...document.querySelectorAll('.hero [data-hero]')] : [];
        const targets = [...new Set([...callbackTargets, ...animationTargets].filter(target => target instanceof Element))];
        const targetStyles = targets.slice(0, 24).map(target => {
          const style = getComputedStyle(target);
          const box = target.getBoundingClientRect();
          return { tag: target.tagName.toLowerCase(), classes: [...target.classList],
            role: target.getAttribute('data-hero'), opacity: Number(style.opacity),
            yPercent: typeof window.gsap?.getProperty === 'function' ? window.gsap.getProperty(target, 'yPercent') : null,
            transform: style.transform, clipPath: style.clipPath, maskImage: style.maskImage,
            widthPx: box.width, heightPx: box.height };
        });
        return { expectedY: y, actualY: window.scrollY, fraction, progress: driver?.progress ?? null,
          timelineProgress: driver?.animation?.progress() ?? null, pinTopPx: pin?.getBoundingClientRect().top ?? null,
          videoTime: video?.currentTime ?? null, targetCount: targets.length, targetStyles };
      }, { index, indices, y, fraction, section }));
    }
    result.push({ section, startPx, endPx, indices, samples });
  }
  return result;
}

async function sampleFaq(page) {
  const hoverMode = await page.evaluate(() => matchMedia('(hover: hover)').matches);
  const button = page.locator('.faq-dropdown-toggle').nth(hoverMode ? 1 : 0);
  await button.scrollIntoViewIfNeeded();
  const state = () => button.evaluate(element => {
    const item = element.parentElement;
    const panel = element.getAttribute('aria-controls') && document.getElementById(element.getAttribute('aria-controls')) ||
      item?.querySelector('.faq-dropdown-list') || element.nextElementSibling;
    return { expanded: element.getAttribute('aria-expanded'), activeClass: element.className,
      wrapperClass: item?.className, panelHeightPx: panel?.getBoundingClientRect().height ?? null,
      panelVisibility: panel ? getComputedStyle(panel).visibility : null };
  });
  const stages = [await state()];
  const blocked = {};
  for (const input of hoverMode ? ['hover', 'Enter', 'Space'] : ['click', 'Enter', 'Space']) {
    try {
      if (input === 'hover') await button.hover({ timeout: 3500 });
      else if (input === 'click') await button.click({ timeout: 2000 });
      else {
        await button.focus({ timeout: 3500 });
        if (!(await button.evaluate(element => document.activeElement === element))) throw new Error('FAQ control is not keyboard reachable');
        await button.press(input, { timeout: 3500 });
      }
      await page.waitForTimeout(650);
      stages.push({ input, ...await state() });
    } catch (error) {
      blocked[input] = error.message.split('\n')[0];
    }
  }
  return { hoverMode, stages, blocked };
}

async function sampleProjectsGallery(page) {
  const carousel = page.locator('.projects-slider');
  const pagination = carousel.locator('.splide__pagination__page');
  await carousel.scrollIntoViewIfNeeded();
  const state = () => carousel.evaluate(element => {
    const list = element.querySelector('.splide__list');
    const slides = Array.from(element.querySelectorAll('.splide__slide:not(.splide__slide--clone)'));
    return { index: slides.findIndex(item => item.classList.contains('is-active')),
      exposed: slides.map(item => item.getAttribute('aria-hidden')),
      translateX: list ? new DOMMatrixReadOnly(getComputedStyle(list).transform).m41 : null };
  });
  const stages = [await state()];
  for (const [index, action] of [[1, 'click'], [0, 'Enter']]) {
    const control = pagination.nth(index);
    if (action === 'click') await control.click({ timeout: 4500 });
    else {
      await control.focus({ timeout: 4500 });
      if (!(await control.evaluate(element => document.activeElement === element))) throw new Error('Gallery control is not keyboard reachable');
      await control.press(action, { timeout: 4500 });
    }
    await page.waitForTimeout(650);
    stages.push({ input: action, requestedIndex: index, ...await state() });
  }
  return stages;
}

async function sampleProject(page, desktop) {
  const picks = desktop ? ['.nav__link[data-open-modal][data-project-index="0"]', '.nav__link[data-open-modal][data-project-index="1"]']
    : ['.in-project[data-open-modal][data-project-index="0"]'];
  const out = [];
  for (const selector of picks) {
    const trigger = page.locator(selector);
    await trigger.click({ timeout: 4500 });
    const modal = page.locator('#projectModal');
    await modal.waitFor({ state: 'visible', timeout: 4500 });
    await page.waitForTimeout(350);
    const sample = await modal.evaluate(element => {
      const scroller = element.querySelector('.modal-content');
      const gallery = element.querySelector('.modal-thumb-slider');
      const title = element.querySelector('#modalTitle');
      return { title: title?.textContent?.trim().slice(0, 125) ?? null, ariaHidden: element.getAttribute('aria-hidden'),
        scrollRangePx: scroller ? scroller.scrollHeight - scroller.clientHeight : null,
        items: gallery?.querySelectorAll('.splide__slide:not(.splide__slide--clone)').length ?? 0,
        activeIndex: Array.from(gallery?.querySelectorAll('.splide__slide:not(.splide__slide--clone)') ?? []).findIndex(item => item.classList.contains('is-active')) };
    });
    const thumbnails = modal.locator('.modal-thumb-slider .splide__slide:not(.splide__slide--clone)');
    const second = thumbnails.nth(1);
    if (await second.isVisible()) {
      try {
        await second.click({ timeout: 2200 });
        await page.waitForTimeout(460);
        sample.afterSecondThumbnail = await thumbnails.evaluateAll(items => items.findIndex(item => item.classList.contains('is-active')));
      } catch (error) {
        sample.thumbnailGap = error.message.split('\n')[0];
      }
    }
    await modal.locator('.modal-close').click({ timeout: 4500 });
    await modal.waitFor({ state: 'hidden', timeout: 5500 });
    out.push({ selector, ...sample, closedAriaHidden: await modal.getAttribute('aria-hidden') });
  }
  return out;
}

async function capture(browser, viewport) {
  const context = await browser.newContext({ viewport, serviceWorkers: 'block', hasTouch: viewport.width < 768 });
  const failures = [];
  const page = await context.newPage();
  page.on('pageerror', e => failures.push(e.message));
  page.on('requestfailed', request => {
    if (['script', 'stylesheet', 'font', 'media'].includes(request.resourceType())) {
      failures.push(`${request.resourceType()} ${request.failure()?.errorText || 'failed'}`);
    }
  });
  await context.route('**/*', route => {
    const req = route.request();
    return !['GET', 'HEAD', 'OPTIONS'].includes(req.method()) || req.resourceType() === 'image'
      ? route.abort() : route.continue();
  });
  const interceptor = new KineticTimelineInterceptor();
  await interceptor.attach(page);
  try {
    const response = await page.goto(SOURCE, { waitUntil: 'domcontentloaded', timeout: 22000 });
    if (!response?.ok()) throw new Error(`ELYSE_HTTP_STATUS:${response?.status()}`);
    const source = sourceIdentity(page.url(), await response.body());
    await page.waitForTimeout(1500);
    const initial = await inspect(page);
    const drivers = await readDriverRanges(page);
    const observations = { viewport, source, initial, drivers, failures, probes: {}, gaps: {} };
    for (const [name, probe] of Object.entries({
      scroll: () => sampleDrives(page, drivers, initial.rootMaxY), faq: () => sampleFaq(page),
      projectGallery: () => sampleProjectsGallery(page),
      projects: () => sampleProject(page, viewport.width >= 768)
    })) {
      try { observations.probes[name] = await probe(); } catch (error) { observations.gaps[name] = error.message.split('\n')[0]; }
    }
    const kinetic = await interceptor.extractKineticTimelineIR(SOURCE);
    observations.timelineSignals = Object.fromEntries(Object.entries(kinetic).flatMap(([key, value]) =>
      Array.isArray(value) ? [[key, value.length]] : []));
    return observations;
  } finally {
    await interceptor.detach();
    await context.close();
  }
}

async function main(output) {
  if (!output) throw new Error('Use: node scripts/capture-elyse-recovery.js <evidenceDir>');
  await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const samples = [];
    for (const viewport of viewports) samples.push(await capture(browser, viewport));
    const sourceRevision = summarizeSourceRevisions(samples);
    const report = { sourceUrl: SOURCE, sourceRevision, browser: browser.version(),
      mediaPolicy: 'image requests and non-read HTTP methods blocked', samples };
    await fs.writeFile(path.join(output, 'browser-probes.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(samples.map(({ viewport, drivers, initial, probes, gaps, failures, timelineSignals }) => ({
      viewport, drivers: drivers.length, media: initial.heroVideo, sampled: Object.keys(probes), gaps, failures, timelineSignals
    })), null, 2));
    if (sourceRevision.status !== 'consistent') throw new Error('ELYSE_SOURCE_REVISION_CHANGED_BETWEEN_VIEWPORTS');
  } finally {
    await browser.close();
  }
}

if (require.main === module) main(process.argv[2]).catch(error => { console.error(error); process.exitCode = 1; });
module.exports = { sourceIdentity, summarizeSourceRevisions };
