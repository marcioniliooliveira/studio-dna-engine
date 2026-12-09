'use strict';

const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { chromium } = require('playwright');
const { EphemeralPreviewServer } = require('./e2e-harness');
const { KineticTimelineInterceptor } = require('../../src/cdp/kinetic-timeline-interceptor');
const { captureKineticTimeline } = require('../../src/extractors/kinetic-capture');
const { compileDnaIr } = require('../../src/extractors/dna-ir-compiler');
const { createTimedMotionReplay } = require('../../src/capture/motion-replay');

const pseudoPage = `<!doctype html><style>
  i::before, i::after { content: ''; display: block; animation: pulse 500ms linear infinite; }
  i::after { animation-direction: reverse; }
  @keyframes pulse {
    from { transform: scaleY(0.35); opacity: 0.25; }
    to { transform: scaleY(1); opacity: 1; }
  }
</style><i id="left"></i><i id="right"></i>`;

const widthPage = `<!doctype html><style>
  .bar { display: block; height: 10px; width: 40px; transition: width 85ms linear; }
</style><i id="loader" class="bar"></i>
<script>
  const loader = document.querySelector('#loader');
  loader.getBoundingClientRect();
  requestAnimationFrame(() => { loader.style.width = '120px'; });
  loader.addEventListener('transitionend', () => {
    loader.style.width = '64px';
  }, { once: true });
</script>`;

const percentWidthMarkup = `<!doctype html><style>
  main { width: 400px; }
  main i { display: block; height: 1px; width: 100%; transition: width 70ms ease; }
</style><main><i></i></main><i></i>`;

const percentWidthPage = percentWidthMarkup + `<script>
  const bar = document.querySelector('main i');
  const widths = ['35%', '80%', '100%'];
  window.completedWidths = 0;
  function advance() { bar.style.width = widths[window.completedWidths]; }
  bar.getBoundingClientRect();
  requestAnimationFrame(advance);
  bar.addEventListener('transitionend', () => {
    if (++window.completedWidths < widths.length) advance();
  });
</script>`;

let browser;
let server;
before(async () => {
  server = await new EphemeralPreviewServer({ routes: {
    '/pseudo.html': pseudoPage, '/width.html': widthPage, '/percent-width.html': percentWidthPage
  } }).start();
  browser = await chromium.launch({ headless: true });
});
after(async () => {
  try { if (browser) await browser.close(); }
  finally { if (server) await server.close(); }
});

async function capture(page, options = {}) {
  const kineticIr = await captureKineticTimeline(server.getUrl(page), {
    headless: true, scrollSteps: 0, settleMs: 0,
    chromium: { launch: async () => ({
      newContext: settings => browser.newContext(settings), close: async () => {}
    }) },
    ...options
  });
  return compileDnaIr({ specimen: 'native-animation-fixture', kineticIr });
}

test('captures a completed percentage width transition when CDP cannot resolve the effect', async () => {
  let resolutionAttempts = 0;
  const dna = await capture('/percent-width.html', {
    interceptorFactory() {
      const interceptor = new KineticTimelineInterceptor();
      const read = interceptor.readStartedAnimationSnapshot.bind(interceptor);
      interceptor.readStartedAnimationSnapshot = animationId => {
        if (++resolutionAttempts === 2) return null;
        return read(animationId);
      };
      const extract = interceptor.extractKineticTimelineIR.bind(interceptor);
      interceptor.extractKineticTimelineIR = async url => {
        await interceptor.page.waitForFunction(() => window.completedWidths === 3);
        assert.equal(await interceptor.page.evaluate(() => document.getAnimations().length), 0);
        return extract(url);
      };
      return interceptor;
    }
  });
  assert.equal(resolutionAttempts, 3);
  const tracks = dna.motionTracks.filter(track => track.name === 'width');
  assert.deepEqual(tracks.map(track => track.keyframes.map(frame => frame.properties.width)).sort(), [
    ['100%', '35%'], ['35%', '80%'], ['80%', '100%']
  ]);
  assert.ok(tracks.every(track => track.driver === 'time' && track.targetSelector === tracks[0].targetSelector));
});

test('width verifier compares native replay and catches loss or duplication in persisted DNA-IR', async t => {
  const { verifyWidthReplay } = require('../../scripts/verify-width-replay');
  const dnaIr = JSON.parse(JSON.stringify(await capture('/percent-width.html')));
  const selector = 'main i';
  const transitions = [['100%', '35%'], ['35%', '80%'], ['80%', '100%']];
  const page = await browser.newPage();
  try {
    await page.setContent(percentWidthMarkup);
    const verify = input => verifyWidthReplay({ page, selector, transitions, dnaIr: input });
    const middleTrack = input => input.motionTracks.find(track => track.keyframes[0]?.properties.width === '35%');

    await t.test('the intact DNA-IR matches native width at 15 checkpoints', async () => {
      const result = await verify(dnaIr);
      assert.equal(result.status, 'passed', JSON.stringify(result.issues));
      const checkpoints = result.comparisons.flatMap(item => item.checkpoints);
      assert.equal(checkpoints.length, 15);
      assert.ok(result.comparisons.every(item => item.maxErrorPx === 0));
      t.diagnostic('kinetic-evidence ' + JSON.stringify({ tracks: result.capturedTracks, checkpoints: checkpoints.length,
        maxErrorPx: Math.max(...result.comparisons.map(item => item.maxErrorPx)) }));
    });

    await t.test('a missing endpoint is reported by track and offset', async () => {
      const damaged = structuredClone(dnaIr);
      const track = middleTrack(damaged);
      track.keyframes.pop();
      const result = await verify(damaged);
      assert.equal(result.status, 'failed');
      assert.ok(result.issues.some(issue => issue.code === 'missing-keyframe' &&
        issue.trackId === track.id && issue.offset === 1), JSON.stringify(result.issues));
    });

    await t.test('a duplicate is reported even when it has a different id', async () => {
      const damaged = structuredClone(dnaIr);
      const track = middleTrack(damaged);
      const duplicateId = track.id + '-duplicate';
      damaged.motionTracks.push({ ...structuredClone(track), id: duplicateId });
      const result = await verify(damaged);
      assert.equal(result.status, 'failed');
      assert.ok(result.issues.some(issue => issue.code === 'duplicate-track' &&
        issue.trackIds.includes(track.id) && issue.trackIds.includes(duplicateId)), JSON.stringify(result.issues));
    });
  } finally {
    await page.close();
  }
});

test('CSS pseudo-elements retain one track per host and pseudo even with identical animation names and durations', async () => {
  const dna = await capture('/pseudo.html');
  const tracks = (dna.motionTracks ?? []).filter(track => track.name === 'pulse');
  assert.equal(tracks.length, 4);
  assert.equal(new Set(tracks.map(track => track.id)).size, 4);
  assert.deepEqual(tracks.map(track => track.targetSelector + track.pseudoElement).sort(),
    ['#left::after', '#left::before', '#right::after', '#right::before']);
  for (const track of tracks) {
    assert.deepEqual(track.keyframes.map(frame => frame.properties.transform), ['scaleY(0.35)', 'scaleY(1)']);
  }
});

test('pseudo verifier compares CSS replay and localizes loss, duplicates and visual drift', async t => {
  const { verifyPseudoReplay } = require('../../scripts/verify-pseudo-replay');
  const dnaIr = JSON.parse(JSON.stringify(await capture('/pseudo.html')));
  const page = await browser.newPage();
  const animations = { '::before': 'pulse', '::after': 'pulse' };
  const verify = async (input, selector = '#left') => {
    await page.setContent(pseudoPage);
    return verifyPseudoReplay({ page, selector, animations, dnaIr: input });
  };
  try {
    await t.test('each host matches native transform and opacity on both pseudos', async () => {
      const measured = [];
      for (const selector of ['#left', '#right']) {
        const result = await verify(dnaIr, selector);
        assert.equal(result.status, 'passed', JSON.stringify(result.issues));
        assert.deepEqual(result.comparisons.map(item => item.pseudoElement), ['::before', '::after']);
        for (const comparison of result.comparisons) {
          assert.equal(comparison.checkpoints.length, 5);
          assert.equal(comparison.maxTransformError, 0);
          assert.equal(comparison.maxOpacityError, 0);
        }
        assert.notEqual(result.comparisons[0].checkpoints[0].native.opacity,
          result.comparisons[1].checkpoints[0].native.opacity, 'The pseudos must exercise different rendered states');
        measured.push(...result.comparisons);
      }
      t.diagnostic('kinetic-evidence ' + JSON.stringify({ tracks: measured.length,
        checkpoints: measured.flatMap(item => item.checkpoints).length,
        maxTransformError: Math.max(...measured.map(item => item.maxTransformError)),
        maxOpacityError: Math.max(...measured.map(item => item.maxOpacityError)) }));
    });

    await t.test('a duplicate cannot mask a missing pseudo when the total count is unchanged', async () => {
      const damaged = structuredClone(dnaIr);
      const before = damaged.motionTracks.find(track => track.targetSelector === '#left' && track.pseudoElement === '::before');
      const afterIndex = damaged.motionTracks.findIndex(track => track.targetSelector === '#left' && track.pseudoElement === '::after');
      const duplicate = { ...structuredClone(before), id: before.id + '-duplicate' };
      damaged.motionTracks.splice(afterIndex, 1, duplicate);
      const result = await verify(damaged);
      assert.equal(result.status, 'failed');
      assert.equal(result.capturedTracks, result.expectedTracks);
      assert.ok(result.issues.some(issue => issue.code === 'missing-track' && issue.pseudoElement === '::after'));
      assert.ok(result.issues.some(issue => issue.code === 'duplicate-track' && issue.pseudoElement === '::before' &&
        issue.trackIds.includes(before.id) && issue.trackIds.includes(duplicate.id)));
    });

    await t.test('an intact track with the wrong opacity fails the native comparison', async () => {
      const damaged = structuredClone(dnaIr);
      const track = damaged.motionTracks.find(item => item.targetSelector === '#left' && item.pseudoElement === '::after');
      track.keyframes[1].properties.opacity = '0.5';
      const result = await verify(damaged);
      assert.equal(result.status, 'failed');
      assert.ok(result.issues.some(issue => issue.code === 'replay-style-mismatch' &&
        issue.trackId === track.id && issue.maxOpacityError === 0.5), JSON.stringify(result.issues));
    });
  } finally {
    await page.close();
  }
});

test('completed width transitions preserve their real endpoints and replay the intermediate width', async () => {
  let active;
  const dna = await capture('/width.html', {
    interceptorFactory() {
      const interceptor = new KineticTimelineInterceptor();
      const extract = interceptor.extractKineticTimelineIR.bind(interceptor);
      interceptor.extractKineticTimelineIR = async url => {
        active = await interceptor.page.evaluate(() => document.getAnimations().length);
        return extract(url);
      };
      return interceptor;
    }
  });
  assert.equal(active, 0, 'Both transitions must already be over at final extraction');
  const tracks = (dna.motionTracks ?? []).filter(track => track.name === 'width');
  assert.equal(tracks.length, 2);
  assert.deepEqual(tracks.map(track => ({
    selector: track.targetSelector, driver: track.driver,
    widths: track.keyframes.map(frame => frame.properties.width)
  })).sort((a, b) => a.widths[0]?.localeCompare(b.widths[0])), [
    { selector: '#loader', driver: 'time', widths: ['120px', '64px'] },
    { selector: '#loader', driver: 'time', widths: ['40px', '120px'] }
  ]);
  const track = tracks.find(track => track.keyframes[0].properties.width === '40px');
  const page = await browser.newPage();
  try {
    await page.setContent('<!doctype html><div id="loader" style="width:40px;height:10px"></div>');
    const rail = page.locator('#loader');
    await rail.evaluate(createTimedMotionReplay, { track, currentTimeMs: track.timing.durationMs / 2 });
    assert.equal(await rail.evaluate(node => getComputedStyle(node).width), '80px');
  } finally {
    await page.close();
  }
});
