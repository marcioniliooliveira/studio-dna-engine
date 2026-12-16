'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

test('lint propagates syntax errors to CI and never accepts an empty scan', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'syntax check '));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const script = path.join(root, 'tools', 'audit-syntax.js');
  fs.mkdirSync(path.dirname(script));
  fs.copyFileSync(require.resolve('../scripts/audit-syntax'), script);
  function run(status, passed, failed) {
    const result = spawnSync(process.execPath, [script], { encoding: 'utf8', cwd: root });
    const report = JSON.parse(result.stdout);
    assert.deepEqual([result.status, report.totalChecked, report.passed, report.failed],
      [status, passed + failed, passed, failed]);
    return report;
  }
  fs.mkdirSync(path.join(root, 'src'));
  fs.writeFileSync(path.join(root, 'src', 'good.js'), 'const ok = true;');
  run(0, 1, 0);
  const bad = path.join(root, 'src', 'bad file.js');
  fs.writeFileSync(bad, 'const broken = ;');
  assert.equal(run(1, 1, 1).errors[0].file, bad);
  fs.unlinkSync(bad);
  fs.unlinkSync(path.join(root, 'src', 'good.js'));
  run(1, 0, 0);
  fs.writeFileSync(path.join(root, 'src', 'module.mjs'), 'export const x = 1;');
  fs.writeFileSync(path.join(root, 'src', 'common.cjs'), 'const bad = ;');
  run(1, 1, 1);
});
