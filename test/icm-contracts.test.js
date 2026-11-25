const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const {
  STAGES,
  STAGE_CONTRACTS,
  DnaIrSchema,
  CapabilityGraphSchema,
  MutationSchema,
  ConstraintGraphSchema,
  validateDnaIr,
  validateCapabilityGraph,
  validateMutation,
  validateConstraintGraph
} = require('../icm/_core/contracts');

const OPXY_DNA_IR_PATH = path.resolve(
  __dirname,
  '../design-vault/op-xy-76-aura-build/dna-ir.json'
);

function loadSpecimenDnaIr() {
  return JSON.parse(fs.readFileSync(OPXY_DNA_IR_PATH, 'utf8'));
}

function buildValidMutation() {
  return {
    mutationId: 'mut-2026-001',
    parentBuildHash: 'sha256:abcdef1234567890',
    intent: {
      description: 'Divergir layout mantendo física de scroll e contraste APCA',
      strategy: 'structural-recomposition'
    },
    budget: {
      content: 0.9,
      color: 0.85,
      typography: 0.6,
      material: 0.5,
      motion: 0.25,
      layout: 0.7,
      interaction: 0.3,
      structure: 0.65
    },
    requestedDelta: {
      'hero.surface.ambientDarkness': '#101216',
      'hero.layout.asymmetry': 'right-heavy'
    },
    resolvedDelta: {
      'hero.surface.ambientDarkness': '#101216'
    },
    derivedCompensations: [
      { constraintId: 'c-contrast-background-product', applied: true }
    ],
    localityScore: 0.72,
    status: 'proposed'
  };
}

function buildValidConstraintGraph() {
  return {
    constraints: [
      {
        id: 'c-contrast-background-product',
        type: 'adaptive',
        source: 'hero.surface.ambientDarkness',
        target: 'hero.surface.backdrop.toneGradient',
        rule: 'apca-minimum-contrast',
        compensation: {
          action: 'adjust-lightness',
          parameter: 'hero.surface.backdrop.toneGradient',
          formula: 'clamp(L + 0.18, 0.2, 0.92)'
        }
      },
      {
        id: 'c-zero-overflow',
        type: 'hard',
        source: 'viewport.width',
        target: 'page.document',
        rule: 'scrollWidth <= innerWidth'
      },
      {
        id: 'c-reduced-motion',
        type: 'invariant',
        source: 'prefers-reduced-motion',
        target: 'motion.cameraGlidingDamp',
        rule: 'a11y-motion-dampening'
      }
    ]
  };
}

// ============================================================================
// Exports & Stage Contracts sanity
// ============================================================================

test('ICM Contracts: exports Zod schemas, validators and all 5 canonical stages', () => {
  assert.ok(DnaIrSchema && typeof DnaIrSchema.safeParse === 'function');
  assert.ok(CapabilityGraphSchema && typeof CapabilityGraphSchema.safeParse === 'function');
  assert.ok(MutationSchema && typeof MutationSchema.safeParse === 'function');
  assert.ok(ConstraintGraphSchema && typeof ConstraintGraphSchema.safeParse === 'function');

  assert.equal(Object.keys(STAGES).length, 5);
  for (const stageId of Object.values(STAGES)) {
    assert.ok(STAGE_CONTRACTS[stageId], `STAGE_CONTRACTS ausente para ${stageId}`);
    assert.equal(typeof STAGE_CONTRACTS[stageId].validateOutput, 'function');
  }
});

// ============================================================================
// DNA-IR validation (positive & fail-closed negative)
// ============================================================================

test('validateDnaIr: accepts canonical specimen design-vault/op-xy-76-aura-build/dna-ir.json', () => {
  const specimen = loadSpecimenDnaIr();
  const res = validateDnaIr(specimen);
  assert.deepEqual(res, { valid: true });
});

test('validateDnaIr: accepts falsy defined parameter values (0, false, empty string)', () => {
  const specimen = loadSpecimenDnaIr();
  specimen.parameters.push(
    {
      id: 'motion.initialOffset',
      category: 'motion',
      type: 'NumberRange',
      value: 0,
      mutability: 'mutable'
    },
    {
      id: 'interaction.autoplay',
      category: 'interaction',
      type: 'Boolean',
      value: false,
      mutability: 'mutable'
    },
    {
      id: 'hero.copy.eyebrow',
      category: 'content',
      type: 'StringText',
      value: '',
      mutability: 'mutable'
    }
  );
  const res = validateDnaIr(specimen);
  assert.deepEqual(res, { valid: true });
});

test('validateDnaIr: rejects non-object root inputs (null, array, primitive)', () => {
  for (const bad of [null, undefined, [], 'dna', 42]) {
    const res = validateDnaIr(bad);
    assert.equal(res.valid, false);
    assert.equal(typeof res.error, 'string');
    assert.ok(res.error.length > 0);
  }
});

test('validateDnaIr: rejects missing required root fields', () => {
  const specimen = loadSpecimenDnaIr();
  delete specimen.bindings;
  const res = validateDnaIr(specimen);
  assert.equal(res.valid, false);
  assert.match(res.error, /bindings/i);
});

test('validateDnaIr: rejects non-semver schemaVersion and blank specimen', () => {
  const badSemver = loadSpecimenDnaIr();
  badSemver.schemaVersion = 'v1.0';
  const resSemver = validateDnaIr(badSemver);
  assert.equal(resSemver.valid, false);
  assert.match(resSemver.error, /schemaVersion/i);

  const badSpecimen = loadSpecimenDnaIr();
  badSpecimen.specimen = '   ';
  const resSpecimen = validateDnaIr(badSpecimen);
  assert.equal(resSpecimen.valid, false);
  assert.match(resSpecimen.error, /specimen/i);
});

test('validateDnaIr: rejects framework-coupled parameter IDs (fail-closed neutrality)', () => {
  const forbiddenIds = [
    'motion.gsap_timeline_speed',
    'camera.threejs_fov',
    'camera.Three.js_rig',
    'scene.spline_target',
    'ui.react_state',
    'ui.vue_transition'
  ];

  for (const badId of forbiddenIds) {
    const specimen = loadSpecimenDnaIr();
    specimen.parameters[0].id = badId;
    const res = validateDnaIr(specimen);
    assert.equal(res.valid, false, `Deveria rejeitar ID acoplado: ${badId}`);
    assert.match(res.error, /framework-neutral/i);
  }
});

test('validateDnaIr: rejects parameter with missing value, invalid category, type, mutability or confidence', () => {
  const missingValue = loadSpecimenDnaIr();
  delete missingValue.parameters[0].value;
  assert.equal(validateDnaIr(missingValue).valid, false);

  const badCategory = loadSpecimenDnaIr();
  badCategory.parameters[0].category = 'branding';
  assert.equal(validateDnaIr(badCategory).valid, false);

  const badType = loadSpecimenDnaIr();
  badType.parameters[0].type = 'ShaderUniform';
  assert.equal(validateDnaIr(badType).valid, false);

  const badMutability = loadSpecimenDnaIr();
  badMutability.parameters[0].mutability = 'readonly';
  assert.equal(validateDnaIr(badMutability).valid, false);

  const badConfidence = loadSpecimenDnaIr();
  badConfidence.parameters[0].confidence = 1.25;
  assert.equal(validateDnaIr(badConfidence).valid, false);
});

test('validateDnaIr: rejects invalid binding adapter, malformed section and incomplete invariant', () => {
  const badAdapter = loadSpecimenDnaIr();
  badAdapter.bindings[0].adapter = 'webflow';
  assert.equal(validateDnaIr(badAdapter).valid, false);

  const badSection = loadSpecimenDnaIr();
  delete badSection.sections[0].role;
  assert.equal(validateDnaIr(badSection).valid, false);

  const badInvariant = loadSpecimenDnaIr();
  delete badInvariant.invariants[0].description;
  assert.equal(validateDnaIr(badInvariant).valid, false);
});

// ============================================================================
// Capability Graph validation
// ============================================================================

test('validateCapabilityGraph: accepts valid capabilities and rejects out-of-range or wrong types', () => {
  const validGraph = {
    motion: { active: true, confidence: 0.95, driver: 'cdp-timemachine', provenance: 'runtime' },
    webgl: { active: false, confidence: 0.0 }
  };
  assert.deepEqual(validateCapabilityGraph(validGraph), { valid: true });

  assert.equal(validateCapabilityGraph(null).valid, false);
  assert.equal(validateCapabilityGraph([]).valid, false);
  assert.equal(validateCapabilityGraph({ motion: { active: 'yes', confidence: 0.8 } }).valid, false);
  assert.equal(validateCapabilityGraph({ motion: { active: true, confidence: 1.01 } }).valid, false);
  assert.equal(validateCapabilityGraph({ motion: { active: true, confidence: -0.1 } }).valid, false);
});

// ============================================================================
// Constraint Graph validation
// ============================================================================

test('validateConstraintGraph: accepts hard, adaptive (with compensation) and invariant constraints', () => {
  const graph = buildValidConstraintGraph();
  assert.deepEqual(validateConstraintGraph(graph), { valid: true });
});

test('validateConstraintGraph: rejects missing constraints array, invalid type or malformed compensation', () => {
  assert.equal(validateConstraintGraph(null).valid, false);
  assert.equal(validateConstraintGraph({}).valid, false);

  const badType = buildValidConstraintGraph();
  badType.constraints[0].type = 'soft';
  assert.equal(validateConstraintGraph(badType).valid, false);

  const missingRule = buildValidConstraintGraph();
  delete missingRule.constraints[1].rule;
  assert.equal(validateConstraintGraph(missingRule).valid, false);

  const badComp = buildValidConstraintGraph();
  badComp.constraints[0].compensation = { formula: 123 };
  assert.equal(validateConstraintGraph(badComp).valid, false);
});

test('validateMutation: accepts valid mutation spec and rejects invalid budget, missing intent or bad status', () => {
  const mut = buildValidMutation();
  assert.deepEqual(validateMutation(mut), { valid: true });

  assert.equal(validateMutation(null).valid, false);
  assert.equal(validateMutation({}).valid, false);

  const missingIntent = buildValidMutation();
  delete missingIntent.intent;
  assert.equal(validateMutation(missingIntent).valid, false);

  const badBudget = buildValidMutation();
  badBudget.budget.motion = 1.5; // > 1.0
  assert.equal(validateMutation(badBudget).valid, false);

  const badStatus = buildValidMutation();
  badStatus.status = 'unknown_status';
  assert.equal(validateMutation(badStatus).valid, false);
});
