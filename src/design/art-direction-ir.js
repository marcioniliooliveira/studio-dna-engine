'use strict';

const { sha256Canonical } = require('../intake/intake-shield');

const REQUIRED_JOB_TOKENS = Object.freeze([
  'color.surface.canvas',
  'color.surface.elevated',
  'color.ink.primary',
  'color.ink.muted',
  'color.accent.signal',
  'color.border.hairline'
]);

function clampSpectrum(value, fallback = 5) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(10, Math.round(n * 10) / 10));
}

/**
 * Compila direcionamento humano + assinatura da referência no contrato Art Direction IR.
 * Substitui adjetivos vagos ("moderno e premium") por eixos mensuráveis e invariantes travados.
 */
function compileArtDirectionIR({
  clientScope,
  brandName,
  referenceSlug,
  spectrums = {},
  surfaceCadence = ['dark', 'light', 'sand', 'dark'],
  typeScaleRatio = 4.5,
  whitespaceRatioRange = [0.38, 0.56],
  gridAsymmetryIndex = 0.55,
  scrollRegime = 'inertia-smooth',
  lockedInvariants = [],
  mutableAxes = ['brand_palette_oklch', 'typography_family_same_class', 'domain_copy', 'client_media'],
  brandPrimaryHueOklch = null
}) {
  if (!clientScope || !referenceSlug) {
    throw new Error('ART_DIRECTION_MISSING_SCOPE_OR_REFERENCE');
  }

  const calibratedSpectrums = {
    visualTemperament: clampSpectrum(spectrums.visualTemperament, 6),       // 0 Editorial Contido <-> 10 Expressivo
    informationDensity: clampSpectrum(spectrums.informationDensity, 4),     // 0 Espaço Negativo <-> 10 Utilitário
    typeScaleContrast: clampSpectrum(spectrums.typeScaleContrast, 7),       // 0 Moderado <-> 10 Monumental
    geometricRigidity: clampSpectrum(spectrums.geometricRigidity, 6),       // 0 Orgânico <-> 10 Brutalista 0px
    kineticEnergy: clampSpectrum(spectrums.kineticEnergy, 7),               // 0 Sutil <-> 10 Scroll/WebGL Coreografado
    commercialPosture: clampSpectrum(spectrums.commercialPosture, 5)        // 0 Portfólio/Editorial <-> 10 Conversão Direta
  };

  const defaultLocked = [
    `type_scale_ratio >= ${Number(typeScaleRatio).toFixed(2)}`,
    `whitespace_ratio in [${whitespaceRatioRange[0]}, ${whitespaceRatioRange[1]}]`,
    `grid_asymmetry_index >= ${Number(gridAsymmetryIndex).toFixed(2)}`,
    `surface_cadence: ${surfaceCadence.join(' -> ')}`,
    `scroll_regime: ${scrollRegime}`
  ];

  const ir = {
    schemaVersion: '4.0.0',
    clientScope,
    brandName: brandName || clientScope,
    referenceSlug,
    calibratedSpectrums,
    aestheticSignature: {
      surfaceCadence,
      typeScaleRatio,
      whitespaceRatioRange,
      gridAsymmetryIndex,
      scrollRegime,
      brandPrimaryHueOklch
    },
    lockedInvariants: Array.from(new Set([...defaultLocked, ...lockedInvariants])),
    mutableAxes: Array.from(new Set(mutableAxes)),
    contextualOverrides: {
      allowPurpleHue:
        Number.isFinite(brandPrimaryHueOklch) &&
        brandPrimaryHueOklch >= 280 &&
        brandPrimaryHueOklch <= 315
    }
  };

  return {
    ...ir,
    artDirectionHash: sha256Canonical(ir)
  };
}

/**
 * Valida separação estrita W3C DTCG 2025.10 Paint vs. Job:
 * componentes só podem referenciar tokens Job (`{paint.<key>}`),
 * nunca valores hex literais diretamente na camada semântica.
 */
function validatePaintVsJobTokens(tokenPack) {
  const errors = [];
  if (!tokenPack || typeof tokenPack !== 'object') {
    return { valid: false, errors: ['TOKEN_PACK_NOT_OBJECT'], tokenHash: null };
  }

  const paint = tokenPack.paint || {};
  const job = tokenPack.job || {};

  for (const requiredKey of REQUIRED_JOB_TOKENS) {
    const val = job[requiredKey];
    if (!val || typeof val !== 'string') {
      errors.push(`MISSING_REQUIRED_JOB_TOKEN:${requiredKey}`);
      continue;
    }
    const aliasMatch = val.match(/^\{paint\.([a-zA-Z0-9._-]+)\}$/);
    if (!aliasMatch) {
      errors.push(`JOB_TOKEN_MUST_ALIAS_PAINT:${requiredKey}`);
    } else if (!(aliasMatch[1] in paint)) {
      errors.push(`UNRESOLVED_PAINT_ALIAS:${requiredKey}->${aliasMatch[1]}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    tokenHash: errors.length === 0 ? sha256Canonical({ paint, job }) : null
  };
}

/**
 * Gera 3 propostas estruturadas de Direção Visual para o checkpoint humano H02,
 * todas validadas sob separação estrita Paint vs. Job antes da construção de seções.
 */
function generateThreeVisualDirections({
  clientScope,
  brandName,
  referenceSlug,
  brandAccentHex = '#B8892D',
  brandPrimaryHueOklch = null
}) {
  require('../quality/mechanism-readiness').denyLegacy('generateThreeVisualDirections');
  const presets = [
    {
      directionId: 'h02-editorial-light',
      label: 'Direção 1 — Editorial Claro & Arquitetural',
      polarity: 'light-dominant',
      surfaceCadence: ['light', 'sand', 'dark', 'light'],
      spectrums: { visualTemperament: 4, informationDensity: 4, typeScaleContrast: 8, geometricRigidity: 7, kineticEnergy: 6, commercialPosture: 5 },
      tokens: {
        paint: {
          paper: '#FAF9F6',
          sand: '#EDEAE6',
          ink900: '#1C1917',
          ink600: '#57534E',
          accent: brandAccentHex,
          hairline: '#D6D3CD'
        },
        job: {
          'color.surface.canvas': '{paint.paper}',
          'color.surface.elevated': '{paint.sand}',
          'color.ink.primary': '{paint.ink900}',
          'color.ink.muted': '{paint.ink600}',
          'color.accent.signal': '{paint.accent}',
          'color.border.hairline': '{paint.hairline}'
        }
      }
    },
    {
      directionId: 'h02-mineral-dark',
      label: 'Direção 2 — Carvão Mineral & Alto Contraste',
      polarity: 'dark-dominant',
      surfaceCadence: ['dark', 'light', 'dark', 'obsidian'],
      spectrums: { visualTemperament: 7, informationDensity: 3.5, typeScaleContrast: 9, geometricRigidity: 8, kineticEnergy: 8, commercialPosture: 4.5 },
      tokens: {
        paint: {
          charcoal: '#181615',
          graphite: '#24211F',
          ivory: '#F4EFE9',
          stone: '#ABA39B',
          accent: brandAccentHex,
          hairline: '#34302D'
        },
        job: {
          'color.surface.canvas': '{paint.charcoal}',
          'color.surface.elevated': '{paint.graphite}',
          'color.ink.primary': '{paint.ivory}',
          'color.ink.muted': '{paint.stone}',
          'color.accent.signal': '{paint.accent}',
          'color.border.hairline': '{paint.hairline}'
        }
      }
    },
    {
      directionId: 'h02-monograph-contrast',
      label: 'Direção 3 — Monografia Suíça & Ritmo Alternado',
      polarity: 'high-contrast-alternating',
      surfaceCadence: ['light', 'dark', 'light', 'dark'],
      spectrums: { visualTemperament: 5.5, informationDensity: 5, typeScaleContrast: 8.5, geometricRigidity: 9, kineticEnergy: 6.5, commercialPosture: 6.5 },
      tokens: {
        paint: {
          alabaster: '#F5F5F3',
          surface2: '#E7E7E2',
          obsidian: '#111111',
          muted: '#525252',
          accent: brandAccentHex,
          hairline: '#CCCCCC'
        },
        job: {
          'color.surface.canvas': '{paint.alabaster}',
          'color.surface.elevated': '{paint.surface2}',
          'color.ink.primary': '{paint.obsidian}',
          'color.ink.muted': '{paint.muted}',
          'color.accent.signal': '{paint.accent}',
          'color.border.hairline': '{paint.hairline}'
        }
      }
    }
  ];

  return presets.map((preset) => {
    const tokenValidation = validatePaintVsJobTokens(preset.tokens);
    if (!tokenValidation.valid) {
      throw new Error(`INVALID_DIRECTION_TOKENS:${preset.directionId}:${tokenValidation.errors.join(',')}`);
    }

    const artDirectionIR = compileArtDirectionIR({
      clientScope,
      brandName,
      referenceSlug,
      spectrums: preset.spectrums,
      surfaceCadence: preset.surfaceCadence,
      brandPrimaryHueOklch
    });

    return {
      directionId: preset.directionId,
      label: preset.label,
      polarity: preset.polarity,
      tokens: preset.tokens,
      tokenHash: tokenValidation.tokenHash,
      artDirectionIR
    };
  });
}

module.exports = {
  compileArtDirectionIR,
  validatePaintVsJobTokens,
  generateThreeVisualDirections,
  REQUIRED_JOB_TOKENS
};
