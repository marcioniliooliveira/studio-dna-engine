'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { fidelityFixture } = require('../fixtures/mechanism-fidelity');
const { buildRecoveryBase } = require('../../src/quality/mechanism-readiness');
const { verifyMechanismBase, readCurrentFidelity } = require('../../src/quality/mechanism-fidelity');
const { compileIngestionBrief } = require('../../src/extractors/ingestion-brief');
const { hashBytes } = require('../../src/pipeline/mechanism-base-compiler');
const { hashCanonical, canonicalize } = require('../../src/shared/canonical-json');
const { chromium } = require('playwright');
const { loadMechanismArtifact, serveArtifact } = require('../../src/quality/mechanism-artifact');
const { act, observe } = require('../../src/quality/mechanism-observer');

function mutateBuild(directory, filename, change, reseal = true) {
  const file = path.join(directory, filename), before = fs.readFileSync(file, 'utf8'), after = change(before);
  assert.notEqual(before, after, `Mutation must change ${filename}`);
  fs.writeFileSync(file, after);
  if (!reseal) return;
  // Models a defective compiler producing a NEW package, not editing a previously certified package.
  const manifestPath = path.join(directory, 'artifact-manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath));
  const entry = manifest.files.find(item => item.path === filename), bytes = fs.readFileSync(file);
  entry.digest = hashBytes(bytes); entry.bytes = bytes.length;
  const { digest: _digest, ...payload } = manifest;
  manifest.digest = hashCanonical(payload); fs.writeFileSync(manifestPath, canonicalize(manifest));
}

test('compiled base consumes approved 2D rules instead of ignoring them in a generic layout', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fidelity-browser-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { review } = fidelityFixture(root);
  const result = buildRecoveryBase({ review: review, outputPath: path.join(root, 'build/index.html') });
  assert.match(result.html, /id="scroller"/);
  assert.match(result.html, /id="mask"/);
  assert.equal(result.inputManifest.renderingStatus, 'not-evaluated');
  assert.ok(result.consumption.entries.some(entry => entry.rule === 'scene/rail'));
  assert.ok(fs.existsSync(result.artifactManifestPath));
});

test('F01–F12 adversarial matrix rejects structural, font, temporal, scroll, state and integration losses', { timeout: 180000 }, async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fidelity-adversarial-'));
  const browser = await chromium.launch({ headless: true, timeout: 20000 });
  t.after(async () => { await browser.close(); fs.rmSync(root, { recursive: true, force: true }); });
  const { review } = fidelityFixture(root);
  const base = path.join(root, 'base');
  buildRecoveryBase({ review: review, outputPath: path.join(base, 'index.html') });
  const cases = [
    { id: 'F01', file: 'base.css', change: s => `${s}\n#title{font-size:20px}`, seal: false, gate: 'G4', failure: 'provenance' },
    { id: 'F02', file: 'mechanism-consumption.json', change: s => s.replace('native-2d.scroll', 'received'), gate: 'G4', failure: 'consumption:scene/rail' },
    { id: 'F03', file: 'base.css', change: s => s.replace('overflow:hidden', 'overflow:visible'), gate: 'G5', failure: 'masking@' },
    { id: 'F03-layer', file: 'base.css', change: s => s.replace('z-index:2', 'z-index:0'), gate: 'G5', failure: 'layers@' },
    { id: 'F04', file: 'base.css', change: s => s.replace('font-family:FidelityPixel', 'font-family:serif'), gate: 'G6', failure: 'used-face@' },
    { id: 'F05', file: 'base.js', change: s => s.replaceAll('translateY(40px)', 'translateY(0px)'), gate: 'G7', failure: 'reveal-phase@desktop/start' },
    { id: 'F06-frames', file: 'base.js', change: s => s.replaceAll('{"offset":0.4,"properties":{"width":"50%"}},', ''), gate: 'G7', failure: 'bar-width@desktop/middle' },
    { id: 'F06-pseudo', file: 'base.js', change: s => `${s}\nconst a=document.getAnimations().find(a=>a.effect.pseudoElement==='::before');document.querySelector('#before').animate(a.effect.getKeyframes(),{...a.effect.getTiming(),pseudoElement:'::before'});`, gate: 'G7', failure: 'before-tracks@' },
    { id: 'F07', file: 'base.js', change: s => s.replace('{"progress":0.3,"x":-200},', ''), gate: 'G7', failure: 'rail-position@desktop/pauseB' },
    { id: 'F07-root', file: 'base.js', change: s => s.replace('"scroller":"#scroller"', '"scroller":"document"'), gate: 'G7', failure: 'rail-isolated@desktop/page-scroll' },
    { id: 'F07-reverse', file: 'base.js', change: s => `${s}\nlet last=0;document.querySelector('#scroller').addEventListener('scroll',e=>{const y=e.target.scrollTop;if(y<last)document.querySelector('#rail').style.transform='translateX(-9999px)';last=y;});`, gate: 'G7', failure: 'rail-position@desktop/pauseBack' },
    { id: 'F08', file: 'base.js', change: s => s.replace('index = (index + 1) % value.states.length', 'index = (index + 2) % value.states.length'), gate: 'G7', failure: 'sequence-content@desktop/one' },
    { id: 'F09', file: 'base.css', change: s => `${s}\n@media(max-width:500px){#rail{transform:translateY(-200px)!important}}`, gate: 'G7', failure: 'rail-position@mobile/' },
    { id: 'F10-reduced', file: 'base.js', change: s => s.replace('if (reduced.matches) animation.finish();', 'if (false) animation.finish();'), gate: 'G7', failure: 'reveal-phase@reduced/start' },
    { id: 'F10-cleanup', file: 'base.js', change: s => s.replace('animations.forEach(animation => animation.cancel());', ''), gate: 'G8', failure: 'cleanup:' },
    { id: 'F10-focus', file: 'base.js', change: s => `${s}\ndocument.querySelector('#next').addEventListener('click',e=>e.target.blur());`, gate: 'G8', failure: 'focus@desktop/keyboard' },
    { id: 'F10-contrast', file: 'base.css', change: s => s.replace('color:#111111', 'color:#eeeeee'), gate: 'G8', failure: 'contrast@desktop/end' },
    { id: 'F11', file: 'index.html', change: s => s.replace('>Separate segment<', '>Separate<'), gate: 'G5', failure: 'content:line@' },
    { id: 'F11-duplicate', file: 'index.html', change: s => s.replace('</main>', '<img id="duplicate" src="square.svg" data-asset-id="local-square"></main>'), gate: 'G5', failure: 'content:image@' },
    { id: 'F12', file: 'base.js', change: s => `${s}\nthrow new Error('deliberate integration regression');`, gate: 'G8', failure: 'runtime:' }
  ];
  for (const item of cases) await t.test(item.id, async () => {
    const artifactDir = path.join(root, item.id); fs.cpSync(base, artifactDir, { recursive: true });
    mutateBuild(artifactDir, item.file, item.change, item.seal !== false);
    const { report } = await verifyMechanismBase({ review, artifactDir, browser });
    assert.equal(report.status, 'fail', item.id);
    assert.equal(report.gates[item.gate], 'fail', JSON.stringify(report.gates));
    if (item.id === 'F02') assert.equal(report.coverage.mechanisms.find(row => row.id === 'scene').consumer, 'fail');
    const failure = report.results.find(row => row.status !== 'pass' && row.id.startsWith(item.failure));
    assert.ok(failure, JSON.stringify(report.results.filter(row => row.status !== 'pass'), null, 2));
    t.diagnostic(JSON.stringify({ case: item.id, gate: item.gate, firstDivergence: failure.id, expected: failure.expected, actual: failure.actual, error: failure.error }));
    if (item.id === 'F07') {
      const server = await serveArtifact(loadMechanismArtifact(artifactDir));
      const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
      try {
        await page.goto(server.origin);
        const probe = { target: '#rail', kind: 'rect', property: 'translateX', unit: 'px' };
        // Shrink the generated held-out offset to the smallest integer counterexample.
        let low = 200, high = 201 + (37 % 98), observations = [];
        while (high - low > 1) {
          const offset = Math.floor((low + high) / 2);
          await act(page, { type: 'scroll', target: '#scroller', x: 0, y: offset }, { reducedMotion: false });
          const { value } = await observe(page, probe);
          observations.push({ offset, value });
          if (Math.abs(value - -200) > 1) high = offset; else low = offset;
        }
        assert.equal(high, 202);
        t.diagnostic(JSON.stringify({ seed: 37, shrunkCounterexample: { scrollTop: high, expected: -200, tolerance: 1 }, observations }));
      } finally { await page.close(); await server.close(); }
    }
  });
});

test('Chromium headless: approved compiled base passes G4–G8 at desktop, mobile and reduced motion', { timeout: 60000 }, async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fidelity-positive-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { review } = fidelityFixture(root);
  buildRecoveryBase({ review: review, outputPath: path.join(root, 'build/index.html') });
  const { report, reportPath } = await verifyMechanismBase({ review, artifactDir: path.join(root, 'build'), reportDir: path.join(root, 'reports') });
  assert.equal(report.status, 'pass', JSON.stringify(report.results.filter(row => row.status !== 'pass'), null, 2));
  assert.deepEqual(report.gates, { G4: 'pass', G5: 'pass', G6: 'pass', G7: 'pass', G8: 'pass' });
  assert.equal(report.coverage.measuredSamples, report.coverage.requiredSamples);
  const mechanismCoverage = report.coverage.mechanisms.find(row => row.id === 'scene');
  assert.deepEqual({ qualification: mechanismCoverage.contractQualification.status, consumer: mechanismCoverage.consumer,
    sampledReplay: mechanismCoverage.sampledReplay, continuousReplay: mechanismCoverage.continuousReplay },
  { qualification: 'observed', consumer: 'pass', sampledReplay: 'pass', continuousReplay: 'not-evaluated' });
  assert.equal(mechanismCoverage.samples.measured, mechanismCoverage.samples.required);
  assert.deepEqual(mechanismCoverage.gaps, []);
  const evaluation = { review, artifactDir: path.join(root, 'build'), reportPath };
  assert.equal(readCurrentFidelity(evaluation).digest, report.digest);
  const brief = compileIngestionBrief({ dnaIr: review.compilerContext.dnaIr, l1Ref: review.compilerContext.l1Ref, mechanismFidelity: evaluation });
  assert.ok(brief.includes(review.compilerContext.l1Ref.digest));
  assert.ok(brief.includes(report.digest));
  assert.ok(Buffer.byteLength(brief) <= 2048);
  assert.throws(() => compileIngestionBrief({ dnaIr: review.compilerContext.dnaIr, l1Ref: review.compilerContext.l1Ref, mechanismFidelity: evaluation, maxBytes: 512 }), /cannot retain/);
  mutateBuild(path.join(root, 'build'), 'base.css', s => `${s}\n#title{font-size:35px}`, false);
  assert.throws(() => readCurrentFidelity(evaluation), /ARTIFACT_CHANGED/);
  t.diagnostic(JSON.stringify({ gates: report.gates, coverage: report.coverage, artifact: report.artifactDigest }));
});

test('F01: changes during browser evaluation invalidate the sealed package after the run', { timeout: 30000 }, async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fidelity-during-run-'));
  const browser = await chromium.launch({ headless: true });
  t.after(async () => { await browser.close(); fs.rmSync(root, { recursive: true, force: true }); });
  const { review } = fidelityFixture(root), artifactDir = path.join(root, 'build');
  buildRecoveryBase({ review: review, outputPath: path.join(artifactDir, 'index.html') });
  const concurrentWriter = { version: () => browser.version(), newContext: async options => {
    const context = await browser.newContext(options);
    context.on('page', page => page.once('close', () => fs.appendFileSync(path.join(artifactDir, 'base.css'), '\n/* concurrent writer */')));
    return context;
  } };
  const { report } = await verifyMechanismBase({ review, artifactDir, browser: concurrentWriter });
  assert.equal(report.status, 'fail');
  assert.match(report.results.find(row => row.id === 'post-run-integrity').detail, /ARTIFACT_CHANGED/);
});

test('root and internal scroll consumers coexist and preserve both directions in the compiled base', { timeout: 30000 }, async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fidelity-root-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { review } = fidelityFixture(root, { rootRail: true });
  review.proposal.values['scene/size'].value = 36;
  const artifactDir = path.join(root, 'build');
  buildRecoveryBase({ review: review, outputPath: path.join(artifactDir, 'index.html') });
  const { report } = await verifyMechanismBase({ review, artifactDir });
  assert.equal(report.status, 'pass', JSON.stringify(report.results.filter(row => row.status !== 'pass'), null, 2));
  assert.equal(report.results.filter(row => row.id.startsWith('root-position@')).length, 15);
  assert.ok(report.results.filter(row => row.id.startsWith('root-position@')).every(row => row.error <= 1));
  assert.ok(report.results.filter(row => row.id.startsWith('font-size@')).every(row => row.expected === 36 && row.actual === 36));
});

test('revocation and reapproval during measurement cannot attest an old approval epoch', { timeout: 30000 }, async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fidelity-approval-race-'));
  const browser = await chromium.launch({ headless: true });
  t.after(async () => { await browser.close(); fs.rmSync(root, { recursive: true, force: true }); });
  const { review } = fidelityFixture(root), artifactDir = path.join(root, 'build');
  buildRecoveryBase({ review, outputPath: path.join(artifactDir, 'index.html') });
  let changed = false;
  const concurrentApproval = { version: () => browser.version(), newContext: async options => {
    const context = await browser.newContext(options);
    context.on('page', page => page.once('close', () => {
      if (changed) return; changed = true;
      require('../../src/quality/g9-store').revokeApproval({ dataDir: review.dataDir, clientScope: review.direction.clientScope, confirmedRevision: review.direction.revision });
      require('../../src/design/mechanism-art-direction').recordMechanismApproval({ ...review, reviewer: 'Isolated concurrent human', confirmedRevision: review.direction.revision });
    }));
    return context;
  } };
  const { report } = await verifyMechanismBase({ review, artifactDir, browser: concurrentApproval });
  assert.equal(report.status, 'fail');
  assert.match(report.results.find(row => row.id === 'post-run-integrity').detail, /G9_APPROVAL_CHANGED_DURING_VERIFICATION/);
});
