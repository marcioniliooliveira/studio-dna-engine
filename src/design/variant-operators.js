'use strict';

const { sha256Canonical } = require('../intake/intake-shield');
const { ELYSE_SLUG, validateContract, requiresElyseArtDirection } = require('./reference-art-direction');
const { buildMechanismVariantSpecs } = require('./mechanism-art-direction');
const { hasVersionedEvidence, verifyDnaIrReference } = require('../pipeline/compiler-context');

const VARIANT_OPERATORS = Object.freeze({
  A_FAITHFUL_ADAPTED: {
    id: 'variant-a-faithful',
    label: 'A — Fiel à Referência (Adaptada)',
    fidelityLevel: 'motion-faithful',
    structuralDelta:
      'Preserva topologia e ritmo da referência-base aplicando 100% dos fatos P0, mídia única e tokens Job do cliente.',
    layoutDirective: 'KEEP_REFERENCE_TOPOLOGY',
    polarityMode: 'MATCH_PAGE_MAP',
    mediaEmphasis: 'BALANCED'
  },
  B_EDITORIAL_POLARITY: {
    id: 'variant-b-editorial',
    label: 'B — Foco Tipográfico & Inversão de Polaridade',
    fidelityLevel: 'art-direction-faithful',
    structuralDelta:
      'Eleva escala do headline em +15%, reorganiza grid em split assimétrico 65/35 e inverte polaridade da superfície mantendo contraste APCA >= 75.',
    layoutDirective: 'ASYMMETRIC_TYPOGRAPHIC_SPLIT_65_35',
    polarityMode: 'INVERT_SURFACE_POLARITY',
    mediaEmphasis: 'COMPACT_SUPPORTING'
  },
  C_SPATIAL_MEDIA_FOCUS: {
    id: 'variant-c-spatial',
    label: 'C — Protagonismo de Mídia & Interação Espacial',
    fidelityLevel: 'art-direction-faithful',
    structuralDelta:
      'Promove mídia/canvas principal a palco dominante ancorado ao viewport com copy ancorado em rail lateral/rodapé e revelação progressiva no scroll.',
    layoutDirective: 'STAGE_DOMINANT_WITH_ANCHORED_RAIL',
    polarityMode: 'DEEP_IMMERSIVE',
    mediaEmphasis: 'HERO_DOMINANT'
  }
});

const ELYSE_OPERATORS = [
  { id: 'editorial-reading', label: 'Leitura editorial', layoutDirective: 'TEXT_FIRST_SPLIT', mediaEmphasis: 'SUPPORTING',
    fidelityLevel: 'art-direction-faithful', fractions: { typeScaleRatio: 0.8, gridPrimaryShare: 0.8, whitespaceRatio: 0.65 } },
  { id: 'architectural-frame', label: 'Enquadramento arquitetônico', layoutDirective: 'MEDIA_FIRST_SPLIT', mediaEmphasis: 'DOMINANT',
    fidelityLevel: 'art-direction-faithful', fractions: { typeScaleRatio: 0.25, gridPrimaryShare: 0.9, whitespaceRatio: 0.3 } },
  { id: 'project-evidence', label: 'Sequência de provas do projeto', layoutDirective: 'PROJECT_EVIDENCE_FLOW', mediaEmphasis: 'BALANCED',
    fidelityLevel: 'art-direction-faithful', fractions: { bodyMeasureCh: 0.8, mobileSectionGapPx: 0.75, motionDurationScale: 0.25 } }
];

/**
 * Constrói 3 pacotes de tarefa ortogonais prontos para fan-out paralelo no DAG Scheduler
 * (cada variante escreve em diretório disjunto para zero colisão de write-lock).
 */
function buildOrthogonalVariantSpecs({
  clientScope,
  sectionId,
  artDirectionIR,
  dnaIrL1 = null,
  clientFactsP0 = {},
  harmonizedDonation = null,
  review = null,
  mechanismReview = null
}) {
  if (mechanismReview) {
    if (dnaIrL1) verifyDnaIrReference(dnaIrL1, mechanismReview.compilerContext.l1Ref);
    return buildMechanismVariantSpecs({ ...mechanismReview, clientScope });
  }
  require('../quality/mechanism-readiness').denyLegacy('orthogonal-presets');
  if ((dnaIrL1 && hasVersionedEvidence(dnaIrL1)) || artDirectionIR?.kind === 'mechanism-art-direction') {
    throw new Error('ART_DIRECTION_HUMAN_APPROVAL_REQUIRED_FOR_MECHANISM_L1');
  }
  if (!clientScope || !sectionId || (!artDirectionIR && !review)) {
    throw new Error('VARIANT_SPEC_MISSING_REQUIRED_INPUTS');
  }
  let contract;
  if (review || requiresElyseArtDirection({ clientScope, artDirectionIR, dnaIrL1 })) {
    if (!review?.receipt || !review.contract) throw new Error('ART_DIRECTION_APPROVAL_REQUIRED');
    contract = validateContract(review.contract);
    if (contract.referenceSlug !== ELYSE_SLUG || review.receipt.referenceSlug !== contract.referenceSlug ||
        review.receipt.contractHash !== contract.contractHash || review.receipt.clientScope !== clientScope) {
      throw new Error('ART_DIRECTION_APPROVAL_REQUIRED');
    }
  }

  const operators = contract ? ELYSE_OPERATORS : Object.values(VARIANT_OPERATORS);
  return operators.map(({ fractions, ...op }) => {
    const variation = contract && Object.fromEntries(Object.entries(contract.p1).map(([axis, { min, max }]) => {
      const value = min + (max - min) * (fractions[axis] ?? 0.5);
      const rounded = Number(value.toFixed(['ch', 'px'].includes(contract.p1[axis].unit) ? 0 : 2));
      return [axis, Math.min(max, Math.max(min, rounded))];
    }));
    const spec = {
      variantId: `${sectionId}--${op.id}`,
      clientScope,
      sectionId,
      operator: op,
      writePath: `clientes/${clientScope}/variants/${sectionId}/${op.id}/`,
      evaluationContract: {
        fidelityLevel: op.fidelityLevel,
        usePixelDiffAgainstReference: op.fidelityLevel === 'pixel-faithful',
        evaluateAgainstArtDirectionIR: true,
        requireN0FastGate: true,
        requireN1RuntimeGeometry: true,
        lockedInvariants: contract ? contract.p0.map(item => item.rule) : artDirectionIR.lockedInvariants || [],
        ...(contract ? { mutableRanges: contract.p1 } : {})
      },
      contextL1: dnaIrL1,
      clientFactsP0,
      harmonizationHash: harmonizedDonation?.harmonizationHash || null,
      artDirectionHash: contract?.contractHash ?? artDirectionIR.artDirectionHash,
      ...(contract ? { artDirectionContract: contract, variation } : {})
    };

    return {
      ...spec,
      specHash: sha256Canonical(spec)
    };
  });
}

module.exports = {
  VARIANT_OPERATORS,
  buildOrthogonalVariantSpecs
};
