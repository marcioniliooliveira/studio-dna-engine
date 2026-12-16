'use strict';

const path = require('node:path');
const plan = require('../test/fixtures/continuous-replay-elyse');
const { runContinuousValidation } = require('../src/quality/continuous-replay');

async function main() {
  const url = new URL(plan.url);
  if (url.hostname !== 'elyse-residence-dev.webflow.io' || /op.?xy/i.test(plan.url)) throw new Error('ELYSE_PROFILE_URL_MISMATCH');
  const outputRoot = path.join(__dirname, '..', 'qa-reports', 'continuous-replay', 'elyse');
  const { report, reportPath } = await runContinuousValidation({ plan, outputRoot,
    onProgress: event => process.stdout.write(`${event.scenario}/${event.mechanism}: ${event.status}${event.durationMs ? ` (${event.durationMs} ms)` : ''}\n`) });
  process.stdout.write(`Report: ${reportPath}\nStatus: ${report.status}\n`);
  for (const run of report.runs) process.stdout.write(`${run.mechanism}: ${run.status}; replay ${run.replay?.maxError ?? 'unmeasured'}; ${run.samples?.knots ?? 0} knots; L1 ${run.retention}; ${run.l1Ref?.path ?? 'no L1'}\n`);
  if (report.status !== 'pass') process.exitCode = 1;
}

main().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
