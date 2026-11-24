'use strict';

const { sha256Canonical } = require('../intake/intake-shield');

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
  harmonizedDonation = null
}) {
  if (!clientScope || !sectionId || !artDirectionIR) {
    throw new Error('VARIANT_SPEC_MISSING_REQUIRED_INPUTS');
  }

  return Object.values(VARIANT_OPERATORS).map((op) => {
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
        lockedInvariants: artDirectionIR.lockedInvariants || []
      },
      contextL1: dnaIrL1,
      clientFactsP0,
      harmonizationHash: harmonizedDonation?.harmonizationHash || null,
      artDirectionHash: artDirectionIR.artDirectionHash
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
