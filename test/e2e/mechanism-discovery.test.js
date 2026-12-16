'use strict';

const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');
const { EphemeralPreviewServer } = require('./e2e-harness');
const { RuntimeHookInjector } = require('../../src/cdp/runtime-hook-injector');
const { captureKineticTimeline } = require('../../src/extractors/kinetic-capture');

const markup = `<!doctype html><meta charset="utf-8"><style>
  body { margin: 0; font-family: sans-serif; }
  @layer base {
    #layout { display: grid; grid-template-columns: 2fr 1fr; gap: 17px; }
    h1 { font-size: 32px; font-weight: 700; letter-spacing: -1px; line-height: 1.2; }
  }
  .mask { display: inline-block; overflow: hidden; }
  .word { display: inline-block; opacity: 0; transform: translateY(110%); --reveal: 0; }
  #scroller { width: 120px; height: 40px; overflow-x: auto; overflow-y: hidden; }
  #rail { width: 600px; height: 20px; }
  #sticky { position: sticky; top: 0; }
  #asset { width: 80px; height: 40px; clip-path: inset(100% 0 0); }
  #surface { width: 180px; height: 90px; background: rgb(255 255 255 / 24%); backdrop-filter: blur(8px) saturate(120%);
    -webkit-backdrop-filter: blur(8px); border: 1px solid rgb(255 255 255 / 42%); border-radius: 14px;
    box-shadow: 0 8px 30px rgb(0 0 0 / 18%); mix-blend-mode: normal; }
  #surface::before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgb(255 255 255 / 20%)); }
  #spacer { height: 1700px; }
  @layer responsive { @media (max-width: 640px) {
    #layout { grid-template-columns: 1fr; } h1 { font-size: 20px; }
    @keyframes small { from { opacity: 0; } to { opacity: 1; } }
  } }
  @media (prefers-reduced-motion: reduce) { .word { transform: none; } }
</style><div id="layout"><div id="region"><h1 id="heading"><span class="mask"><span class="word">First</span></span> <span class="mask"><span class="word">second</span></span></h1>
<div id="sticky">Sticky</div><div id="scroller"><div id="rail">Track</div></div>
<img id="asset" alt="Local image" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='40'/%3E">
<div id="surface">Surface</div>
<button id="change" aria-expanded="false">Change</button></div><div>Aside</div></div><div id="spacer"></div>
<script>
  document.querySelector('#change').onclick = function () {
    this.setAttribute('aria-expanded', 'true');
    document.querySelector('#asset').style.clipPath = 'inset(0% 0 0)';
    document.querySelector('#region').insertAdjacentHTML('beforeend', '<div id="mounted">New state</div>');
  };
  addEventListener('scroll', () => {
    document.querySelectorAll('.word').forEach(word => {
      word.style.opacity = scrollY > 100 ? '1' : '0';
      word.style.transform = scrollY > 100 ? 'translateY(0%)' : 'translateY(110%)';
      word.style.setProperty('--reveal', scrollY > 100 ? '1' : '0');
    });
  });
</script>`;

let browser, server, foreign;
before(async () => {
  foreign = await new EphemeralPreviewServer({ routes: { '/foreign.css': 'body { --foreign: 1; }' } }).start();
  server = await new EphemeralPreviewServer({ routes: {
    '/native.html': markup,
    '/bounded.html': markup + `<link rel="stylesheet" href="${foreign.getUrl('/foreign.css')}"><canvas id="opaque"></canvas>`,
    '/gsap.js': fs.readFileSync(require.resolve('gsap/dist/gsap.min.js'), 'utf8'),
    '/library.html': markup + `<script src="/gsap.js"></script><script>
      window.reveal = gsap.to('.word', { paused: true, duration: 0.7, yPercent: 100, opacity: 1,
        stagger: -0.04, ease: 'power3.out', '--reveal': 1, onUpdate() {} });
      window.values = { points: [0, 0.5, 1], progress: 0 };
      window.dataTween = gsap.to(values, { paused: true, progress: 1, ease: t => t,
        onUpdate() { document.querySelector('#asset').style.setProperty('--progress', values.progress); } });
      for (let i = 0; i < 18; i++) gsap.to('#sticky', { paused: true, duration: i / 10, x: i });
    </script>`,
    '/transition.html': `<!doctype html><style>
      @property --progress { syntax: '<number>'; inherits: false; initial-value: 0; }
      #bar { height: 20px; transition: clip-path 60ms linear, --progress 60ms linear; clip-path: inset(100%); }
    </style><div id="bar"></div><script>
      window.finished = 0;
      bar.addEventListener('transitionend', () => finished++);
      bar.getBoundingClientRect(); requestAnimationFrame(() => {
        bar.style.clipPath = 'inset(0%)'; bar.style.setProperty('--progress', '1');
      });
    </script>`
  } }).start();
  browser = await chromium.launch({ headless: true, timeout: 15000 });
}, { timeout: 30000 });
after(async () => {
  try { await browser?.close(); }
  finally { await server?.close(); await foreign?.close(); }
});

function recorder(options) {
  const { MechanismCapture } = require('../../src/capture/mechanism-discovery');
  return new MechanismCapture(options);
}

test('native DOM discovery finds non-section structure, text segmentation, masks and internal scroll', { timeout: 30000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
  try {
    await page.goto(server.getUrl('/native.html'));
    const capture = recorder();
    const snapshot = await capture.sample(page, 'initial');
    const node = selector => snapshot.nodes.find(item => item.selector === selector);
    assert.equal(node('#layout').layout.display, 'grid');
    assert.equal(node('#sticky').layout.position, 'sticky');
    assert.equal(node('#scroller').scroll.maxX, 480);
    assert.match(node('#surface').surface.backdropFilter, /blur\(8px\)/);
    assert.match(node('#surface').surface.backgroundColor, /rgba?\(/);
    assert.match(node('#surface').surface.borderRadius, /14px/);
    assert.match(node('#surface').surface.boxShadow, /\(/);
    assert.match(node('#surface').pseudoElements[0].surface.backgroundImage, /linear-gradient/);
    const surfaceEvidence = snapshot.surfaces.find(item => item.targetKey === node('#surface').key);
    assert.ok(surfaceEvidence.signals.includes('backdrop-filter'));
    assert.ok(surfaceEvidence.signals.includes('translucent-background'));
    assert.equal(node('#region').parentKey, node('#layout').key);
    const title = snapshot.typography.find(item => item.selector === '#heading');
    assert.equal(title.fontSize, '32px');
    assert.equal(title.fontWeight, '700');
    assert.ok(title.lineCount >= 1);
    const group = snapshot.textGroups.find(item => item.selector === '#heading');
    assert.equal(group.segments.length, 2);
    assert.ok(group.maskKeys.length >= 2);
    assert.ok(snapshot.conditions.some(item => item.query.includes('640px')));
    assert.ok(snapshot.stylesheets.keyframes.some(item => item.name === 'small'));
    assert.ok(snapshot.stylesheets.customProperties.includes('--reveal'));
    assert.ok(snapshot.gaps.some(item => item.code === 'responsive-scenarios-unobserved'));
    assert.ok(capture.report().gaps.some(item => item.code === 'candidate-mechanisms-unqualified' &&
      item.targetKeys.some(key => key.includes('#asset'))));
    await page.locator('#surface').evaluate(element => { element.style.backdropFilter = 'blur(12px)'; });
    await capture.sample(page, 'surface-state');
    assert.ok(capture.report().changes.flatMap(item => item.changes)
      .some(item => item.targetKey === node('#surface').key && item.property === 'surface.backdropFilter' && item.to.includes('12px')));
  } finally { await page.close(); }
});

test('GSAP capture preserves every target, arbitrary properties, arrays and callback uncertainty', { timeout: 30000 }, async () => {
  const page = await browser.newPage();
  try {
    await RuntimeHookInjector.inject(page);
    await page.goto(server.getUrl('/library.html'));
    const result = await RuntimeHookInjector.extractCapturedData(page);
    assert.ok(result.gsap.tweens.length >= 20);
    const reveal = result.gsap.tweens.find(item => item.vars.yPercent === 100);
    assert.equal(reveal.targets.length, 2);
    assert.equal(new Set(reveal.targets.map(item => item.selector)).size, 2);
    for (const target of reveal.targets) assert.equal(await page.locator(target.selector).count(), 1);
    assert.equal(reveal.vars['--reveal'], 1);
    assert.equal(reveal.vars.stagger, -0.04);
    assert.equal(reveal.ease, 'power3.out');
    assert.equal(reveal.vars.onUpdate.kind, 'function');
    const data = result.gsap.tweens.find(item => item.targets.some(target => target.kind === 'data'));
    assert.deepEqual(data.targets[0].values.points, [0, 0.5, 1]);
    assert.equal(data.ease, null);
    assert.ok(result.gsap.gaps.some(item => item.code === 'callback-output-unmeasured'));
    assert.ok(result.gsap.gaps.some(item => item.code === 'function-ease-unmeasured'));
    assert.doesNotThrow(() => JSON.stringify(result));
    const capture = recorder();
    const native = await capture.sample(page, 'library');
    assert.equal(native.textGroups.find(item => item.selector === '#heading').segments.length, 2);
    await page.evaluate(() => { window.dataTween.progress(0.5); });
    await capture.sample(page, 'data-callback');
    const target = snapshot => snapshot.runtime.gsap.tweens.find(item => item.id === data.id).targets[0];
    assert.equal(target(capture.report().snapshots[0]).values.progress, 0);
    assert.equal(target(capture.report().snapshots[1]).values.progress, 0.5);
  } finally { await page.close(); }
});

test('UI extraction uses the shared measured inventory and keeps all tween properties in its legacy view', { timeout: 30000 }, async () => {
  const { extractUiUx } = require('../../src/core/ui-ux-extractor');
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'mechanism-ui-'));
  try {
    const result = await extractUiUx(server.getUrl('/library.html'), directory, {
      headless: true, viewport: { width: 900, height: 600 }, discovery: { maxResponsiveProbes: 0 }
    });
    assert.equal(result.typography.splitTextDetected, true);
    assert.ok(result.typography.observations.some(item => item.selector === '#heading'));
    assert.ok(result.structure.some(item => item.selector === '#scroller' && item.scroll.maxX === 480));
    assert.ok(result.gsap.timelines.length >= 20);
    assert.equal(result.gsap.timelines.find(item => item.props.yPercent === 100).targets.length, 2);
    const persisted = JSON.parse(fs.readFileSync(path.join(directory, 'ui_ux_features.json'), 'utf8'));
    assert.deepEqual(persisted.mechanismCapture, result.mechanismCapture);
    assert.ok(result.mechanismCapture.gaps.some(item => item.code === 'callback-output-unmeasured'));
    assert.ok(result.mechanismCapture.gaps.some(item => item.code === 'generic-snippets-unverified'));
  } finally {
    assert.equal(path.dirname(directory), os.tmpdir());
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('open shadow roots and accessible frames retain boundaries and distinct target identities', { timeout: 30000 }, async () => {
  const page = await browser.newPage();
  try {
    await page.goto(server.getUrl('/native.html'));
    await page.evaluate(() => {
      const host = document.body.appendChild(document.createElement('div'));
      host.id = 'host';
      host.attachShadow({ mode: 'open' }).innerHTML = '<style>h2 { font-size: 25px; }</style><h2 id="heading">Shadow heading</h2>';
      const iframe = document.body.appendChild(document.createElement('iframe'));
      iframe.id = 'frame';
      iframe.srcdoc = '<style>@media (min-width: 400px) { h2 { color: red; } }</style><h2 id="heading">Frame heading</h2>';
    });
    await page.locator('#frame').contentFrame().locator('h2').waitFor();
    const snapshot = await recorder().sample(page, 'boundaries');
    const headings = snapshot.nodes.filter(item => item.selector === '#heading');
    assert.equal(headings.length, 3);
    assert.equal(new Set(headings.map(item => item.key)).size, 3);
    assert.ok(headings.some(item => item.rootPath[0]?.kind === 'shadow'));
    assert.ok(headings.some(item => item.rootPath[0]?.kind === 'frame'));
    const frameCondition = snapshot.conditions.find(item => item.rootPath[0]?.kind === 'frame');
    assert.equal(frameCondition.matches, false, 'Media conditions must use the frame viewport');
  } finally { await page.close(); }
});

test('node, rule and sample budgets and inaccessible sources produce explicit partial coverage', { timeout: 30000 }, async () => {
  const page = await browser.newPage();
  try {
    await page.goto(server.getUrl('/bounded.html'));
    const capture = recorder({ maxNodes: 4, maxRules: 2, maxSnapshots: 1 });
    await capture.sample(page, 'bounded');
    await capture.sample(page, 'over-budget');
    const report = capture.report();
    assert.equal(report.status, 'partial');
    for (const code of ['node-budget-exhausted', 'rule-budget-exhausted', 'snapshot-budget-exhausted']) {
      assert.ok(report.gaps.some(item => item.code === code), code);
    }
    const full = await recorder().sample(page, 'full');
    assert.ok(full.gaps.some(item => item.code === 'stylesheet-inaccessible'));
    assert.ok(full.gaps.some(item => item.code === 'non-dom-rendering-unmeasured' && item.targetKey.includes('#opaque')));
  } finally { await page.close(); }
});

test('responsive probes measure discovered boundary neighbors and restore the original viewport', { timeout: 30000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
  try {
    await page.goto(server.getUrl('/native.html'));
    const capture = recorder({ maxResponsiveProbes: 3 });
    await capture.sample(page, 'initial');
    await capture.probeResponsive(page);
    const probes = capture.report().snapshots.filter(item => item.label.startsWith('responsive:'));
    assert.deepEqual(probes.map(item => item.viewport.width), [639, 640, 641]);
    assert.deepEqual(probes.map(item => item.typography.find(type => type.selector === '#heading').fontSize), ['20px', '20px', '32px']);
    assert.deepEqual(page.viewportSize(), { width: 900, height: 600 });
    assert.ok(capture.report().gaps.some(item => item.code === 'responsive-preference-unobserved'));
  } finally { await page.close(); }
});

test('kinetic capture rediscovers mounted components and measures scroll and state-driven visual changes', { timeout: 30000 }, async () => {
  const kinetic = await captureKineticTimeline(server.getUrl('/native.html'), {
    headless: true, viewport: { width: 900, height: 600 }, settleMs: 0, scrollSteps: 3, scrollStepDelayMs: 0,
    discovery: { maxResponsiveProbes: 0 }, actions: [{ type: 'click', selector: '#change' }],
    chromium: { launch: async () => ({ newContext: settings => browser.newContext(settings), close: async () => {} }) }
  });
  const result = kinetic.mechanismCapture;
  assert.ok(result.snapshots.some(item => item.label.startsWith('root-scroll:')));
  assert.ok(result.inventory.some(item => item.selector === '#mounted'));
  const changes = result.changes.flatMap(item => item.changes);
  assert.ok(changes.some(item => item.property === 'styles.opacity' && item.to === '1'));
  assert.ok(changes.some(item => item.property === 'styles.clipPath' && item.targetKey.includes('#asset')));
  assert.ok(changes.some(item => item.property === 'customProperties.--reveal' && item.to === '1'));
  assert.ok(result.gaps.some(item => item.code === 'temporal-trajectory-unmeasured'));
});

test('completed clip-path and custom-property transitions retain values when CDP resolution misses them', { timeout: 30000 }, async () => {
  const { KineticTimelineInterceptor } = require('../../src/cdp/kinetic-timeline-interceptor');
  const page = await browser.newPage();
  const interceptor = new KineticTimelineInterceptor();
  interceptor.readStartedAnimationSnapshot = async () => null;
  try {
    await interceptor.attach(page);
    await page.goto(server.getUrl('/transition.html'));
    await page.waitForFunction(() => window.finished === 2);
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
    const ir = await interceptor.extractKineticTimelineIR();
    const track = name => ir.cssAnimations.find(item => item.name === name && item.keyframes?.length);
    assert.deepEqual(track('clip-path').keyframes.map(frame => frame.properties.clipPath), ['inset(100%)', 'inset(0%)']);
    assert.deepEqual(track('--progress').keyframes.map(frame => frame.properties['--progress']), ['0', '1']);
  } finally { await interceptor.detach(); await page.close(); }
});

test('unresolved native targets and absent property values remain explicit capture gaps', { timeout: 30000 }, async () => {
  const { KineticTimelineInterceptor } = require('../../src/cdp/kinetic-timeline-interceptor');
  const interceptor = new KineticTimelineInterceptor();
  interceptor.capturedAnimations.set('unresolved', { id: 'unresolved', type: 'CSSAnimation', name: 'opacity',
    targetSelector: 'unknown', keyframes: [{ offset: 0, properties: { easing: 'linear' } }] });
  const ir = await interceptor.extractKineticTimelineIR('https://fixture.example/');
  for (const code of ['native-animation-target-unresolved', 'native-animation-values-unresolved']) {
    assert.ok(ir.captureGaps.some(item => item.code === code), code);
  }
});
