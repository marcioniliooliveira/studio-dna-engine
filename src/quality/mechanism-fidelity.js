'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const { createVerificationPlan, pointer } = require('./mechanism-fidelity-plan');
const { loadMechanismArtifact, serveArtifact, immutableWrite } = require('./mechanism-artifact');
const { observe, act } = require('./mechanism-observer');
const { hashCanonical, canonicalize } = require('../shared/canonical-json');
const { FidelityReportSchema, ObservationSchema } = require('../../icm/_core/mechanism-fidelity');
const { hashBytes, safePath } = require('../pipeline/mechanism-base-compiler');

const GATES = ['G4', 'G5', 'G6', 'G7', 'G8'];
function evaluatorDigest() {
  return hashCanonical([__filename, require.resolve('./mechanism-observer'), require.resolve('./mechanism-fidelity-plan'),
    require.resolve('./mechanism-artifact'), require.resolve('../../icm/_core/mechanism-fidelity'), require.resolve('../constraints/contrast'),
    require.resolve('../design/mechanism-art-direction'), require.resolve('../pipeline/compiler-context'),
    require.resolve('./mechanism-readiness'), require.resolve('./g9-store'),
    require.resolve('../design/mechanism-variation'), require.resolve('../../icm/_core/mechanism-variation'),
    require.resolve('playwright-core/package.json'), path.join(path.dirname(require.resolve('playwright-core/package.json')), 'browsers.json')]
    .map(filename => ({ file: path.basename(filename), digest: hashBytes(fs.readFileSync(filename)) }))
    .concat([{ runtime: process.versions.node, platform: process.platform, arch: process.arch }]));
}
function result(input) {
  return { gate: 'G4', id: 'unknown', rule: null, scenarioId: null, stepId: null, status: 'fail', expected: null, actual: null,
    error: null, tolerance: 0, unit: 'identity', target: null, pseudo: null, detail: 'Evaluation failed.', evidence: 'verifier', likelyLossStage: null, ...input };
}
function compare(expected, actual, tolerance) {
  if (typeof expected === 'number' && typeof actual === 'number') {
    const error = Math.abs(expected - actual);
    return { status: error <= tolerance + 1e-9 ? 'pass' : 'fail', error };
  }
  return { status: isDeepStrictEqual(expected, actual) ? 'pass' : 'fail', error: null };
}

function summarizeEvidence(rows) {
  if (!rows.length || rows.every(row => row.status === 'not-evaluated')) return 'not-evaluated';
  if (rows.every(row => row.status === 'pass' || row.status === 'not-applicable')) return 'pass';
  return rows.some(row => row.status === 'fail') ? 'fail' : 'insufficient-evidence';
}
function buildMechanismCoverage(contracts, plan, results) {
  return contracts.mechanisms.map(mechanism => {
    const obligations = plan.obligations.filter(item => item.mechanismId === mechanism.id);
    const rules = new Set(obligations.map(item => item.rule));
    const consumerRows = obligations.map(item => results.find(row => row.id === `consumption:${item.id}`)).filter(Boolean);
    const applicationRows = obligations.map(item => results.find(row => row.id === `target:${item.id}`)).filter(Boolean);
    const probes = plan.descriptor?.probes.filter(probe => rules.has(probe.rule)) ?? [];
    const requiredSamples = probes.flatMap(probe => probe.samples.map(sample => ({ probe, sample })));
    const sampleRows = requiredSamples.map(({ probe, sample }) => results.find(row => row.id === `${probe.id}@${sample.scenarioId}/${sample.stepId}`)).filter(Boolean);
    const evidenceRows = [...consumerRows, ...applicationRows, ...sampleRows];
    return { id: mechanism.id, role: mechanism.role, facets: mechanism.facets, criticality: mechanism.criticality,
      contractQualification: structuredClone(mechanism.qualification), obligations: obligations.length,
      consumer: summarizeEvidence(consumerRows), application: summarizeEvidence(applicationRows), sampledReplay: summarizeEvidence(sampleRows),
      continuousReplay: 'not-evaluated',
      samples: { required: requiredSamples.length, measured: sampleRows.filter(row => row.status !== 'not-evaluated').length },
      scenarios: [...new Set(obligations.map(item => item.scenarioId))],
      gaps: evidenceRows.filter(row => !['pass', 'not-applicable'].includes(row.status)).map(row => row.id) };
  });
}

async function verifyMechanismBase({ review, artifactDir, reportDir, browser: suppliedBrowser }) {
  const started = performance.now(), rssBefore = process.memoryUsage().rss;
  let peakSampledRss = rssBefore;
  // Re-read trusted approval and immutable L1 for every evaluation; caller status is irrelevant.
  const plan = createVerificationPlan(review), rows = [], results = [], frameBytes = new Map();
  const reviewFrames = review.direction.brief.variationPolicy?.reviewFrames ?? [];
  const approvalAtStart = require('./g9-store').currentApproval({ ...review,
    receipt: require('../design/mechanism-art-direction').readMechanismApproval(review) });
  let artifact, artifactDigest = null;
  const environment = { observerVersion: 'chromium-dom-cdp/1.0.0', comparatorVersion: 'mechanism-comparison/1.0.0',
    platform: process.platform, locale: 'en-US', timezone: 'UTC', deviceScaleFactor: 1, headless: true,
    clock: 'CDP Animation playback rate 0 before navigation; native currentTime at approved samples; reduced motion observed without seeking; two rAFs after actions',
    evaluatorDigest: evaluatorDigest(), browserVersion: null, scenarios: [], reviewFrames: [] };
  const add = data => results.push(result(data));
  for (const gap of plan.gaps) add({ gate: gap.gate, id: gap.code, status: gap.status, detail: gap.detail, evidence: 'verification-plan.json' });
  try {
    artifact = loadMechanismArtifact(artifactDir); artifactDigest = artifact.manifest.digest;
    if (artifact.plan.digest !== plan.digest || !isDeepStrictEqual(artifact.manifest.authority, plan.authority)) throw new Error('FIDELITY_AUTHORITY_OR_PLAN_CHANGED');
    add({ id: 'provenance', status: 'pass', expected: plan.digest, actual: artifact.plan.digest, detail: 'Fresh L1, direction, proposal and trusted human receipt match the sealed plan.', evidence: 'artifact-manifest.json' });
  } catch (error) {
    add({ id: 'provenance', detail: error.message, status: 'fail', evidence: 'artifact-manifest.json', likelyLossStage: 'artifact-integrity' });
    return finish();
  }
  if (plan.gaps.length) return finish();
  const bindings = review.direction.brief.baseProgram?.bindings ?? [];
  for (const obligation of plan.obligations) {
    const entries = artifact.consumption.entries.filter(entry => entry.rule === obligation.rule);
    const binding = bindings.find(item => item.rule === obligation.rule);
    const valid = entries.length === 1 && binding && entries[0].sourcePointer === obligation.sourcePointer && entries[0].target === binding.target &&
      entries[0].pseudo === (binding.pseudo ?? null) && entries[0].consumer === `native-2d.${binding.consumer}` && entries[0].consumerVersion === artifact.manifest.compiler &&
      entries[0].valueDigest === hashCanonical(pointer(obligation.expected, binding.valuePointer ?? '')) && entries[0].scenarioIds.includes(obligation.scenarioId);
    add({ id: `consumption:${obligation.id}`, rule: obligation.rule, scenarioId: obligation.scenarioId,
      status: valid ? 'pass' : 'fail', expected: 1, actual: entries.length, target: binding?.target ?? null,
      detail: valid ? 'One declared consumer matches the approved binding; DOM application is evaluated separately.' : 'Missing, ambiguous or false compiler consumer.',
      evidence: 'mechanism-consumption.json', likelyLossStage: valid ? null : 'compiler-consumption' });
  }
  for (const entry of artifact.consumption.entries) if (!plan.obligations.some(item => item.rule === entry.rule)) add({ id: `unknown-consumer:${entry.rule}`, detail: 'Consumption entry has no approved obligation.' });
  if (results.some(item => item.status !== 'pass')) return finish();
  let browser, server;
  try {
    browser = suppliedBrowser ?? await require('playwright').chromium.launch({ headless: true, timeout: 20000 });
    environment.browserVersion = browser.version();
    server = await serveArtifact(artifact);
    for (const scenario of plan.scenarios.filter(item => plan.obligations.some(obligation => obligation.scenarioId === item.id))) {
      const execution = plan.descriptor.scenarios.find(item => item.id === scenario.id);
      const context = await browser.newContext({ viewport: scenario.viewport, deviceScaleFactor: 1, locale: 'en-US', timezoneId: 'UTC',
        reducedMotion: scenario.reducedMotion ? 'reduce' : 'no-preference', hasTouch: scenario.inputs.includes('touch'), isMobile: !scenario.hover, serviceWorkers: 'block' });
      const page = await context.newPage(), runtimeErrors = [], networkErrors = [];
      page.setDefaultTimeout(2500); page.setDefaultNavigationTimeout(10000);
      page.on('pageerror', error => runtimeErrors.push(error.message));
      page.on('console', message => { if (message.type() === 'error') runtimeErrors.push(message.text()); });
      page.on('requestfailed', request => networkErrors.push(`${request.url()}:${request.failure()?.errorText}`));
      page.on('response', response => { if (response.status() >= 400) networkErrors.push(`${response.status()}:${response.url()}`); });
      await context.route('**/*', route => new URL(route.request().url()).origin === server.origin ? route.continue() : route.abort('blockedbyclient'));
      try {
        const cdp = await context.newCDPSession(page);
        await cdp.send('Animation.enable');
        await cdp.send('Animation.setPlaybackRate', { playbackRate: 0 });
        await page.goto(`${server.origin}/${artifact.manifest.entry}`, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        const observedEnvironment = await page.evaluate(() => ({ viewport: { width: innerWidth, height: innerHeight }, dpr: devicePixelRatio,
          zoom: visualViewport?.scale ?? 1, touchPoints: navigator.maxTouchPoints,
          hover: matchMedia('(hover: hover)').matches, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
          fonts: [...document.fonts].map(font => ({ family: font.family, status: font.status, weight: font.weight, style: font.style })) }));
        environment.scenarios.push({ id: scenario.id, declared: scenario, observed: observedEnvironment });
        const environmentMatches = isDeepStrictEqual(observedEnvironment.viewport, scenario.viewport) && observedEnvironment.dpr === 1 && observedEnvironment.zoom === 1 &&
          Boolean(observedEnvironment.touchPoints) === scenario.inputs.includes('touch') && observedEnvironment.hover === scenario.hover &&
          observedEnvironment.reducedMotion === scenario.reducedMotion && observedEnvironment.fonts.every(font => font.status === 'loaded');
        add({ gate: 'G8', id: `environment:${scenario.id}`, scenarioId: scenario.id, status: environmentMatches ? 'pass' : 'fail', expected: scenario, actual: observedEnvironment,
          detail: 'Viewport and input preferences observed in Chromium.', evidence: 'mechanism-observations.json' });
        for (const obligation of plan.obligations.filter(item => item.scenarioId === scenario.id)) {
          const entry = artifact.consumption.entries.find(item => item.rule === obligation.rule);
          let actual = await page.locator(entry.target).count();
          if (actual === 1 && entry.pseudo) {
            const content = await page.locator(entry.target).evaluate((element, pseudo) => getComputedStyle(element, pseudo).content, entry.pseudo);
            if (['none', 'normal'].includes(content)) actual = 0;
          }
          add({ id: `target:${obligation.id}`, rule: obligation.rule, scenarioId: scenario.id, target: entry.target, pseudo: entry.pseudo,
            expected: 1, actual, status: actual === 1 ? 'pass' : 'fail', detail: 'Compiler target resolved in the actual DOM.', evidence: 'DOM cardinality', likelyLossStage: actual === 1 ? null : 'compiler-structure' });
        }
        await inspectContent(page, scenario.id);
        for (const step of execution.steps) {
          peakSampledRss = Math.max(peakSampledRss, process.memoryUsage().rss);
          let actionError = null;
          try { for (const action of step.actions) await act(page, action, scenario); }
          catch (error) { actionError = error.message; }
          if (actionError) add({ gate: 'G8', id: `action:${scenario.id}/${step.id}`, scenarioId: scenario.id, stepId: step.id,
            status: 'insufficient-evidence', detail: actionError, evidence: 'Playwright action trace', likelyLossStage: 'runtime-interaction' });
          const probes = plan.descriptor.probes.filter(probe => probe.samples.some(sample => sample.scenarioId === scenario.id && sample.stepId === step.id));
          for (const probe of probes) {
            const obligation = plan.obligations.find(item => item.rule === probe.rule && item.scenarioId === scenario.id);
            for (const sample of probe.samples.filter(item => item.scenarioId === scenario.id && item.stepId === step.id)) {
              const expected = pointer(obligation.expected, sample.expectedPointer);
              const tolerance = ['style', 'rect', 'contrast'].includes(probe.kind) ? obligation.tolerance : 0;
              const base = { id: `${probe.id}@${scenario.id}/${step.id}`, gate: obligation.gate, rule: obligation.rule, scenarioId: scenario.id, stepId: step.id,
                target: probe.target, pseudo: probe.pseudo ?? null, expected, tolerance, unit: probe.unit,
                evidence: 'mechanism-observations.json', detail: 'Measured independently in the rendered immutable artifact.' };
              try {
                if (actionError) throw new Error(`PRECONDITION_FAILED:${actionError}`);
                const observation = await observe(page, probe, cdp);
                rows.push({ id: base.id, sourcePointer: obligation.sourcePointer, checkId: obligation.checkId, origin: obligation.origin,
                  driver: obligation.driver, actions: step.actions, observation, target: probe.target, unit: probe.unit, sourceUnit: obligation.unit, scenarioId: scenario.id, stepId: step.id });
                const comparison = compare(expected, observation.value, tolerance);
                if (probe.kind === 'font' && observation.details.fonts.some(font => !font.isCustomFont)) {
                  add({ ...base, actual: observation.value, status: 'insufficient-evidence', detail: 'The used platform font is not pinned by an artifact resource.', likelyLossStage: 'font-resource' });
                  continue;
                }
                add({ ...base, actual: observation.value, ...comparison, likelyLossStage: comparison.status === 'pass' ? null : 'render-or-runtime (inferred)' });
              } catch (error) { add({ ...base, status: 'insufficient-evidence', detail: error.message, likelyLossStage: 'observation' }); }
            }
          }
          for (const frame of reviewFrames.filter(item => item.scenarioId === scenario.id && item.stepId === step.id)) {
            try {
              if (actionError) throw new Error(`FRAME_PRECONDITION_FAILED:${actionError}`);
              const bytes = await page.screenshot({ animations: 'allow', caret: 'initial', fullPage: false, timeout: 5000 });
              const filename = `frames/${frame.id}.png`;
              frameBytes.set(filename, bytes);
              environment.reviewFrames.push({ ...frame, path: filename, digest: hashBytes(bytes), bytes: bytes.length });
            } catch (error) {
              add({ gate: 'G8', id: `frame:${frame.id}`, scenarioId: scenario.id, stepId: step.id,
                status: 'insufficient-evidence', detail: error.message, evidence: 'Chromium screenshot' });
            }
          }
        }
        // Cleanup is exercised on the same document, after the contracted measurements.
        await page.evaluate(() => dispatchEvent(new PageTransitionEvent('pagehide')));
        const remaining = await page.evaluate(() => document.getAnimations().length);
        add({ gate: 'G8', id: `cleanup:${scenario.id}`, scenarioId: scenario.id, expected: 0, actual: remaining,
          status: remaining === 0 ? 'pass' : 'fail', detail: 'Native animations released at pagehide.', evidence: 'document.getAnimations()' });
      } catch (error) {
        add({ gate: 'G8', id: `scenario:${scenario.id}`, scenarioId: scenario.id, status: 'insufficient-evidence', detail: error.message, evidence: 'Chromium execution' });
      } finally {
        add({ gate: 'G8', id: `runtime:${scenario.id}`, scenarioId: scenario.id, expected: [], actual: [...runtimeErrors, ...networkErrors],
          status: runtimeErrors.length || networkErrors.length ? 'fail' : 'pass', detail: 'Console, page errors and resource requests.', evidence: 'Chromium events' });
        await context.close();
      }
    }
  } catch (error) {
    add({ gate: 'G8', id: 'browser-execution', status: 'insufficient-evidence', detail: error.message, evidence: 'Chromium launcher' });
  } finally {
    if (!suppliedBrowser) await browser?.close();
    await server?.close();
  }
  // Every sample is an obligation, including samples skipped after a scenario crash.
  for (const probe of plan.descriptor.probes) for (const sample of probe.samples) {
    const id = `${probe.id}@${sample.scenarioId}/${sample.stepId}`;
    if (!results.some(item => item.id === id)) add({ id, rule: probe.rule, gate: plan.obligations.find(item => item.rule === probe.rule)?.gate ?? 'G4',
      scenarioId: sample.scenarioId, stepId: sample.stepId, status: 'not-evaluated', detail: 'Required sample was not executed.', evidence: 'verification-plan.json' });
  }
  try {
    const after = loadMechanismArtifact(artifactDir);
    if (after.manifest.digest !== artifactDigest) throw new Error('FIDELITY_ARTIFACT_CHANGED_DURING_EVALUATION');
    if (createVerificationPlan(review).digest !== plan.digest) throw new Error('FIDELITY_INPUT_CHANGED_DURING_EVALUATION');
    const current = require('./g9-store').currentApproval({ ...review,
      receipt: require('../design/mechanism-art-direction').readMechanismApproval(review) });
    if (current.epoch !== approvalAtStart.epoch) throw new Error('G9_APPROVAL_CHANGED_DURING_VERIFICATION');
    add({ id: 'post-run-integrity', status: 'pass', expected: artifactDigest, actual: after.manifest.digest,
      detail: 'Artifact dependencies and trusted inputs are unchanged after evaluation.', evidence: 'artifact-manifest.json + fresh authorization' });
  } catch (error) { add({ id: 'post-run-integrity', detail: error.message, evidence: 'post-run digest check', likelyLossStage: 'artifact-integrity' }); }
  return finish();

  async function inspectContent(page, scenarioId) {
    for (const role of review.direction.contentMap) {
      const nodes = review.direction.brief.baseProgram.nodes.filter(node => node.slot === role.targetSlot);
      const expected = role.items.map(item => item.value), actual = [];
      let error = null;
      try {
        if (nodes.length !== role.items.length) throw new Error('CONTENT_CONSUMER_CARDINALITY');
        for (const node of nodes) {
          if (await page.locator(`#${node.id}`).count() !== 1) throw new Error('CONTENT_DOM_CARDINALITY');
          if (role.kind === 'text') actual.push(await page.locator(`#${node.id}`).textContent());
          else if (role.kind === 'image') actual.push(await page.locator(`#${node.id}`).evaluate(element => ({ assetId: element.getAttribute('data-asset-id'), src: element.getAttribute('src') })));
          else throw new Error(`CONTENT_OBSERVER_UNSUPPORTED:${role.kind}`);
        }
        if (role.kind === 'image' && role.reusePolicy === 'forbid') {
          for (const item of role.items) if (await page.locator(`[data-asset-id="${item.value.assetId.replace(/["\\]/g, '\\$&')}"]`).count() !== 1) throw new Error('CONTENT_ASSET_DUPLICATED');
        }
      } catch (cause) { error = cause.message; }
      add({ gate: 'G5', id: `content:${role.id}@${scenarioId}`, scenarioId, expected, actual,
        status: error || !isDeepStrictEqual(expected, actual) ? 'fail' : 'pass', detail: error ?? 'Full content and asset identities match the approved content map.',
        evidence: 'actual DOM textContent/src/data-asset-id', likelyLossStage: error || !isDeepStrictEqual(expected, actual) ? 'content-mapping' : null });
    }
  }

  function finish() {
    for (const frame of reviewFrames) if (!environment.reviewFrames.some(item => item.id === frame.id)) add({ gate: 'G8',
      id: `frame-missing:${frame.id}`, scenarioId: frame.scenarioId, stepId: frame.stepId,
      status: 'not-evaluated', detail: 'Approved perceptual evidence frame was not captured.', evidence: 'variationPolicy.reviewFrames' });
    environment.measurements = { durationMs: Math.round(performance.now() - started), rssBefore, rssAfter: process.memoryUsage().rss,
      peakSampledRss, memoryScope: 'Verifier Node process only; Chromium aggregate RSS was not measured.' };
    const observations = ObservationSchema.parse({ schemaVersion: '1.0.0', kind: 'mechanism-observations', artifactDigest, planDigest: plan.digest, environment, rows });
    const gates = Object.fromEntries(GATES.map(gate => {
      const checks = results.filter(item => item.gate === gate);
      return [gate, !checks.length ? 'not-evaluated' : checks.every(item => item.status === 'pass' || item.status === 'not-applicable') ? 'pass' : 'fail'];
    }));
    const payload = { schemaVersion: '1.0.0', kind: 'mechanism-fidelity', authority: plan.authority, artifactDigest, planDigest: plan.digest,
      observationsDigest: hashCanonical(observations), status: Object.values(gates).every(status => status === 'pass') ? 'pass' : 'fail', environment,
      results, gates, coverage: { requiredObligations: plan.obligations.length, requiredSamples: plan.descriptor?.probes.reduce((sum, probe) => sum + probe.samples.length, 0) ?? 0,
        measuredSamples: rows.length, sourceCaptureStatus: review.compilerContext.captureStatus ?? null, exclusions: plan.exclusions, firstFailure: results.find(item => !['pass', 'not-applicable'].includes(item.status))?.id ?? null,
        mechanisms: buildMechanismCoverage(review.compilerContext.mechanismContracts, plan, results),
        maxErrorByUnit: Object.fromEntries([...new Set(results.filter(item => item.error !== null).map(item => item.unit))].map(unit => [unit, Math.max(...results.filter(item => item.unit === unit && item.error !== null).map(item => item.error))])) },
      limitations: ['Observed discrete contract samples; no claim of continuous-domain or universal website fidelity.',
        'Native HTML/CSS 2D consumers only. Unsupported frames, shadow roots, WebGL, audio and subjective checks remain blocking.',
        'This report verifies only the identified artifact. G9 readiness and human selection are separate, current decisions.'] };
    const report = FidelityReportSchema.parse({ ...payload, digest: hashCanonical(payload) });
    if (report.status === 'pass' && !suppliedBrowser) {
      const authority = require('./g9-store');
      const receipt = require('../design/mechanism-art-direction').readMechanismApproval(review);
      const active = authority.currentApproval({ ...review, receipt });
      if (active.epoch !== approvalAtStart.epoch) throw new Error('G9_APPROVAL_CHANGED_DURING_VERIFICATION');
      authority.writeSigned(review.dataDir, authority.scopePath(review.dataDir, review.direction.clientScope, 'evaluations', `${report.digest.slice(7)}.json`),
        { kind: 'browser-fidelity-attestation', reportDigest: report.digest, artifactDigest: report.artifactDigest,
          observationsDigest: report.observationsDigest, approvalEpoch: active.epoch, evaluatorDigest: report.environment.evaluatorDigest });
    }
    if (reportDir) {
      const destination = path.join(reportDir, report.digest.slice(7));
      for (const [name, bytes] of frameBytes) immutableWrite(safePath(destination, name), bytes);
      immutableWrite(path.join(destination, 'mechanism-fidelity.json'), canonicalize(report));
      immutableWrite(path.join(destination, 'mechanism-observations.json'), canonicalize(observations));
      immutableWrite(path.join(destination, 'mechanism-fidelity.md'), renderFidelityReport(report));
      immutableWrite(path.join(destination, 'verification-plan.json'), canonicalize(plan));
      const l1Path = path.resolve(review.compilerContext.rootDir, plan.authority.source.path).replace(/\\/g, '/');
      const brief = `# Base verification L0\n\nL1: [versioned DNA-IR](<${l1Path}>)\n${plan.authority.source.digest}\nDirection: ${plan.authority.revision}\nHuman receipt: ${plan.authority.receiptHash}\nArtifact: ${artifactDigest}\nStatus: ${report.status}\nReport: [G4–G8](mechanism-fidelity.json)\nReport digest: ${report.digest}\nFirst failure: ${report.coverage.firstFailure ?? 'none in measured domain'}\nVariant choice: pending human decision; a current G9 is required separately.\n`;
      immutableWrite(path.join(destination, 'verification-brief.md'), brief);
      return { report, observations, reportPath: path.join(destination, 'mechanism-fidelity.json') };
    }
    return { report, observations };
  }
}

function readCurrentFidelity({ review, artifactDir, reportPath }) {
  const report = FidelityReportSchema.parse(JSON.parse(fs.readFileSync(reportPath, 'utf8')));
  const { digest, ...payload } = report;
  if (hashCanonical(payload) !== digest) throw new Error('FIDELITY_REPORT_DIGEST_MISMATCH');
  const observations = ObservationSchema.parse(JSON.parse(fs.readFileSync(path.join(path.dirname(reportPath), 'mechanism-observations.json'), 'utf8')));
  const plan = createVerificationPlan(review), artifact = loadMechanismArtifact(artifactDir);
  if (hashCanonical(observations) !== report.observationsDigest || report.planDigest !== plan.digest || artifact.plan.digest !== plan.digest ||
    report.artifactDigest !== artifact.manifest.digest || !isDeepStrictEqual(report.authority, plan.authority) || report.environment.evaluatorDigest !== evaluatorDigest()) throw new Error('FIDELITY_EVALUATION_STALE');
  const expectedFrames = review.direction.brief.variationPolicy?.reviewFrames ?? [];
  const frames = report.environment.reviewFrames ?? [];
  if (new Set(frames.map(frame => frame.id)).size !== frames.length || frames.some(frame =>
    !expectedFrames.some(expected => expected.id === frame.id && expected.scenarioId === frame.scenarioId && expected.stepId === frame.stepId)) ||
    report.status === 'pass' && frames.length !== expectedFrames.length) throw new Error('FIDELITY_FRAME_COVERAGE_CHANGED');
  for (const frame of frames) {
    const filename = safePath(path.dirname(reportPath), frame.path);
    const real = fs.realpathSync(filename), relative = path.relative(fs.realpathSync(path.dirname(reportPath)), real);
    if (relative.startsWith('..') || path.isAbsolute(relative) || fs.lstatSync(filename).isSymbolicLink()) throw new Error('FIDELITY_FRAME_PATH_OUTSIDE_ROOT');
    const bytes = fs.readFileSync(real);
    if (bytes.length !== frame.bytes || hashBytes(bytes) !== frame.digest) throw new Error('FIDELITY_FRAME_CHANGED');
  }
  return report;
}

function renderFidelityReport(report) {
  const lines = ['# Mechanism fidelity', '', `Status: ${report.status}`, `Artifact: ${report.artifactDigest}`, `L1: ${report.authority.source.digest}`,
    `Direction: ${report.authority.revision}`, `Human receipt: ${report.authority.receiptHash}`, '', '| Gate | Status |', '| --- | --- |',
    ...Object.entries(report.gates).map(([gate, status]) => `| ${gate} | ${status} |`), '', '## Scenarios', ''];
  for (const scenario of [...new Set(report.results.map(item => item.scenarioId).filter(Boolean))]) {
    const rows = report.results.filter(item => item.scenarioId === scenario), failed = rows.filter(item => item.status !== 'pass');
    lines.push(`- ${scenario}: ${rows.length - failed.length}/${rows.length} checks pass; first failure: ${failed[0]?.id ?? 'none'}.`);
  }
  lines.push('', '## Divergences and missing evidence', '');
  for (const row of report.results.filter(item => item.status !== 'pass')) lines.push(`- ${row.gate} ${row.id}: ${row.status}; ${row.detail}; expected=${JSON.stringify(row.expected)}; actual=${JSON.stringify(row.actual)}; error=${row.error ?? 'n/a'} ${row.unit}.`);
  lines.push('', `Maximum error by unit: ${JSON.stringify(report.coverage.maxErrorByUnit)}`, '', '## Limits', '', ...report.limitations.map(text => `- ${text}`), '');
  return lines.join('\n');
}

module.exports = { verifyMechanismBase, readCurrentFidelity, renderFidelityReport, compare, buildMechanismCoverage };
