#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const parent = path.join(root, 'qa-reports', 'mechanism-readiness');
fs.mkdirSync(parent, { recursive: true });
const run = fs.mkdtempSync(path.join(parent, 'run-'));
const result = spawnSync(process.execPath, ['--test', '--test-concurrency=1', 'test/mechanism-readiness.test.js', 'test/e2e/mechanism-readiness.test.js'], {
  cwd: root, env: { ...process.env, G9_REPORT_ROOT: run }, encoding: 'utf8', timeout: 180000, maxBuffer: 8 * 1024 * 1024
});
const output = `${result.stdout || ''}${result.stderr || ''}${result.error ? `\n${result.error.message}` : ''}`;
fs.writeFileSync(path.join(run, 'gate-output.txt'), output);
const report = { kind: 'g9-local-gate', status: result.status === 0 && !result.error ? 'pass' : 'fail',
  exitCode: result.status, fixturesOnly: true, browser: 'Chromium headless', output: path.join(run, 'gate-output.txt'),
  scenarios: fs.readdirSync(run).filter(name => name.startsWith('g9-fixture-')).map(name => path.join(run, name, 'g9-report.json')) };
fs.writeFileSync(path.join(run, 'gate-report.json'), JSON.stringify(report, null, 2));
process.stdout.write(output + `\n${JSON.stringify(report, null, 2)}\n`);
process.exitCode = report.status === 'pass' ? 0 : 1;
