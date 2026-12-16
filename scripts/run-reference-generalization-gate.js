#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { readReferenceValidation } = require('../src/quality/reference-validation');
const root = path.resolve(__dirname, '..');
const parent = path.join(root, 'qa-reports', 'reference-generalization-fixtures');
fs.mkdirSync(parent, { recursive: true });
const run = fs.mkdtempSync(path.join(parent, 'run-'));
const result = spawnSync(process.execPath, ['--test', '--test-concurrency=1', 'test/mechanism-generalization.test.js', 'test/e2e/mechanism-generalization.test.js'], {
  cwd: root, env: { ...process.env, GENERALIZATION_REPORT_ROOT: run }, encoding: 'utf8', timeout: 90000, maxBuffer: 4 * 1024 * 1024
});
const output = `${result.stdout || ''}${result.stderr || ''}${result.error ? `\n${result.error.message}` : ''}`;
fs.writeFileSync(path.join(run, 'gate-output.txt'), output);
const scenarios = fs.readdirSync(run).filter(name => name.startsWith('reference-matrix-')).map(name => path.join(run, name, 'fixture-report.json'));
let reportsPresent = false, error = null;
try {
  reportsPresent = scenarios.length > 0 && scenarios.every(file => {
    const fixture = JSON.parse(fs.readFileSync(file, 'utf8'));
    return fixture.status === 'pass' && readReferenceValidation(fixture.positive.path).status === 'pass' &&
      readReferenceValidation(fixture.negative.path).status === 'fail';
  });
} catch (failure) { error = failure.message; }
const report = { kind: 'reference-generalization-local-gate', status: result.status === 0 && !result.error && reportsPresent ? 'pass' : 'fail',
  exitCode: result.status, fixturesOnly: true, browser: 'Chromium headless', output: path.join(run, 'gate-output.txt'), scenarios, error };
fs.writeFileSync(path.join(run, 'gate-report.json'), JSON.stringify(report, null, 2));
process.stdout.write(output + `\n${JSON.stringify(report, null, 2)}\n`);
process.exitCode = report.status === 'pass' ? 0 : 1;
