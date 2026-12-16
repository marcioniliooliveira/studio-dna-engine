/**
 * DNA-IR Generative Composer & Parametric Mutation Engine (Onda 4)
 *
 * Compõe artefatos HTML5/CSS3 determinísticos diretamente a partir de `dna-ir.json`,
 * suportando crossover controlado por `referenceGenome` multi-eixo e operadores
 * paramétricos de mutação estrutural, tipográfica, cromática e cinética:
 * - Valida fail-closed via `validateDnaIr`, `validateMutation` e `validateReferenceGenome`.
 * - Bloqueia mutações em parâmetros `locked` ou `invariant` e violações de `mutation.budget`.
 * - Aplica compensação automática de contraste perceptual APCA 0.0.98G-4g via OKLCH
 *   (`src/constraints/contrast.js`), garantindo legibilidade em qualquer variante.
 * - Gera variantes estruturalmente distintas sem depender de seletores hardcoded.
 */

'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { resolveCompilerInput } = require('./compiler-context');
const { isDeepStrictEqual } = require('node:util');
const { resolveMechanismProposal } = require('../design/mechanism-art-direction');

const {
  GENOME_AXES,
  validateDnaIr,
  validateMutation,
  validateReferenceGenome
} = require('../../icm/_core/contracts');
const {
  calcAPCA,
  parseColorToRgb,
  sRGBToOklch,
  oklchToSRGB
} = require('../constraints/contrast');
const {
  escapeHtml,
  sanitizeCssValue,
  formatFontSpecCss,
  applyBindingAdapters
} = require('./adapters/binding-adapters');

const DEFAULT_PALETTE = Object.freeze({
  bg: '#0c0d0e',
  surface: '#15171b',
  surfaceAlt: '#1c1f24',
  text: '#f1f3f6',
  textMuted: '#b8bec8',
  accent: '#ff4d3d',
  accentText: '#0c0d0e',
  border: '#2c313a'
});

const MOTION_PRESETS = Object.freeze({
  snappy: { easing: 'cubic-bezier(0.22, 1, 0.36, 1)', durationMs: 360 },
  smooth: { easing: 'cubic-bezier(0.16, 1, 0.3, 1)', durationMs: 620 },
  elastic: { easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', durationMs: 540 },
  dramatic: { easing: 'cubic-bezier(0.76, 0, 0.24, 1)', durationMs: 820 }
});

const MUTATION_OPERATORS = Object.freeze({
  'invert-asymmetry': {
    id: 'invert-asymmetry',
    description: 'Transforma seções empilhadas em grid assimétrico de duas colunas (5fr/7fr ou 7fr/5fr)',
    requiredBudget: { layout: 0.30 }
  },
  'transpose-axis': {
    id: 'transpose-axis',
    description: 'Transpõe a cadência principal para trilho sticky lateral (4fr/8fr) preservando foco',
    requiredBudget: { layout: 0.35 }
  },
  'reorder-cadence': {
    id: 'reorder-cadence',
    description: 'Reordena seções secundárias e injeta banda de prova/métricas alterando o ritmo vertical',
    requiredBudget: { structure: 0.30 }
  },
  'rebalance-palette': {
    id: 'rebalance-palette',
    description: 'Recalcula a paleta em espaço OKLCH com compensação automática de contraste APCA',
    requiredBudget: { color: 0.20 }
  },
  'scale-typography': {
    id: 'scale-typography',
    description: 'Ajusta par tipográfico e escala fluida preservando safe-area',
    requiredBudget: { typography: 0.20 }
  },
  'retune-motion': {
    id: 'retune-motion',
    description: 'Reajusta curva de easing e duração de parâmetros mutáveis de motion',
    requiredBudget: { motion: 0.20 }
  }
});

const HEX_COLOR_REGEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function cloneJson(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function isValidHexColor(val) {
  return typeof val === 'string' && HEX_COLOR_REGEX.test(val.trim());
}

/**
 * Garante contraste perceptual APCA mínimo (`|Lc| >= minAbsLc`) ajustando a
 * luminância em espaço OKLCH de forma monotônica e determinística.
 */
function ensureApcaSafeColor(foregroundHex, backgroundHex, minAbsLc = 70) {
  const safeBg = isValidHexColor(backgroundHex) ? backgroundHex.trim() : DEFAULT_PALETTE.bg;
  const safeFg = isValidHexColor(foregroundHex) ? foregroundHex.trim() : DEFAULT_PALETTE.text;

  const initialLc = calcAPCA(safeFg, safeBg);
  if (Math.abs(initialLc) >= minAbsLc) {
    return {
      hex: safeFg,
      lc: Math.round(initialLc * 100) / 100,
      compensated: false
    };
  }

  const bgRgb = parseColorToRgb(safeBg);
  const bgOklch = sRGBToOklch(bgRgb.r, bgRgb.g, bgRgb.b);
  const fgRgb = parseColorToRgb(safeFg);
  const fgOklch = sRGBToOklch(fgRgb.r, fgRgb.g, fgRgb.b);

  // Determina direção pelo extremo (branco vs preto) com maior alcance de contraste perceptual
  const maxLighterLc = Math.abs(calcAPCA('#ffffff', safeBg));
  const maxDarkerLc = Math.abs(calcAPCA('#000000', safeBg));
  const moveLighter = maxLighterLc >= maxDarkerLc;
  const chroma = Math.min(fgOklch.C, 0.04);

  let bestHex = moveLighter ? '#ffffff' : '#000000';
  let bestLc = calcAPCA(bestHex, safeBg);

  for (let step = 1; step <= 20; step += 1) {
    const candidateL = moveLighter
      ? Math.min(0.98, 0.65 + (step / 20) * 0.33)
      : Math.max(0.02, 0.35 - (step / 20) * 0.33);
    const candidate = oklchToSRGB(candidateL, chroma, fgOklch.h);
    const lc = calcAPCA(candidate.hex, safeBg);
    if (Math.abs(lc) >= minAbsLc) {
      bestHex = candidate.hex;
      bestLc = lc;
      break;
    }
    if (Math.abs(lc) > Math.abs(bestLc)) {
      bestHex = candidate.hex;
      bestLc = lc;
    }
  }

  return {
    hex: bestHex,
    lc: Math.round(bestLc * 100) / 100,
    compensated: true
  };
}

/**
 * Executa crossover genético multi-referência (`referenceGenome`) importando apenas
 * parâmetros mutáveis dos eixos doadores sem violar invariantes da referência primária.
 */
function applyGenomeCrossover({ primaryDnaIr, donorDnaIrs = {}, referenceGenome = null } = {}) {
  require('../quality/mechanism-readiness').denyLegacy('genome-crossover');
  const primaryCheck = validateDnaIr(primaryDnaIr);
  if (!primaryCheck.valid) {
    throw new Error(`[DNA Composer] primaryDnaIr inválido (fail-closed): ${primaryCheck.error}`);
  }

  if (referenceGenome !== null && referenceGenome !== undefined) {
    const genomeCheck = validateReferenceGenome(referenceGenome);
    if (!genomeCheck.valid) {
      throw new Error(`[DNA Composer] referenceGenome inválido (fail-closed): ${genomeCheck.error}`);
    }
  }

  const merged = cloneJson(primaryDnaIr);
  const existingParamMap = new Map(merged.parameters.map((p) => [p.id, p]));
  const existingBindingKeys = new Set(
    merged.bindings.map((b) => `${b.paramId}|${b.adapter}|${b.target}|${b.property}`)
  );

  const axisCategoryMap = {
    motion: new Set(['motion']),
    surface: new Set(['surface', 'typography']),
    interaction: new Set(['interaction']),
    spatial: new Set(['composition', 'geometry'])
  };

  const importedAxes = [];

  for (const axis of GENOME_AXES) {
    const donorIr = isPlainObject(donorDnaIrs) ? donorDnaIrs[axis] : null;
    if (!donorIr) continue;

    const donorCheck = validateDnaIr(donorIr);
    if (!donorCheck.valid) {
      throw new Error(`[DNA Composer] donorDnaIrs.${axis} inválido (fail-closed): ${donorCheck.error}`);
    }

    const allowedCategories = axisCategoryMap[axis];
    const donorParams = Array.isArray(donorIr.parameters) ? donorIr.parameters : [];
    const importedIds = new Set();

    for (const dp of donorParams) {
      if (!allowedCategories.has(dp.category)) continue;
      if (dp.mutability === 'locked' || dp.mutability === 'invariant') continue;

      const existing = existingParamMap.get(dp.id);
      if (existing) {
        if (existing.mutability === 'locked' || existing.mutability === 'invariant') {
          continue; // Nunca sobrescreve invariante ou parâmetro bloqueado da primária
        }
        existing.value = cloneJson(dp.value);
        existing.origin = { source: `donor:${axis}`, method: 'genome-crossover' };
        importedIds.add(dp.id);
      } else {
        const clonedParam = cloneJson(dp);
        clonedParam.origin = { source: `donor:${axis}`, method: 'genome-crossover' };
        merged.parameters.push(clonedParam);
        existingParamMap.set(clonedParam.id, clonedParam);
        importedIds.add(clonedParam.id);
      }
    }

    // Importa bindings correspondentes aos parâmetros trazidos do doador
    for (const db of Array.isArray(donorIr.bindings) ? donorIr.bindings : []) {
      if (!importedIds.has(db.paramId)) continue;
      const bKey = `${db.paramId}|${db.adapter}|${db.target}|${db.property}`;
      if (!existingBindingKeys.has(bKey)) {
        merged.bindings.push(cloneJson(db));
        existingBindingKeys.add(bKey);
      }
    }

    // Para eixo espacial, importa dica geométrica de seções compatíveis sem clonar DOM bruto
    if (axis === 'spatial' && Array.isArray(donorIr.sections) && donorIr.sections.length > 0) {
      for (let i = 0; i < Math.min(merged.sections.length, donorIr.sections.length); i += 1) {
        const donorGeom = donorIr.sections[i] && donorIr.sections[i].geometry;
        if (isPlainObject(donorGeom)) {
          merged.sections[i].geometry = {
            ...(isPlainObject(merged.sections[i].geometry) ? merged.sections[i].geometry : {}),
            donorSpatialHint: donorGeom.asymmetry || donorGeom.stage || 'editorial-grid'
          };
        }
      }
    }

    if (importedIds.size > 0 || axis === 'spatial') {
      importedAxes.push({ axis, donorSpecimen: donorIr.specimen, importedCount: importedIds.size });
    }
  }

  merged.provenance = {
    ...(isPlainObject(merged.provenance) ? merged.provenance : {}),
    genomeCrossover: importedAxes
  };

  const mergedCheck = validateDnaIr(merged);
  if (!mergedCheck.valid) {
    throw new Error(`[DNA Composer] DNA-IR pós-crossover inválido (fail-closed): ${mergedCheck.error}`);
  }

  return {
    dnaIr: merged,
    importedAxes
  };
}

function normalizeOperatorSpecs(operators = []) {
  if (!Array.isArray(operators)) return [];
  return operators.map((op) => {
    if (typeof op === 'string') return { id: op, params: {} };
    if (isPlainObject(op) && typeof op.id === 'string') {
      return { id: op.id, params: isPlainObject(op.params) ? op.params : {} };
    }
    throw new Error('[DNA Composer] Operador de mutação inválido (esperado string ou { id, params })');
  });
}

function extractBasePalette(dnaIr, brandSpec = {}) {
  const palette = { ...DEFAULT_PALETTE };

  for (const param of Array.isArray(dnaIr.parameters) ? dnaIr.parameters : []) {
    if (param.category !== 'surface' || param.type !== 'ColorHex' || !isValidHexColor(param.value)) {
      continue;
    }
    const id = param.id.toLowerCase();
    if (id.includes('bg') || id.includes('darkness')) palette.bg = param.value.trim();
    else if (id.includes('surface')) palette.surface = param.value.trim();
    else if (id.includes('accent')) palette.accent = param.value.trim();
    else if (id.includes('muted')) palette.textMuted = param.value.trim();
    else if (id.includes('text')) palette.text = param.value.trim();
    else if (id.includes('border')) palette.border = param.value.trim();
  }

  const brandColors = isPlainObject(brandSpec && brandSpec.colors)
    ? brandSpec.colors
    : (isPlainObject(brandSpec && brandSpec.theme) ? brandSpec.theme : {});

  if (isValidHexColor(brandColors.bg || brandColors.bgBase)) {
    palette.bg = (brandColors.bg || brandColors.bgBase).trim();
  }
  if (isValidHexColor(brandColors.surface)) palette.surface = brandColors.surface.trim();
  if (isValidHexColor(brandColors.surfaceAlt)) palette.surfaceAlt = brandColors.surfaceAlt.trim();
  if (isValidHexColor(brandColors.primary || brandColors.accent)) {
    palette.accent = (brandColors.primary || brandColors.accent).trim();
  }
  if (isValidHexColor(brandColors.text)) palette.text = brandColors.text.trim();
  if (isValidHexColor(brandColors.textMuted)) palette.textMuted = brandColors.textMuted.trim();
  if (isValidHexColor(brandColors.border)) palette.border = brandColors.border.trim();

  return palette;
}

/**
 * Valida e aplica uma `MutationSpec` + lista de operadores paramétricos sobre o `dna-ir.json`.
 * Falha fechado se houver tentativa de mutar parâmetro `locked`/`invariant` ou exceder `budget`.
 */
function applyMutationOperators({
  dnaIr,
  mutation = null,
  operators = [],
  brandSpec = {}
} = {}) {
  require('../quality/mechanism-readiness').denyLegacy('mutation-operators');
  const irCheck = validateDnaIr(dnaIr);
  if (!irCheck.valid) {
    throw new Error(`[DNA Composer] dnaIr inválido (fail-closed): ${irCheck.error}`);
  }

  const normalizedOps = normalizeOperatorSpecs(operators);
  let resolvedMutation = null;

  if (mutation !== null && mutation !== undefined) {
    const mutCheck = validateMutation(mutation);
    if (!mutCheck.valid) {
      throw new Error(`[DNA Composer] mutation inválida (fail-closed): ${mutCheck.error}`);
    }
    resolvedMutation = cloneJson(mutation);
  } else if (normalizedOps.length > 0) {
    throw new Error(
      '[DNA Composer] Operadores de mutação exigem uma `mutation` válida com `budget` declarado (fail-closed)'
    );
  }

  const mutatedIr = cloneJson(dnaIr);
  const paramMap = new Map(mutatedIr.parameters.map((p) => [p.id, p]));
  const derivedCompensations = Array.isArray(resolvedMutation && resolvedMutation.derivedCompensations)
    ? [...resolvedMutation.derivedCompensations]
    : [];
  const resolvedDelta = {};
  const appliedOperators = [];

  const layoutProfile = {
    mode: 'vertical-stack',
    asymmetryDirection: 'left-heavy',
    gridColumns: '1fr',
    cadenceBandAdded: false,
    reordered: false,
    sectionHeightPx: 540,
    headerHeightPx: 80,
    footerHeightPx: 120
  };

  const palette = extractBasePalette(mutatedIr, brandSpec);

  // 1. Aplicar `requestedDelta` respeitando estritamente `mutability`
  if (resolvedMutation && isPlainObject(resolvedMutation.requestedDelta)) {
    const deltaKeys = Object.keys(resolvedMutation.requestedDelta).sort();
    for (const paramId of deltaKeys) {
      const nextVal = resolvedMutation.requestedDelta[paramId];
      const existing = paramMap.get(paramId);
      if (existing) {
        if (existing.mutability === 'locked' || existing.mutability === 'invariant') {
          throw new Error(
            `[DNA Composer] Violação de imutabilidade: parâmetro "${paramId}" é "${existing.mutability}" e não pode ser mutado`
          );
        }
        existing.value = cloneJson(nextVal);
        resolvedDelta[paramId] = cloneJson(nextVal);
      } else {
        resolvedDelta[paramId] = cloneJson(nextVal);
      }
    }
  }

  // 2. Validar orçamento e executar operadores paramétricos
  const budget = (resolvedMutation && resolvedMutation.budget) || {};
  for (const opSpec of normalizedOps) {
    const def = MUTATION_OPERATORS[opSpec.id];
    if (!def) {
      throw new Error(`[DNA Composer] Operador de mutação desconhecido: "${opSpec.id}"`);
    }

    for (const [axis, minRequired] of Object.entries(def.requiredBudget)) {
      const available = typeof budget[axis] === 'number' ? budget[axis] : 0;
      if (available < minRequired) {
        throw new Error(
          `[DNA Composer] Budget insuficiente para operador "${opSpec.id}": eixo "${axis}"=${available} < mínimo exigido ${minRequired}`
        );
      }
    }

    if (opSpec.id === 'invert-asymmetry') {
      const direction = opSpec.params.direction === 'right-heavy' ? 'right-heavy' : 'left-heavy';
      layoutProfile.mode = 'asymmetric-split';
      layoutProfile.asymmetryDirection = direction;
      layoutProfile.gridColumns = direction === 'right-heavy' ? '7fr 5fr' : '5fr 7fr';
      layoutProfile.headerHeightPx = 96;
      layoutProfile.sectionHeightPx = 760;
      layoutProfile.footerHeightPx = 144;
      for (const sec of mutatedIr.sections) {
        sec.geometry = {
          ...(isPlainObject(sec.geometry) ? sec.geometry : {}),
          asymmetry: direction,
          gridColumns: layoutProfile.gridColumns
        };
      }
    } else if (opSpec.id === 'transpose-axis') {
      layoutProfile.mode = 'transposed-rail';
      layoutProfile.gridColumns = opSpec.params.ratio === '3-9' ? '3fr 9fr' : '4fr 8fr';
      layoutProfile.headerHeightPx = 108;
      layoutProfile.sectionHeightPx = 680;
      layoutProfile.footerHeightPx = 160;
      for (const sec of mutatedIr.sections) {
        sec.geometry = {
          ...(isPlainObject(sec.geometry) ? sec.geometry : {}),
          stage: 'sticky-rail-transposed',
          gridColumns: layoutProfile.gridColumns
        };
      }
    } else if (opSpec.id === 'reorder-cadence') {
      if (mutatedIr.sections.length > 2) {
        const [first, ...rest] = mutatedIr.sections;
        mutatedIr.sections = [first, ...rest.reverse()];
        layoutProfile.reordered = true;
      }
      const bandId = sanitizeCssValue(opSpec.params.bandId || 'cadence-proof').replace(/[^a-z0-9-]/gi, '') || 'cadence-proof';
      if (!mutatedIr.sections.some((s) => s.id === bandId)) {
        mutatedIr.sections.push({
          id: bandId,
          role: 'cadence-metrics-band',
          domSelector: `#${bandId}`,
          geometry: { height: '260px', layout: 'compact-horizontal-band' },
          mutability: { copy: 'high', layout: 'high' }
        });
      }
      layoutProfile.cadenceBandAdded = true;
    } else if (opSpec.id === 'rebalance-palette') {
      if (isValidHexColor(opSpec.params.bg)) palette.bg = opSpec.params.bg.trim();
      if (isValidHexColor(opSpec.params.surface)) palette.surface = opSpec.params.surface.trim();
      if (isValidHexColor(opSpec.params.surfaceAlt)) palette.surfaceAlt = opSpec.params.surfaceAlt.trim();
      if (isValidHexColor(opSpec.params.accent)) palette.accent = opSpec.params.accent.trim();
      if (isValidHexColor(opSpec.params.text)) palette.text = opSpec.params.text.trim();
      if (isValidHexColor(opSpec.params.textMuted)) palette.textMuted = opSpec.params.textMuted.trim();

      // Sincroniza parâmetros mutáveis de superfície no DNA-IR
      for (const param of mutatedIr.parameters) {
        if (param.category === 'surface' && param.type === 'ColorHex' && param.mutability === 'mutable') {
          if (param.id.toLowerCase().includes('darkness') || param.id.toLowerCase().includes('bg')) {
            param.value = palette.bg;
            resolvedDelta[param.id] = palette.bg;
          } else if (param.id.toLowerCase().includes('accent')) {
            param.value = palette.accent;
            resolvedDelta[param.id] = palette.accent;
          }
        }
      }
    } else if (opSpec.id === 'scale-typography') {
      const displayFamily = typeof opSpec.params.displayFamily === 'string' && opSpec.params.displayFamily.trim()
        ? opSpec.params.displayFamily.trim()
        : 'Inter';
      const fallback = typeof opSpec.params.fallback === 'string' && opSpec.params.fallback.trim()
        ? opSpec.params.fallback.trim()
        : 'sans-serif';
      for (const param of mutatedIr.parameters) {
        if (param.category === 'typography' && param.type === 'FontSpec' && param.mutability === 'mutable') {
          param.value = { family: displayFamily, fallback };
          resolvedDelta[param.id] = param.value;
        }
      }
    } else if (opSpec.id === 'retune-motion') {
      const presetKey = typeof opSpec.params.preset === 'string' && MOTION_PRESETS[opSpec.params.preset]
        ? opSpec.params.preset
        : 'snappy';
      const preset = MOTION_PRESETS[presetKey];
      for (const param of mutatedIr.parameters) {
        if (param.category === 'motion' && param.mutability === 'mutable') {
          if (param.type === 'StringText' && param.id.toLowerCase().includes('curve')) {
            param.value = preset.easing;
            resolvedDelta[param.id] = preset.easing;
          } else if (param.type === 'NumberRange' && param.id.toLowerCase().includes('duration')) {
            param.value = preset.durationMs;
            resolvedDelta[param.id] = preset.durationMs;
          }
        }
      }
    }

    appliedOperators.push({ id: opSpec.id, params: opSpec.params });
  }

  // 3. Compensação automática de contraste APCA (0.0.98G-4g via OKLCH) em todas as superfícies
  const bgRgb = parseColorToRgb(palette.bg);
  const bgOklch = sRGBToOklch(bgRgb.r, bgRgb.g, bgRgb.b);
  if (!isValidHexColor(brandSpec && brandSpec.colors && brandSpec.colors.surface) && !appliedOperators.some((o) => o.id === 'rebalance-palette' && isValidHexColor(o.params.surface))) {
    const surfaceL = bgOklch.L < 0.5 ? Math.min(0.95, bgOklch.L + 0.06) : Math.max(0.08, bgOklch.L - 0.04);
    palette.surface = oklchToSRGB(surfaceL, Math.min(bgOklch.C, 0.03), bgOklch.h).hex;
    const altL = bgOklch.L < 0.5 ? Math.min(0.95, bgOklch.L + 0.11) : Math.max(0.08, bgOklch.L - 0.08);
    palette.surfaceAlt = oklchToSRGB(altL, Math.min(bgOklch.C, 0.03), bgOklch.h).hex;
    const borderL = bgOklch.L < 0.5 ? Math.min(0.9, bgOklch.L + 0.18) : Math.max(0.15, bgOklch.L - 0.16);
    palette.border = oklchToSRGB(borderL, Math.min(bgOklch.C, 0.02), bgOklch.h).hex;
  }

  const textOnBg = ensureApcaSafeColor(palette.text, palette.bg, 75);
  palette.text = textOnBg.hex;
  const textOnSurface = ensureApcaSafeColor(palette.text, palette.surface, 70);
  if (textOnSurface.compensated) palette.text = textOnSurface.hex;

  const mutedOnSurface = ensureApcaSafeColor(palette.textMuted, palette.surface, 62);
  palette.textMuted = mutedOnSurface.hex;

  const accentTextOnAccent = ensureApcaSafeColor(palette.accentText, palette.accent, 65);
  palette.accentText = accentTextOnAccent.hex;

  if (textOnBg.compensated || textOnSurface.compensated || mutedOnSurface.compensated || accentTextOnAccent.compensated) {
    derivedCompensations.push({
      constraintId: 'c-apca-contrast-floor',
      action: 'oklch-lightness-compensation',
      resolvedPalette: {
        bg: palette.bg,
        surface: palette.surface,
        text: palette.text,
        textMuted: palette.textMuted,
        accent: palette.accent,
        accentText: palette.accentText
      }
    });
  }

  // Revalida DNA-IR mutado (fail-closed)
  const finalIrCheck = validateDnaIr(mutatedIr);
  if (!finalIrCheck.valid) {
    throw new Error(`[DNA Composer] DNA-IR após mutação falhou na validação fail-closed: ${finalIrCheck.error}`);
  }

  if (resolvedMutation) {
    const mutatedCount = Object.keys(resolvedDelta).length + appliedOperators.length;
    const totalParams = Math.max(1, mutatedIr.parameters.length);
    const localityScore = Math.max(0, Math.min(1, Math.round((1 - Math.min(1, mutatedCount / (totalParams + 4))) * 1000) / 1000));

    resolvedMutation.resolvedDelta = resolvedDelta;
    resolvedMutation.derivedCompensations = derivedCompensations;
    resolvedMutation.localityScore = localityScore;
    resolvedMutation.status = 'validated';

    const finalMutCheck = validateMutation(resolvedMutation);
    if (!finalMutCheck.valid) {
      throw new Error(`[DNA Composer] Mutation resolvida inválida: ${finalMutCheck.error}`);
    }
  }

  return {
    dnaIr: mutatedIr,
    mutation: resolvedMutation,
    appliedOperators,
    layoutProfile,
    palette
  };
}

function resolveTypography(dnaIr, brandSpec = {}) {
  let primaryFont = '"Inter", system-ui, -apple-system, sans-serif';
  let monoFont = '"JetBrains Mono", ui-monospace, monospace';
  let scaleFormula = 'clamp(2rem, 3.6vw, 3.75rem)';

  for (const param of Array.isArray(dnaIr.parameters) ? dnaIr.parameters : []) {
    if (param.category !== 'typography') continue;
    if (param.type === 'FontSpec') {
      const formatted = formatFontSpecCss(param.value);
      if (param.id.toLowerCase().includes('mono') || param.id.toLowerCase().includes('technical')) {
        monoFont = formatted;
      } else {
        primaryFont = formatted;
      }
    } else if (param.type === 'LengthClamp' && typeof param.value === 'string') {
      scaleFormula = sanitizeCssValue(param.value);
    }
  }

  if (isPlainObject(brandSpec && brandSpec.typography)) {
    if (brandSpec.typography.primary) primaryFont = formatFontSpecCss(brandSpec.typography.primary);
    if (brandSpec.typography.mono) monoFont = formatFontSpecCss(brandSpec.typography.mono);
    if (typeof brandSpec.typography.scaleFormula === 'string') {
      scaleFormula = sanitizeCssValue(brandSpec.typography.scaleFormula);
    }
  }

  return { primaryFont, monoFont, scaleFormula };
}

function buildSectionCopy(section, idx, { domBindingsBySection, contentSlots, brandName }) {
  const secKey = section.id.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
  const secBindings = domBindingsBySection[section.id.toLowerCase()] || [];

  const slotTitle =
    contentSlots[`${secKey}_TITLE`] ||
    contentSlots[`${secKey}_HEADLINE`] ||
    (idx === 0 ? contentSlots.HERO_TITLE : null) ||
    (secBindings[0] ? secBindings[0].rawText : null) ||
    `${brandName} — ${section.role.replace(/-/g, ' ')}`;

  const slotBody =
    contentSlots[`${secKey}_BODY`] ||
    contentSlots[`${secKey}_CLAIM`] ||
    contentSlots[`${secKey}_CAPTION`] ||
    (idx === 0 ? (contentSlots.HERO_CLAIM || contentSlots.HERO_SUBTITLE) : null) ||
    (secBindings[1] ? secBindings[1].rawText : null) ||
    `Arquitetura modular orientada a DNA-IR para ${brandName}, com ritmo espacial calibrado e física preservada.`;

  const slotCta =
    contentSlots[`${secKey}_CTA`] ||
    (idx === 0 ? contentSlots.HERO_CTA : null) ||
    null;

  return {
    eyebrow: escapeHtml(section.role.replace(/-/g, ' ')),
    title: escapeHtml(slotTitle),
    body: escapeHtml(slotBody),
    cta: slotCta ? escapeHtml(slotCta) : null
  };
}

function renderComposedHtml({
  dnaIr,
  bindingResult,
  layoutProfile,
  palette,
  typography,
  brandSpec = {},
  contentSlots = {},
  appliedOperators = []
}) {
  const brandName =
    (isPlainObject(brandSpec) && typeof brandSpec.brandName === 'string' && brandSpec.brandName.trim()) ||
    dnaIr.specimen;
  const safeBrandName = escapeHtml(brandName);
  const safeMetaDesc = escapeHtml(
    (isPlainObject(brandSpec && brandSpec.meta) && brandSpec.meta.description) ||
    `${brandName} — experiência digital composta deterministicamente via DNA-IR.`
  );
  const slotsMap = isPlainObject(contentSlots.slots)
    ? contentSlots.slots
    : (isPlainObject(contentSlots) ? contentSlots : {});

  const sections = Array.isArray(dnaIr.sections) && dnaIr.sections.length > 0
    ? dnaIr.sections
    : [{ id: 'main', role: 'primary-stage' }];

  const renderSection = (sec, idx, extraClass = '') => {
    const copy = buildSectionCopy(sec, idx, {
      domBindingsBySection: bindingResult.domBindingsBySection,
      contentSlots: slotsMap,
      brandName
    });
    const headingTag = idx === 0 ? 'h1' : 'h2';
    const surfaceBg = idx % 2 === 0 ? 'var(--dna-surface)' : 'var(--dna-surface-alt)';
    const ctaMarkup = copy.cta
      ? `\n        <a class="dna-cta" href="#${escapeHtml(sec.id)}">${copy.cta}</a>`
      : '';

    return `      <section id="${escapeHtml(sec.id)}" class="dna-section ${extraClass}" data-role="${escapeHtml(sec.role)}" style="background-color: ${surfaceBg};">
        <div class="dna-section-inner">
          <span class="dna-eyebrow">${copy.eyebrow}</span>
          <${headingTag} class="dna-heading">${copy.title}</${headingTag}>
          <p class="dna-body">${copy.body}</p>${ctaMarkup}
        </div>
      </section>`;
  };

  let mainInnerHtml = '';
  if (layoutProfile.mode === 'asymmetric-split' && sections.length >= 2) {
    const firstPair = [
      renderSection(sections[0], 0, 'dna-split-primary'),
      renderSection(sections[1], 1, 'dna-split-secondary')
    ].join('\n');
    const trailing = sections.slice(2).map((s, i) => renderSection(s, i + 2, 'dna-band')).join('\n');
    mainInnerHtml = `    <div class="dna-split-grid">
${firstPair}
    </div>${trailing ? `\n${trailing}` : ''}`;
  } else if (layoutProfile.mode === 'transposed-rail' && sections.length >= 2) {
    const railLead = renderSection(sections[0], 0, 'dna-rail-sticky');
    const railContent = sections.slice(1).map((s, i) => renderSection(s, i + 1, 'dna-rail-card')).join('\n');
    mainInnerHtml = `    <div class="dna-rail-grid">
      <div class="dna-rail-aside">
${railLead}
      </div>
      <div class="dna-rail-track">
${railContent}
      </div>
    </div>`;
  } else {
    mainInnerHtml = sections.map((s, i) => renderSection(s, i, 'dna-stack-section')).join('\n');
  }

  const runtimeJson = JSON.stringify(
    {
      specimen: dnaIr.specimen,
      layoutMode: layoutProfile.mode,
      appliedOperators: appliedOperators.map((o) => o.id),
      bindings: bindingResult.runtimeManifest
    },
    null,
    2
  ).replace(/</g, '\\u003c');

  const navLinksHtml = sections
    .slice(0, 4)
    .map((s) => `<a class="dna-nav-link" href="#${escapeHtml(s.id)}">${escapeHtml(s.id)}</a>`)
    .join('\n        ');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeBrandName}</title>
  <meta name="description" content="${safeMetaDesc}" />
  <style>
    ${bindingResult.cssVariablesBlock}

    :root {
      --dna-bg: ${palette.bg};
      --dna-surface: ${palette.surface};
      --dna-surface-alt: ${palette.surfaceAlt};
      --dna-text: ${palette.text};
      --dna-text-muted: ${palette.textMuted};
      --dna-accent: ${palette.accent};
      --dna-accent-text: ${palette.accentText};
      --dna-border: ${palette.border};
      --dna-font-primary: ${typography.primaryFont};
      --dna-font-mono: ${typography.monoFont};
      --dna-type-scale: ${typography.scaleFormula};
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      overflow-x: clip;
      background-color: var(--dna-bg);
      color: var(--dna-text);
      font-family: var(--dna-font-primary);
      line-height: 1.5;
    }

    .dna-header {
      position: sticky;
      top: 0;
      z-index: 50;
      width: 100%;
      min-height: ${layoutProfile.headerHeightPx}px;
      padding: 20px 40px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--dna-border);
      background-color: var(--dna-bg);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
    }

    .dna-brand {
      font-size: 1.125rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: var(--dna-text);
    }

    .dna-nav {
      display: flex;
      gap: 24px;
    }

    .dna-nav-link {
      color: var(--dna-text);
      text-decoration: none;
      font-family: var(--dna-font-mono);
      font-size: 0.875rem;
      text-transform: uppercase;
    }

    .dna-main {
      width: 100%;
    }

    .dna-section {
      width: 100%;
      min-height: ${layoutProfile.sectionHeightPx}px;
      padding: 56px 40px;
      border-bottom: 1px solid var(--dna-border);
      display: flex;
      align-items: flex-start;
    }

    .dna-section-inner {
      max-width: 68ch;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .dna-split-grid {
      display: grid;
      grid-template-columns: ${layoutProfile.gridColumns};
      width: 100%;
    }

    .dna-split-primary,
    .dna-split-secondary {
      min-height: ${layoutProfile.sectionHeightPx}px;
      border-right: 1px solid var(--dna-border);
    }

    .dna-rail-grid {
      display: grid;
      grid-template-columns: ${layoutProfile.gridColumns};
      width: 100%;
      align-items: start;
    }

    .dna-rail-aside {
      position: sticky;
      top: 0;
    }

    .dna-rail-sticky {
      min-height: ${layoutProfile.sectionHeightPx}px;
      border-right: 1px solid var(--dna-border);
    }

    .dna-rail-card {
      min-height: 420px;
    }

    .dna-band {
      min-height: 260px;
    }

    .dna-eyebrow {
      font-family: var(--dna-font-mono);
      font-size: 0.875rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--dna-text-muted);
    }

    .dna-heading {
      margin: 0;
      font-size: var(--dna-type-scale);
      line-height: 1.1;
      color: var(--dna-text);
    }

    .dna-body {
      margin: 0;
      font-size: 1.0625rem;
      color: var(--dna-text);
    }

    .dna-cta {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      align-self: flex-start;
      margin-top: 8px;
      padding: 14px 28px;
      background-color: var(--dna-surface);
      color: var(--dna-text);
      border: 1px solid var(--dna-accent);
      font-family: var(--dna-font-mono);
      font-size: 0.875rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      text-decoration: none;
      border-radius: 4px;
      box-shadow: 0 0 16px rgba(56, 189, 248, 0.15);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .dna-cta::before {
      content: "";
      display: inline-block;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background-color: var(--dna-accent);
      box-shadow: 0 0 8px var(--dna-accent);
    }

    .dna-cta::after {
      content: "[ 01 ↗ ]";
      opacity: 0.7;
      font-size: 0.75rem;
      font-weight: 400;
    }

    .dna-footer {
      width: 100%;
      min-height: ${layoutProfile.footerHeightPx}px;
      padding: 32px 40px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      background-color: var(--dna-bg);
      color: var(--dna-text-muted);
      font-size: 0.9375rem;
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }
    }
  </style>
</head>
<body data-dna-specimen="${escapeHtml(dnaIr.specimen)}" data-layout-mode="${escapeHtml(layoutProfile.mode)}">
  <header class="dna-header">
    <span class="dna-brand">${safeBrandName}</span>
    <nav class="dna-nav" aria-label="Navegação principal">
        ${navLinksHtml}
    </nav>
  </header>
  <main class="dna-main">
${mainInnerHtml}
  </main>
  <footer class="dna-footer">
    <span>${safeBrandName}</span>
    <span>Composição DNA-IR v${escapeHtml(dnaIr.schemaVersion)}</span>
  </footer>
  <script type="application/json" id="dna-runtime-bindings">
${runtimeJson}
  </script>
</body>
</html>
`;
}

/**
 * Compõe um artefato HTML/CSS completo e determinístico diretamente a partir de `dna-ir.json`,
 * opcionalmente aplicando crossover multi-referência e operadores de mutação.
 */
function composeFromDnaIr({
  dnaIr,
  compilerContext = null,
  mechanismReview = null,
  donorDnaIrs = null,
  referenceGenome = null,
  mutation = null,
  operators = [],
  brandSpec = {},
  contentSlots = {}
} = {}) {
  require('../quality/mechanism-readiness').assertCompilerAccess(mechanismReview && { ...mechanismReview, compilerContext: compilerContext ?? mechanismReview.compilerContext });
  const input = resolveCompilerInput(dnaIr, compilerContext ?? mechanismReview?.compilerContext);
  let workingIr = input.dnaIr;
  let importedAxes = [];
  let directionPlan = null;
  const changesRequested = operators.length || mutation || donorDnaIrs || referenceGenome || Object.keys(brandSpec).length || Object.keys(contentSlots).length;
  if (input.compilerContext && changesRequested && !mechanismReview) throw new Error('ART_DIRECTION_HUMAN_APPROVAL_REQUIRED');
  if (mechanismReview) {
    directionPlan = resolveMechanismProposal({ ...mechanismReview, compilerContext: input.compilerContext });
    if (operators.length || mutation || donorDnaIrs || referenceGenome) throw new Error('DIRECTION_UNMAPPED_OPERATOR_OR_MUTATION');
    if (mechanismReview.direction.brief.baseProgram) {
      if (Object.keys(contentSlots).length || Object.keys(brandSpec).length) throw new Error('BASE_UNREVIEWED_CONTENT_OR_BRAND_OVERRIDE');
      return require('./mechanism-base-compiler').compileMechanismBase({ input, review: mechanismReview, authorization: directionPlan });
    }
    const contentConsumers = new Map();
    for (const [index, section] of input.dnaIr.sections.entries()) {
      const key = section.id.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
      const groups = {
        title: [`${key}_TITLE`, `${key}_HEADLINE`, ...(index === 0 ? ['HERO_TITLE'] : [])],
        body: [`${key}_BODY`, `${key}_CLAIM`, `${key}_CAPTION`, ...(index === 0 ? ['HERO_CLAIM', 'HERO_SUBTITLE'] : [])],
        cta: [`${key}_CTA`, ...(index === 0 ? ['HERO_CTA'] : [])]
      };
      for (const [field, aliases] of Object.entries(groups)) for (const alias of new Set(aliases)) {
        if (!contentConsumers.has(alias)) contentConsumers.set(alias, []);
        contentConsumers.get(alias).push(`${section.id}/${field}`);
      }
    }
    const occupiedConsumers = new Set();
    for (const role of directionPlan.content.roles) {
      const consumers = contentConsumers.get(role.targetSlot) ?? [];
      if (role.items.length && (role.kind !== 'text' || role.items.length !== 1 || !contentConsumers.has(role.targetSlot))) {
        throw new Error(`DIRECTION_CONTENT_CONSUMER_UNSUPPORTED:${role.targetSlot}`);
      }
      if (role.items.length) {
        if (consumers.length !== 1 || occupiedConsumers.has(consumers[0])) throw new Error(`DIRECTION_CONTENT_CONSUMER_COLLISION:${role.targetSlot}`);
        occupiedConsumers.add(consumers[0]);
      }
    }
    if (Object.keys(contentSlots).length && !isDeepStrictEqual(contentSlots.slots ?? contentSlots, directionPlan.content.legacySlots)) throw new Error('DIRECTION_CONTENT_OVERRIDE_NOT_REVIEWED');
    if (Object.keys(brandSpec).length && !isDeepStrictEqual(brandSpec, directionPlan.brandSpec)) throw new Error('DIRECTION_BRAND_OVERRIDE_NOT_REVIEWED');
    contentSlots = directionPlan.content.legacySlots;
    brandSpec = directionPlan.brandSpec;
    workingIr = cloneJson(input.dnaIr);
    for (const [id, value] of Object.entries(directionPlan.parameterPatch)) {
      const parameter = workingIr.parameters.find(item => item.id === id);
      if (!parameter) throw new Error(`DIRECTION_COMPILER_PARAMETER_MISSING:${id}`);
      if (['locked', 'invariant'].includes(parameter.mutability) && !isDeepStrictEqual(parameter.value, value)) throw new Error(`DIRECTION_IMMUTABLE_PARAMETER:${id}`);
      parameter.value = cloneJson(value);
    }
  }

  if (donorDnaIrs || referenceGenome) {
    const crossed = applyGenomeCrossover({
      primaryDnaIr: workingIr,
      donorDnaIrs: donorDnaIrs || {},
      referenceGenome
    });
    workingIr = crossed.dnaIr;
    importedAxes = crossed.importedAxes;
  }

  const mutated = applyMutationOperators({
    dnaIr: workingIr,
    mutation,
    operators,
    brandSpec
  });

  const bindingResult = applyBindingAdapters({
    dnaIr: mutated.dnaIr,
    contentSlots
  });

  const typography = resolveTypography(mutated.dnaIr, brandSpec);
  const html = renderComposedHtml({
    dnaIr: mutated.dnaIr,
    bindingResult,
    layoutProfile: mutated.layoutProfile,
    palette: mutated.palette,
    typography,
    brandSpec,
    contentSlots,
    appliedOperators: mutated.appliedOperators
  });

  const outputHash = crypto.createHash('sha256').update(html).digest('hex');

  if (mutated.mutation) {
    mutated.mutation.status = 'committed';
  }

  return {
    html,
    outputHash,
    ...(input.compilerContext ? { compilerContext: input.compilerContext,
      inputManifest: { schemaVersion: '1.0.0', source: input.compilerContext.l1Ref, artifactHash: outputHash,
        ...(directionPlan ? { artDirection: { revision: directionPlan.revision, clientScope: directionPlan.clientScope,
          receiptHash: directionPlan.receiptHash, proposalHash: directionPlan.proposalHash,
          mechanisms: directionPlan.artDirectionContract.mechanisms,
          contentMapping: directionPlan.content.roles } } : {}),
        renderingStatus: 'not-evaluated', received: ['mechanismCapture', 'mechanismContracts']
          .filter(key => input.dnaIr[key] !== undefined)
          .map(key => ({ jsonPointer: `/${key}`, consumer: 'dna-composer.input', status: 'received' })) } } : {}),
    dnaIr: mutated.dnaIr,
    mutation: mutated.mutation,
    importedAxes,
    appliedOperators: mutated.appliedOperators,
    appliedBindings: bindingResult.appliedBindings,
    adapterCounts: bindingResult.adapterCounts,
    layoutProfile: mutated.layoutProfile,
    palette: mutated.palette
  };
}

/**
 * Compõe e grava o artefato HTML e manifesto de mutação em disco.
 */
function composeAndWriteFromDnaIr(options, outputPath) {
  if (typeof outputPath !== 'string' || !outputPath.trim()) {
    throw new Error('[DNA Composer] outputPath é obrigatório para gravação em disco');
  }
  const result = composeFromDnaIr(options);
  const resolved = path.resolve(outputPath);
  if (result.baseFiles) return require('../quality/mechanism-artifact').writeMechanismArtifact(result, resolved);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  fs.writeFileSync(resolved, result.html, 'utf8');
  const inputManifestPath = result.inputManifest ? `${resolved}.inputs.json` : null;
  if (inputManifestPath) fs.writeFileSync(inputManifestPath, `${JSON.stringify(result.inputManifest, null, 2)}\n`, 'utf8');

  return {
    ...result,
    outputPath: resolved,
    ...(inputManifestPath ? { inputManifestPath } : {})
  };
}

module.exports = {
  DEFAULT_PALETTE,
  MOTION_PRESETS,
  MUTATION_OPERATORS,
  ensureApcaSafeColor,
  applyGenomeCrossover,
  applyMutationOperators,
  composeFromDnaIr,
  composeAndWriteFromDnaIr
};
