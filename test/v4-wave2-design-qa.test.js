'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  compileArtDirectionIR,
  validatePaintVsJobTokens,
  generateThreeVisualDirections
} = require('../src/design/art-direction-ir');
const {
  reconcileCardinality,
  buildIsolatedCapsuleCssEnvelope,
  harmonizeScopedDonation
} = require('../src/design/dna-harmonizer');
const { buildOrthogonalVariantSpecs } = require('../src/design/variant-operators');
const { runN0FastGate } = require('../src/qa/n0-fast-gate');
const { computeFrameDiff, buildContactSheetPng, buildTriptychPng } = require('../src/qa/contact-sheet-builder');

test('Wave2: Art Direction IR, DTCG Paint vs Job validation and H02 3 directions', () => {
  const ir = compileArtDirectionIR({
    clientScope: 'bevilacqua',
    referenceSlug: 'manningelliott-com',
    spectrums: { visualTemperament: 4, typeScaleContrast: 8 },
    brandPrimaryHueOklch: 295
  });
  assert.equal(ir.contextualOverrides.allowPurpleHue, true);
  assert.equal(ir.artDirectionHash.length, 64);

  const goodTokens = validatePaintVsJobTokens({
    paint: { ink900: '#141414', ink600: '#555555', paper: '#FAF9F6', sand: '#EDEAE6', gold: '#B8892D', line: '#D8D4CE' },
    job: {
      'color.surface.canvas': '{paint.paper}',
      'color.surface.elevated': '{paint.sand}',
      'color.ink.primary': '{paint.ink900}',
      'color.ink.muted': '{paint.ink600}',
      'color.accent.signal': '{paint.gold}',
      'color.border.hairline': '{paint.line}'
    }
  });
  assert.equal(goodTokens.valid, true);

  const badTokens = validatePaintVsJobTokens({
    paint: {},
    job: { 'color.surface.canvas': '#FAF9F6' }
  });
  assert.equal(badTokens.valid, false);
  assert.ok(badTokens.errors.includes('JOB_TOKEN_MUST_ALIAS_PAINT:color.surface.canvas'));

  const h02 = generateThreeVisualDirections({
    clientScope: 'jean-pacheco',
    brandName: 'Jean Pacheco Engenharia',
    referenceSlug: 'khanhnguyen-design'
  });
  assert.equal(h02.length, 3);
  assert.equal(new Set(h02.map((d) => d.artDirectionIR.artDirectionHash)).size, 3);
});

test('Wave2: DNA Harmonizer reconciles 14->8 ring cardinality and isolates CSS via @layer/@scope/:where()', () => {
  const eightProjects = Array.from({ length: 8 }, (_, i) => ({ id: `p${i + 1}`, title: `Project ${i + 1}` }));
  const rec = reconcileCardinality({
    componentId: 'vortex-ring',
    clientItems: eightProjects,
    invariant: { minItems: 12, optimalItems: 14, fallbackStrategy: 'duplicate-ring' }
  });
  assert.equal(rec.status, 'reconciled');
  assert.equal(rec.renderCount, 16);
  assert.equal(rec.multiplier, 2);
  assert.equal(rec.renderItems[0]._cyclicReplica, false);
  assert.equal(rec.renderItems[8]._cyclicReplica, true);
  assert.equal(rec.renderItems[8]._sourceIndex, 0);

  const envelope = buildIsolatedCapsuleCssEnvelope({
    capsuleId: 'vortex-stage',
    rawCss: '.vx a { color: inherit !important; }\n.vx-cta { color: var(--bg); }'
  });
  assert.ok(envelope.includes('@layer base, shell, capsules, overrides;'));
  assert.ok(envelope.includes('@scope ([data-dna-capsule="vortex-stage"])'));
  assert.ok(envelope.includes(':where(.vx) a {'));
  assert.ok(envelope.includes('.vx-cta {'));
  assert.equal(envelope.includes('!important'), false);

  const harmonized = harmonizeScopedDonation({
    globalBaseHost: { source: 'copias/khanhnguyen-design/site' },
    donation: { targetScope: 'work_stage', donorSource: 'clientes/portfolio-vortex', extractedMechanic: 'orbital_ring' },
    jobTokens: { 'color.surface.canvas': '{paint.paper}' },
    clientItems: eightProjects,
    cardinalityInvariant: { minItems: 12, fallbackStrategy: 'duplicate-ring' }
  });
  assert.equal(harmonized.cardinality.renderCount, 16);
  assert.equal(harmonized.strippedSurface.donorBrandingRemoved, true);
});

test('Wave2: Orthogonal Variant Operators produce 3 disjoint write paths and art-direction fidelity', () => {
  const ir = compileArtDirectionIR({ clientScope: 'jean-pacheco', referenceSlug: 'ref-eng' });
  const specs = buildOrthogonalVariantSpecs({
    clientScope: 'jean-pacheco',
    sectionId: 'hero',
    artDirectionIR: ir
  });
  assert.equal(specs.length, 3);
  assert.equal(new Set(specs.map((s) => s.writePath)).size, 3);
  assert.equal(specs[0].evaluationContract.fidelityLevel, 'motion-faithful');
  assert.equal(specs[1].evaluationContract.fidelityLevel, 'art-direction-faithful');
  assert.equal(specs[1].evaluationContract.usePixelDiffAgainstReference, false);
});

test('Wave2: N0 Fast Gate catches production regressions and respects brand contextual overrides', () => {
  const badHtml = `
    <main>
      <h1 data-slot="hero-h1">Este título é gigantesco e vai destruir completamente o layout editorial planejado para duas linhas</h1>
      <img src="/assets/obra.jpg" alt="Obra 1">
      <img src="/assets/obra.jpg" alt="Obra 2">
      <img src="/assets/obra.jpg" alt="Obra 3">
      <img src="/assets/sem-alt.jpg">
      <a href="about:invalid#zCSafez">Fixo (44) 3244-1084</a>
      <p>Potencialize seus resultados com Heyday Studio.</p>
    </main>
  `;
  const badCss = '.card { box-shadow: 0 0 10px #7c3aed !important; transition: opacity 0.3s ease-out; }';

  const res = runN0FastGate({
    html: badHtml,
    css: badCss,
    isCapsuleCss: true,
    bannedDonorBrands: ['Heyday'],
    editorialBudget: [{ slotId: 'hero-h1', maxChars: 60 }]
  });
  assert.equal(res.passed, false);
  assert.ok(res.durationMs < 200);

  const ids = new Set(res.violations.map((v) => v.ruleId));
  assert.ok(ids.has('HARD-LINK-001'));
  assert.ok(ids.has('HARD-MEDIA-001'));
  assert.ok(ids.has('HARD-COPY-001'));
  assert.ok(ids.has('HARD-BRAND-LEAK-001'));
  assert.ok(ids.has('HARD-STRUCT-001'));
  assert.ok(ids.has('CTX-COLOR-001'));
  assert.ok(ids.has('CTX-MOT-001'));
  assert.ok(ids.has('HARD-COPY-BUDGET-001'));

  // Override contextual: marca cuja cor oficial é violeta (hue 295) NÃO deve disparar CTX-COLOR-001
  const purpleBrandIr = compileArtDirectionIR({
    clientScope: 'violet-studio',
    referenceSlug: 'ref-editorial',
    brandPrimaryHueOklch: 295
  });
  const validCapsuleCss = buildIsolatedCapsuleCssEnvelope({
    capsuleId: 'brand-hero',
    rawCss: '.badge { border-color: #7c3aed; transition: opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1); }'
  });
  const cleanRes = runN0FastGate({
    html: '<main><h1 data-slot="hero-h1">Arquitetura de Precisão</h1><a href="tel:+554432441084">Ligar</a></main>',
    css: validCapsuleCss,
    isCapsuleCss: true,
    artDirectionIR: purpleBrandIr,
    editorialBudget: [{ slotId: 'hero-h1', maxChars: 60 }]
  });
  assert.equal(cleanRes.passed, true);
});

test('Wave2: Contact Sheet PNG encoder, Triptych and Blurred Mismatch work with zero external deps', () => {
  const mkSolid = (r, g, b) => {
    const data = new Uint8Array(8 * 8 * 4);
    for (let i = 0; i < 64; i++) {
      data[i * 4] = r;
      data[i * 4 + 1] = g;
      data[i * 4 + 2] = b;
      data[i * 4 + 3] = 255;
    }
    return { width: 8, height: 8, data };
  };

  const f1 = mkSolid(30, 30, 30);
  const f2 = mkSolid(30, 30, 30);
  // 1 partícula isolada no centro (4,4) simulando ruído estocástico
  const centerIdx = (4 * 8 + 4) * 4;
  f2.data[centerIdx] = 250;

  const exact = computeFrameDiff(f1, f2, { blurRadius: 0, channelThreshold: 18 });
  const blurred = computeFrameDiff(f1, f2, { blurRadius: 2, channelThreshold: 18 });
  assert.ok(exact.mismatchRatio > 0);
  assert.equal(blurred.mismatchRatio, 0);

  const sheet = buildContactSheetPng([f1, f2, exact.diffFrame], { columns: 3 });
  assert.equal(sheet.pngBuffer.subarray(0, 4).toString('hex'), '89504e47'); // assinatura PNG
  assert.equal(sheet.tileCount, 3);

  const triptych = buildTriptychPng(f1, f2, { blurRadius: 0 });
  assert.equal(triptych.pngBuffer.subarray(0, 4).toString('hex'), '89504e47');
  assert.equal(triptych.mismatchRatio, exact.mismatchRatio);
});
