'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const { chromium } = require('playwright');
const { ContinuousPlanSchema, compileContinuousModel, compareContinuousValue } = require('../capture/continuous-model');
const { prepareContinuousSource, captureGsapContinuous } = require('../capture/continuous-gsap');
const { installContinuousReplay } = require('../capture/continuous-replay');
const { compileDnaIr } = require('../extractors/dna-ir-compiler');
const { writeDnaIrL1, loadCompilerContext } = require('../pipeline/compiler-context');
const { hashCanonical, canonicalize } = require('../shared/canonical-json');
const { hashBytes } = require('../pipeline/mechanism-base-compiler');
const { immutableWrite } = require('./mechanism-artifact');

async function verifyContinuousReplay({ browser, capture, model }) {
  if (!model?.tracks?.length) throw new Error('CONTINUOUS_REPLAY_TRACK_REQUIRED');
  if (model.id !== capture.id || model.tracks.length !== capture.outputs.length ||
      model.tracks.some((track, index) => track.id !== capture.outputs[index].id)) throw new Error('CONTINUOUS_REPLAY_TRACK_BINDING_INVALID');
  const context = await browser.newContext({ viewport: { width: 1200, height: 800 }, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  try {
    const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0}.target{width:320px;height:200px;transform-origin:0 0}</style>${model.tracks.map(track =>
      `<div class="target" data-continuous-id="${track.id}"></div>`).join('')}`;
    await page.setContent(html);
    // Serialize only the trusted value interpolator; model contains no executable reference code.
    await page.evaluate(`window.__replay = (${installContinuousReplay.toString()})(document.body, ${JSON.stringify(model)})`);
    const observed = [];
    for (const sample of capture.validation) {
      await page.evaluate(progress => window.__replay.seek(progress), sample.progress);
      const values = await page.evaluate(selectors => selectors.map(({ id, property }) => {
        const element = document.querySelector(`[data-continuous-id="${id}"]`);
        return getComputedStyle(element).getPropertyValue(property).trim();
      }), model.tracks.map(track => ({ id: track.id, property: track.property })));
      const comparisons = values.map((value, index) => compareContinuousValue(sample.values[index], value, model.tracks[index]));
      observed.push({ progress: sample.progress, phase: sample.phase, comparisons });
    }
    const errors = observed.flatMap((sample, index) => sample.comparisons.map((comparison, track) => ({
      sample: index, progress: sample.progress, phase: sample.phase, track: model.tracks[track].id, ...comparison
    })));
    return { status: errors.every(item => item.pass) ? 'pass' : 'fail', validationSamples: observed.length,
      holdSamples: observed.filter(item => item.phase === 'hold').length,
      forwardSamples: observed.filter(item => item.phase === 'forward').length,
      reverseSamples: observed.filter(item => item.phase === 'reverse').length,
      maxError: errors.some(item => item.maxError === null) ? null : Math.max(...errors.map(item => item.maxError)),
      failureSamples: [...new Set(errors.filter(item => !item.pass).map(item => item.sample))],
      failures: errors.filter(item => !item.pass).slice(0, 20) };
  } finally { await context.close(); }
}

async function runContinuousValidation({ plan: input, outputRoot, onProgress = () => {} }) {
  const plan = ContinuousPlanSchema.parse(input);
  fs.mkdirSync(outputRoot, { recursive: true });
  const runRoot = fs.mkdtempSync(path.join(path.resolve(outputRoot), 'run-'));
  immutableWrite(path.join(runRoot, 'validation-plan.json'), canonicalize(plan));
  const browser = await chromium.launch({ headless: true, timeout: 20000 });
  const runs = [];
  try {
    for (const scenario of plan.scenarios) for (const mechanism of plan.mechanisms) {
      onProgress({ scenario: scenario.id, mechanism: mechanism.id, status: 'running' });
      const started = performance.now();
      const context = await browser.newContext({ viewport: scenario.viewport, deviceScaleFactor: 1,
        reducedMotion: scenario.reducedMotion ? 'reduce' : 'no-preference', serviceWorkers: 'block' });
      const page = await context.newPage(), blocked = [], errors = [];
      page.setDefaultNavigationTimeout(25000);
      page.on('pageerror', error => errors.push({ code: 'page-error', message: error.message }));
      const sourceOrigin = new URL(plan.url).origin;
      await context.route('**/*', route => {
        const request = route.request(), mutation = !['GET', 'HEAD', 'OPTIONS'].includes(request.method());
        const crossNavigation = request.isNavigationRequest() && request.frame() === page.mainFrame() && new URL(request.url()).origin !== sourceOrigin;
        if (mutation || crossNavigation) { blocked.push({ url: request.url(), reason: mutation ? 'non-read-method' : 'cross-origin-navigation' }); return route.abort(); }
        return route.continue();
      });
      let capture, evidenceDirectory;
      try {
        const response = await page.goto(plan.url, { waitUntil: 'domcontentloaded' });
        if (!response?.ok()) throw new Error(`CONTINUOUS_SOURCE_HTTP:${response?.status()}`);
        await page.waitForTimeout(plan.settleMs);
        await prepareContinuousSource(page);
        capture = await captureGsapContinuous(page, mechanism);
        capture.source = { url: page.url(), title: await page.title(), htmlDigest: hashBytes(await response.body()),
          observedAt: new Date().toISOString(), viewport: scenario.viewport, reducedMotion: scenario.reducedMotion };
        evidenceDirectory = path.join(runRoot, scenario.id, mechanism.id);
        capture.blockedRequests = blocked;
        let model = compileContinuousModel(capture), verification, adaptiveRefinements = 0;
        while (true) {
          verification = await verifyContinuousReplay({ browser, capture, model });
          if (verification.status === 'pass' || adaptiveRefinements >= 4 || capture.knots.length >= 1025) break;
          const already = new Set(capture.grid);
          const promoted = verification.failureSamples.map(index => capture.validation[index])
            .filter(sample => sample && !already.has(sample.progress))
            .map(({ progress, values }) => ({ progress, values }));
          const unique = [...new Map(promoted.map(sample => [sample.progress, sample])).values()];
          if (!unique.length || capture.knots.length + unique.length > 1025) break;
          capture.knots = [...capture.knots, ...unique].sort((a, b) => a.progress - b.progress);
          capture.grid = capture.knots.map(knot => knot.progress);
          model = compileContinuousModel(capture); adaptiveRefinements++;
        }
        const directory = path.join(runRoot, scenario.id, mechanism.id); fs.mkdirSync(directory, { recursive: true });
        const dnaIr = compileDnaIr({ specimen: 'elyse-continuous-replay', name: mechanism.id,
          kineticIr: { runtimeObservations: { continuousReplay: capture }, captureGaps: capture.gaps } });
        const { l1Ref } = writeDnaIrL1(dnaIr, directory);
        const compilerContext = loadCompilerContext({ rootDir: directory, l1Ref });
        const retained = compilerContext.mechanismCapture.captures.find(source => source.id === 'kinetic')?.runtimeObservations?.continuousReplay;
        const retention = isDeepStrictEqual(retained, capture) ? 'pass' : 'fail';
        const modelDigest = hashCanonical(model), captureDigest = hashCanonical(capture);
        immutableWrite(path.join(directory, 'continuous-capture.json'), canonicalize(capture));
        immutableWrite(path.join(directory, 'continuous-model.json'), canonicalize(model));
        const result = { scenario: scenario.id, mechanism: mechanism.id, source: capture.source,
          status: verification.status === 'pass' && retention === 'pass' && !errors.length ? 'pass' : 'fail',
          callback: capture.producer.callback && { ...capture.producer.callback, measuredOutputs: capture.outputs.map(o => o.id) },
          easing: capture.easings.map(ease => ({ status: ease.status, maxInterpolationError: ease.maxInterpolationError,
            maxRepeatError: ease.maxRepeatError, bindings: ease.bindings })),
          samples: { knots: capture.knots.length, adaptiveRefinements, validation: verification.validationSamples, forward: verification.forwardSamples,
            reverse: verification.reverseSamples, hold: verification.holdSamples },
          replay: verification, retention, l1Ref, captureDigest, modelDigest,
          gaps: [...capture.gaps, ...capture.easings.filter(ease => ease.status !== 'qualified-in-sampled-domain').map(ease => ({ code: 'ease-unqualified' }))],
          errors, durationMs: Math.round(performance.now() - started), directory: path.relative(runRoot, directory).replace(/\\/g, '/') };
        immutableWrite(path.join(directory, 'mechanism-report.json'), canonicalize(result));
        runs.push(result); onProgress({ scenario: scenario.id, mechanism: mechanism.id, status: result.status, durationMs: result.durationMs });
      } catch (error) {
        let partialCapture;
        if (capture) {
          evidenceDirectory ??= path.join(runRoot, scenario.id, mechanism.id);
          fs.mkdirSync(evidenceDirectory, { recursive: true });
          immutableWrite(path.join(evidenceDirectory, 'partial-source-capture.json'), canonicalize(capture));
          partialCapture = { path: path.relative(runRoot, path.join(evidenceDirectory, 'partial-source-capture.json')).replace(/\\/g, '/'),
            digest: hashCanonical(capture) };
        }
        runs.push({ scenario: scenario.id, mechanism: mechanism.id, status: 'fail', retention: 'unverified',
          errors: [...errors, { code: error.message.split(':')[0], message: error.message.split('\n')[0] }],
          ...(partialCapture ? { partialCapture } : {}), durationMs: Math.round(performance.now() - started) });
        onProgress({ scenario: scenario.id, mechanism: mechanism.id, status: 'fail' });
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
  const payload = { schemaVersion: '1.0.0', kind: 'continuous-replay-report', browser: { name: 'Chromium', version: browser.version(), headless: true },
    status: runs.length === plan.scenarios.length * plan.mechanisms.length && runs.every(run => run.status === 'pass') ? 'pass' : 'fail',
    meaning: 'Observed source outputs, sampled original easing/callback behavior, replay outputs and DNA-IR/L1 retention. Adaptive knots are promoted from failed holdouts; finite declared domains only.',
    authorization: { status: 'blocked', approvalsCreated: 0, variantsGenerated: 0 }, runs,
    limitations: ['Callback closure effects outside declared outputs are unverified; function source is evidence only and is never executed by replay.',
      'Alpha-gradient tracks compare a 257-point one-dimensional alpha profile; RGB color changes and radial/conic gradients are unsupported.',
      'This run covers one 1200×800 desktop viewport with reduced motion off; native scroll physics and other states/breakpoints are not certified.',
      'Source response digest does not freeze remote scripts, stylesheets, fonts or media.', 'No G9/G10, client direction approval or full-site fidelity claim is produced.'] };
  const report = { ...payload, digest: hashCanonical(payload) };
  immutableWrite(path.join(runRoot, 'continuous-replay-report.json'), canonicalize(report));
  immutableWrite(path.join(runRoot, 'CONTINUOUS_REPLAY_BRIEF.md'), [
    '# Continuous replay observation', '', `Status: ${report.status}. Source measurement and declarative replay only.`,
    `Digest: ${report.digest}`, '', ...runs.map(run => `- ${run.scenario}/${run.mechanism}: ${run.status}; ${run.samples?.validation ?? 0} holdout samples; DNA-IR ${run.retention} (${run.directory}/${run.l1Ref?.path ?? 'unavailable'}); ${run.gaps?.length ?? 0} explicit gaps.`),
    '', 'No G9, approval or variants were created. Callback closure effects outside measured outputs remain unverified.', ''
  ].join('\n'));
  return { report, reportPath: path.join(runRoot, 'continuous-replay-report.json') };
}
module.exports = { runContinuousValidation, verifyContinuousReplay };
