'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');

test('headless continuous replay preserves callback outputs and rejects a linearized or incomplete artifact', { timeout: 60000 }, async t => {
  const { runContinuousValidation, verifyContinuousReplay } = require('../../src/quality/continuous-replay');
  const markup = `<!doctype html><style>body{margin:0}.hero{height:600px}#image,#title,#content{width:200px;height:100px}#mask{width:100px;height:100px;--mask:linear-gradient(0deg,black 0%,transparent 0%)}.spacer{height:1000px}</style>
    <div class="hero"><div id="image" data-hero="img">Hero</div><div id="title" data-hero="title">Title</div><div id="content" data-hero="content">Content</div><div id="mask">Mask</div></div>
    <section class="project-title"><div id="line">Elyse line</div></section><div class="spacer"></div>
    <script src="/gsap.js"></script><script src="/scroll.js"></script><script>
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.create({trigger:'.hero',start:'top top',end:'bottom top',onUpdate:self=>{
      const progress=self.progress;
      gsap.to('[data-hero="img"]',{yPercent:progress*30,scale:1+progress*.1,ease:'none',duration:0});
      gsap.to('[data-hero="title"]',{yPercent:progress*-50,opacity:1-progress,ease:'none',duration:0});
      gsap.to('[data-hero="content"]',{yPercent:progress*-30,opacity:1-progress*1.5,ease:'none',duration:0});}});
    let shown=false;
    ScrollTrigger.create({trigger:'.project-title',start:'top 80%',onEnter(){if(!shown){shown=true;window.titleTimeline=gsap.timeline().fromTo('#line',{y:80},{y:0,duration:.6,ease:t=>t*t});}}});
    const state={p:0};
    window.maskTimeline=gsap.timeline({paused:true,onUpdate(){const p=state.p;const gradient=p<.5
      ? 'linear-gradient(0deg,black 0% '+(p*200)+'%,transparent '+(p*200)+'% 100%,black 100% 100%)'
      : 'linear-gradient(0deg,black 0% 100%)';document.querySelector('#mask').style.setProperty('--mask',gradient)}})
      .to(state,{p:100,duration:1,ease:t=>t*t});
    </script>`;
  const server = http.createServer((req, res) => { res.setHeader('content-type', req.url.endsWith('.js') ? 'text/javascript' : 'text/html');
    res.end(req.url === '/gsap.js' ? fs.readFileSync(require.resolve('gsap/dist/gsap.min.js')) : req.url === '/scroll.js' ? fs.readFileSync(require.resolve('gsap/dist/ScrollTrigger.min.js')) : markup); });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve)); t.after(() => new Promise(resolve => server.close(resolve)));
  const root = fs.mkdtempSync(path.join(process.env.CONTINUOUS_REPORT_ROOT || os.tmpdir(), 'continuous-fixture-'));
  if (!process.env.CONTINUOUS_REPORT_ROOT) t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const plan = { id: 'native-fixture', url: `http://127.0.0.1:${server.address().port}`, settleMs: 100,
    scenarios: [{ id: 'desktop', viewport: { width: 900, height: 600 }, reducedMotion: false }],
    mechanisms: [
        { id: 'hero', producer: { kind: 'scroll-trigger', selector: '.hero', callback: 'onUpdate', input: 'progress' },
        outputs: [{ id: 'image', selector: '#image', property: 'transform', unit: 'matrix', tolerance: 1 },
          { id: 'title', selector: '#title', property: 'opacity', unit: 'ratio', tolerance: 0.001 },
          { id: 'content', selector: '#content', property: 'opacity', unit: 'ratio', tolerance: 0.001 }] },
      { id: 'title-reveal', producer: { kind: 'triggered-timeline', selector: '.project-title', callback: 'onEnter', sourceIncludes: 'window.titleTimeline', expectedCount: 1, index: 0 },
        outputs: [{ id: 'line', selector: '#line', property: 'transform', unit: 'matrix', tolerance: 1 }] },
      { id: 'mask', producer: { kind: 'timeline', callback: 'onUpdate', sourceIncludes: "setProperty('--mask'", expectedCount: 1, index: 0 },
        outputs: [{ id: 'mask', selector: '#mask', property: '--mask', unit: 'alpha-gradient', tolerance: 0.01 }] }
    ] };
  const { report, reportPath } = await runContinuousValidation({ plan, outputRoot: root });
  assert.equal(report.status, 'pass', JSON.stringify(report.runs));
  assert.equal(report.authorization.approvalsCreated, 0);
  assert.ok(report.runs.every(run => run.retention === 'pass' && run.replay.validationSamples > 100));
  assert.ok(report.runs.find(run => run.mechanism === 'mask').easing.some(ease => ease.status === 'qualified-in-sampled-domain'));
  const reveal = report.runs.find(run => run.mechanism === 'title-reveal');
  assert.ok(reveal.callback.invocations >= 1);
  assert.ok(reveal.easing.some(ease => ease.status === 'qualified-in-sampled-domain'));
  const { chromium } = require('playwright'); const browser = await chromium.launch({ headless: true });
  try {
    const mask = report.runs.find(run => run.mechanism === 'mask');
    const evidence = JSON.parse(fs.readFileSync(path.join(path.dirname(reportPath), mask.directory, 'continuous-capture.json')));
    const { compileContinuousModel } = require('../../src/capture/continuous-model');
    const model = compileContinuousModel(evidence);
    const linear = structuredClone(model);
    linear.tracks[0].knots.forEach(point => { point.values = point.values.map(() => 100 * point.progress); });
    const bad = await verifyContinuousReplay({ browser, capture: evidence, model: linear });
    assert.equal(bad.status, 'fail'); assert.ok(bad.failures.length > 0);
    const missing = structuredClone(model); missing.tracks = [];
    await assert.rejects(() => verifyContinuousReplay({ browser, capture: evidence, model: missing }), /TRACK/);
    const unstableCapture = { schemaVersion: '1.0.0', id: 'unstable-callback', driver: { kind: 'time', durationMs: 1000 },
      outputs: [{ id: 'opacity', selector: '#source', property: 'opacity', unit: 'ratio', tolerance: 0.001 }],
      grid: [0, 0.5, 1], knots: [{ progress: 0, values: ['0'] }, { progress: 0.5, values: ['0.5'] }, { progress: 1, values: ['1'] }],
      validation: [{ progress: 0.5, phase: 'hold', values: ['0.5'] }, { progress: 0.5, phase: 'hold', values: ['0.7'] },
        { progress: 0.5, phase: 'hold', values: ['0.4'] }] };
    const unstable = await verifyContinuousReplay({ browser, capture: unstableCapture, model: compileContinuousModel(unstableCapture) });
    assert.equal(unstable.status, 'fail'); assert.ok(unstable.failureSamples.length >= 1);
  } finally { await browser.close(); }
});
