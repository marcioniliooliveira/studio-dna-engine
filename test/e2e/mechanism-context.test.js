'use strict';

const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');
const { EphemeralPreviewServer } = require('./e2e-harness');
const { MechanismCapture } = require('../../src/capture/mechanism-discovery');
const { RuntimeHookInjector } = require('../../src/cdp/runtime-hook-injector');
const { captureKineticTimeline } = require('../../src/extractors/kinetic-capture');
const { compileAndWriteDnaIr } = require('../../src/extractors/dna-ir-compiler');
const { compileAndWriteIngestionBrief } = require('../../src/extractors/ingestion-brief');
const { composeAndWriteFromDnaIr } = require('../../src/pipeline/dna-composer');

const fixture = `<!doctype html><style>
  body { margin: 0; font-family: serif; }
  .mask { overflow: hidden; } .word { display: inline-block; transform: translateY(110%); }
  h1 { font-size: 36px; letter-spacing: -1px; }
  #internal { height: 60px; overflow-y: auto; } #content { height: 300px; }
  #bar { width: 35%; height: 10px; transition: width 60ms linear; --progress: 0; }
  #bar::before { content: ''; display: block; animation: pulse 500ms linear infinite; }
  @keyframes pulse { from { opacity: 0.2; } to { opacity: 1; } }
  @media (max-width: 640px) { h1 { font-size: 24px; } }
  #spacer { height: 900px; }
</style><div class="mask"><h1 id="title"><span class="word">Two</span> <span class="word">words</span></h1></div>
<div id="internal"><div id="content">Internal scroll</div></div><div id="bar"></div>
<button id="update" aria-pressed="false">Update</button><div id="spacer"></div><script src="/gsap.js"></script><script>
  window.data = { progress: 0, points: [0, 0.5, 1], active: false, note: '' };
  window.tween = gsap.to(data, { progress: 1, paused: true, ease: t => t,
    onUpdate() { document.querySelector('#bar').style.setProperty('--progress', data.progress); } });
  document.querySelector('#update').onclick = function () {
    tween.progress(0.5); this.setAttribute('aria-pressed', 'true');
    document.querySelector('#bar').style.width = '80%';
  };
</script>`;

let browser, server;
before(async () => {
  server = await new EphemeralPreviewServer({ routes: { '/fixture.html': fixture,
    '/gsap.js': fs.readFileSync(require.resolve('gsap/dist/gsap.min.js'), 'utf8') } }).start();
  browser = await chromium.launch({ headless: true, timeout: 15000 });
}, { timeout: 30000 });
after(async () => { try { await browser?.close(); } finally { await server?.close(); } });

test('Chromium capture survives DNA-IR, immutable L1, compact L0 and the actual composer context', { timeout: 30000 }, async t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'mechanism-roundtrip-'));
  const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
  try {
    await RuntimeHookInjector.inject(page);
    await page.goto(server.getUrl('/fixture.html'));
    const ui = new MechanismCapture({ maxResponsiveProbes: 0 });
    await ui.sample(page, 'ui:initial');
    const uiReport = ui.report();
    const uiRuntime = await RuntimeHookInjector.extractCapturedData(page);
    const kinetic = await captureKineticTimeline(server.getUrl('/fixture.html'), {
      viewport: { width: 390, height: 600 }, settleMs: 0, scrollSteps: 2,
      discovery: { maxResponsiveProbes: 3 }, actions: [{ type: 'click', selector: '#update', settleMs: 120 }],
      chromium: { launch: async () => ({ newContext: options => browser.newContext(options), close: async () => {} }) }
    });
    assert.ok(kinetic.cssAnimations.some(track => track.name === 'width' && track.keyframes.length === 2));
    const compiled = compileAndWriteDnaIr({ specimen: 'roundtrip-fixture', kineticIr: kinetic,
      uiUxData: { mechanismCapture: uiReport, gsap: { observations: uiRuntime.gsap } } }, path.join(directory, 'dna-ir.json'));
    const { loadCompilerContext } = require('../../src/pipeline/compiler-context');
    const compilerContext = loadCompilerContext({ rootDir: directory, l1Ref: compiled.l1Ref });
    assert.deepEqual(compilerContext.dnaIr, compiled.dnaIr);
    assert.deepEqual(compilerContext.mechanismCapture.captures[0].report, uiReport);
    assert.deepEqual(compilerContext.mechanismCapture.captures[0].runtimeObservations.gsap, uiRuntime.gsap);
    assert.deepEqual(compilerContext.mechanismCapture.captures[1].report, kinetic.mechanismCapture);
    assert.deepEqual(compilerContext.mechanismCapture.captures[1].runtimeObservations, kinetic.runtimeObservations);
    const brief = compileAndWriteIngestionBrief({ dnaIr: compiled.dnaIr, l1Ref: compiled.l1Ref }, path.join(directory, 'INGESTION_BRIEF.md'));
    assert.ok(brief.markdown.includes(compiled.l1Ref.path));
    assert.ok(brief.markdown.includes(compiled.l1Ref.digest));
    assert.ok(brief.byteLength <= 2048);
    const result = require('../../src/pipeline/compiler-context').resolveCompilerInput(undefined, compilerContext);
    assert.deepEqual(result.dnaIr.mechanismCapture, compiled.dnaIr.mechanismCapture);
    assert.throws(() => composeAndWriteFromDnaIr({ compilerContext }, path.join(directory, 'site.html')), /G9_COMPILER_ACCESS_REQUIRED/);
    assert.equal(fs.existsSync(path.join(directory, 'site.html')), false);
    const lost = JSON.parse(fs.readFileSync(compiled.l1Path, 'utf8'));
    lost.mechanismCapture.captures[1].report.snapshots.splice(1, 1);
    fs.writeFileSync(compiled.l1Path, JSON.stringify(lost));
    assert.throws(() => loadCompilerContext({ rootDir: directory, l1Ref: compiled.l1Ref }), /hash|digest|integrity/i);
    t.diagnostic(JSON.stringify({ scope: 'local-fixture', captures: 2, uiSnapshots: uiReport.snapshots.length,
      kineticSnapshots: kinetic.mechanismCapture.snapshots.length, briefBytes: brief.byteLength,
      renderingStatus: 'blocked-without-G9', droppedCheckpointRejected: true }));
  } finally {
    await page.close();
    assert.equal(path.dirname(directory), os.tmpdir());
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
