#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const parent = path.join(root, 'qa-reports', 'mechanism-variation');
fs.mkdirSync(parent, { recursive: true });
const run = fs.mkdtempSync(path.join(parent, 'run-'));
const result = spawnSync(process.execPath, ['--test', '--test-concurrency=1', 'test/mechanism-variation.test.js', 'test/e2e/mechanism-variation.test.js'], {
  cwd: root, env: { ...process.env, VARIATION_REPORT_ROOT: run }, encoding: 'utf8', timeout: 240000, maxBuffer: 8 * 1024 * 1024
});
const output = `${result.stdout || ''}${result.stderr || ''}${result.error ? `\n${result.error.message}` : ''}`;
fs.writeFileSync(path.join(run, 'gate-output.txt'), output);
const scenarios = fs.readdirSync(run).filter(name => name.startsWith('variation-fixture-')).map(name => path.join(run, name, 'variation-report.json'));
const reportsPresent = scenarios.length > 0 && scenarios.every(file => fs.existsSync(file) && JSON.parse(fs.readFileSync(file, 'utf8')).status === 'pass');
const report = { kind: 'mechanism-variation-local-gate', status: result.status === 0 && !result.error && reportsPresent ? 'pass' : 'fail',
  exitCode: result.status, fixturesOnly: true, browser: 'Chromium headless', output: path.join(run, 'gate-output.txt'), scenarios };
fs.writeFileSync(path.join(run, 'gate-report.json'), JSON.stringify(report, null, 2));
process.stdout.write(output + `\n${JSON.stringify(report, null, 2)}\n`);
process.exitCode = report.status === 'pass' ? 0 : 1;
