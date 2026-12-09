'use strict';

const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { after, before, test } = require('node:test');
const { chromium } = require('playwright');
const { EphemeralPreviewServer } = require('./e2e-harness');
const { DeterministicCapturePool } = require('../../src/capture/deterministic-capture-pool');
const { captureKineticTimeline } = require('../../src/extractors/kinetic-capture');
const { compileDnaIr } = require('../../src/extractors/dna-ir-compiler');

const sourcePage = `<!doctype html><meta charset="utf-8">
<style>
  body { margin: 0; height: 1800px; }
  h1 { margin: 0; }
  #rail { overflow: auto; height: 80px; }
  #rail > div { height: 400px; }
  #scroll-marker { position: fixed; inset: 0 auto auto 50%; animation: progress auto linear both; animation-timeline: scroll(root block); }
  #panel.open { animation: reveal 1000ms linear 100ms both, tint 1000ms linear both; }
  @keyframes progress { from { opacity: 0; } to { opacity: 1; } }
  @keyframes reveal { from { transform: translateX(40px); } to { transform: translateX(0); } }
  @keyframes tint { from { opacity: 0.3; } to { opacity: 1; } }
</style>
<section aria-label="Galeria">
  <h1>Galeria em movimento</h1>
  <button id="open">Abrir detalhes</button>
  <p id="panel" hidden></p>
  <div id="rail"><div>Lista de obras</div></div>
</section>
<div id="scroll-marker">Progresso</div>
<script>
  document.querySelector('#open').addEventListener('click', () => {
    const panel = document.querySelector('#panel');
    panel.hidden = false;
    panel.textContent = 'Conteúdo exclusivo do estado aberto';
    panel.classList.add('open');
  });
</script>`;

const replayMarkup = `<!doctype html><meta charset="utf-8">
<style>
  body { margin: 0; height: 1800px; }
  #sequencer { position: fixed; top: 0; right: 0; z-index: 1; }
  #sequence-range { margin-top: 600px; height: 1000px; overflow: clip; }
</style>
<div id="sequencer"><button id="kick" class="cell" aria-pressed="false">Kick</button>
  <button id="snare" class="cell" aria-pressed="false">Snare</button></div>
<section id="sequence-range"><div id="horizontal-rail">Engine rail</div></section>`;

const replaySource = replayMarkup + `<script>
  const range = document.querySelector('#sequence-range');
  const rail = document.querySelector('#horizontal-rail');
  const update = () => {
    const progress = Math.max(0, Math.min(1, -range.getBoundingClientRect().top / (range.offsetHeight - innerHeight)));
    rail.style.transform = 'translateX(' + (-240 * progress) + 'px)';
  };
  addEventListener('scroll', update);
  update();
  document.querySelectorAll('.cell').forEach(cell => cell.addEventListener('click', () => {
    cell.setAttribute('aria-pressed', String(cell.classList.toggle('on')));
    cell.classList.add('transient');
  }));
</script>`;

const viewport = { width: 390, height: 600 };
const nestedRailMarkup = `<!doctype html><style>
  body { margin: 0; height: 1600px; }
  #internal-scroll { position: absolute; top: 40px; left: 20px; width: 280px; height: 240px;
    border: 4px solid; overflow-y: auto; overflow-x: hidden; }
  #internal-range { height: 640px; }
  #internal-rail { display: block; width: 280px; }
</style><div id="internal-scroll"><div id="internal-range"><div id="internal-rail">Rail</div></div></div>`;
const nestedRailSource = nestedRailMarkup + `<style>
  #internal-rail { animation: internal-rail auto linear both; animation-timeline: scroll(nearest y); }
  @keyframes internal-rail { from { transform: translateX(0); } to { transform: translateX(-240px); } }
</style>`;
const adaptiveRailSource = nestedRailMarkup + `<style>
  #internal-rail { animation: adaptive-rail auto linear both; animation-timeline: scroll(nearest y); }
  @keyframes adaptive-rail {
    0% { transform: translateX(0); }
    37.5%, 62.5% { transform: translateX(-150px); }
    100% { transform: translateX(-300px); }
  }
</style>`;
const scenarioMarkup = nestedRailMarkup.replace('<style>', `<style>
  #status:not([data-state="deep"]) { visibility: hidden; }
  #switch[aria-pressed="true"] { font-weight: bold; }
`).replace('<div id="internal-scroll">', `<button id="switch" aria-pressed="false">Detalhes</button>
<div id="status" data-state="shallow">Estado profundo</div><div id="internal-scroll">`);
const scenarioSource = scenarioMarkup + nestedRailSource.slice(nestedRailMarkup.length) + `<script>
  const scroller = document.querySelector('#internal-scroll');
  const status = document.querySelector('#status');
  const button = document.querySelector('#switch');
  scroller.addEventListener('scroll', () => {
    status.dataset.state = scroller.scrollTop >= 200 ? 'deep' : 'shallow';
  });
  button.addEventListener('click', () => button.setAttribute('aria-pressed',
    String(button.getAttribute('aria-pressed') === 'false')));
</script>`;
const growingScrollPage = `<!doctype html><style>body { margin: 0; height: 1400px; }</style><main>Lazy content</main>
<script>
  const continuous = location.search === '?continuous';
  let loads = 0;
  if (location.search === '?redirected') {
    const scroll = window.scrollTo.bind(window);
    window.scrollTo = options => scroll({ ...options, top: options.top > 0 && options.top < 800 ? 200 : options.top });
    window.requestAnimationFrame = () => 0;
  } else {
    addEventListener('scroll', () => {
      const limit = document.scrollingElement.scrollHeight - innerHeight;
      if (scrollY < limit || (loads > 0 && !continuous)) return;
      loads++;
      document.body.style.height = (1400 + loads * 600) + 'px';
    });
  }
</script>`;
const replayActions = [
  { type: 'scroll', selector: '#rail', top: 220 },
  { type: 'click', selector: '#open', observe: ['#panel'] }
];

let server;
before(async () => {
  server = new EphemeralPreviewServer({
    routes: {
      '/pilot.html': sourcePage,
      '/quirks.html': '<style>html,body{overflow-y:auto}body{margin:0;height:1800px}</style><h1>Quirks document</h1>',
      '/growing-scroll.html': growingScrollPage,
      '/nested-rail.html': nestedRailSource,
      '/nested-scene.html': scenarioSource,
      '/adaptive-rail.html': adaptiveRailSource,
      '/state-and-rail.html': replaySource,
      '/history.html': `<!doctype html><button id="open">Abrir</button><button id="replace">Trocar</button>
        <p id="target">Obra</p><script>
          const target = document.querySelector('#target');
          let animation;
          document.querySelector('#open').onclick = () => {
            animation = target.animate([{ transform: 'translateX(20px)' }, { transform: 'none' }],
              { duration: 1000, delay: 50 });
          };
          document.querySelector('#replace').onclick = () => {
            animation.cancel();
            animation = target.animate([{ transform: 'scale(1.4)' }, { transform: 'none' }],
              { duration: 1000, delay: 150 });
          };
        </script>`,
      '/alpha.html': '<style>body{background:white} h1{width:250px;height:80px}</style><h1>Alpha</h1>',
      '/brava.html': '<style>body{background:orange} h1{width:250px;height:80px}</style><h1>Brava</h1>'
    }
  });
  await server.start();
});
after(async () => { if (server) await server.close(); });

test('capture reaches the root scroll limit at the requested viewport', async () => {
  const kinetic = await captureKineticTimeline(server.getUrl('/pilot.html'), { viewport, scrollSteps: 2 });
  assert.deepEqual(kinetic.rootScroll.positions, [600, 1200]);
});

test('mobile sweep reaches lazy content and reports gaps in root scroll coverage', async t => {
  const { compileIngestionBrief } = require('../../src/extractors/ingestion-brief');
  const browser = await chromium.launch({ headless: true });
  const url = server.getUrl('/growing-scroll.html');
  const capture = target => captureKineticTimeline(target, {
    headless: true, viewport, scrollSteps: 2, settleMs: 0, scrollStepDelayMs: 80,
    chromium: { launch: async () => ({ newContext: settings => browser.newContext(settings), close: async () => {} }) }
  });
  try {
    await t.test('mobile sweep reaches the root limit when quirks mode has no scrollingElement', async () => {
      const quirksUrl = server.getUrl('/quirks.html');
      const page = await browser.newPage({ viewport });
      try {
        await page.goto(quirksUrl);
        const ground = await page.evaluate(() => {
          window.scrollTo({ top: 1e6, behavior: 'instant' });
          return { mode: document.compatMode, root: document.scrollingElement?.tagName ?? null, max: window.scrollY };
        });
        assert.deepEqual(ground, { mode: 'BackCompat', root: null, max: 1200 });
        const kinetic = await capture(quirksUrl);
        assert.deepEqual(kinetic.rootScroll, { status: 'captured', maxScrollY: ground.max, positions: [600, 1200] });
        t.diagnostic('kinetic-evidence ' + JSON.stringify({ case: 'quirks-mode', ...kinetic.rootScroll }));
      } finally {
        await page.close();
      }
    });

    await t.test('a new root limit is reached and its checkpoint survives in DNA-IR', async () => {
      const reference = await browser.newPage({ viewport });
      try {
        await reference.goto(url);
        const readLimit = () => reference.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        assert.equal(await readLimit(), 800);
        await reference.evaluate(() => window.scrollTo(0, 800));
        await reference.waitForFunction(() => document.documentElement.scrollHeight - innerHeight === 1400);
        const kineticIr = await capture(url);
        const dna = JSON.parse(JSON.stringify(compileDnaIr({ specimen: 'lazy-root-fixture', kineticIr })));
        assert.deepEqual(dna.provenance.rootScroll, { status: 'captured', maxScrollY: await readLimit(),
          positions: [400, 800, 1400] });
        t.diagnostic('kinetic-evidence ' + JSON.stringify({ case: 'lazy-growth', ...dna.provenance.rootScroll }));
      } finally {
        await reference.close();
      }
    });

    await t.test('an expanding root stops after two extra probes and reports partial coverage in L0', async () => {
      const kineticIr = await capture(url + '?continuous');
      const dna = JSON.parse(JSON.stringify(compileDnaIr({ specimen: 'expanding-root-fixture', kineticIr })));
      assert.deepEqual(dna.provenance.rootScroll, { status: 'partial', maxScrollY: 2600,
        positions: [400, 800, 1400, 2000], reason: 'root-limit-not-reached' });
      assert.match(compileIngestionBrief({ dnaIr: dna }), /Root scroll coverage is partial/);
      t.diagnostic('kinetic-evidence ' + JSON.stringify({ case: 'continuous-growth', ...dna.provenance.rootScroll }));
    });

    await t.test('a redirected checkpoint is reported even when frame callbacks do not run', async () => {
      const kineticIr = await capture(url + '?redirected');
      assert.deepEqual(kineticIr.rootScroll, { status: 'partial', maxScrollY: 800, positions: [200, 800],
        reason: 'checkpoints-not-reached', missedCheckpoints: [{ targetY: 400, actualY: 200 }] });
      t.diagnostic('kinetic-evidence ' + JSON.stringify({ case: 'redirected-checkpoint', ...kineticIr.rootScroll }));
    });
  } finally {
    await browser.close();
  }
});

test('declared horizontal motion is sampled and replayed between checkpoints in both directions', async () => {
  const kinetic = await captureKineticTimeline(server.getUrl('/state-and-rail.html'), {
    viewport, scrollSteps: 0,
    scrollTracks: [{ targetSelector: '#horizontal-rail', rangeSelector: '#sequence-range' }]
  });
  const dna = compileDnaIr({ specimen: 'scroll-rail', kineticIr: kinetic });
  assert.deepEqual(dna.scrollTracks?.[0]?.samples, [
    { progress: 0, translateXPx: 0 }, { progress: 0.25, translateXPx: -60 },
    { progress: 0.5, translateXPx: -120 }, { progress: 0.75, translateXPx: -180 },
    { progress: 1, translateXPx: -240 }
  ]);
  const { installSceneReplay } = require('../../src/capture/scene-replay');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport });
    await page.setContent(replayMarkup);
    await page.locator('body').evaluate(installSceneReplay, JSON.parse(JSON.stringify(dna)));
    for (const [y, expected] of [[748, -88.8], [1010, -240], [748, -88.8], [590, 0]]) {
      await page.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y);
      await page.waitForFunction(expected =>
        Math.abs(new DOMMatrix(getComputedStyle(document.querySelector('#horizontal-rail')).transform).m41 - expected) < 0.01,
      expected, { timeout: 1500 });
    }
  } finally {
    await browser.close();
  }
});

test('horizontal rail verifier detects lost checkpoints and compares both scroll directions', async t => {
  const { verifyHorizontalRail } = require('../../scripts/verify-horizontal-rail');
  const { loadStaticReplayMarkup } = require('../../scripts/lib/static-replay-verifier');
  const targetSelector = '#horizontal-rail';
  const rangeSelector = '#sequence-range';
  const captureSteps = 4;
  const browser = await chromium.launch({ headless: true });
  const url = server.getUrl('/state-and-rail.html');
  try {
    const source = await browser.newPage({ viewport });
    await source.goto(url);
    // Read the original scroll handler at positions independent of the captured samples.
    const observations = await source.locator(targetSelector).evaluate(async (rail, positions) => {
      const result = [];
      for (const y of positions) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        result.push({ y: window.scrollY, translateXPx: new DOMMatrixReadOnly(getComputedStyle(rail).transform).m41 });
      }
      return result;
    }, [600, 750, 850, 1000, 850, 750, 600]);
    await source.close();
    assert.deepEqual(observations.map(item => item.translateXPx), [0, -90, -150, -240, -150, -90, 0]);
    const reference = { startY: 600, endY: 1000, samples: observations };
    const kinetic = await captureKineticTimeline(url, {
      headless: true, viewport, scrollSteps: 0, settleMs: 0, scrollStepDelayMs: 0,
      scrollTracks: [{ targetSelector, rangeSelector, steps: captureSteps }],
      chromium: { launch: async () => ({ newContext: settings => browser.newContext(settings), close: async () => {} }) }
    });
    const dnaIr = JSON.parse(JSON.stringify(compileDnaIr({ specimen: 'horizontal-rail-fixture', kineticIr: kinetic })));
    const verify = async (artifact, beforeReplay) => {
      const page = await browser.newPage({ viewport, serviceWorkers: 'block' });
      try {
        await loadStaticReplayMarkup(page, replaySource);
        assert.equal(await page.locator(targetSelector).evaluate(element => element.style.transform), '',
          'The inline source handler must not already be driving the replay rail');
        if (beforeReplay) await beforeReplay(page);
        return await verifyHorizontalRail({ page, dnaIr: artifact, targetSelector, rangeSelector, captureSteps, reference });
      } finally {
        await page.close();
      }
    };

    await t.test('matches five saved checkpoints and interpolates seven browser observations', async () => {
      const result = await verify(dnaIr);
      assert.equal(result.status, 'passed', JSON.stringify(result.issues));
      assert.equal(result.capturedCheckpoints, 5);
      assert.equal(result.comparisons.length, 7);
      assert.deepEqual(result.maxErrorPx, { forward: 0, reverse: 0 });
      t.diagnostic('kinetic-evidence ' + JSON.stringify({ case: 'intact', checkpoints: result.capturedCheckpoints,
        comparisons: result.comparisons.length, maxErrorPx: result.maxErrorPx }));
    });

    await t.test('reports a lost linear checkpoint that interpolation could conceal', async () => {
      const damaged = structuredClone(dnaIr);
      damaged.scrollTracks[0].samples.splice(2, 1);
      const result = await verify(damaged);
      assert.equal(result.status, 'failed');
      assert.deepEqual(result.issues, [{ code: 'missing-checkpoint', y: 800, progress: 0.5 }]);
      assert.deepEqual(result.maxErrorPx, { forward: 0, reverse: 0 });
    });

    await t.test('flags displacement drift with complete checkpoints in both directions', async () => {
      const damaged = structuredClone(dnaIr);
      damaged.scrollTracks[0].samples[2].translateXPx += 40;
      const result = await verify(damaged);
      assert.equal(result.status, 'failed');
      assert.equal(result.capturedCheckpoints, 5);
      assert.deepEqual(result.maxErrorPx, { forward: 20, reverse: 20 });
      assert.deepEqual([...new Set(result.issues.map(issue => issue.direction))], ['forward', 'reverse']);
      assert.ok(result.issues.every(issue => issue.code === 'replay-x-mismatch'));
    });

    await t.test('reports a return-only replay error without flagging the forward path', async () => {
      const result = await verify(dnaIr, page => page.evaluate(() => {
        let previousY = window.scrollY;
        window.addEventListener('scroll', () => {
          const y = window.scrollY;
          if (y < previousY && y > 600) requestAnimationFrame(() => {
            document.querySelector('#horizontal-rail').style.transform = 'translateX(0px)';
          });
          previousY = y;
        });
      }));
      assert.equal(result.status, 'failed');
      assert.deepEqual(result.maxErrorPx, { forward: 0, reverse: 150 });
      assert.ok(result.issues.length && result.issues.every(issue =>
        issue.code === 'replay-x-mismatch' && issue.direction === 'reverse'));
      t.diagnostic('kinetic-evidence ' + JSON.stringify({ case: 'return-only-fault', maxErrorPx: result.maxErrorPx }));
    });
  } finally {
    await browser.close();
  }
});

test('internal scroll drives the CSS rail through capture and replay', async t => {
  const { verifyHorizontalRail } = require('../../scripts/verify-horizontal-rail');
  const { loadStaticReplayMarkup } = require('../../scripts/lib/static-replay-verifier');
  const selectors = { targetSelector: '#internal-rail', rangeSelector: '#internal-range',
    scrollContainerSelector: '#internal-scroll' };
  const captureSteps = 4;
  const tolerancePx = 1;
  const browser = await chromium.launch({ headless: true });
  const url = server.getUrl('/nested-rail.html');
  try {
    const source = await browser.newPage({ viewport });
    await source.goto(url);
    const reference = await source.locator(selectors.scrollContainerSelector).evaluate(async (scroller, positions) => {
      const rail = scroller.querySelector('#internal-rail');
      const samples = [];
      for (const y of positions) {
        scroller.scrollTo({ top: y, behavior: 'instant' });
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const translateXPx = new DOMMatrixReadOnly(getComputedStyle(rail).transform).m41;
        samples.push({ y: scroller.scrollTop, translateXPx });
      }
      return { startY: 0, endY: scroller.scrollHeight - scroller.clientHeight, samples };
    }, [0, 63, 190, 311, 400, 311, 190, 63, 0]);
    await source.close();
    assert.equal(reference.endY, 400);
    assert.equal(reference.samples[4].translateXPx, -240, 'Native CSS must drive the rail at the bottom');

    const kineticIr = await captureKineticTimeline(url, {
      headless: true, viewport, scrollSteps: 0, settleMs: 0, scrollStepDelayMs: 0,
      scrollTracks: [{ ...selectors, steps: captureSteps }],
      chromium: { launch: async () => ({ newContext: settings => browser.newContext(settings), close: async () => {} }) }
    });
    const dnaIr = JSON.parse(JSON.stringify(compileDnaIr({ specimen: 'internal-rail-fixture', kineticIr })));
    const page = await browser.newPage({ viewport, serviceWorkers: 'block' });
    await loadStaticReplayMarkup(page, nestedRailMarkup);

    await t.test('DNA-IR retains the scroll container and replay stays within 1 px both ways', async () => {
      const [track] = dnaIr.scrollTracks;
      assert.deepEqual(track, { ...selectors, startY: 0, endY: 400,
        samples: [0, 0.25, 0.5, 0.75, 1].map((progress, i) => ({ progress, translateXPx: i ? -60 * i : 0 })) });
      const result = await verifyHorizontalRail({ page, dnaIr, ...selectors, captureSteps, reference, tolerancePx });
      assert.equal(result.status, 'passed', JSON.stringify(result.issues));
      assert.equal(result.comparisons.length, reference.samples.length);
      for (const direction of ['forward', 'reverse']) {
        assert.ok(Number.isFinite(result.maxErrorPx[direction]) && result.maxErrorPx[direction] <= tolerancePx);
      }
      t.diagnostic('kinetic-evidence ' + JSON.stringify({ scrollContainerSelector: track.scrollContainerSelector,
        rangeY: [track.startY, track.endY], checkpoints: result.capturedCheckpoints,
        comparisons: result.comparisons.length, maxErrorPx: result.maxErrorPx }));
    });

    await t.test('scrolling only the page leaves a rail held at nonzero displacement still', async () => {
      const isolation = await page.locator(selectors.scrollContainerSelector).evaluate(async scroller => {
        const rail = scroller.querySelector('#internal-rail');
        const nextPaint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        scroller.scrollTo({ top: 190, behavior: 'instant' });
        await nextPaint();
        const positions = [];
        for (const top of [0, 320, 620, 0]) {
          window.scrollTo({ top, behavior: 'instant' });
          await nextPaint();
          positions.push({ pageY: window.scrollY, containerY: scroller.scrollTop,
            containerTop: scroller.getBoundingClientRect().top,
            translateXPx: new DOMMatrixReadOnly(getComputedStyle(rail).transform).m41 });
        }
        return positions;
      });
      assert.deepEqual(isolation.map(point => point.pageY), [0, 320, 620, 0]);
      assert.equal(isolation[0].containerTop - isolation[2].containerTop, 620);
      assert.ok(isolation.every(point => point.containerY === 190));
      assert.ok(Math.abs(isolation[0].translateXPx - reference.samples[2].translateXPx) <= tolerancePx);
      assert.ok(isolation.every(point => point.translateXPx === isolation[0].translateXPx));
      t.diagnostic('kinetic-evidence ' + JSON.stringify({ case: 'page-scroll-isolation', positions: isolation }));
    });
  } finally {
    await browser.close();
  }
});

test('ordered internal scroll and state changes survive capture, DNA-IR and replay', async t => {
  const { verifySceneScenario } = require('../../scripts/verify-scene-scenario');
  const { loadStaticReplayMarkup } = require('../../scripts/lib/static-replay-verifier');
  const { compileIngestionBrief } = require('../../src/extractors/ingestion-brief');
  const track = { targetSelector: '#internal-rail', rangeSelector: '#internal-range',
    scrollContainerSelector: '#internal-scroll', steps: 4 };
  const observe = ['#internal-scroll', '#status', '#internal-rail', '#switch'];
  const actions = [100, 263, 'click', 101, 0].map(top => top === 'click'
    ? { type: 'click', selector: '#switch', observe }
    : { type: 'scroll', selector: '#internal-scroll', top, observe });
  const expected = [100, 263, 263, 101, 0].map((y, index) => ({ observations: [
    { selector: '#internal-scroll', scrollTop: y },
    { selector: '#internal-rail', translateXPx: -0.6 * y },
    { selector: '#status', visible: y >= 200, text: y >= 200 ? 'Estado profundo' : '' },
    { selector: '#switch', attributes: { 'aria-pressed': String(index >= 2) } }
  ] }));
  const browser = await chromium.launch({ headless: true });
  try {
    const kineticIr = await captureKineticTimeline(server.getUrl('/nested-scene.html'), {
      viewport, scrollSteps: 0, settleMs: 0, scrollStepDelayMs: 0, actions, scrollTracks: [track],
      scenario: { id: 'nested-gallery', scopeSelector: 'body' },
      chromium: { launch: async () => ({ newContext: settings => browser.newContext(settings), close: async () => {} }) }
    });
    const dnaIr = JSON.parse(JSON.stringify(compileDnaIr({ specimen: 'nested-gallery', kineticIr })));
    const verify = async candidate => {
      const page = await browser.newPage({ viewport, serviceWorkers: 'block' });
      try {
        await loadStaticReplayMarkup(page, scenarioMarkup);
        return await verifySceneScenario({ page, kineticIr, dnaIr: candidate, actions, expected });
      } finally {
        await page.close();
      }
    };
    await t.test('discovers the scroller and replays all checked positions and states', async () => {
      assert.ok(dnaIr.kineticScenario.candidates.some(item => item.type === 'scroll' && item.selector === '#internal-scroll'));
      assert.match(compileIngestionBrief({ dnaIr }), /nested-gallery.*5\/5.*captured/i);
      const report = await verify(dnaIr);
      assert.equal(report.status, 'passed', JSON.stringify(report.issues));
      assert.ok(report.maxErrorPx.forward <= 1 && report.maxErrorPx.reverse <= 1);
      t.diagnostic('kinetic-evidence ' + JSON.stringify({ scenario: report.scenario, capture: report.capture,
        persisted: report.persisted, replay: report.replay, maxErrorPx: report.maxErrorPx }));
    });
    await t.test('reports a missing scroll checkpoint in the persisted DNA-IR', async () => {
      const candidate = structuredClone(dnaIr);
      candidate.interactionStates.splice(3, 1);
      const report = await verify(candidate);
      assert.equal(report.status, 'failed');
      assert.ok(report.issues.some(issue => issue.stage === 'dna-ir' && issue.code === 'missing-checkpoint' && issue.sequence === 3));
    });
    await t.test('reports a missing state change on a checkpoint that is still present', async () => {
      const candidate = structuredClone(dnaIr);
      delete candidate.interactionStates[1].changes;
      const report = await verify(candidate);
      assert.equal(report.status, 'failed');
      assert.ok(report.issues.some(issue => issue.stage === 'dna-ir' && issue.code === 'state-change-mismatch' && issue.sequence === 1));
      assert.ok(report.issues.some(issue => issue.stage === 'replay' && issue.code === 'observation-mismatch' && issue.sequence === 1));
    });
    await t.test('reports trajectory drift even with the action checkpoints preserved', async () => {
      const candidate = structuredClone(dnaIr);
      candidate.scrollTracks[0].samples[1].translateXPx += 24;
      const report = await verify(candidate);
      assert.equal(report.status, 'failed');
      assert.ok(report.issues.some(issue => issue.stage === 'replay' && issue.code === 'trajectory-mismatch'));
      assert.ok(report.maxErrorPx.forward > 1 && report.maxErrorPx.reverse > 1);
    });
  } finally {
    await browser.close();
  }
});

test('adaptive rail capture resolves a pause hidden at the midpoint', async t => {
  const { verifyHorizontalRail } = require('../../scripts/verify-horizontal-rail');
  const { loadStaticReplayMarkup } = require('../../scripts/lib/static-replay-verifier');
  const selectors = { targetSelector: '#internal-rail', rangeSelector: '#internal-range',
    scrollContainerSelector: '#internal-scroll' };
  const captureSteps = 1;
  const browser = await chromium.launch({ headless: true });
  const url = server.getUrl('/adaptive-rail.html');
  const capture = maxProbes => captureKineticTimeline(url, {
    headless: true, viewport, scrollSteps: 0, settleMs: 0, scrollStepDelayMs: 0,
    scrollTracks: [{ ...selectors, steps: captureSteps, adaptive: { tolerancePx: 0.25, maxProbes } }],
    chromium: { launch: async () => ({ newContext: settings => browser.newContext(settings), close: async () => {} }) }
  });
  try {
    await t.test('keeps the turn points and matches independent probes in both directions', async () => {
      const source = await browser.newPage({ viewport });
      await source.goto(url);
      const positions = [0, 77, 100, 149, 151, 177, 200, 249, 251, 274, 337, 400];
      const samples = await source.locator(selectors.scrollContainerSelector).evaluate(async (scroller, pathY) => {
        const rail = scroller.querySelector('#internal-rail');
        const samples = [];
        for (const y of pathY) {
          scroller.scrollTo({ top: y, behavior: 'instant' });
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          samples.push({ y: scroller.scrollTop,
            translateXPx: new DOMMatrixReadOnly(getComputedStyle(rail).transform).m41 });
        }
        return samples;
      }, [...positions, ...positions.slice(0, -1).reverse()]);
      await source.close();
      assert.equal(samples[6].translateXPx, (samples[0].translateXPx + samples[11].translateXPx) / 2);
      assert.equal(samples[2].translateXPx, -100, 'The first quarter must diverge from linear interpolation');

      const kineticIr = await capture(96);
      const dnaIr = JSON.parse(JSON.stringify(compileDnaIr({ specimen: 'adaptive-rail-fixture', kineticIr })));
      const [track] = dnaIr.scrollTracks;
      assert.deepEqual(track, kineticIr.scrollTracks[0]);
      assert.ok(track.samples.length > 2 && track.samples.length < 96, 'Refine the pause using the probe budget');
      assert.equal(track.sampling.strategy, 'adaptive');
      assert.ok(track.sampling.probes <= 96);
      const page = await browser.newPage({ viewport, serviceWorkers: 'block' });
      try {
        await loadStaticReplayMarkup(page, nestedRailMarkup);
        const result = await verifyHorizontalRail({ page, dnaIr, ...selectors, captureSteps,
          reference: { startY: 0, endY: 400, samples }, tolerancePx: 1 });
        assert.equal(result.status, 'passed', JSON.stringify(result.issues));
        assert.ok(Math.max(result.maxErrorPx.forward, result.maxErrorPx.reverse) <= 1);
        t.diagnostic('kinetic-evidence ' + JSON.stringify({ checkpoints: result.capturedCheckpoints,
          probes: track.sampling.probes, comparisonCount: result.comparisons.length, maxErrorPx: result.maxErrorPx }));
      } finally {
        await page.close();
      }
    });

    await t.test('fails if the probe budget cannot resolve the detected pause', async () => {
      await assert.rejects(capture(5), /adaptive scroll track.*probe budget/i);
    });
  } finally {
    await browser.close();
  }
});

test('sequencer click captures reversible ARIA and opted-in class changes and replays the sequence', async () => {
  const kinetic = await captureKineticTimeline(server.getUrl('/state-and-rail.html'), {
    viewport, scrollSteps: 0,
    actions: ['#kick', '#snare', '#kick'].map(selector => ({ type: 'click', selector, stateClasses: ['on'] }))
  });
  const dna = compileDnaIr({ specimen: 'sequencer', kineticIr: kinetic });
  assert.deepEqual(dna.interactionStates[0].changes, [{
    selector: '#kick', attributes: [{ name: 'aria-pressed', before: 'false', after: 'true' }],
    classes: [{ name: 'on', before: false, after: true }]
  }]);
  const { installSceneReplay } = require('../../src/capture/scene-replay');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport });
    await page.setContent(replayMarkup);
    await page.locator('body').evaluate(installSceneReplay, JSON.parse(JSON.stringify(dna)));
    const read = () => page.locator('.cell').evaluateAll(cells =>
      cells.map(e => [e.getAttribute('aria-pressed'), e.classList.contains('on'), e.classList.contains('transient')]));
    await page.locator('#snare').click();
    assert.deepEqual(await read(), [['false', false, false], ['false', false, false]]);
    for (const [selector, expected] of [
      ['#kick', [['true', true, false], ['false', false, false]]],
      ['#snare', [['true', true, false], ['true', true, false]]],
      ['#kick', [['false', false, false], ['true', true, false]]]
    ]) {
      await page.locator(selector).click();
      assert.deepEqual(await read(), expected);
    }
  } finally {
    await browser.close();
  }
});

test('sequencer verifier checks each click and detects lost, reordered and incorrect state', async t => {
  const { verifySequencerReplay } = require('../../scripts/verify-sequencer-replay');
  const { loadStaticReplayMarkup } = require('../../scripts/lib/static-replay-verifier');
  const selectors = ['#kick', '#snare', '#kick'];
  const cells = ['#kick', '#snare'];
  const url = server.getUrl('/state-and-rail.html');
  const browser = await chromium.launch({ headless: true });
  try {
    const source = await browser.newPage({ viewport });
    await source.goto(url);
    const readSource = () => source.evaluate(cells => Object.fromEntries(cells.map(selector => {
      const element = document.querySelector(selector);
      return [selector, { attributes: { 'aria-pressed': element.getAttribute('aria-pressed') },
        classes: { on: element.classList.contains('on') } }];
    })), cells);
    const reference = { initial: await readSource(), steps: [] };
    for (const selector of selectors) {
      await source.locator(selector).click();
      reference.steps.push({ selector, state: await readSource() });
    }
    await source.close();
    assert.deepEqual([reference.initial, ...reference.steps.map(step => step.state)].map(state =>
      cells.map(selector => state[selector].classes.on)), [[false, false], [true, false], [true, true], [false, true]]);

    const kinetic = await captureKineticTimeline(url, {
      headless: true, viewport, settleMs: 0, scrollSteps: 0,
      actions: selectors.map(selector => ({ type: 'click', selector, observe: cells, stateClasses: ['on'] })),
      chromium: { launch: async () => ({ newContext: settings => browser.newContext(settings), close: async () => {} }) }
    });
    const dnaIr = JSON.parse(JSON.stringify(compileDnaIr({ specimen: 'sequencer-fixture', kineticIr: kinetic })));
    const verify = async artifact => {
      const page = await browser.newPage({ viewport, serviceWorkers: 'block' });
      try {
        await loadStaticReplayMarkup(page, replaySource);
        return await verifySequencerReplay({ page, dnaIr: artifact, reference });
      } finally {
        await page.close();
      }
    };

    await t.test('replays the initial state and all three clicks with ARIA and class parity', async () => {
      const report = await verify(dnaIr);
      assert.equal(report.status, 'passed', JSON.stringify(report.issues));
      assert.equal(report.matchedClicks, 3);
      assert.equal(report.comparisons.length, 4);
      assert.ok(report.comparisons.every(point => point.matched));
      t.diagnostic('kinetic-evidence ' + JSON.stringify({ matchedClicks: report.matchedClicks,
        expectedClicks: report.expectedClicks, stateSnapshots: report.comparisons.length }));
    });

    await t.test('reports the missing middle click in serialized DNA-IR', async () => {
      const damaged = structuredClone(dnaIr);
      damaged.interactionStates.splice(1, 1);
      const report = await verify(damaged);
      assert.equal(report.status, 'failed');
      assert.ok(report.issues.some(issue => issue.code === 'missing-click' &&
        issue.selector === '#snare' && issue.expected === 1 && issue.actual === 0));
      assert.equal(report.matchedClicks, 1);
    });

    await t.test('reports a different order even when each click count is unchanged', async () => {
      const damaged = structuredClone(dnaIr);
      const [first] = damaged.interactionStates.splice(0, 1);
      damaged.interactionStates.splice(1, 0, first);
      const report = await verify(damaged);
      assert.equal(report.status, 'failed');
      assert.ok(report.issues.some(issue => issue.code === 'click-order-mismatch' && issue.step === 1 &&
        issue.expected === '#kick' && issue.actual === '#snare'));
      assert.ok(!report.issues.some(issue => ['missing-click', 'unexpected-click'].includes(issue.code)));
    });

    await t.test('flags intermediate class drift even when the final state matches', async () => {
      const damaged = structuredClone(dnaIr);
      damaged.interactionStates[0].changes[0].classes[0].after = false;
      damaged.interactionStates[2].changes[0].classes[0].before = false;
      const report = await verify(damaged);
      assert.equal(report.status, 'failed');
      assert.deepEqual(report.comparisons.map(point => point.matched), [true, false, false, true]);
      assert.ok(report.issues.some(issue => issue.code === 'replay-state-mismatch' && issue.step === 1 &&
        issue.differences.some(diff => diff.selector === '#kick' && diff.kind === 'class' &&
          diff.name === 'on' && diff.expected === true && diff.actual === false)));
    });
  } finally {
    await browser.close();
  }
});

test('scenario actions capture nested scroll, revealed content and both animations on one element', async () => {
  const kinetic = await captureKineticTimeline(server.getUrl('/pilot.html'), {
    viewport, scrollSteps: 0, actions: replayActions
  });
  assert.equal(kinetic.interactionStates[0].observations[0].scrollTop, 220);
  const revealed = kinetic.interactionStates[1].observations.find(item => item.selector === '#panel');
  assert.equal(revealed.text, 'Conteúdo exclusivo do estado aberto');

  const dna = compileDnaIr({ specimen: 'kinetic-pilot', kineticIr: kinetic });
  assert.deepEqual(dna.interactionStates, kinetic.interactionStates);
  const tracks = dna.motionTracks.filter(track => track.targetSelector === '#panel');
  assert.deepEqual(tracks.map(track => track.name).sort(), ['reveal', 'tint']);
  const reveal = tracks.find(track => track.name === 'reveal');
  assert.equal(reveal.driver, 'time');
  assert.equal(reveal.timing.delayMs, 100);
  assert.equal(reveal.keyframes[0].properties.transform, 'translateX(40px)');
  assert.equal(dna.motionTracks.find(track => track.targetSelector === '#scroll-marker').driver, 'scroll');
});

test('a replacement WAAPI effect retains the earlier anonymous track on the same target', async () => {
  const kinetic = await captureKineticTimeline(server.getUrl('/history.html'), {
    viewport, scrollSteps: 0,
    actions: [{ type: 'click', selector: '#open' }, { type: 'click', selector: '#replace' }]
  });
  const dna = compileDnaIr({ specimen: 'kinetic-history', kineticIr: kinetic });
  const tracks = dna.motionTracks.filter(track => track.targetSelector === '#target');
  assert.deepEqual(tracks.map(track => ({
    driver: track.driver, delayMs: track.timing.delayMs,
    firstTransform: track.keyframes[0]?.properties.transform
  })).sort((a, b) => a.delayMs - b.delayMs), [
    { driver: 'time', delayMs: 50, firstTransform: 'translateX(20px)' },
    { driver: 'time', delayMs: 150, firstTransform: 'scale(1.4)' }
  ]);
});

test('a declared action fails when its target never becomes available', async () => {
  await assert.rejects(captureKineticTimeline(server.getUrl('/pilot.html'), {
    viewport, scrollSteps: 0, settleMs: 0, timeoutMs: 1500,
    actions: [{ type: 'click', selector: '#missing' }]
  }), /#missing/);
});

test('instrumented scroll follows the natural trajectory in both directions', async () => {
  const progress = [0.2, 0.5, 0.8, 0.2];
  const url = server.getUrl('/pilot.html');
  const browser = await chromium.launch();
  const pool = new DeterministicCapturePool();
  try {
    const page = await browser.newPage({ viewport });
    await page.goto(url);
    const natural = await page.evaluate(async (progress) => {
      const marker = document.querySelector('#scroll-marker');
      const root = document.scrollingElement;
      const samples = [];
      for (const fraction of progress) {
        window.scrollTo(0, Math.round((root.scrollHeight - root.clientHeight) * fraction));
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        samples.push(Number(getComputedStyle(marker).opacity));
      }
      return samples;
    }, progress);
    const captured = await pool.captureDeterministicSequence({
      url, environmentOptions: { viewport }, checkpointsMs: [],
      scrollSteps: progress, probeSelectors: ['#scroll-marker']
    });
    assert.ok(natural[2] - natural[0] > 0.5, 'fixture must actually move under native scrolling');
    for (const [index, sample] of captured.scrollStates.entries()) {
      assert.ok(Math.abs(sample.targets[0].opacity - natural[index]) <= 0.01,
        `instrumented checkpoint ${index} differs from native scroll`);
    }
  } finally {
    await pool.close();
    await browser.close();
  }
});

test('HTML identity distinguishes equal geometry with different content and paint', async () => {
  const pool = new DeterministicCapturePool();
  try {
    const options = { checkpointsMs: [0], scrollSteps: [], probeSelectors: ['h1'], captureScreenshots: true };
    const first = await pool.captureDeterministicSequence({ ...options, url: server.getUrl('/alpha.html') });
    const second = await pool.captureDeterministicSequence({ ...options, url: server.getUrl('/brava.html') });
    const sha256 = buffer => createHash('sha256').update(buffer).digest('hex');
    assert.equal(first.structuralHash, second.structuralHash);
    assert.equal(first.htmlSha256, sha256(first.rawHtml));
    assert.equal(second.htmlSha256, sha256(second.rawHtml));
    assert.notEqual(first.htmlSha256, second.htmlSha256);
    assert.notEqual(sha256(first.timelineStates[0].screenshotPng), sha256(second.timelineStates[0].screenshotPng));
  } finally {
    await pool.close();
  }
});

test('trajectory and delay changes survive independently in the compiled DNA-IR', () => {
  const animation = {
    id: 'panel', targetSelector: '#panel', driver: 'time', type: 'CSSAnimation',
    durationMs: 1000, delayMs: 100, easing: 'linear',
    keyframes: [
      { offset: 0, properties: { transform: 'translateX(40px)' } },
      { offset: 1, properties: { transform: 'none' } }
    ]
  };
  const compile = anim => compileDnaIr({ specimen: 'kinetic-pilot', kineticIr: { cssAnimations: [anim] } });
  const original = compile(animation);
  const delayed = compile({ ...animation, delayMs: 600 });
  const scaled = compile({
    ...animation, keyframes: [{ offset: 0, properties: { transform: 'scale(1.4)' } }, animation.keyframes[1]]
  });
  assert.notDeepEqual(original, delayed);
  assert.notDeepEqual(original, scaled);
});

test('canvas presence alone does not establish WebGL', () => {
  const dna = compileDnaIr({
    specimen: 'canvas-2d', uiUxData: { webglCanvas: { canvasCount: 1, shadersCount: 0, shaders: [] } }
  });
  assert.equal(dna.capabilities.webgl.active, false);
});

test('shader constants with the same name keep their respective values and binding targets', () => {
  const dna = compileDnaIr({ specimen: 'shader-pair', uiUxData: { webglCanvas: { shaders: [
    { type: 'fragment', source: 'const float intensity = 0.3;' },
    { type: 'fragment', source: 'const float intensity = 0.8;' }
  ] } } });
  const bindings = dna.bindings.filter(binding => binding.adapter === 'shader' && binding.property === 'intensity');
  const values = bindings.map(binding => dna.parameters.find(param => param.id === binding.paramId).value);
  assert.deepEqual(values.sort(), [0.3, 0.8]);
  assert.equal(new Set(bindings.map(binding => binding.target)).size, 2);
});

test('captured motion can be replayed and varied at a common checkpoint in desktop and mobile', async () => {
  const { createTimedMotionReplay } = require('../../src/capture/motion-replay');
  const browser = await chromium.launch();
  try {
    for (const profile of [viewport, { width: 1440, height: 900 }]) {
      const kinetic = await captureKineticTimeline(server.getUrl('/pilot.html'), {
        viewport: profile, scrollSteps: 0, actions: replayActions
      });
      const dna = compileDnaIr({ specimen: 'kinetic-pilot', kineticIr: kinetic });
      const track = dna.motionTracks.find(item => item.name === 'reveal');
      const delayed = structuredClone(track);
      delayed.timing.delayMs = 600;
      const scaled = structuredClone(track);
      scaled.timing.durationMs = 1400;
      scaled.keyframes[0].properties.transform = 'scale(1.4)';
      scaled.keyframes[1].properties.transform = 'scale(1)';

      const page = await browser.newPage({ viewport: profile });
      try {
        const results = [];
        for (const [candidate, headingFirst] of [[track, true], [delayed, true], [scaled, false]]) {
          const heading = '<h1>Galeria em movimento</h1>';
          const content = '<p id="panel">Conteúdo exclusivo do estado aberto</p>';
          await page.setContent('<main><section>' + (headingFirst ? heading + content : content + heading) + '</section></main>');
          await page.locator('#panel').evaluate(createTimedMotionReplay, { track: candidate, currentTimeMs: 400 });
          results.push(await page.locator('section').evaluate(section => {
            const matrix = new DOMMatrix(getComputedStyle(section.querySelector('#panel')).transform);
            return { x: matrix.m41, scale: matrix.m11, lead: section.firstElementChild.tagName };
          }));
        }

        assert.deepEqual(results.map(result => result.lead), ['H1', 'H1', 'P']);
        assert.ok(Math.abs(results[0].x - 28) <= 0.01, 'baseline must interpolate at 30% progress');
        assert.ok(Math.abs(results[1].x - 40) <= 0.01, 'delayed replay must still be at its first frame');
        assert.ok(Math.abs(results[2].scale - 1.3143) <= 0.01, 'scaled replay must have intermediate scale');
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
});
