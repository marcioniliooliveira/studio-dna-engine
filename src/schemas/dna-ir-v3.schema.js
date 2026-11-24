'use strict';

const { sha256Canonical } = require('../intake/intake-shield');

const ALLOWED_SOURCE_TYPES = new Set(['live-url', 'local-clone', 'video', 'gif', 'lottie', 'rive', 'gltf']);
const ALLOWED_FALLBACK_STRATEGIES = new Set(['duplicate-ring', 'reflow-grid', 'truncate-safe', 'disable-pin']);
const ALLOWED_FIDELITY_LEVELS = new Set(['pixel-faithful', 'motion-faithful', 'mixed', 'art-direction-faithful']);

function isFiniteNumber(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

/**
 * Valida o contrato canônico DNA IR v3 em modo fail-closed.
 */
function validateDnaIrV3(doc) {
  const errors = [];
  if (!doc || typeof doc !== 'object') {
    return { valid: false, errors: ['DNA_IR_NOT_OBJECT'], hash: null };
  }

  if (doc.schemaVersion !== '3.0.0') errors.push('INVALID_SCHEMA_VERSION_EXPECTED_3_0_0');
  if (!doc.referenceSlug || !/^[a-z0-9-]+$/.test(doc.referenceSlug)) errors.push('INVALID_REFERENCE_SLUG');
  if (!ALLOWED_SOURCE_TYPES.has(doc.sourceType)) errors.push('INVALID_SOURCE_TYPE');

  // 1. Capture Environment & Immutability Provenance
  if (!doc.provenance || !doc.provenance.sourceHash || !doc.provenance.captureEnvironmentHash) {
    errors.push('MISSING_IMMUTABLE_PROVENANCE_HASHES');
  }

  // 2. Editorial Budget (Copy-Slot Grammar)
  if (!Array.isArray(doc.editorialBudget) || doc.editorialBudget.length === 0) {
    errors.push('MISSING_EDITORIAL_BUDGET');
  } else {
    doc.editorialBudget.forEach((slot, i) => {
      if (!slot.slotId || !slot.role) errors.push(`EDITORIAL_SLOT_${i}_MISSING_ID_OR_ROLE`);
      if (!isFiniteNumber(slot.idealChars) || !isFiniteNumber(slot.maxChars) || slot.maxChars < slot.idealChars) {
        errors.push(`EDITORIAL_SLOT_${i}_INVALID_CHAR_BUDGET`);
      }
      if (!isFiniteNumber(slot.maxLinesAt1440) || slot.maxLinesAt1440 < 1) {
        errors.push(`EDITORIAL_SLOT_${i}_INVALID_MAX_LINES`);
      }
    });
  }

  // 3. Media Art Direction & Unique Asset Inventory
  if (!doc.mediaArtDirection || typeof doc.mediaArtDirection !== 'object') {
    errors.push('MISSING_MEDIA_ART_DIRECTION');
  } else {
    const m = doc.mediaArtDirection;
    if (!isFiniteNumber(m.uniqueAssetSlotsRequired) || m.uniqueAssetSlotsRequired < 0) {
      errors.push('INVALID_UNIQUE_ASSET_SLOTS_REQUIRED');
    }
    if (!Array.isArray(m.slots)) {
      errors.push('MISSING_MEDIA_SLOTS_ARRAY');
    }
  }

  // 4. Cardinality Invariants (previne falhas matemáticas como anel 14 -> 8)
  if (!Array.isArray(doc.cardinalityInvariants)) {
    errors.push('MISSING_CARDINALITY_INVARIANTS');
  } else {
    doc.cardinalityInvariants.forEach((inv, i) => {
      if (!inv.componentId) errors.push(`CARDINALITY_${i}_MISSING_COMPONENT_ID`);
      if (!isFiniteNumber(inv.minItems) || !isFiniteNumber(inv.optimalItems) || inv.minItems < 1) {
        errors.push(`CARDINALITY_${i}_INVALID_BOUNDS`);
      }
      if (!ALLOWED_FALLBACK_STRATEGIES.has(inv.fallbackStrategy)) {
        errors.push(`CARDINALITY_${i}_INVALID_FALLBACK_STRATEGY`);
      }
    });
  }

  // 5. Responsive Transform Matrix (Multi-Viewport DNA)
  if (!doc.responsiveTransformMatrix || !doc.responsiveTransformMatrix.desktop1440 || !doc.responsiveTransformMatrix.mobile390) {
    errors.push('MISSING_MULTI_VIEWPORT_MATRIX_1440_AND_390');
  }

  // 6. Motion Replay Targets (proíbe falsos positivos de frame final)
  if (Array.isArray(doc.motionTargets)) {
    doc.motionTargets.forEach((mt, i) => {
      if (!mt.targetId || !mt.selector) errors.push(`MOTION_TARGET_${i}_MISSING_IDENTITY`);
      if (!Array.isArray(mt.checkpoints) || mt.checkpoints.length < 3) {
        errors.push(`MOTION_TARGET_${i}_REQUIRES_INITIAL_INTERMEDIATE_FINAL_CHECKPOINTS`);
      }
      if (mt.fidelityLevel && !ALLOWED_FIDELITY_LEVELS.has(mt.fidelityLevel)) {
        errors.push(`MOTION_TARGET_${i}_INVALID_FIDELITY_LEVEL`);
      }
      if (!mt.reducedMotionFallback) {
        errors.push(`MOTION_TARGET_${i}_MISSING_REDUCED_MOTION_FALLBACK`);
      }
    });
  }

  if (errors.length > 0) {
    return { valid: false, errors, hash: null };
  }

  return {
    valid: true,
    errors: [],
    hash: sha256Canonical(doc)
  };
}

/**
 * Projeta o DNA IR v3 em 3 níveis de resolução (ICM Progressive Disclosure)
 * para maximizar sinal e evitar saturação de contexto no LLM.
 */
function projectDnaIrResolution(doc, level = 'L0', sectionId = null) {
  const check = validateDnaIrV3(doc);
  if (!check.valid) {
    throw new Error(`INVALID_DNA_IR_V3: ${check.errors.join(', ')}`);
  }

  if (level === 'L0') {
    return {
      resolution: 'L0_EXECUTIVE',
      referenceSlug: doc.referenceSlug,
      sourceType: doc.sourceType,
      irHash: check.hash,
      aestheticMetrics: doc.aestheticMetrics || {},
      pagePacingMap: (doc.sections || []).map((s) => ({
        sectionId: s.sectionId,
        archetype: s.archetype,
        surfacePolarity: s.surfacePolarity,
        motionIntensity: s.motionIntensity
      })),
      mediaSummary: {
        uniqueAssetSlotsRequired: doc.mediaArtDirection.uniqueAssetSlotsRequired,
        dominantTreatment: doc.mediaArtDirection.dominantTreatment || 'editorial'
      },
      contactSheetPath: doc.artifacts?.contactSheetPath || null
    };
  }

  if (level === 'L1') {
    const filterBySection = (arr) =>
      sectionId ? (arr || []).filter((x) => !x.sectionId || x.sectionId === sectionId) : (arr || []);

    return {
      resolution: 'L1_SECTION_CONTRACT',
      referenceSlug: doc.referenceSlug,
      sectionId: sectionId || 'all',
      irHash: check.hash,
      editorialBudget: filterBySection(doc.editorialBudget),
      mediaSlots: filterBySection(doc.mediaArtDirection.slots),
      cardinalityInvariants: filterBySection(doc.cardinalityInvariants),
      motionTargets: filterBySection(doc.motionTargets),
      responsiveTransformMatrix: doc.responsiveTransformMatrix,
      glSummaryMarkdown: doc.artifacts?.glSummaryMarkdown || null
    };
  }

  if (level === 'L2') {
    return {
      resolution: 'L2_FORENSIC_FULL',
      irHash: check.hash,
      fullDocument: doc
    };
  }

  throw new Error(`UNKNOWN_RESOLUTION_LEVEL: ${level}`);
}

module.exports = {
  validateDnaIrV3,
  projectDnaIrResolution,
  ALLOWED_SOURCE_TYPES,
  ALLOWED_FALLBACK_STRATEGIES,
  ALLOWED_FIDELITY_LEVELS
};
