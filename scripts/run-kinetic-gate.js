'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { run } = require('node:test');

const animationFixture = path.resolve(__dirname, '../test/e2e/kinetic-cdp-animation.test.js');
const pilotFixture = path.resolve(__dirname, '../test/e2e/kinetic-pilot.test.js');
const EVIDENCE_PREFIX = 'kinetic-evidence ';

const SCENARIOS = [
  { id: 'width', file: animationFixture, expectedChecks: 3,
    name: 'width verifier compares native replay and catches loss or duplication in persisted DNA-IR' },
  { id: 'pseudo-elements', file: animationFixture, expectedChecks: 3,
    name: 'pseudo verifier compares CSS replay and localizes loss, duplicates and visual drift' },
  { id: 'horizontal-rail', file: pilotFixture, expectedChecks: 4,
    name: 'horizontal rail verifier detects lost checkpoints and compares both scroll directions' },
  { id: 'internal-scroll-rail', file: pilotFixture, expectedChecks: 2,
    name: 'internal scroll drives the CSS rail through capture and replay' },
  { id: 'internal-scroll-state', file: pilotFixture, expectedChecks: 4,
    name: 'ordered internal scroll and state changes survive capture, DNA-IR and replay' },
  { id: 'adaptive-rail', file: pilotFixture, expectedChecks: 2,
    name: 'adaptive rail capture resolves a pause hidden at the midpoint' },
  { id: 'sequencer', file: pilotFixture, expectedChecks: 4,
    name: 'sequencer verifier checks each click and detects lost, reordered and incorrect state' },
  { id: 'mobile-sweep', file: pilotFixture, expectedChecks: 4,
    name: 'mobile sweep reaches lazy content and reports gaps in root scroll coverage' }
];

async function summarizeKineticGate(events, definitions = SCENARIOS) {
  const scenarios = definitions.map(definition => ({ ...definition, status: 'not-run', checks: [], evidence: [], issues: [] }));
  const byName = new Map(scenarios.map(scenario => [scenario.name, scenario]));
  const runnerErrors = [];
  let current;
  try {
    for await (const { type, data } of events) {
      if (type === 'test:start' && data.nesting === 0) {
        const scenario = byName.get(data.name);
        current = scenario && data.file === scenario.file ? scenario : undefined;
      }
      if (type === 'test:diagnostic' && current && data.file === current.file && data.message.startsWith(EVIDENCE_PREFIX)) {
        try {
          current.evidence.push(JSON.parse(data.message.slice(EVIDENCE_PREFIX.length)));
        } catch {
          current.issues.push({ code: 'invalid-evidence' });
        }
      }
      if (type !== 'test:pass' && type !== 'test:fail') continue;
      const error = data.details?.error;
      const status = data.skip ? 'skipped' : data.todo ? 'todo' : type === 'test:pass' ? 'passed' : 'failed';
      const result = { status, durationMs: data.details?.duration_ms,
        ...(error ? { error: error.cause?.message ?? error.message } : {}) };

      if (current && data.file === current.file && data.nesting > 0) {
        current.checks.push({ name: data.name, ...result });
      } else if (current && data.file === current.file && data.name === current.name) {
        if (current.status !== 'not-run') current.issues.push({ code: 'duplicate-scenario-result' });
        Object.assign(current, result);
      } else if (type === 'test:fail') {
        runnerErrors.push({ test: data.name, error: result.error });
      }
    }
  } catch (error) {
    runnerErrors.push({ error: error.message });
  }

  for (const scenario of scenarios) {
    if (scenario.status === 'not-run') scenario.issues.push({ code: 'scenario-not-run' });
    if (scenario.checks.length !== scenario.expectedChecks) {
      scenario.issues.push({ code: 'check-count-mismatch', expected: scenario.expectedChecks, actual: scenario.checks.length });
    }
    if (scenario.checks.some(check => check.status !== 'passed')) scenario.issues.push({ code: 'check-not-passed' });
    if (scenario.status === 'passed' && !scenario.evidence.length) scenario.issues.push({ code: 'missing-evidence' });
    if (scenario.status === 'passed' && scenario.issues.length) scenario.status = 'failed';
  }

  return { status: !runnerErrors.length && scenarios.every(scenario => scenario.status === 'passed') ? 'passed' : 'failed',
    browser: 'chromium', headless: true, scope: 'local-fixtures', scenarios, runnerErrors };
}

async function main(args) {
  if (args[0] === '--help') {
    console.log('Usage: npm run gate:kinetic -- [--report <file.json>]');
    console.log(`Runs ${SCENARIOS.length} local Chromium headless scenarios sequentially and prints a JSON report.`);
    return;
  }
  if (args.length && (args[0] !== '--report' || args.length !== 2 || !args[1])) {
    throw new Error('Expected --report <file.json>. See --help.');
  }

  const startedAt = performance.now();
  const events = run({
    files: [...new Set(SCENARIOS.map(scenario => scenario.file))],
    testNamePatterns: SCENARIOS.map(({ name }) => new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')),
    concurrency: 1,
    timeout: 120000
  });
  const report = await summarizeKineticGate(events);
  const json = JSON.stringify({ ...report, durationMs: Math.round(performance.now() - startedAt) }, null, 2) + '\n';
  process.stdout.write(json);
  if (args.length) await fs.writeFile(args[1], json, 'utf8');
  if (report.status === 'failed') process.exitCode = 1;
}

if (require.main === module) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { summarizeKineticGate };
