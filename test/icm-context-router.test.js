const test = require('node:test');
const assert = require('node:assert/strict');
const { ContextRouter } = require('../icm/_core/context-router');
const {
  STAGES,
  STAGE_CONTRACTS,
  validateReferenceGenome,
  extractAuthorizedRefSlugs
} = require('../icm/_core/contracts');

test('ICM ContextRouter blocks cross-client file access', () => {
  const router = new ContextRouter();

  const res = router.validateContextAccess(STAGES.STAGE_02_BRAND_SPEC, [
    'clientes/cliente-b/brand-spec.json'
  ], {
    activeClientSlug: 'cliente-a'
  });

  assert.equal(res.allowed, false);
  assert.ok(res.violations.some(v => v.includes('Cross-client access violado')));
});

test('ICM ContextRouter allows access to active client files', () => {
  const router = new ContextRouter();

  const res = router.validateContextAccess(STAGES.STAGE_02_BRAND_SPEC, [
    'clientes/cliente-a/brand-spec.json'
  ], {
    activeClientSlug: 'cliente-a'
  });

  assert.equal(res.allowed, true);
  assert.equal(res.violations.length, 0);
});

test('ICM ContextRouter blocks unselected reference access', () => {
  const router = new ContextRouter();

  const res = router.validateContextAccess(STAGES.STAGE_03_SLOT_COMPOSITION, [
    'copias/unselected-ref/index.html'
  ], {
    selectedRefSlug: 'selected-ref'
  });

  assert.equal(res.allowed, false);
  assert.ok(res.violations.some(v => v.includes('Unselected reference access')));
});

test('ICM Stage Contract validates reference selection output', () => {
  const contract = STAGE_CONTRACTS[STAGES.STAGE_01_REFERENCE_SELECTION];

  const invalidRes = contract.validateOutput({});
  assert.equal(invalidRes.valid, false);

  const validRes = contract.validateOutput({
    selectedRefSlug: 'elyse-residence-dev-webflow-io',
    compatibilityScore: 92
  });
  assert.equal(validRes.valid, true);
});

test('ICM Stage Contract validates content slots against anti-slop rules', () => {
  const contract = STAGE_CONTRACTS[STAGES.STAGE_03_SLOT_COMPOSITION];

  const slopRes = contract.validateOutput({
    heroTitle: 'Lorem Ipsum Dolor Sit Amet',
    ctaButton: 'Clique Aqui'
  });
  assert.equal(slopRes.valid, false);
  assert.ok(slopRes.error.includes('Slop/Placeholder detectado'));

  const cleanRes = contract.validateOutput({
    heroTitle: 'Tecnologia Avançada para sua Empresa',
    ctaButton: 'Solicitar Orçamento'
  });
  assert.equal(cleanRes.valid, true);
});

test('ICM Stage 05 rejects a network failure in the nested quality report', () => {
  const contract = STAGE_CONTRACTS[STAGES.STAGE_05_QUALITY_GATE];
  const result = contract.validateOutput({
    status: 'failed',
    gates: {
      antiSlop: { passed: true },
      console: { passed: true, errorsCount: 0 },
      network: { passed: false, failedRequestsCount: 1 },
      structural: { passed: true, brokenImagesCount: 0 }
    }
  });

  assert.equal(result.valid, false);
  assert.equal(result.passed, false);
  assert.equal(result.networkFailures, 1);
  assert.match(result.error, /network/i);
});

test('ICM Stage 05 accepts a candidate with all nested runtime gates passed', () => {
  const contract = STAGE_CONTRACTS[STAGES.STAGE_05_QUALITY_GATE];
  const result = contract.validateOutput({
    status: 'candidate',
    gates: {
      antiSlop: { passed: true },
      console: { passed: true, errorsCount: 0 },
      network: { passed: true, failedRequestsCount: 0 },
      structural: { passed: true, brokenImagesCount: 0 }
    }
  });

  assert.equal(result.valid, true);
  assert.equal(result.passed, true);
  assert.equal(result.jsErrors, 0);
  assert.equal(result.brokenImages, 0);
  assert.equal(result.networkFailures, 0);
  assert.equal(result.error, null);
});

test('ICM Stage 05 rejects an incomplete nested quality report', () => {
  const contract = STAGE_CONTRACTS[STAGES.STAGE_05_QUALITY_GATE];
  const result = contract.validateOutput({
    status: 'candidate',
    gates: {
      antiSlop: { passed: true },
      console: { passed: true, errorsCount: 0 }
    }
  });

  assert.equal(result.valid, false);
  assert.equal(result.passed, false);
  assert.match(result.error, /incompleto/i);
});

// ============================================================================
// Multi-Referência Controlada (referenceGenome) & Isolamento ICM
// ============================================================================

test('ICM Stage 01 accepts multi-reference referenceGenome (with or without selectedRefSlug) and rejects invalid/conflicting configs', () => {
  const contract = STAGE_CONTRACTS[STAGES.STAGE_01_REFERENCE_SELECTION];

  const genomeOnly = contract.validateOutput({
    referenceGenome: {
      primary: 'elyse-residence-dev-webflow-io',
      donors: {
        spatial: 'khanhnguyen-design',
        motion: 'op-xy-76-aura-build',
        surface: 'elyse-residence-dev-webflow-io'
      }
    },
    compatibilityScore: 88,
    mutationBudget: { layout: 0.6, motion: 0.3 }
  });
  assert.equal(genomeOnly.valid, true);

  const alignedLegacyAndGenome = contract.validateOutput({
    selectedRefSlug: 'elyse-residence-dev-webflow-io',
    referenceGenome: {
      primary: 'elyse-residence-dev-webflow-io',
      donors: { motion: 'op-xy-76-aura-build' }
    },
    compatibilityScore: 91
  });
  assert.equal(alignedLegacyAndGenome.valid, true);

  // Conflito entre selectedRefSlug e referenceGenome.primary falha fechado
  const conflicting = contract.validateOutput({
    selectedRefSlug: 'khanhnguyen-design',
    referenceGenome: {
      primary: 'elyse-residence-dev-webflow-io',
      donors: { motion: 'op-xy-76-aura-build' }
    },
    compatibilityScore: 90
  });
  assert.equal(conflicting.valid, false);
  assert.match(conflicting.error, /Conflito/i);

  // Eixo desconhecido em donors falha fechado
  const invalidAxis = contract.validateOutput({
    referenceGenome: {
      primary: 'elyse-residence-dev-webflow-io',
      donors: { animation: 'op-xy-76-aura-build' }
    },
    compatibilityScore: 85
  });
  assert.equal(invalidAxis.valid, false);

  // Budget fora de [0, 1] falha fechado
  const invalidBudget = contract.validateOutput({
    referenceGenome: { primary: 'elyse-residence-dev-webflow-io' },
    compatibilityScore: 85,
    mutationBudget: { layout: 1.4 }
  });
  assert.equal(invalidBudget.valid, false);
});

test('ICM ContextRouter allows primary + declared donor references and blocks unauthorized refs and cross-client leaks', () => {
  const router = new ContextRouter();
  const referenceGenome = {
    primary: 'elyse-residence-dev-webflow-io',
    donors: {
      spatial: 'khanhnguyen-design',
      motion: 'op-xy-76-aura-build'
    }
  };

  assert.equal(validateReferenceGenome(referenceGenome).valid, true);
  assert.deepEqual(
    extractAuthorizedRefSlugs({ referenceGenome }),
    ['elyse-residence-dev-webflow-io', 'khanhnguyen-design', 'op-xy-76-aura-build']
  );

  // Primária, doadoras, cliente ativo e artefatos compartilhados do vault são permitidos
  const allowedRes = router.validateContextAccess(STAGES.STAGE_02_BRAND_SPEC, [
    'clientes/cliente-a/brand-spec.json',
    'copias/elyse-residence-dev-webflow-io/index.html',
    'copias/op-xy-76-aura-build/app.js',
    'design-vault/khanhnguyen-design/dna-ir.json',
    'design-vault/INDEX.json',
    'design-vault/patterns/easings.json'
  ], {
    activeClientSlug: 'cliente-a',
    referenceGenome
  });
  assert.equal(allowedRes.allowed, true);
  assert.equal(allowedRes.violations.length, 0);

  // Referência fora do genoma (em copias/ ou design-vault/) e vazamento cross-client são bloqueados
  const blockedRes = router.validateContextAccess(STAGES.STAGE_02_BRAND_SPEC, [
    'copias/jumpflex-com/index.html',
    'design-vault/jumpflex-com/tokens.json',
    'clientes/cliente-b/brand-spec.json'
  ], {
    activeClientSlug: 'cliente-a',
    referenceGenome
  });
  assert.equal(blockedRes.allowed, false);
  assert.equal(blockedRes.violations.length, 3);
  assert.ok(blockedRes.violations.some(v => v.includes('copias/jumpflex-com/index.html') && v.includes('Unselected reference access')));
  assert.ok(blockedRes.violations.some(v => v.includes('design-vault/jumpflex-com/tokens.json') && v.includes('Unselected reference access')));
  assert.ok(blockedRes.violations.some(v => v.includes('Cross-client access violado')));
});

test('ICM ContextRouter fails closed on invalid referenceGenome or conflict with selectedRefSlug', () => {
  const router = new ContextRouter();

  const badGenome = router.validateContextAccess(STAGES.STAGE_02_BRAND_SPEC, [
    'clientes/cliente-a/brand-spec.json'
  ], {
    activeClientSlug: 'cliente-a',
    referenceGenome: { primary: 'ref-a', donors: { invalidAxis: 'ref-b' } }
  });
  assert.equal(badGenome.allowed, false);
  assert.ok(badGenome.violations.some(v => v.includes('ReferenceGenome inválido')));

  const conflictRes = router.validateContextAccess(STAGES.STAGE_02_BRAND_SPEC, [
    'clientes/cliente-a/brand-spec.json'
  ], {
    activeClientSlug: 'cliente-a',
    selectedRefSlug: 'ref-a',
    referenceGenome: { primary: 'ref-b' }
  });
  assert.equal(conflictRes.allowed, false);
  assert.ok(conflictRes.violations.some(v => v.includes('Conflito de escopo de referência')));
});

test('ICM ContextRouter resolveStageInputs preserves legacy single-ref and exposes L0/L1 donorReferences without donor skeletonHtml', () => {
  const router = new ContextRouter();

  const legacy = router.resolveStageInputs(STAGES.STAGE_04_BUILD_COMPILATION, {
    clientSlug: 'cliente-a',
    refSlug: 'elyse-residence-dev-webflow-io'
  });
  assert.deepEqual(legacy, {
    skeletonHtml: 'design-vault/elyse-residence-dev-webflow-io/skeleton.html',
    contentSlots: 'clientes/cliente-a/content-slots.json',
    brandSpec: 'clientes/cliente-a/brand-spec.json',
    targetOutput: 'clientes/cliente-a/site/index.html'
  });

  const multi = router.resolveStageInputs(STAGES.STAGE_04_BUILD_COMPILATION, {
    clientSlug: 'cliente-a',
    referenceGenome: {
      primary: 'elyse-residence-dev-webflow-io',
      donors: {
        motion: 'op-xy-76-aura-build',
        spatial: 'khanhnguyen-design'
      }
    }
  });
  assert.equal(multi.skeletonHtml, 'design-vault/elyse-residence-dev-webflow-io/skeleton.html');
  assert.equal(multi.referenceDnaIr, 'design-vault/elyse-residence-dev-webflow-io/dna-ir.json');
  assert.equal(multi.donorReferences.motion.dnaIr, 'design-vault/op-xy-76-aura-build/dna-ir.json');
  assert.equal(multi.donorReferences.spatial.ingestionBrief, 'design-vault/khanhnguyen-design/INGESTION_BRIEF.md');
  assert.equal(multi.donorReferences.motion.skeletonHtml, undefined);
});
