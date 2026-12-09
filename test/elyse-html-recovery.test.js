'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const { load } = require('cheerio');
const { compileEditorialVariant } = require('../src/compiler/editorial-composition');
const { loadContract } = require('../src/design/reference-art-direction');
const { buildOrthogonalVariantSpecs } = require('../src/design/variant-operators');
const brief = {
  brand: 'Estudo', headline: 'Uma casa', premise: 'Estudo de arquitetura.',
  pauseTitle: 'O terreno', pause: 'A casa acompanha o terreno.',
  proofTitle: 'Uma casa de perto', visitTitle: 'Percurso', visit: 'Explore a casa.',
  theme: { ink: '#182519', paper: '#eff1e5', night: '#1b2a20', chalk: '#f1f0e3', accent: '#d6e3ac', rule: '#86947d' },
  exterior: { alt: 'Exterior', file: 'exterior.webp' }, courtyard: { alt: 'Pátio', file: 'patio.webp' },
  details: [{ title: 'Pedra', copy: 'Chegada.' }, { title: 'Pátio', copy: 'Jardim.' }, { title: 'Terraço', copy: 'Horizonte.' }]
};
const recoveryContent = {
  viewNotes: ['O terreno.', 'O pátio.', 'A vista.'], journeyTitle: 'Percorra a casa',
  chapterTitles: ['Chegada', 'Jardim', 'Horizonte'], faqTitle: 'Sobre o projeto',
  visitQuestion: 'Onde fica?', visitAnswer: 'O estudo é fictício.', architectureQuestion: 'Como foi desenhada?',
  film: 'encosta-abertura.mp4'
};

const contract = loadContract(path.join(__dirname, '../design-vault/elyse-residence-dev-webflow-io/art-direction.json'));
const receipt = { referenceSlug: contract.referenceSlug, contractHash: contract.contractHash, clientScope: 'elyse-test' };

test('renders recovered mechanisms as functional HTML bindings in the two approved compositions', () => {
  const specs = buildOrthogonalVariantSpecs({ clientScope: receipt.clientScope, sectionId: 'page', review: { receipt, contract } });
  const recovery = { sourceHash: 'a'.repeat(64), hero: { titleTravelPct: -50, mediaTravelPct: 30, viewportRange: 1 } };
  for (const spec of specs.slice(0, 2)) {
    const page = compileEditorialVariant({ brief, spec, recovery, recoveryContent });
    const $ = load(page.html);
    assert.equal($('#abertura').attr('data-hero-range'), '1');
    assert.equal($('video source').attr('src'), 'assets/encosta-abertura.mp4');
    assert.equal($('[data-project-gallery] [data-gallery-panel]').length, 3);
    assert.equal($('[data-project-gallery] [data-gallery-panel] img[loading="lazy"]').length, 0);
    assert.equal($('#percurso [data-chapter]').length, 3);
    assert.equal($('#perguntas details:not([open])').length, 2);
    assert.equal($('dialog [data-modal-gallery] [data-gallery-panel]').length, 2);
    assert.equal($('#visita select[required]').length, 1);
    assert.equal($('#visita [data-visit-result]').length, 1);
    assert.equal($('meta[name="reference-recovery"]').attr('content'), recovery.sourceHash);
    assert.ok(page.mediaFiles.includes('encosta-abertura.mp4'));
    assert.ok($('script[src="recovery.js"]').length);
    for (const button of $('[data-gallery-choice]').get()) {
      assert.equal($(`#${$(button).attr('aria-controls')}`).length, 1);
    }
  }
});
