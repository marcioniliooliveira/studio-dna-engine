'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { fixturePlan, markup } = require('../fixtures/reference-validation');
const { validateReferences, readReferenceValidation } = require('../../src/quality/reference-validation');

test('surface blur and background changes survive capture/L1 in both directions', { timeout: 60000 }, async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'reference-surface-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const html = markup().replace('</style>', '#main{backdrop-filter:blur(6px);background-color:rgba(20,30,40,.3)} #main:has(#toggle[aria-expanded="true"]){backdrop-filter:blur(12px);background-color:rgba(20,30,40,.7)}</style>');
  const server = http.createServer((req, res) => { res.setHeader('content-type', 'text/html'); res.end(html); });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const plan = fixturePlan(`http://127.0.0.1:${server.address().port}`);
  plan.mode = 'single-reference-observation';
  plan.references = [plan.references[0]];
  for (const scenario of plan.references[0].scenarios) for (const property of ['backdrop-filter', 'background-color']) {
    scenario.probes.push({ id: property, target: '#main', kind: 'style', property, facet: 'surface',
      steps: ['initial', 'open', 'close'], change: { from: 'initial', to: 'open' } });
  }
  const { report, reportPath } = await validateReferences({ plan, outputRoot: root });
  assert.equal(report.status, 'pass');
  for (const run of report.runs) {
    const rows = run.probes.filter(p => p.facet === 'surface');
    assert.equal(rows.length, 6);
    for (const id of ['backdrop-filter', 'background-color']) {
      const values = rows.filter(row => row.id === id);
      assert.equal(values[0].source, values[2].source);
      assert.notEqual(values[0].source, values[1].source);
      assert.ok(values.every(row => row.status === 'pass'));
    }
  }
  assert.equal(report.matrix.facets.find(f => f.facet === 'surface').references[0].status, 'observed-in-sampled-domain');
  assert.equal(readReferenceValidation(reportPath).digest, report.digest);
  assert.equal(report.authorization.variantsGenerated, 0);
});
