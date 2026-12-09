'use strict';

const assert = require('node:assert/strict');
const { installSceneReplay } = require('../src/capture/scene-replay');
const { runStaticReplayVerifier } = require('./lib/static-replay-verifier');

function referenceFields(snapshot) {
  assert.ok(snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot),
    'Expected a state snapshot keyed by CSS selector');
  const fields = [];
  for (const [selector, { attributes = {}, classes = {} }] of Object.entries(snapshot)) {
    assert.ok(selector.trim(), 'Expected a selector for each observed element');
    for (const [name, value] of Object.entries(attributes)) {
      assert.ok((/^aria-[a-z]+$/.test(name) || name === 'data-state') &&
        (typeof value === 'string' || value === null), `Invalid reference attribute ${selector} ${name}`);
      fields.push({ selector, kind: 'attribute', name, value });
    }
    for (const [name, value] of Object.entries(classes)) {
      assert.ok(/^\S+$/.test(name) && typeof value === 'boolean', `Invalid reference class ${selector} ${name}`);
      fields.push({ selector, kind: 'class', name, value });
    }
  }
  return fields;
}

function fieldKey({ selector, kind, name }) {
  return JSON.stringify([selector, kind, name]);
}

function countSelectors(selectors) {
  const counts = new Map();
  for (const selector of selectors) counts.set(selector, (counts.get(selector) ?? 0) + 1);
  return counts;
}

async function verifySequencerReplay({ page, dnaIr, reference }) {
  const fields = referenceFields(reference?.initial);
  const steps = reference?.steps;
  assert.ok(fields.length && Array.isArray(steps) && steps.length,
    'Expected independent browser states before the first click and after each click');
  const expectedSelectors = steps.map(step => {
    assert.ok(typeof step?.selector === 'string' && step.selector.trim(), 'Expected a selector for each reference click');
    return step.selector;
  });
  const checkpoints = [fields.map(field => field.value), ...steps.map(({ state }) => {
    const values = new Map(referenceFields(state).map(field => [fieldKey(field), field.value]));
    assert.ok(values.size === fields.length && fields.every(field => values.has(fieldKey(field))),
      'Every reference snapshot must describe the same attributes and classes');
    return fields.map(field => values.get(fieldKey(field)));
  })];

  const clicks = (dnaIr.interactionStates ?? []).filter(state => state.type === 'click');
  const actualSelectors = clicks.map(click => click.selector);
  const report = { status: 'failed', expectedClicks: steps.length, capturedClicks: clicks.length,
    matchedClicks: 0, issues: [], comparisons: [] };
  const expectedCounts = countSelectors(expectedSelectors);
  const actualCounts = countSelectors(actualSelectors);
  for (const selector of new Set([...expectedCounts.keys(), ...actualCounts.keys()])) {
    const expected = expectedCounts.get(selector) ?? 0;
    const actual = actualCounts.get(selector) ?? 0;
    if (actual !== expected) report.issues.push({ code: actual < expected ? 'missing-click' : 'unexpected-click',
      selector, expected, actual });
  }
  if (!report.issues.length) {
    const mismatch = expectedSelectors.findIndex((selector, index) => selector !== actualSelectors[index]);
    if (mismatch !== -1) {
      report.issues.push({ code: 'click-order-mismatch', step: mismatch + 1,
        expected: expectedSelectors[mismatch], actual: actualSelectors[mismatch] });
    } else {
      for (const [index, click] of clicks.entries()) {
        if (!click.changes?.length && checkpoints[index].some((value, i) => value !== checkpoints[index + 1][i])) {
          report.issues.push({ code: 'missing-click-changes', step: index + 1, selector: click.selector });
        }
      }
    }
  }

  const probes = fields.map(({ selector, kind, name }) => ({ selector, kind, name }));
  async function compare(step, selector) {
    const actual = await page.evaluate(probes => probes.map(({ selector, kind, name }) => {
      const matches = document.querySelectorAll(selector);
      if (matches.length !== 1) throw new Error(`Expected exactly one observed element for ${selector}`);
      return kind === 'attribute' ? matches[0].getAttribute(name) : matches[0].classList.contains(name);
    }), probes);
    const differences = probes.flatMap((field, index) => actual[index] === checkpoints[step][index] ? [] :
      [{ ...field, expected: checkpoints[step][index], actual: actual[index] }]);
    const matched = differences.length === 0;
    report.comparisons.push({ step, selector, matched, differences });
    if (!matched) report.issues.push({ code: 'replay-state-mismatch', step, selector, differences });
    if (matched && step > 0) report.matchedClicks++;
  }

  try {
    await page.locator('body').evaluate(installSceneReplay, { interactionStates: clicks });
  } catch (error) {
    report.issues.push({ code: 'replay-install-failed', message: error.message.split('\n')[0] });
    return report;
  }
  await compare(0, null);
  for (const [index, selector] of expectedSelectors.entries()) {
    const step = index + 1;
    try {
      await page.locator(`css=${selector}`).click({ timeout: 3000 });
    } catch (error) {
      report.issues.push({ code: 'replay-click-failed', step, selector, message: error.message.split('\n')[0] });
      break;
    }
    await compare(step, selector);
  }
  report.status = report.issues.length ? 'failed' : 'passed';
  return report;
}

if (require.main === module) {
  runStaticReplayVerifier({
    script: 'verify-sequencer-replay.js', verify: verifySequencerReplay,
    scenarioHelp: 'Scenario JSON requires reference {initial, steps: [{selector, state}, ...]} from the source browser.\n' +
      'Each snapshot is keyed by selector, for example {"#kick":{"attributes":{"aria-pressed":"false"},"classes":{"on":false}}}.\n' +
      'Optional field: viewport.'
  }).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { verifySequencerReplay };
