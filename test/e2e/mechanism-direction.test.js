'use strict';

const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { chromium } = require('playwright');
const { EphemeralPreviewServer } = require('./e2e-harness');
const { MechanismCapture } = require('../../src/capture/mechanism-discovery');
const { directionFixture } = require('../fixtures/mechanism-direction');
const { createMechanismDirection, inspectMechanismDirection, recordMechanismApproval } = require('../../src/design/mechanism-art-direction');
const { composeAndWriteFromDnaIr } = require('../../src/pipeline/dna-composer');

let browser, server;
before(async () => {
  server = await new EphemeralPreviewServer({ routes: { '/source.html': `<!doctype html><style>
    h1 { font: 32px/1.2 serif; } @media(max-width:640px) { h1 { font-size: 24px; } }
  </style><main><h1 id="title">Observed title</h1><button aria-pressed="false">State</button></main>` } }).start();
  browser = await chromium.launch({ headless: true, timeout: 15000 });
}, { timeout: 30000 });
after(async () => { try { await browser?.close(); } finally { await server?.close(); } });

test('headless source L1 drives a scoped review, blocks generation until approval and retains P0/P1 and content', { timeout: 30000 }, async t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'mechanism-direction-browser-'));
  const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
  try {
    await page.goto(server.getUrl('/source.html'));
    const capture = new MechanismCapture({ maxResponsiveProbes: 3 });
    await capture.sample(page, 'initial');
    await capture.probeResponsive(page);
    const report = capture.report();
    const font = Number.parseFloat(report.snapshots[0].typography.find(item => item.selector === '#title').fontSize);
    const input = directionFixture(directory, { report, font });
    const direction = createMechanismDirection(input);
    assert.equal(inspectMechanismDirection({ ...input, direction }).status, 'reviewable');
    const review = { ...input, direction, dataDir: path.join(directory, 'operator-data') };
    const output = path.join(directory, 'fixture.html');
    assert.throws(() => composeAndWriteFromDnaIr({ compilerContext: input.compilerContext, mechanismReview: review }, output), /approval/i);
    assert.equal(fs.existsSync(output), false);
    recordMechanismApproval({ ...review, reviewer: 'Simulated human in isolated Chromium fixture', confirmedRevision: direction.revision });
    const result = composeAndWriteFromDnaIr({ compilerContext: input.compilerContext, mechanismReview: review }, output);
    await page.setContent(result.html);
    assert.equal(await page.locator('h1').first().textContent(), 'Conteúdo próprio do projeto');
    assert.equal(result.dnaIr.parameters.find(item => item.id === 'type.heading.size').value, `${font + 4}px`);
    assert.equal(result.dnaIr.parameters.find(item => item.id === 'interaction.allowed').value, false);
    assert.deepEqual(result.dnaIr.mechanismCapture, input.compilerContext.dnaIr.mechanismCapture);
    assert.equal(result.inputManifest.artDirection.revision, direction.revision);
    assert.equal(result.inputManifest.renderingStatus, 'not-evaluated');
    assert.throws(() => composeAndWriteFromDnaIr({ compilerContext: input.compilerContext, mechanismReview: {
      ...review, proposal: { ...input.proposal, values: { 'heading/heading-size': { value: 500, unit: 'px' } } }
    } }, path.join(directory, 'rejected.html')), /range/i);
    assert.equal(fs.existsSync(path.join(directory, 'rejected.html')), false);
    t.diagnostic(JSON.stringify({ scope: 'local-fixture', capturedViewports: report.snapshots.map(item => item.viewport.width),
      approvalRequired: true, contentMatched: true, p0ParameterPreserved: true, outOfRangeRejected: true, renderingStatus: 'not-evaluated' }));
  } finally {
    await page.close();
    assert.equal(path.dirname(directory), os.tmpdir());
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
