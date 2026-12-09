'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const SLUG = 'op-xy-76-aura-build';
const VIEWPORT = { width: 390, height: 600 };
const TRACK = { targetSelector: '#engStrip', rangeSelector: '#engines' };
const CELLS = [
  { id: 'kick', index: 71, row: 0, label: 'kick step 2' },
  { id: 'snare', index: 88, row: 1, label: 'snare step 2' }
].map(cell => ({ ...cell, selector: '#seqGrid > button:nth-child(' + cell.index + ')' }));
const CLICKS = [CELLS[0], CELLS[1], CELLS[0]];
const PROBES = [0.10, 0.55, 0.85, 0.55];
const PIXEL_TOLERANCE = 1;
const REQUIRED_ASSETS = ['opxy.glb', 'draco_decoder.js', 'draco_decoder.wasm', 'draco_wasm_wrapper.js'];
const ASSET_HOSTS = new Set(['cdn.jsdelivr.net', 'cdn.tailwindcss.com', 'fonts.gstatic.com', 'fonts.googleapis.com']);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function readInputs() {
  const root = path.resolve(__dirname, '..');
  const vault = path.join(root, 'design-vault', SLUG);
  const copy = path.join(root, 'copias', SLUG);
  const site = path.join(copy, 'site');
  const html = fs.readFileSync(path.join(vault, 'skeleton.html'));
  const tokens = JSON.parse(fs.readFileSync(path.join(vault, 'tokens.json'), 'utf8'));
  const manifest = JSON.parse(fs.readFileSync(path.join(copy, 'downloaded-assets-manifest.json'), 'utf8'));
  const assets = new Map();
  for (const name of REQUIRED_ASSETS) {
    const entry = manifest.find(asset => new URL(asset.url).pathname.endsWith('/' + name));
    assert.ok(entry, 'Missing Vault manifest entry for ' + name);
    const model = name.endsWith('.glb');
    const bytes = fs.readFileSync(path.join(site, 'assets', model ? 'models' : 'draco', name));
    assert.equal(bytes.length, entry.size, 'Vault asset size mismatch for ' + name);
    assets.set(entry.url, {
      bytes,
      contentType: model ? 'model/gltf-binary' : name.endsWith('.wasm') ? 'application/wasm' : 'text/javascript'
    });
  }
  return { html, tokens, site, assets };
}

async function readCells(page, checkReference = false) {
  return page.evaluate(({ cells, checkReference }) => cells.map(({ id, selector, row, label }) => {
    const cell = document.querySelector(selector);
    if (!cell || cell.getAttribute('aria-label') !== label ||
        (checkReference && cell !== window.SEQ?.cells?.[row]?.[1])) {
      throw new Error('Cannot identify the live OP-XY sequencer cell ' + id);
    }
    return { id, pressed: cell.getAttribute('aria-pressed'), active: cell.classList.contains('on') };
  }), { cells: CELLS, checkReference });
}

async function readRange(page) {
  return page.locator(TRACK.rangeSelector).evaluate(element => {
    const bounds = element.getBoundingClientRect();
    const start = Math.round(bounds.top + window.scrollY);
    return { start, height: bounds.height, distance: Math.round(bounds.height - window.innerHeight) };
  });
}

async function observeRail(page, range) {
  assert.ok(range.distance > 0, 'The engine stage needs a positive scroll span');
  const samples = [];
  for (const progress of PROBES) {
    const y = range.start + Math.round(range.distance * progress);
    await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), y);
    await page.waitForTimeout(160);
    const observed = await page.locator(TRACK.targetSelector).evaluate(element => {
      const css = getComputedStyle(element).transform;
      const x = css === 'none' ? 0 : new DOMMatrixReadOnly(css).m41;
      return { y: window.scrollY, x };
    });
    assert.equal(observed.y, y, 'Requested rail probe did not reach its scroll position');
    assert.ok(Number.isFinite(observed.x), 'Nonfinite rail transform');
    samples.push({ progress, ...observed });
  }
  return samples;
}

function replayMarkup(range, state) {
  const buttons = Array.from({ length: CELLS.at(-1).index }, (_, index) => {
    const cell = CELLS.find(item => item.index === index + 1);
    if (!cell) return '<span hidden></span>';
    const initial = state.find(item => item.id === cell.id);
    assert.ok(initial && /^(true|false)$/.test(initial.pressed), 'Expected a boolean aria-pressed value');
    const active = initial.active ? ' on' : '';
    return '<button class="cell' + active + '" aria-label="' + cell.label +
      '" aria-pressed="' + initial.pressed + '">' + cell.label + '</button>';
  }).join('');
  // The replay gets the measured range geometry and initial state. Motion and
  // changes come only from the JSON round-tripped DNA-IR.
  return '<!doctype html><meta charset="utf-8"><style>body{margin:0}' +
    '#seqGrid{position:fixed;top:8px;right:8px;z-index:1}' +
    '#seqGrid .on{background:#244;color:white}#engines{overflow:hidden}</style>' +
    '<div id="seqGrid">' + buttons + '</div>' +
    '<div style="height:' + range.start + 'px"></div>' +
    '<section id="engines" style="height:' + range.height + 'px">' +
    '<div id="engStrip">OP-XY engine rail</div></section>';
}

function verifySequence(states) {
  assert.equal(states.length, CLICKS.length + 1, 'Missing source interaction observation');
  for (const row of states) {
    for (const cell of row) assert.equal(cell.pressed, String(cell.active), 'ARIA and active class disagree');
  }
  for (const [i, clicked] of CLICKS.entries()) {
    const expected = states[i].map(cell => cell.id === clicked.id
      ? { ...cell, active: !cell.active, pressed: String(!cell.active) }
      : cell);
    assert.deepEqual(states[i + 1], expected, 'Source cell did not toggle at click ' + (i + 1));
  }
}

async function run({ html, tokens, site, assets }) {
  const { chromium } = require('playwright');
  const { EphemeralPreviewServer } = require('../test/e2e/e2e-harness');
  const { KineticTimelineInterceptor } = require('../src/cdp/kinetic-timeline-interceptor');
  const { captureKineticTimeline } = require('../src/extractors/kinetic-capture');
  const { compileDnaIr } = require('../src/extractors/dna-ir-compiler');
  const { installSceneReplay } = require('../src/capture/scene-replay');

  const startedAt = Date.now();
  const server = new EphemeralPreviewServer({ staticDir: site, routes: {
    '/index.html': (_request, response) => {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      response.end(html);
    }
  } });
  let browser;
  let reference;
  let replayContext;
  try {
    await server.start();
    const url = server.getUrl('/index.html');
    browser = await chromium.launch({
      headless: true, timeout: 12000,
      args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--mute-audio']
    });
    const sourceStates = [];
    const actions = CLICKS.map(({ selector }) => ({ type: 'click', selector, stateClasses: ['on'] }));
    const kineticIr = await captureKineticTimeline(url, {
      viewport: VIEWPORT, headless: true, scrollSteps: 0, scrollTracks: [TRACK], actions,
      timeoutMs: 9000, settleMs: 0, scrollStepDelayMs: 160,
      chromium: { launch: async () => ({
        newContext: async options => {
          const context = await browser.newContext({ ...options, serviceWorkers: 'block' });
          await context.route('**/*', route => {
            const request = route.request();
            const parsed = new URL(request.url());
            const asset = assets.get(request.url());
            if (asset) return route.fulfill({
              status: 200, body: asset.bytes, contentType: asset.contentType,
              headers: { 'access-control-allow-origin': '*' }
            });
            if (['image', 'media'].includes(request.resourceType())) return route.abort();
            if (parsed.origin === new URL(url).origin || ASSET_HOSTS.has(parsed.hostname)) return route.continue();
            return route.abort();
          });
          return { newPage: () => context.newPage(), close: () => context.close() };
        },
        close: async () => {} // The verifier owns the shared Chromium.
      }) },
      interceptorFactory() {
        const interceptor = new KineticTimelineInterceptor();
        let page;
        return {
          async attach(source) {
            page = source;
            page.setDefaultTimeout(5000);
            await interceptor.attach(page);
            const goto = page.goto.bind(page);
            let navigation;
            page.goto = (sourceUrl, options) => navigation ??= (async () => {
              const response = await goto(sourceUrl, { ...options, waitUntil: 'domcontentloaded' });
              await page.waitForFunction(() => window.OPXY?.ready && window.SEQ?.cells?.length === 4,
                undefined, { timeout: 12000, polling: 100 });
              // The source exposes its own intro skip and reduced WebGL tier.
              await page.evaluate(() => {
                if (window.OPXY.quality !== 0) throw new Error('OP-XY did not select its lightweight poster tier');
                window.OPXY.skipFilm();
              });
              await page.waitForFunction(() => window.OPXY?.film?.done, undefined, { timeout: 5000, polling: 100 });
              const range = await readRange(page);
              const rail = await observeRail(page, range);
              await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
              const initial = await readCells(page, true);
              sourceStates.splice(0, sourceStates.length, initial);
              reference = { range, rail, initial, quality: 0 };
              return response;
            })();
          },
          async sampleDocumentAnimations() {
            sourceStates.push(await readCells(page, true));
            await interceptor.sampleDocumentAnimations();
          },
          extractKineticTimelineIR: source => interceptor.extractKineticTimelineIR(source),
          detach: () => interceptor.detach()
        };
      }
    });
    verifySequence(sourceStates);
    const dna = JSON.parse(JSON.stringify(compileDnaIr({ specimen: SLUG, tokens, kineticIr })));
    assert.equal(dna.scrollTracks?.length, 1, 'DNA-IR must retain the sampled engine rail');
    assert.deepEqual(dna.interactionStates?.map(step => step.selector), actions.map(step => step.selector));
    assert.ok(dna.interactionStates.every(state => state.changes?.length), 'Each click must retain a state change');
    assert.ok(Math.abs(reference.rail[2].x - reference.rail[0].x) > 10, 'Reference rail did not move');
    assert.ok(Math.abs(reference.rail[3].x - reference.rail[1].x) <= PIXEL_TOLERANCE,
      'Reference rail did not return on reverse scroll');

    replayContext = await browser.newContext({ viewport: VIEWPORT });
    await replayContext.route('**/*', route => route.abort());
    const replay = await replayContext.newPage();
    replay.setDefaultTimeout(4000);
    await replay.setContent(replayMarkup(reference.range, reference.initial));
    await replay.locator('body').evaluate(installSceneReplay, {
      scrollTracks: dna.scrollTracks, interactionStates: dna.interactionStates
    });

    const replayRail = await observeRail(replay, await readRange(replay));
    const comparison = reference.rail.map((source, i) => ({
      progress: source.progress, sourcePx: source.x, replayPx: replayRail[i].x,
      errorPx: Math.abs(source.x - replayRail[i].x)
    }));
    const maxErrorPx = Math.max(...comparison.map(sample => sample.errorPx));
    assert.ok(maxErrorPx <= PIXEL_TOLERANCE, 'Rail replay exceeds tolerance: ' + JSON.stringify(comparison));

    const replayStates = [await readCells(replay)];
    for (const { selector } of CLICKS) {
      await replay.locator(selector).click();
      replayStates.push(await readCells(replay));
    }
    assert.deepEqual(replayStates, sourceStates, 'Replay does not match sequencer state');
    return {
      status: 'passed', specimen: SLUG, sourceSha256: sha256(html), browser: browser.version(),
      viewport: VIEWPORT, quality: reference.quality, durationMs: Date.now() - startedAt,
      rail: { samplesInDna: dna.scrollTracks[0].samples.length, tolerancePx: PIXEL_TOLERANCE, maxErrorPx, comparison },
      sequencer: { matchedClicks: CLICKS.length, sourceStates, replayStates }
    };
  } finally {
    try {
      if (replayContext) await replayContext.close();
    } finally {
      try { if (browser) await browser.close(); } finally { await server.close(); }
    }
  }
}

async function main() {
  const command = process.argv[2];
  if (!command || command === '--help') {
    console.log('node scripts/verify-opxy-replay.js --check-inputs   # verifies local Vault files, no browser');
    console.log('node scripts/verify-opxy-replay.js --run            # Chromium headless, rail and sequencer only');
    return;
  }
  assert.ok(process.argv.length === 3 && ['--check-inputs', '--run'].includes(command), 'Use --help for usage');
  const inputs = readInputs();
  const result = command === '--run' ? await run(inputs) : {
    status: 'inputs-present', specimen: SLUG, sourceSha256: sha256(inputs.html),
    assets: [...inputs.assets].map(([url, asset]) => ({ url, bytes: asset.bytes.length, sha256: sha256(asset.bytes) }))
  };
  console.log(JSON.stringify(result, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
