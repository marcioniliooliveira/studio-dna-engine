'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const { load } = require('cheerio');
const { chromium } = require('playwright');
const { loadContract } = require('../src/design/reference-art-direction');
const { buildOrthogonalVariantSpecs } = require('../src/design/variant-operators');

test('approved editorial and media operators compile the same brief into distinct, deterministic page structures', () => {
  const { compileEditorialVariant } = require('../src/compiler/editorial-composition');
  const contract = loadContract(path.join(__dirname, '../design-vault/elyse-residence-dev-webflow-io/art-direction.json'));
  const receipt = { referenceSlug: contract.referenceSlug, contractHash: contract.contractHash, clientScope: 'elyse-test' };
  const brief = {
    brand: 'Estudo Arquitetônico', headline: 'À beira & à sombra', premise: 'Uma casa na encosta.',
    pauseTitle: 'Uma pausa', pause: 'A água atravessa o jardim.',
    proofTitle: 'De perto', visitTitle: 'Uma visita', visit: 'Percorra o desenho.',
    theme: { ink: '#182519', paper: '#eff1e5', night: '#1b2a20', chalk: '#f1f0e3', accent: '#d6e3ac', rule: '#86947d' },
    exterior: { alt: 'Exterior', file: 'exterior.webp' }, courtyard: { alt: 'Pátio', file: 'patio.webp' },
    details: [{ title: 'Pedra', copy: 'Um percurso.' }, { title: 'Luz', copy: 'Uma fenda.' },
      { title: 'Água', copy: 'Um jardim.' }]
  };
  const specs = buildOrthogonalVariantSpecs({ clientScope: receipt.clientScope, sectionId: 'page', review: { receipt, contract } });
  const variants = specs.slice(0, 2).map(spec => compileEditorialVariant({ brief, spec }));
  assert.deepEqual(compileEditorialVariant({ brief, spec: specs[0] }), variants[0]);
  assert.match(variants[0].css, /--paper: #eff1e5/);
  const [editorial, media] = variants.map(result => load(result.html));
  for (const $ of [editorial, media]) {
    assert.equal($('h1').text(), brief.headline);
    assert.deepEqual($('main > section').map((i, el) => $(el).attr('id')).get(), ['abertura', 'pausa', 'projeto', 'visita']);
    assert.equal($('dialog').length, 1);
  }
  assert.equal(editorial('.hero-grid').children().first().prop('tagName'), 'HEADER');
  assert.equal(media('.hero-grid').children().first().prop('tagName'), 'FIGURE');
  assert.notEqual(editorial('#projeto').children().first().prop('tagName'), media('#projeto').children().first().prop('tagName'));
  const mutated = { ...specs[0], variation: { ...specs[0].variation, bodyMeasureCh: 100 } };
  assert.throws(() => compileEditorialVariant({ brief, spec: mutated }), /P1/);
});

test('the browser craft gate reads a page that disallows inline scripts', async () => {
  const { runImpeccableGate } = require('../src/qa/impeccable-gate');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent('<meta http-equiv="Content-Security-Policy" content="script-src \'self\'"><main><h1>Estudo</h1></main>');
    const result = await runImpeccableGate(page);
    assert.equal(typeof result.passed, 'boolean');
    assert.equal(await page.evaluate(() => typeof window.impeccableDetect), 'function');
  } finally {
    await browser.close();
  }
});
