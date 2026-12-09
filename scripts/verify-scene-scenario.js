'use strict';

const assert = require('node:assert/strict');
const { isDeepStrictEqual } = require('node:util');
const { installSceneReplay } = require('../src/capture/scene-replay');
const { STATE_ATTRIBUTES, readSceneObservations, waitForScenePaint } = require('../src/capture/scene-observation');
const { runStaticReplayVerifier } = require('./lib/static-replay-verifier');

function compareObservations(actual, wanted, { issues, stage, sequence, direction, tolerancePx, maxErrorPx }) {
  const observed = new Map(actual.map(item => [item.selector, item]));
  for (const { selector, ...fields } of wanted) {
    const item = observed.get(selector);
    for (const [field, expected] of Object.entries(fields)) {
      const value = item?.[field];
      if (field === 'translateXPx' && Number.isFinite(expected) && Number.isFinite(value)) {
        const errorPx = Math.abs(value - expected);
        if (maxErrorPx && direction) maxErrorPx[direction] = Math.max(maxErrorPx[direction] ?? 0, errorPx);
        if (errorPx > tolerancePx) issues.push({ stage, code: 'trajectory-mismatch', sequence,
          direction, selector, expected, actual: value, errorPx });
      } else if (field === 'attributes' || field === 'classes') {
        for (const [name, wantedValue] of Object.entries(expected)) {
          if (value?.[name] !== wantedValue) issues.push({ stage, code: 'observation-mismatch', sequence,
            selector, field: `${field}.${name}`, expected: wantedValue, actual: value?.[name] ?? null });
        }
      } else if (!isDeepStrictEqual(value, expected)) {
        issues.push({ stage, code: 'observation-mismatch', sequence, selector, field, expected, actual: value ?? null });
      }
    }
  }
}

async function verifySceneScenario({ page, kineticIr, dnaIr, actions, expected, tolerancePx = 1 }) {
  assert.ok(Array.isArray(actions) && actions.length && expected?.length === actions.length &&
    expected.every(step => step.observations?.length), 'Supply independent reference observations for every declared action');
  assert.ok(Number.isFinite(tolerancePx) && tolerancePx >= 0, 'Expected a finite, nonnegative pixel tolerance');
  const issues = [];
  const maxErrorPx = { forward: null, reverse: null };
  const captured = kineticIr.interactionStates ?? [];
  const saved = dnaIr.interactionStates ?? [];
  const scene = kineticIr.kineticScenario;
  const validScene = scene?.plannedSteps === actions.length;
  if (!validScene) issues.push({ stage: 'capture', code: 'scenario-plan-missing' });
  if (!isDeepStrictEqual(scene, dnaIr.kineticScenario)) issues.push({ stage: 'dna-ir', code: 'scenario-inventory-mismatch' });
  if (!isDeepStrictEqual(kineticIr.scrollTracks ?? [], dnaIr.scrollTracks ?? [])) {
    issues.push({ stage: 'dna-ir', code: 'scroll-track-mismatch' });
  }
  const bySequence = new Map(saved.map(step => [step.sequence, step]));
  if (saved.length !== bySequence.size || saved.some((step, index) => index > 0 && step.sequence <= saved[index - 1].sequence) ||
      saved.some(step => !Number.isInteger(step.sequence) || step.sequence < 0 || step.sequence >= actions.length)) {
    issues.push({ stage: 'dna-ir', code: 'invalid-step-order' });
  }
  for (const [sequence, action] of actions.entries()) {
    const raw = captured[sequence];
    const step = bySequence.get(sequence);
    if (!raw || raw.sequence !== sequence || raw.type !== action.type || raw.selector !== action.selector || raw.top !== action.top) {
      issues.push({ stage: 'capture', code: 'action-mismatch', sequence });
      continue;
    }
    for (const code of raw.gaps ?? []) issues.push({ stage: 'capture', code, sequence });
    compareObservations(raw.observations, expected[sequence].observations,
      { issues, stage: 'capture', sequence, tolerancePx });
    if (!step) {
      issues.push({ stage: 'dna-ir', code: action.type === 'scroll' ? 'missing-checkpoint' : 'missing-state', sequence });
      continue;
    }
    if (!isDeepStrictEqual(raw.changes ?? [], step.changes ?? [])) {
      issues.push({ stage: 'dna-ir', code: 'state-change-mismatch', sequence });
    }
    const { changes: rawChanges, ...rawStep } = raw;
    const { changes: savedChanges, ...savedStep } = step;
    if (!isDeepStrictEqual(rawStep, savedStep)) issues.push({ stage: 'dna-ir', code: 'checkpoint-data-mismatch', sequence });
  }
  if (captured.length !== actions.length) issues.push({ stage: 'capture', code: 'action-count-mismatch' });

  const frameResults = [];
  try {
    const replay = await page.locator('body').evaluateHandle(installSceneReplay,
      { scrollTracks: dnaIr.scrollTracks, scenarioSteps: saved });
    try {
      for (const [sequence, action] of actions.entries()) {
        const target = page.locator(`css=${action.selector}`);
        const raw = captured[sequence];
        const options = { selectors: [...new Set([action.selector, ...(action.observe ?? [])])],
          attributes: STATE_ATTRIBUTES, stateClasses: action.stateClasses ?? [],
          measureTranslateX: (kineticIr.scrollTracks ?? []).map(track => track.targetSelector) };
        const before = action.type === 'scroll' ? await target.evaluate(element => element.scrollTop) : null;
        if (action.type === 'click') await target.click({ timeout: 5000 });
        else await target.evaluate((element, top) => element.scrollTo({ top, behavior: 'instant' }), action.top);
        if (action.settleMs > 0) await page.waitForTimeout(action.settleMs);
        await page.evaluate(waitForScenePaint);
        const observations = await page.evaluate(readSceneObservations, options);
        const completedSteps = await replay.evaluate(controller => controller.completedSteps);
        frameResults.push({ sequence, completedSteps, observations });
        if (completedSteps !== sequence + 1) issues.push({ stage: 'replay', code: 'step-not-applied', sequence, completedSteps });
        if (action.type === 'scroll' && raw?.fromTop !== before) {
          issues.push({ stage: 'replay', code: 'checkpoint-start-mismatch', sequence, expected: raw?.fromTop, actual: before });
        }
        const direction = action.type === 'scroll' ? (action.top < raw?.fromTop ? 'reverse' : 'forward') : undefined;
        const context = { issues, stage: 'replay', sequence, direction, tolerancePx };
        compareObservations(observations, raw?.observations ?? [], context);
        compareObservations(observations, expected[sequence].observations, { ...context, maxErrorPx });
      }
    } finally {
      await replay.dispose();
    }
  } catch (error) {
    issues.push({ stage: 'replay', code: 'browser-action-failed', sequence: frameResults.length, error: error.message });
  }
  const statusOf = stage => issues.some(issue => issue.stage === stage) ? 'failed' : 'passed';
  return { status: issues.length ? 'failed' : 'passed', scenario: scene?.id ?? null,
    capture: { status: statusOf('capture'), steps: captured.length, detected: scene?.candidates.length ?? 0 },
    persisted: { status: statusOf('dna-ir'), steps: saved.length },
    replay: { status: statusOf('replay'), steps: frameResults.length,
      applied: frameResults.at(-1)?.completedSteps ?? 0 },
    maxErrorPx, issues, frameResults };
}

if (require.main === module) {
  runStaticReplayVerifier({ script: 'verify-scene-scenario.js', verify: verifySceneScenario,
    scenarioHelp: 'Provide kineticIr (raw capture), actions, and independent expected observations for each step.' })
    .catch(error => {
      console.error(error.message);
      process.exitCode = 1;
    });
}

module.exports = { verifySceneScenario };
