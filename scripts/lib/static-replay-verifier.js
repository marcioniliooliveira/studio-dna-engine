'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');

async function loadStaticReplayMarkup(page, markup) {
  const url = 'http://replay-verifier.invalid/';
  await page.route('**/*', route => {
    const request = route.request();
    if (request.url() !== url || !request.isNavigationRequest()) return route.abort();
    return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: markup,
      // Block scripts from the document while preserving callbacks installed by Playwright.
      headers: { 'content-security-policy': "script-src 'none'; frame-src 'none'; object-src 'none'" }
    });
  });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
}

async function runStaticReplayVerifier({ script, scenarioHelp, verify }, args = process.argv.slice(2)) {
  if (!args.length || args[0] === '--help') {
    console.log(`Usage: node scripts/${script} <dna-ir.json> <markup.html> <scenario.json>`);
    console.log('Use static markup with inline CSS. ' + scenarioHelp);
    return;
  }
  assert.equal(args.length, 3, 'Pass the DNA-IR, markup HTML and scenario JSON paths. See --help.');
  const [dna, markup, scenario] = await Promise.all(args.map(file => fs.readFile(file, 'utf8')));
  const dnaIr = JSON.parse(dna);
  const options = JSON.parse(scenario);
  const browser = await require('playwright').chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: options.viewport, serviceWorkers: 'block' });
    await loadStaticReplayMarkup(page, markup);
    const report = await verify({ ...options, page, dnaIr });
    console.log(JSON.stringify({ browser: browser.version(), ...report }, null, 2));
    if (report.status === 'failed') process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

module.exports = { loadStaticReplayMarkup, runStaticReplayVerifier };
