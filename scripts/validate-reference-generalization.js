#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { validateReferences, readReferenceValidation } = require('../src/quality/reference-validation');
async function main(args) {
  if (!args.length || args.includes('--help')) {
    console.log('Usage: node scripts/validate-reference-generalization.js --plan plan.json | --profile elyse-khanh|elyse-observation [--output directory]\nRead an existing immutable run: --read reference-report.json\nExplicit profiles run real references in Chromium headless; no approvals or variants are created.'); return;
  }
  const value = flag => { const at = args.indexOf(flag); return at < 0 ? undefined : args[at + 1]; };
  if (value('--read')) { const report = readReferenceValidation(path.resolve(value('--read'))); console.log(JSON.stringify({ status: report.status, digest: report.digest, authorization: report.authorization }, null, 2)); return report; }
  if (Boolean(value('--profile')) === Boolean(value('--plan'))) throw new Error('REFERENCE_EXPLICIT_PLAN_OR_PROFILE_REQUIRED');
  if (value('--profile') && !['elyse-khanh', 'elyse-observation'].includes(value('--profile'))) throw new Error('REFERENCE_UNKNOWN_PROFILE');
  const plan = value('--plan') ? JSON.parse(fs.readFileSync(path.resolve(value('--plan')), 'utf8')) :
    value('--profile') === 'elyse-observation' ? require('./reference-validation-plans').elyseObservationPlan() : require('./reference-validation-plans').elyseKhanhPlan();
  const result = await validateReferences({ plan, outputRoot: path.resolve(value('--output') ?? 'qa-reports/reference-generalization'),
    onProgress: event => console.log(JSON.stringify(event)) });
  console.log(JSON.stringify({ reportPath: result.reportPath, status: result.report.status, authorization: result.report.authorization,
    runs: result.report.runs.map(run => ({ reference: run.reference, scenario: run.scenarioId, status: run.status,
      samples: `${run.probes.filter(row => row.status === 'pass').length}/${run.requiredSamples}`, retention: run.retention.status,
      gaps: run.sourceGaps.length, errors: run.errors, failures: run.probes.filter(row => row.status !== 'pass'), changes: run.changes })) }, null, 2));
  if (result.report.status !== 'pass') process.exitCode = 1;
  return result;
}
if (require.main === module) main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { main };
