'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const { ReferenceValidationPlanSchema } = require('../../icm/_core/reference-validation');
const { MechanismCapture } = require('../capture/mechanism-discovery');
const { KineticTimelineInterceptor } = require('../cdp/kinetic-timeline-interceptor');
const { compileDnaIr } = require('../extractors/dna-ir-compiler');
const { compileAndWriteIngestionBrief } = require('../extractors/ingestion-brief');
const { writeDnaIrL1, loadCompilerContext } = require('../pipeline/compiler-context');
const { writeMechanismDirection, inspectMechanismDirection } = require('../design/mechanism-art-direction');
const { hashCanonical, canonicalize } = require('../shared/canonical-json');
const { hashBytes, safePath } = require('../pipeline/mechanism-base-compiler');
const { immutableWrite } = require('./mechanism-artifact');

function compareRetention(expected, actual, pointer = '') {
  if (isDeepStrictEqual(expected, actual)) return [];
  if (expected && actual && typeof expected === 'object' && typeof actual === 'object' && Array.isArray(expected) === Array.isArray(actual)) {
    return [...new Set([...Object.keys(expected), ...Object.keys(actual)])].flatMap(key => compareRetention(expected[key], actual[key], `${pointer}/${key.replace(/~/g, '~0').replace(/\//g, '~1')}`));
  }
  return [{ pointer: pointer || '/', expected: expected ?? null, actual: actual ?? null }];
}

// Independent live observations resolve the user's selectors against the collector's DOM identities.
async function readProbe(page, probe, snapshot) {
  return page.evaluate(({ probe, nodes }) => {
    const targets = document.querySelectorAll(probe.target);
    if (targets.length !== 1) return { status: 'missing', count: targets.length };
    const target = targets[0], style = getComputedStyle(target);
    const captured = nodes.find(node => !node.rootPath.length && document.querySelector(node.selector) === target);
    const name = value => value.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    let value;
    if (probe.kind === 'structure') value = { tag: target.localName, childCount: target.children.length };
    if (probe.kind === 'typography') value = Object.fromEntries(['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing'].map(key => [key, style[key]]));
    if (probe.kind === 'style') value = style.getPropertyValue(probe.property).trim();
    if (probe.kind === 'attribute') value = target.getAttribute(probe.property);
    if (probe.kind === 'media') value = { tag: target.localName, source: target.currentSrc || target.getAttribute('src'), objectFit: style.objectFit, objectPosition: style.objectPosition, aspectRatio: style.aspectRatio };
    return { status: 'observed', targetKey: captured?.key ?? null, value, propertyKey: name(probe.property ?? '') };
  }, { probe, nodes: snapshot?.nodes ?? [] });
}
function capturedValue(probe, observation, snapshot) {
  const node = snapshot?.nodes.find(node => node.key === observation.targetKey);
  if (!node) return undefined;
  if (probe.kind === 'structure') return { tag: node.tag, childCount: node.childCount };
  if (probe.kind === 'typography') {
    const type = snapshot.typography.find(item => item.targetKey === node.key);
    return type && Object.fromEntries(Object.keys(observation.value).map(key => [key, type[key]]));
  }
  if (probe.kind === 'style') return node.styles[observation.propertyKey] ?? node.layout[observation.propertyKey] ?? node.motion[observation.propertyKey] ?? node.surface?.[observation.propertyKey] ?? node.customProperties[probe.property];
  if (probe.kind === 'attribute') return node.state[probe.property] ?? null;
  if (probe.kind === 'media') return node.media && { tag: node.tag, ...Object.fromEntries(Object.keys(observation.value).filter(key => key !== 'tag').map(key => [key, node.media[key]])) };
}
function compareValue(expected, actual, tolerance) {
  if (isDeepStrictEqual(expected, actual)) return { status: 'pass', error: 0 };
  const matrix = value => {
    const match = typeof value === 'string' && /^(matrix|matrix3d)\(([^)]+)\)$/.exec(value);
    if (!match) return null;
    const values = match[2].split(',').map(Number);
    return values.length === (match[1] === 'matrix' ? 6 : 16) && values.every(Number.isFinite) ? values : null;
  };
  const a = matrix(expected), b = matrix(actual);
  if (a && b && a.length === b.length) {
    const translation = a.length === 6 ? [4, 5] : [12, 13, 14];
    // Pixel tolerance applies only to translation; rotation, scale and perspective stay exact.
    if (a.some((value, index) => !translation.includes(index) && value !== b[index])) return { status: 'fail', error: null };
    const error = Math.max(...translation.map(index => Math.abs(a[index] - b[index])));
    return { status: error <= tolerance ? 'pass' : 'fail', error };
  }
  if (typeof expected === 'string' && typeof actual === 'string' && /^-?[\d.]+px$/.test(expected) && /^-?[\d.]+px$/.test(actual)) {
    const error = Math.abs(parseFloat(expected) - parseFloat(actual));
    return { status: error <= tolerance ? 'pass' : 'fail', error };
  }
  return { status: 'fail', error: null };
}
async function act(page, action) {
  if (action.type === 'key') return page.keyboard.press(action.key);
  if (action.type === 'scroll') return page.evaluate(({ target, fraction }) => {
    const element = target === 'document' ? document.scrollingElement : document.querySelector(target);
    if (!element) throw new Error('REFERENCE_SCROLL_TARGET_MISSING');
    element.scrollTo({ top: (element.scrollHeight - element.clientHeight) * fraction, behavior: 'instant' });
  }, action);
  const target = page.locator(action.target);
  if (action.type === 'into-view') return target.scrollIntoViewIfNeeded();
  await target[action.type]();
}
function matchesCurrentSourceEvidence(reference, scenario, probe, source) {
  if (!probe.mechanismId || !probe.checkId) return null;
  const mechanism = reference.mechanismContracts?.mechanisms.find(item => item.id === probe.mechanismId);
  const evidenceById = new Map((reference.mechanismContracts?.evidence ?? []).map(item => [item.id, item]));
  return mechanism?.qualification.evidenceIds.some(id => {
    const evidence = evidenceById.get(id);
    return evidence?.scenarioId === scenario.id && evidence.sourceUri === source.url && evidence.sourceRevision === source.revision;
  }) ?? false;
}
function persistScenario({ root, reference, scenario, raw, probes }) {
  const directory = path.join(root, reference.slug, scenario.id);
  const kineticIr = { ...raw.kinetic, mechanismCapture: raw.capture,
    runtimeObservations: { ...(raw.kinetic.runtimeObservations ?? {}), referenceValidation: { source: raw.source, probes, errors: raw.errors } } };
  const dnaIr = compileDnaIr({ specimen: reference.slug, name: reference.slug, tokens: {}, kineticIr,
    ...(reference.mechanismContracts ? { mechanismContracts: reference.mechanismContracts } : {}),
    provenance: { sourceUrl: reference.sourceUrl, validationScenario: scenario.id, sourceRevision: raw.source.revision } });
  const { l1Ref } = writeDnaIrL1(dnaIr, directory), context = loadCompilerContext({ rootDir: directory, l1Ref });
  const sourceCapture = { schemaVersion: '1.0.0', captures: [{ id: 'kinetic', report: raw.capture, runtimeObservations: kineticIr.runtimeObservations,
    ...(kineticIr.captureGaps !== undefined ? { captureGaps: kineticIr.captureGaps } : {}) }] };
  const losses = compareRetention(sourceCapture, context.mechanismCapture);
  const contractLosses = reference.mechanismContracts ? compareRetention(reference.mechanismContracts, context.mechanismContracts) : [];
  const written = writeMechanismDirection({ rootDir: directory, compilerContext: context, clientScope: `validation-${reference.slug}`,
    brief: { objective: 'Qualify current reference mechanisms; no destination or artistic choice is approved by this observation.' },
    thesis: 'Pending source qualification and scoped human direction.' });
  const direction = written.direction, readiness = inspectMechanismDirection({ direction, compilerContext: context });
  compileAndWriteIngestionBrief({ dnaIr, l1Ref, artDirectionRef: written.ref,
    objective: 'Measure this reference scenario and capture/L1 retention. G9 blocked; no variants authorized.',
    priorities: ['Retain source observations and their limits', 'Qualify missing mechanism contracts before derivation'],
    hardConstraints: ['Immutable reference evidence; pending human destination direction', 'Passing probes are scoped samples, not complete replay certification'],
    keep: ['Observed structure, typography, dynamics and explicit gaps'], transform: ['Pending qualified contracts and human approval'],
    kill: ['No source mechanism removal authorized'], doneWhen: ['All planned probes and capture/L1 comparisons are measured; unresolved domains remain explicit']
  }, path.join(directory, 'INGESTION_BRIEF.md'));
  immutableWrite(path.join(directory, 'capture.json'), canonicalize(raw));
  immutableWrite(path.join(directory, 'probe-observations.json'), canonicalize(probes));
  return { directory: path.relative(root, directory).replace(/\\/g, '/'), l1Ref, directionRef: written.ref,
    retention: { status: losses.length || contractLosses.length ? 'fail' : 'pass', losses,
      ...(reference.mechanismContracts ? { contractRetention: { status: contractLosses.length ? 'fail' : 'pass', losses: contractLosses,
        sourceDigest: hashCanonical(reference.mechanismContracts), storedDigest: hashCanonical(context.mechanismContracts) } } : {}),
      sourceDigest: hashCanonical(sourceCapture), storedDigest: hashCanonical(context.mechanismCapture) },
    sourceGaps: raw.capture.gaps, direction: { status: direction.status, revision: direction.revision,
      pending: readiness.pending, reviewable: readiness.status === 'reviewable' },
    readiness: { status: 'blocked', reason: 'REFERENCE_OBSERVATION_IS_NOT_AN_APPROVED_DESTINATION_OR_VERIFIED_BASE' } };
}
async function captureScenario(browser, reference, scenario, budgets, root) {
  const started = performance.now(), errors = [], blocked = [], probes = [];
  const context = await browser.newContext({ viewport: scenario.viewport, deviceScaleFactor: 1, hasTouch: scenario.touch,
    isMobile: scenario.touch, reducedMotion: scenario.reducedMotion ? 'reduce' : 'no-preference', locale: 'en-US', timezoneId: 'UTC', serviceWorkers: 'block' });
  const page = await context.newPage(), interceptor = new KineticTimelineInterceptor();
  const discovery = new MechanismCapture({ maxNodes: budgets.maxNodes, maxRules: budgets.maxRules, maxTextRects: budgets.maxTextRects,
    maxSnapshots: budgets.maxSnapshots, maxResponsiveProbes: 0, fontWaitMs: 1000 });
  page.setDefaultTimeout(budgets.actionMs); page.setDefaultNavigationTimeout(budgets.navigationMs);
  const timer = setTimeout(() => context.close().catch(() => {}), budgets.scenarioMs);
  page.on('pageerror', error => errors.push({ stage: 'runtime', message: error.message }));
  const allowedNavigation = new URL(reference.sourceUrl);
  await context.route('**/*', route => {
    const request = route.request();
    const mutation = !['GET', 'HEAD', 'OPTIONS'].includes(request.method());
    const changedNavigation = request.isNavigationRequest() && request.frame() === page.mainFrame() &&
      new URL(request.url()).origin !== allowedNavigation.origin;
    if (mutation || changedNavigation || budgets.blockMedia && request.resourceType() === 'media') {
      blocked.push({ type: request.resourceType(), reason: mutation ? 'non-read-method' : changedNavigation ? 'cross-origin-navigation' : 'media-budget' });
      return route.abort();
    }
    return route.continue();
  });
  let source = { url: reference.sourceUrl, revision: hashBytes('unavailable'), observedAt: new Date().toISOString() }, kinetic = {};
  try {
    await interceptor.attach(page);
    const response = await page.goto(reference.sourceUrl, { waitUntil: 'domcontentloaded' });
    if (!response?.ok()) throw new Error(`REFERENCE_HTTP_STATUS:${response?.status()}`);
    source = { url: page.url(), revision: hashBytes(await response.body()), observedAt: new Date().toISOString(), title: await page.title() };
    for (const step of scenario.steps) {
      let actionError = null;
      try { for (const action of step.actions) await act(page, action); if (step.settleMs) await page.waitForTimeout(step.settleMs); }
      catch (error) { actionError = error.message.split('\n')[0]; errors.push({ stage: 'action', stepId: step.id, message: actionError }); }
      const snapshot = await discovery.sample(page, step.id);
      for (const probe of scenario.probes.filter(probe => probe.steps.includes(step.id))) {
        const contractEvidence = matchesCurrentSourceEvidence(reference, scenario, probe, source);
        try {
          const observation = await readProbe(page, probe, snapshot), captured = capturedValue(probe, observation, snapshot);
          const comparison = actionError || contractEvidence === false || observation.status !== 'observed' || captured === undefined ? { status: 'fail', error: null }
            : compareValue(observation.value, captured, probe.tolerance);
          probes.push({ id: probe.id, stepId: step.id, facet: probe.facet, target: probe.target, targetKey: observation.targetKey ?? null,
            source: observation.value ?? null, captured: captured ?? null, ...comparison,
            contractEvidence: contractEvidence === null ? 'not-evaluated' : contractEvidence ? 'pass' : 'fail',
            reason: actionError ?? (contractEvidence === false ? 'MECHANISM_SOURCE_EVIDENCE_MISMATCH' : observation.status !== 'observed' ? 'SOURCE_TARGET_CARDINALITY' : captured === undefined ? 'CAPTURE_FIELD_UNSUPPORTED' : null) });
        } catch (error) { probes.push({ id: probe.id, stepId: step.id, facet: probe.facet, target: probe.target, status: 'fail',
          contractEvidence: contractEvidence === null ? 'not-evaluated' : contractEvidence ? 'pass' : 'fail', reason: contractEvidence === false ? 'MECHANISM_SOURCE_EVIDENCE_MISMATCH' : error.message.split('\n')[0] }); }
      }
    }
    kinetic = await interceptor.extractKineticTimelineIR(reference.sourceUrl);
  } catch (error) { errors.push({ stage: 'capture', message: error.message.split('\n')[0] }); }
  finally { clearTimeout(timer); await interceptor.detach().catch(error => errors.push({ stage: 'teardown', message: error.message })); await context.close(); }
  const capture = discovery.report();
  if (blocked.length) capture.gaps.push({ code: 'budget-or-read-only-requests-blocked', requests: blocked });
  if (!scenario.reducedMotion) capture.gaps.push({ code: 'reduced-motion-requires-own-scenario' });
  const raw = { source, viewport: scenario.viewport, reducedMotion: scenario.reducedMotion, touch: scenario.touch, capture, kinetic, errors, blocked };
  const stored = persistScenario({ root, reference, scenario, raw, probes });
  const changes = scenario.probes.filter(probe => probe.change).map(probe => {
    const before = probes.find(row => row.id === probe.id && row.stepId === probe.change.from);
    const after = probes.find(row => row.id === probe.id && row.stepId === probe.change.to);
    return { probeId: probe.id, ...probe.change, status: before?.status === 'pass' && after?.status === 'pass' && !isDeepStrictEqual(before.source, after.source) ? 'pass' : 'fail' };
  });
  const requiredSamples = scenario.probes.reduce((count, probe) => count + probe.steps.length, 0);
  return { reference: reference.slug, family: reference.family, scenarioId: scenario.id, source, ...stored,
    status: !errors.length && probes.length === requiredSamples && probes.every(row => row.status === 'pass') && changes.every(row => row.status === 'pass') && stored.retention.status === 'pass' ? 'pass' : 'fail',
    requiredSamples, measuredSamples: probes.length, probes, changes, errors, durationMs: Math.round(performance.now() - started),
    capabilities: { capture: capture.status, topology: 'sampled-dom', typography: 'computed-metrics', dynamics: 'discrete-checkpoints-and-interceptor',
      resolvedFontFace: 'unverified', continuousReplay: 'unverified', compiler: 'requires-qualified-mechanism-contracts', perceptualReview: 'pending-human' } };
}

const probeAdapters = Object.freeze({
  structure: 'dom-structure', typography: 'computed-typography', style: 'computed-style',
  attribute: 'dom-state', media: 'dom-media'
});
function buildTransferMatrix(plan, runs) {
  const expected = plan.references.flatMap(ref => ref.scenarios.map(scenario => `${ref.slug}/${scenario.id}`));
  const actual = runs.map(run => `${run.reference}/${run.scenarioId}`);
  if (new Set(actual).size !== actual.length || !isDeepStrictEqual([...actual].sort(), [...expected].sort())) throw new Error('REFERENCE_MATRIX_INCOMPLETE');
  const coverageScenarios = plan.references.flatMap(reference => reference.scenarios.map(scenario => {
    const run = runs.find(item => item.reference === reference.slug && item.scenarioId === scenario.id);
    const probes = scenario.probes.flatMap(probe => probe.steps.map(stepId => {
      const rows = run.probes.filter(row => row.id === probe.id && row.stepId === stepId && row.facet === probe.facet);
      const row = rows.length === 1 ? rows[0] : null;
      const gaps = new Set();
      if (!row) gaps.add(rows.length ? 'DUPLICATE_PROBE_OBSERVATION' : 'PROBE_OBSERVATION_MISSING');
      else if (row.reason) gaps.add(row.reason);
      if (run.retention.status !== 'pass') gaps.add('CAPTURE_L1_RETENTION_FAILED');
      if (!probeAdapters[probe.kind]) gaps.add('CAPTURE_ADAPTER_UNMAPPED');
      const contractLink = probe.mechanismId && probe.checkId ? 'linked' : 'unlinked';
      if (contractLink === 'unlinked') gaps.add('MECHANISM_CONTRACT_UNLINKED');
      const contractEvidence = contractLink === 'unlinked' ? 'not-evaluated' : row?.contractEvidence ?? 'fail';
      return { probeId: probe.id, stepId, facet: probe.facet, kind: probe.kind,
        adapter: probeAdapters[probe.kind] ?? 'unmapped', capture: row?.status === 'pass' && run.retention.status === 'pass' ? 'pass' : 'fail',
        contractLink, contractEvidence, ...(contractLink === 'linked' ? { mechanismId: probe.mechanismId, checkId: probe.checkId } : {}),
        ...(contractEvidence === 'fail' ? (gaps.add('MECHANISM_SOURCE_EVIDENCE_MISMATCH'), {}) : {}),
        consumer: 'not-evaluated', qualification: 'not-evaluated', replay: 'not-evaluated', gaps: [...gaps].sort() };
    }));
    return { reference: reference.slug, family: reference.family, scenarioId: scenario.id, probes };
  }));
  const allProbes = coverageScenarios.flatMap(scenario => scenario.probes);
  const count = field => ({ pass: allProbes.filter(row => row[field] === 'pass').length,
    fail: allProbes.filter(row => row[field] === 'fail').length,
    notEvaluated: allProbes.filter(row => row[field] === 'not-evaluated').length });
  const countStatus = (field, status) => allProbes.filter(row => row[field] === status).length;
  const coverage = { scenarios: coverageScenarios, summary: { probes: allProbes.length,
    capture: count('capture'), contractLink: { linked: countStatus('contractLink', 'linked'), unlinked: countStatus('contractLink', 'unlinked') },
    contractEvidence: { pass: countStatus('contractEvidence', 'pass'), fail: countStatus('contractEvidence', 'fail'), notEvaluated: countStatus('contractEvidence', 'not-evaluated') },
    consumer: count('consumer'), qualification: count('qualification'), replay: count('replay') } };
  const facetNames = ['structure', 'typography', 'motion', 'interaction', 'media'];
  if (plan.references.some(ref => ref.scenarios.some(s => s.probes.some(p => p.facet === 'surface')))) facetNames.push('surface');
  const facets = facetNames.map(facet => ({ facet,
    references: plan.references.map(reference => {
      const referenceRuns = runs.filter(run => run.reference === reference.slug);
      const samples = referenceRuns.flatMap(run => run.probes.filter(probe => probe.facet === facet));
      const required = reference.scenarios.flatMap(scenario => scenario.probes.filter(probe => probe.facet === facet)
        .flatMap(probe => probe.steps.map(step => ({ scenarioId: scenario.id, probeId: probe.id, step }))));
      const complete = required.every(sample => {
        const run = referenceRuns.find(run => run.scenarioId === sample.scenarioId);
        const rows = run.probes.filter(row => row.id === sample.probeId && row.stepId === sample.step && row.facet === facet);
        return run.retention.status === 'pass' && rows.length === 1 && rows[0].status === 'pass';
      });
      return { slug: reference.slug, family: reference.family, required: required.length, measured: samples.length, passed: samples.filter(row => row.status === 'pass').length,
        status: !required.length ? 'not-evaluated' : complete && samples.length === required.length ? 'observed-in-sampled-domain' : 'fail' };
    }) }));
  return { ...(plan.mode ? { scope: plan.mode } : {}), facets, coverage, transfer: facets.map(row => ({ rule: `${row.facet}-capture-retention`,
    status: plan.references.length >= 2 && new Set(plan.references.map(reference => reference.family)).size >= 2 &&
      row.references.every(ref => ref.status === 'observed-in-sampled-domain') ? 'observed-in-two-or-more-families' : 'unverified',
    scope: 'Only declared selectors, scenarios and steps; no artistic default or universal rule is promoted.' })) };
}
async function validateReferences({ plan: input, outputRoot, onProgress = () => {} }) {
  const plan = ReferenceValidationPlanSchema.parse(input);
  fs.mkdirSync(outputRoot, { recursive: true });
  const root = fs.mkdtempSync(path.join(path.resolve(outputRoot), 'run-'));
  immutableWrite(path.join(root, 'validation-plan.json'), canonicalize(plan));
  const browser = await require('playwright').chromium.launch({ headless: true, timeout: 20000 }), runs = [];
  const version = browser.version();
  try { for (const reference of plan.references) for (const scenario of reference.scenarios) {
    onProgress({ reference: reference.slug, scenario: scenario.id, status: 'running' });
    const run = await captureScenario(browser, reference, scenario, plan.budgets, root);
    runs.push(run); onProgress({ reference: reference.slug, scenario: scenario.id, status: run.status, durationMs: run.durationMs });
  } }
  finally { await browser.close(); }
  const matrix = buildTransferMatrix(plan, runs);
  const files = [];
  function inventory(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const filename = path.join(directory, entry.name);
      if (entry.isDirectory()) inventory(filename);
      else { const bytes = fs.readFileSync(filename); files.push({ path: path.relative(root, filename).replace(/\\/g, '/'), digest: hashBytes(bytes), bytes: bytes.length }); }
    }
  }
  inventory(root);
  const payload = { schemaVersion: '1.0.0', kind: 'reference-generalization-report', planDigest: hashCanonical(plan),
    browser: { name: 'Chromium', version, headless: true }, status: runs.every(run => run.status === 'pass') ? 'pass' : 'fail',
    meaning: 'Source probes and exact capture/L1 retention only; this is not G9, G10 or whole-site fidelity.', runs, matrix, files,
    authorization: { status: 'blocked', approvalsCreated: 0, variantsGenerated: 0 }, limitations: [
      'Declared finite samples; no proof of continuous trajectories or complete state reachability.',
      'Blocked requests and discovery gaps remain explicit. Source semantics are not automatically destination contracts.',
      'Generic probes are not linked to mechanismContracts or compiler consumers; per-mechanism qualification and replay remain unevaluated.',
      'No new artistic approval, base certification, G9 receipt or variant selection is issued by this report.' ] };
  const report = { ...payload, digest: hashCanonical(payload) };
  immutableWrite(path.join(root, 'reference-report.json'), canonicalize(report));
  const summary = ['# Reference validation index', '', `Status: ${report.status} — source probes and retention only.`, `Report: [matrix and gaps](reference-report.json)`,
    `Digest: ${report.digest}`, '', ...runs.map(run => `- ${run.reference}/${run.scenarioId}: ${run.status}; probes ${run.probes.filter(p => p.status === 'pass').length}/${run.requiredSamples}; retention ${run.retention.status}; ${run.sourceGaps.length} gaps; [L0 → L1](<${run.directory}/INGESTION_BRIEF.md>)`),
    '', 'G9 blocked. Human destination direction, qualified consumers and base verification are still required.', ''];
  immutableWrite(path.join(root, 'REFERENCE_BRIEF.md'), summary.join('\n'));
  return { report, reportPath: path.join(root, 'reference-report.json') };
}
function readReferenceValidation(reportPath) {
  const root = path.dirname(reportPath), report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  const { digest, ...payload } = report;
  if (report.kind !== 'reference-generalization-report' || hashCanonical(payload) !== digest) throw new Error('REFERENCE_REPORT_CHANGED');
  for (const file of report.files) {
    const filename = safePath(root, file.path), real = fs.realpathSync(filename), relative = path.relative(fs.realpathSync(root), real);
    if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('REFERENCE_EVIDENCE_OUTSIDE_RUN');
    const bytes = fs.readFileSync(real);
    if (hashBytes(bytes) !== file.digest || bytes.length !== file.bytes) throw new Error(`REFERENCE_EVIDENCE_CHANGED:${file.path}`);
  }
  const plan = ReferenceValidationPlanSchema.parse(JSON.parse(fs.readFileSync(path.join(root, 'validation-plan.json'), 'utf8')));
  if (hashCanonical(plan) !== report.planDigest || !isDeepStrictEqual(buildTransferMatrix(plan, report.runs), report.matrix)) throw new Error('REFERENCE_MATRIX_CHANGED');
  return report;
}
module.exports = { validateReferences, readReferenceValidation, compareRetention, buildTransferMatrix, compareProbeValue: compareValue };
