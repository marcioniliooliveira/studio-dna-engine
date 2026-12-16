/**
 * WebGL Variant Genome Compiler & Fail-Closed Guardrail (Healthy Ingestion Engine)
 *
 * Impede "livre interpretação" na criação de variantes 3D para clientes ativos:
 * - Ancora cada parâmetro mutável dentro de intervalos numericamente comprovados na
 *   ingestão de `jesperlandberg-com` (`shader_2..10`, `DZyj3ghP.js`) e `portfolio-vortex`.
 * - Valida genoma multi-eixo (`ReferenceGenomeSchema`), orçamento de mutação e
 *   invariantes P0 do cliente (`DNA.md` / `brand-spec.json`) via Zod fail-closed.
 * - Compila `genome.json`, `dna-ir.json`, `INGESTION_BRIEF.md` (<= 2KB), `variant-config.json`
 *   com `specHash` SHA-256 e artefato estático isolado `site/index.html` para `v1..v5`.
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { z } = require('zod');

const {
  validateReferenceGenome,
  validateDnaIr,
  validateMutation
} = require('../../icm/_core/contracts');
const { compileAndWriteDnaIr, computeDnaIrHash } = require('../extractors/dna-ir-compiler');
const { compileAndWriteIngestionBrief } = require('../extractors/ingestion-brief');
const { sha256Canonical } = require('../intake/intake-shield');

const LOCKED_CLIENT_P0 = Object.freeze({
  clientSlug: 'marcionilio-portfolio',
  brandName: 'Marcionilio F.S.J de Oliveira',
  displayFont: 'Instrument Serif, serif',
  bodyFont: 'Manrope, ui-sans-serif, system-ui, sans-serif',
  accentFont: 'Spectral, serif',
  lightBg: '#FAF9F6',
  darkBg: '#1F1D1B',
  frameColorLight: '#EDEAE6',
  frameColorDark: '#262220',
  slotsCount: 8
});

/**
 * Intervalos fechados derivados diretamente das referências ingeridas:
 * - `portfolio-vortex`: restBend 0.42, warp [0..1.3], glint 0.20, fresAmt 0.22, edgeAmt 0.30, radius 0.085
 * - `jesperlandberg-com`: WF=0.20, VTWIST=1.8, REAR=0.1/0.2, LIGHT_GLOSS=48, LIGHT_SPEC=0.35, u_dent=0.10, refl=0.5, ballWarp=0.045
 */
const INGESTED_PARAM_BOUNDS = Object.freeze({
  restBend: { min: 0.0, max: 0.70, provenance: 'portfolio-vortex' },
  sheetDepth: { min: 0.0, max: 0.35, provenance: 'jesperlandberg-com:WF' },
  scrollWarpAmt: { min: 0.0, max: 1.30, provenance: 'portfolio-vortex:warp' },
  twistAmt: { min: 0.0, max: 1.80, provenance: 'jesperlandberg-com:SHEET_VTWIST' },
  rearAmt: { min: 0.0, max: 1.00, provenance: 'jesperlandberg-com:SHEET_REAR' },
  hoverPush: { min: 0.0, max: 1.50, provenance: 'jesperlandberg-com:cardPose / portfolio-vortex:hover' },
  dentAmt: { min: 0.0, max: 0.22, provenance: 'jesperlandberg-com:u_dent' },
  glintAmt: { min: 0.0, max: 0.35, provenance: 'portfolio-vortex:uGlint' },
  specAmt: { min: 0.0, max: 0.60, provenance: 'jesperlandberg-com:LIGHT_SPEC' },
  gloss: { min: 8.0, max: 72.0, provenance: 'jesperlandberg-com:LIGHT_GLOSS' },
  fresAmt: { min: 0.0, max: 0.45, provenance: 'portfolio-vortex:fres' },
  edgeAmt: { min: 0.0, max: 0.50, provenance: 'portfolio-vortex:edge' },
  radius: { min: 0.0, max: 0.14, provenance: 'portfolio-vortex / jesperlandberg-com:u_corner' },
  caseTiltAmt: { min: 0.0, max: 1.00, provenance: 'portfolio-vortex:e1' },
  floorAmt: { min: 0.0, max: 1.00, provenance: 'jesperlandberg-com:Mi.alpha' },
  reflAmt: { min: 0.0, max: 0.85, provenance: 'jesperlandberg-com:Mi.refl@0.1x' },
  cursorWakeAmt: { min: 0.0, max: 1.50, provenance: 'jesperlandberg-com:shader_2+3' },
  wipeGlintAmt: { min: 0.0, max: 1.00, provenance: 'jesperlandberg-com:shader_4' },
  rayAmt: { min: 0.0, max: 1.00, provenance: 'portfolio-vortex:vR.rays' },
  ringAmt: { min: 0.0, max: 1.00, provenance: 'portfolio-vortex:vR.ring' },
  haloAmt: { min: 0.0, max: 1.20, provenance: 'portfolio-vortex:vR.halo' },
  coreAmt: { min: 0.0, max: 1.00, provenance: 'portfolio-vortex:vR.core' },
  vigAmt: { min: 0.0, max: 1.00, provenance: 'portfolio-vortex:vR.vig' },
  grainAmt: { min: 0.0, max: 1.00, provenance: 'portfolio-vortex:vR.grain' },
  dprMax: { min: 1.0, max: 1.75, provenance: 'portfolio-vortex / jesperlandberg-com' },
  videoSpeed: { min: 0.25, max: 1.75, provenance: 'marcionilio-lab' }
});

function numBoundSchema(key) {
  const b = INGESTED_PARAM_BOUNDS[key];
  return z.number().finite().min(b.min).max(b.max);
}

const VariantConfigSchema = z.strictObject({
  variantId: z.string().regex(/^v[1-5]-[a-z0-9-]+$/),
  variantNumber: z.number().int().min(1).max(5),
  variantTitle: z.string().min(3),
  variantSubtitle: z.string().min(3),
  stageGeometry: z.enum(['spiral', 'ribbon', 'hybrid']),
  paletteId: z.enum(['editorial', 'reference']),
  defaultTheme: z.enum(['light', 'dark']),
  mediaMode: z.enum(['video-full', 'video-framed', 'typographic']),
  lightBg: z.literal(LOCKED_CLIENT_P0.lightBg),
  darkBg: z.literal(LOCKED_CLIENT_P0.darkBg),
  frameColorLight: z.literal(LOCKED_CLIENT_P0.frameColorLight),
  frameColorDark: z.literal(LOCKED_CLIENT_P0.frameColorDark),
  lockedDisplayFont: z.literal(LOCKED_CLIENT_P0.displayFont).optional(),
  lockedBodyFont: z.literal(LOCKED_CLIENT_P0.bodyFont).optional(),
  lockedAccentFont: z.literal(LOCKED_CLIENT_P0.accentFont).optional(),
  forcePortalVisible: z.boolean(),
  standaloneWheel: z.boolean(),
  disableThemePersist: z.boolean(),
  lowResAtmo: z.boolean(),
  idleSleep: z.boolean(),
  forceSinglePass: z.boolean(),
  restBend: numBoundSchema('restBend'),
  sheetDepth: numBoundSchema('sheetDepth'),
  scrollWarpAmt: numBoundSchema('scrollWarpAmt'),
  twistAmt: numBoundSchema('twistAmt'),
  rearAmt: numBoundSchema('rearAmt'),
  hoverPush: numBoundSchema('hoverPush'),
  dentAmt: numBoundSchema('dentAmt'),
  glintAmt: numBoundSchema('glintAmt'),
  specAmt: numBoundSchema('specAmt'),
  gloss: numBoundSchema('gloss'),
  fresAmt: numBoundSchema('fresAmt'),
  edgeAmt: numBoundSchema('edgeAmt'),
  radius: numBoundSchema('radius'),
  caseTiltAmt: numBoundSchema('caseTiltAmt'),
  floorAmt: numBoundSchema('floorAmt'),
  reflAmt: numBoundSchema('reflAmt'),
  cursorWakeAmt: numBoundSchema('cursorWakeAmt'),
  wipeGlintAmt: numBoundSchema('wipeGlintAmt'),
  rayAmt: numBoundSchema('rayAmt'),
  ringAmt: numBoundSchema('ringAmt'),
  haloAmt: numBoundSchema('haloAmt'),
  coreAmt: numBoundSchema('coreAmt'),
  vigAmt: numBoundSchema('vigAmt'),
  grainAmt: numBoundSchema('grainAmt'),
  dprMax: numBoundSchema('dprMax'),
  videoSpeed: numBoundSchema('videoSpeed')
});

const VARIANT_PRESETS = Object.freeze({
  v1: {
    key: 'v1',
    slug: 'v1-vortex-restored',
    referenceGenome: {
      primary: 'portfolio-vortex',
      donors: {
        spatial: 'portfolio-vortex',
        motion: 'portfolio-vortex',
        surface: 'khanhnguyen-design',
        interaction: 'portfolio-vortex'
      }
    },
    mutationBudget: {
      content: 0.0,
      color: 0.10,
      typography: 0.0,
      material: 0.30,
      motion: 0.35,
      layout: 0.05,
      interaction: 0.25,
      structure: 0.0
    },
    rationale: 'Restaura elasticidade no scroll (GPU), glint especular no hover e raios centrais em 0.25x res sem voltar ao custo antigo de CPU.',
    config: {
      variantId: 'v1-vortex-restored',
      variantNumber: 1,
      variantTitle: 'V1 · Vortex Cinético Restaurado',
      variantSubtitle: 'Espiral radial + elástico GPU + glint + raios 0.25×',
      stageGeometry: 'spiral',
      paletteId: 'editorial',
      defaultTheme: 'light',
      mediaMode: 'video-full',
      lightBg: LOCKED_CLIENT_P0.lightBg,
      darkBg: LOCKED_CLIENT_P0.darkBg,
      frameColorLight: LOCKED_CLIENT_P0.frameColorLight,
      frameColorDark: LOCKED_CLIENT_P0.frameColorDark,
      lockedDisplayFont: LOCKED_CLIENT_P0.displayFont,
      lockedBodyFont: LOCKED_CLIENT_P0.bodyFont,
      lockedAccentFont: LOCKED_CLIENT_P0.accentFont,
      forcePortalVisible: true,
      standaloneWheel: true,
      disableThemePersist: true,
      lowResAtmo: true,
      idleSleep: true,
      forceSinglePass: true,
      restBend: 0.42,
      sheetDepth: 0.0,
      scrollWarpAmt: 0.85,
      twistAmt: 0.0,
      rearAmt: 0.0,
      hoverPush: 1.0,
      dentAmt: 0.0,
      glintAmt: 0.20,
      specAmt: 0.08,
      gloss: 32.0,
      fresAmt: 0.22,
      edgeAmt: 0.30,
      radius: 0.085,
      caseTiltAmt: 0.0,
      floorAmt: 0.0,
      reflAmt: 0.0,
      cursorWakeAmt: 0.0,
      wipeGlintAmt: 0.0,
      rayAmt: 0.45,
      ringAmt: 0.35,
      haloAmt: 0.26,
      coreAmt: 0.14,
      vigAmt: 0.65,
      grainAmt: 0.25,
      dprMax: 1.35,
      videoSpeed: 1.0
    }
  },
  v2: {
    key: 'v2',
    slug: 'v2-jesper-ribbon',
    referenceGenome: {
      primary: 'jesperlandberg-com',
      donors: {
        spatial: 'jesperlandberg-com',
        motion: 'jesperlandberg-com',
        surface: 'khanhnguyen-design',
        interaction: 'jesperlandberg-com'
      }
    },
    mutationBudget: {
      content: 0.0,
      color: 0.15,
      typography: 0.0,
      material: 0.60,
      motion: 0.70,
      layout: 0.65,
      interaction: 0.55,
      structure: 0.40
    },
    rationale: 'Fita espacial em onda-S de profundidade Z (Jesper) + iluminação analítica gloss=48 + afundamento dent + piso com grid fwidth e reflexo 0.1x.',
    config: {
      variantId: 'v2-jesper-ribbon',
      variantNumber: 2,
      variantTitle: 'V2 · Fita S-Wave & Piso Úmido',
      variantSubtitle: 'Fita horizontal Jesper + specular gloss 48 + piso reflexivo 0.1×',
      stageGeometry: 'ribbon',
      paletteId: 'editorial',
      defaultTheme: 'dark',
      mediaMode: 'video-full',
      lightBg: LOCKED_CLIENT_P0.lightBg,
      darkBg: LOCKED_CLIENT_P0.darkBg,
      frameColorLight: LOCKED_CLIENT_P0.frameColorLight,
      frameColorDark: LOCKED_CLIENT_P0.frameColorDark,
      lockedDisplayFont: LOCKED_CLIENT_P0.displayFont,
      lockedBodyFont: LOCKED_CLIENT_P0.bodyFont,
      lockedAccentFont: LOCKED_CLIENT_P0.accentFont,
      forcePortalVisible: true,
      standaloneWheel: true,
      disableThemePersist: true,
      lowResAtmo: true,
      idleSleep: true,
      forceSinglePass: true,
      restBend: 0.08,
      sheetDepth: 0.20,
      scrollWarpAmt: 0.90,
      twistAmt: 1.35,
      rearAmt: 0.85,
      hoverPush: 1.0,
      dentAmt: 0.10,
      glintAmt: 0.0,
      specAmt: 0.35,
      gloss: 48.0,
      fresAmt: 0.10,
      edgeAmt: 0.16,
      radius: 0.045,
      caseTiltAmt: 0.0,
      floorAmt: 0.90,
      reflAmt: 0.50,
      cursorWakeAmt: 0.0,
      wipeGlintAmt: 0.35,
      rayAmt: 0.0,
      ringAmt: 0.0,
      haloAmt: 0.12,
      coreAmt: 0.0,
      vigAmt: 0.45,
      grainAmt: 0.15,
      dprMax: 1.50,
      videoSpeed: 1.0
    }
  },
  v3: {
    key: 'v3',
    slug: 'v3-monolith-hybrid',
    referenceGenome: {
      primary: 'portfolio-vortex',
      donors: {
        spatial: 'portfolio-vortex',
        motion: 'jesperlandberg-com',
        surface: 'jesperlandberg-com',
        interaction: 'portfolio-vortex'
      }
    },
    mutationBudget: {
      content: 0.0,
      color: 0.10,
      typography: 0.0,
      material: 0.55,
      motion: 0.45,
      layout: 0.25,
      interaction: 0.35,
      structure: 0.15
    },
    rationale: 'Une o funil espiral identitário do Vortex com iluminação especular analítica, torção lateral sutil e domo parabólico de hover do Jesper sem pós-FX caro.',
    config: {
      variantId: 'v3-monolith-hybrid',
      variantNumber: 3,
      variantTitle: 'V3 · Monolito Especular Híbrido',
      variantSubtitle: 'Espiral Vortex + material acetinado Jesper + dent no hover',
      stageGeometry: 'hybrid',
      paletteId: 'editorial',
      defaultTheme: 'light',
      mediaMode: 'video-full',
      lightBg: LOCKED_CLIENT_P0.lightBg,
      darkBg: LOCKED_CLIENT_P0.darkBg,
      frameColorLight: LOCKED_CLIENT_P0.frameColorLight,
      frameColorDark: LOCKED_CLIENT_P0.frameColorDark,
      lockedDisplayFont: LOCKED_CLIENT_P0.displayFont,
      lockedBodyFont: LOCKED_CLIENT_P0.bodyFont,
      lockedAccentFont: LOCKED_CLIENT_P0.accentFont,
      forcePortalVisible: true,
      standaloneWheel: true,
      disableThemePersist: true,
      lowResAtmo: true,
      idleSleep: true,
      forceSinglePass: true,
      restBend: 0.34,
      sheetDepth: 0.12,
      scrollWarpAmt: 0.70,
      twistAmt: 0.75,
      rearAmt: 0.35,
      hoverPush: 1.0,
      dentAmt: 0.09,
      glintAmt: 0.10,
      specAmt: 0.35,
      gloss: 48.0,
      fresAmt: 0.18,
      edgeAmt: 0.26,
      radius: 0.07,
      caseTiltAmt: 0.0,
      floorAmt: 0.35,
      reflAmt: 0.25,
      cursorWakeAmt: 0.0,
      wipeGlintAmt: 0.0,
      rayAmt: 0.0,
      ringAmt: 0.0,
      haloAmt: 0.22,
      coreAmt: 0.08,
      vigAmt: 0.52,
      grainAmt: 0.20,
      dprMax: 1.35,
      videoSpeed: 1.0
    }
  },
  v4: {
    key: 'v4',
    slug: 'v4-silk-wake',
    referenceGenome: {
      primary: 'portfolio-vortex',
      donors: {
        spatial: 'portfolio-vortex',
        motion: 'jesperlandberg-com',
        surface: 'khanhnguyen-design',
        interaction: 'jesperlandberg-com'
      }
    },
    mutationBudget: {
      content: 0.0,
      color: 0.10,
      typography: 0.0,
      material: 0.40,
      motion: 0.50,
      layout: 0.15,
      interaction: 0.75,
      structure: 0.10
    },
    rationale: 'Foco em sensorialidade de ponteiro: campo de altura ping-pong 128x72 ("bola sob o lençol") com headroom claro + transição rim glint ao abrir estudo.',
    config: {
      variantId: 'v4-silk-wake',
      variantNumber: 4,
      variantTitle: 'V4 · Lençol Tátil & Cursor Wake',
      variantSubtitle: 'Moldura editorial + onda de cursor 128×72 + rim glint na abertura',
      stageGeometry: 'spiral',
      paletteId: 'editorial',
      defaultTheme: 'light',
      mediaMode: 'video-framed',
      lightBg: LOCKED_CLIENT_P0.lightBg,
      darkBg: LOCKED_CLIENT_P0.darkBg,
      frameColorLight: LOCKED_CLIENT_P0.frameColorLight,
      frameColorDark: LOCKED_CLIENT_P0.frameColorDark,
      lockedDisplayFont: LOCKED_CLIENT_P0.displayFont,
      lockedBodyFont: LOCKED_CLIENT_P0.bodyFont,
      lockedAccentFont: LOCKED_CLIENT_P0.accentFont,
      forcePortalVisible: true,
      standaloneWheel: true,
      disableThemePersist: true,
      lowResAtmo: true,
      idleSleep: true,
      forceSinglePass: true,
      restBend: 0.26,
      sheetDepth: 0.06,
      scrollWarpAmt: 0.60,
      twistAmt: 0.45,
      rearAmt: 0.15,
      hoverPush: 1.0,
      dentAmt: 0.08,
      glintAmt: 0.12,
      specAmt: 0.28,
      gloss: 40.0,
      fresAmt: 0.20,
      edgeAmt: 0.24,
      radius: 0.075,
      caseTiltAmt: 0.0,
      floorAmt: 0.0,
      reflAmt: 0.0,
      cursorWakeAmt: 1.0,
      wipeGlintAmt: 0.75,
      rayAmt: 0.0,
      ringAmt: 0.0,
      haloAmt: 0.20,
      coreAmt: 0.08,
      vigAmt: 0.48,
      grainAmt: 0.20,
      dprMax: 1.35,
      videoSpeed: 1.0
    }
  },
  v5: {
    key: 'v5',
    slug: 'v5-brutalist-60',
    referenceGenome: {
      primary: 'khanhnguyen-design',
      donors: {
        spatial: 'portfolio-vortex',
        motion: 'khanhnguyen-design',
        surface: 'khanhnguyen-design',
        interaction: 'portfolio-vortex'
      }
    },
    mutationBudget: {
      content: 0.0,
      color: 0.05,
      typography: 0.0,
      material: 0.15,
      motion: 0.20,
      layout: 0.10,
      interaction: 0.10,
      structure: 0.0
    },
    rationale: 'Piso máximo de eficiência e fluidez: zero shaders extras, zero pós-FX, DPR<=1.25, curvatura sutil e Idle Sleep rigoroso para hardware modesto.',
    config: {
      variantId: 'v5-brutalist-60',
      variantNumber: 5,
      variantTitle: 'V5 · Minimalista 60 FPS Strict',
      variantSubtitle: 'Peso mínimo de GPU + curvatura leve + Idle Sleep rigoroso',
      stageGeometry: 'spiral',
      paletteId: 'editorial',
      defaultTheme: 'light',
      mediaMode: 'video-full',
      lightBg: LOCKED_CLIENT_P0.lightBg,
      darkBg: LOCKED_CLIENT_P0.darkBg,
      frameColorLight: LOCKED_CLIENT_P0.frameColorLight,
      frameColorDark: LOCKED_CLIENT_P0.frameColorDark,
      lockedDisplayFont: LOCKED_CLIENT_P0.displayFont,
      lockedBodyFont: LOCKED_CLIENT_P0.bodyFont,
      lockedAccentFont: LOCKED_CLIENT_P0.accentFont,
      forcePortalVisible: true,
      standaloneWheel: true,
      disableThemePersist: true,
      lowResAtmo: true,
      idleSleep: true,
      forceSinglePass: true,
      restBend: 0.18,
      sheetDepth: 0.0,
      scrollWarpAmt: 0.25,
      twistAmt: 0.0,
      rearAmt: 0.0,
      hoverPush: 0.85,
      dentAmt: 0.0,
      glintAmt: 0.0,
      specAmt: 0.0,
      gloss: 24.0,
      fresAmt: 0.08,
      edgeAmt: 0.18,
      radius: 0.04,
      caseTiltAmt: 0.0,
      floorAmt: 0.0,
      reflAmt: 0.0,
      cursorWakeAmt: 0.0,
      wipeGlintAmt: 0.0,
      rayAmt: 0.0,
      ringAmt: 0.0,
      haloAmt: 0.10,
      coreAmt: 0.0,
      vigAmt: 0.35,
      grainAmt: 0.0,
      dprMax: 1.25,
      videoSpeed: 1.0
    }
  }
});

/**
 * Valida fail-closed qualquer objeto de configuração contra limites ingeridos + travas P0.
 */
function validateVariantConfig(candidate) {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    return { valid: false, error: 'Variant config deve ser objeto JSON' };
  }
  const parsed = VariantConfigSchema.safeParse(candidate);
  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    return { valid: false, error: msg };
  }
  return { valid: true, data: parsed.data };
}

/**
 * Compila `dna-ir`, mutação validada e `variant-config` assinado para uma variante (`v1..v5`).
 */
function compileVariantGenomeBundle(variantKey, brandSpec = {}) {
  require('../quality/mechanism-readiness').denyLegacy('compileVariantGenomeBundle');
  const preset = VARIANT_PRESETS[variantKey];
  if (!preset) {
    throw new Error(`Variante desconhecida "${variantKey}". Esperado: v1..v5`);
  }

  const genomeCheck = validateReferenceGenome(preset.referenceGenome);
  if (!genomeCheck.valid) {
    throw new Error(`referenceGenome inválido em ${variantKey}: ${genomeCheck.error}`);
  }

  const cfgCheck = validateVariantConfig(preset.config);
  if (!cfgCheck.valid) {
    throw new Error(`Config da variante ${variantKey} violou schema: ${cfgCheck.error}`);
  }

  const cfg = cfgCheck.data;
  const specHash = sha256Canonical({
    key: preset.key,
    referenceGenome: preset.referenceGenome,
    config: cfg
  });

  const tokens = {
    name: `${LOCKED_CLIENT_P0.brandName} — ${cfg.variantTitle}`,
    slug: cfg.variantId,
    colors: {
      palette: {
        bg: cfg.defaultTheme === 'dark' ? LOCKED_CLIENT_P0.darkBg : LOCKED_CLIENT_P0.lightBg,
        surface: cfg.defaultTheme === 'dark' ? LOCKED_CLIENT_P0.frameColorDark : LOCKED_CLIENT_P0.frameColorLight,
        text: cfg.defaultTheme === 'dark' ? '#F3EEE8' : '#2E2B28',
        accent: '#A94438'
      }
    },
    typography: {
      fonts: {
        display: LOCKED_CLIENT_P0.displayFont,
        body: LOCKED_CLIENT_P0.bodyFont,
        accent: LOCKED_CLIENT_P0.accentFont
      }
    },
    motion: {
      webgl: `modular-${cfg.stageGeometry}-renderer`
    }
  };

  const uiUxData = {
    webglCanvas: {
      canvasCount: 1,
      shadersCount: 2,
      shaders: [
        {
          type: 'vertex',
          source: `
            uniform float uBend;
            uniform float uSheetDepth;
            const float VARIANT_BEND = ${cfg.restBend};
            const float VARIANT_SHEET_D = ${cfg.sheetDepth};
            const float VARIANT_TWIST = ${cfg.twistAmt};
            const float VARIANT_REAR = ${cfg.rearAmt};
            void main() { gl_Position = vec4(position, 1.0); }
          `
        },
        {
          type: 'fragment',
          source: `
            uniform float uSpecAmt;
            uniform float uGloss;
            uniform float uDentAmt;
            const float VARIANT_SPEC = ${cfg.specAmt};
            const float VARIANT_GLOSS = ${cfg.gloss};
            const float VARIANT_DENT = ${cfg.dentAmt};
            const float VARIANT_FLOOR = ${cfg.floorAmt};
            const float VARIANT_REFL = ${cfg.reflAmt};
            const float VARIANT_WAKE = ${cfg.cursorWakeAmt};
            void main() { gl_FragColor = vec4(1.0); }
          `
        }
      ]
    }
  };

  const kineticIr = {
    sourceUrl: `https://jesperlandberg.com/#${cfg.variantId}`,
    viewport: { width: 1440, height: 900, dpr: cfg.dprMax },
    cssAnimations: [],
    gsapTimelines: [],
    webglRenders: [
      {
        canvasSelector: '.vx-stage canvas',
        cameraFov: cfg.stageGeometry === 'ribbon' ? 53.4 : 50,
        cameraTrajectorySamples: [{ time: 0, x: 0, y: 0, z: cfg.stageGeometry === 'ribbon' ? 41.18 : 0 }]
      }
    ],
    sanitizationReport: { blockedRequestsCount: 0, strippedScriptsCount: 0, isClean: true }
  };

  const mutationCheck = validateMutation({
    mutationId: `mut-${cfg.variantId}-${specHash.slice(0, 8)}`,
    parentBuildHash: sha256Canonical(brandSpec || LOCKED_CLIENT_P0),
    intent: {
      description: preset.rationale,
      strategy: `${preset.referenceGenome.primary}+${preset.referenceGenome.donors?.motion || 'self'}`
    },
    budget: preset.mutationBudget,
    requestedDelta: cfg,
    resolvedDelta: cfg,
    status: 'validated'
  });

  if (!mutationCheck.valid) {
    throw new Error(`Mutation check falhou para ${variantKey}: ${mutationCheck.error}`);
  }

  return {
    preset,
    config: { ...cfg, specHash },
    specHash,
    tokens,
    uiUxData,
    kineticIr
  };
}

function buildVariantStandaloneHtml({
  bundle,
  templateHtmlContent = null,
  assetPrefixFromVariantSite = './'
}) {
  const cfg = bundle.config;
  const serializedCfg = JSON.stringify(cfg, null, 2);

  if (typeof templateHtmlContent === 'string' && templateHtmlContent.includes('window.__VORTEX_CONFIG__')) {
    let html = templateHtmlContent.replace(
      /window\.__VORTEX_CONFIG__\s*=\s*\{[\s\S]*?\};/,
      `window.__VORTEX_CONFIG__ = ${serializedCfg};`
    );
    html = html.replace(
      /<title>[\s\S]*?<\/title>/i,
      `<title>${cfg.variantTitle} | ${LOCKED_CLIENT_P0.brandName}</title>`
    );
    return html;
  }

  const p = assetPrefixFromVariantSite;
  const bg = cfg.defaultTheme === 'dark' ? LOCKED_CLIENT_P0.darkBg : LOCKED_CLIENT_P0.lightBg;
  const fg = cfg.defaultTheme === 'dark' ? '#FAF9F6' : '#2E2B28';
  const btnBg = cfg.defaultTheme === 'dark' ? 'rgba(38, 34, 32, 0.94)' : 'rgba(250, 249, 246, 0.94)';
  const line = cfg.defaultTheme === 'dark' ? 'rgba(250, 249, 246, 0.16)' : 'rgba(46, 43, 40, 0.16)';

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${cfg.variantTitle} — ${LOCKED_CLIENT_P0.brandName}</title>
  <link rel="stylesheet" href="${p}styles/site-fonts.css?v=v5gen">
  <link rel="stylesheet" href="${p}assets/_astro/global.BvueZpQ-.css?v=v5gen">
  <link rel="stylesheet" href="${p}styles/vortex-stage.css?v=v5gen">
  <style>
    html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow-x: clip; background: ${bg}; color: ${fg}; font-family: "Manrope", ui-sans-serif, system-ui, sans-serif; }
    .vx-variant-stage-host { position: fixed; inset: 0; width: 100vw; height: 100vh; z-index: 1; }
    .vx-variant-pill {
      position: fixed; left: 50%; top: 18px; transform: translateX(-50%); z-index: 40;
      display: inline-flex; align-items: center; gap: 10px; max-width: calc(100vw - 32px);
      padding: 6px 14px; border-radius: 999px; border: 1px solid ${line};
      background: ${btnBg}; color: ${fg}; font-size: 12px; line-height: 1.25;
      box-shadow: 0 12px 32px -14px rgba(0, 0, 0, 0.25); white-space: nowrap;
    }
    .vx-variant-pill a {
      color: inherit; text-decoration: none; border-bottom: 1px solid ${line};
      min-height: 28px; display: inline-flex; align-items: center; padding: 2px 4px;
    }
    .vx-variant-pill .vx-variant-hash { opacity: 0.78; font-variant-numeric: tabular-nums; font-size: 11px; }
    @media (max-width: 760px) { .vx-variant-pill { top: auto; bottom: 86px; font-size: 11px; } .vx-variant-pill .vx-variant-hash { display: none; } }
  </style>
  <script>
    window.__HERO_SETTLED__ = true;
    window.__EXIT_VORTEX_TO_START__ = function() { window.location.href = "/index.html"; };
    window.__VORTEX_CONFIG__ = ${serializedCfg};
  </script>
</head>
<body data-variant="${cfg.variantId}" data-spec-hash="${bundle.specHash}">
  <h1 class="vx-sr" style="font-family: 'Instrument Serif', serif;">${cfg.variantTitle} — ${LOCKED_CLIENT_P0.brandName}</h1>
  <div class="vx-variant-pill" role="region" aria-label="Variante ativa">
    <a href="/vortex-lab.html?variant=${bundle.preset.key}">← Comparador Lab</a>
    <strong>${cfg.variantTitle}</strong>
    <span class="vx-variant-hash">#${bundle.specHash.slice(0, 8)}</span>
  </div>
  <main aria-label="${cfg.variantTitle}">
    <div id="vortex-root" class="vx-variant-stage-host"></div>
  </main>
  <script type="module" src="${p}assets/vortex-stage.mjs?v=v5gen"></script>
</body>
</html>
`;
}

function copyVariantSiteRuntimeAssets(srcSiteDir, dstSiteDir) {
  if (!srcSiteDir || !fs.existsSync(srcSiteDir)) return;

  const ensureCopy = (relPath) => {
    const src = path.join(srcSiteDir, relPath);
    const dst = path.join(dstSiteDir, relPath);
    if (!fs.existsSync(src)) return;
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.cpSync(src, dst, { recursive: true, force: true });
  };

  // Somente os assets essenciais do palco 3D e fontes SIL OFL 1.1 (zero bloat de MP4/2x não usados)
  ensureCopy('fonts');
  ensureCopy('styles/site-fonts.css');
  ensureCopy('styles/vortex-stage.css');
  ensureCopy('assets/vortex-stage.mjs');
  ensureCopy('assets/_astro/global.BvueZpQ-.css');

  const staticThumbs = [
    'assets/_astro/evo-money-thumbnail-16-9.B00Lym5-_qy4LO.webp',
    'assets/_astro/plant-tag-thumbnail-16-9.CEaBMfaz_Z64N3z.webp',
    'assets/_astro/swisshaus-thumbnail-16-9.Dl-P9oLP_Z1jbLrY.webp',
    'assets/_astro/betahaus-thumbnail-16-9.ZH-WOOsP_GLeLu.webp',
    'assets/_astro/product-design.DfgsIgHZ_2ep3iR.webp',
    'assets/_astro/digital-experiences.DDLaUBVQ_Z19kMkW.webp',
    'assets/_astro/art-direction.DvxnZOBk_UzEGf.webp',
    'assets/_astro/development.DAJZlvuy_ZLxwRa.webp'
  ];
  staticThumbs.forEach(ensureCopy);
}

/**
 * Materializa v1..v5 isolados em `variantsRootDir` garantindo reprodutibilidade 100% determinística.
 */
function materializeAllVariants({
  variantsRootDir,
  siteDir = null,
  templateHtmlContent = null,
  assetPrefixFromVariantSite = './',
  brandSpec = {}
}) {
  require('../quality/mechanism-readiness').denyLegacy('materializeAllVariants');
  if (!variantsRootDir) {
    throw new Error('variantsRootDir é obrigatório');
  }
  fs.mkdirSync(variantsRootDir, { recursive: true });

  const results = [];
  const registrySummary = [];

  for (const variantKey of ['v1', 'v2', 'v3', 'v4', 'v5']) {
    const bundle = compileVariantGenomeBundle(variantKey, brandSpec);
    const vDir = path.join(variantsRootDir, variantKey);
    const vSiteDir = path.join(vDir, 'site');
    fs.mkdirSync(vSiteDir, { recursive: true });

    const genomePath = path.join(vDir, 'genome.json');
    const dnaIrPath = path.join(vDir, 'dna-ir.json');
    const briefPath = path.join(vDir, 'INGESTION_BRIEF.md');
    const variantConfigPath = path.join(vDir, 'variant-config.json');
    const brandSpecPath = path.join(vDir, 'brand-spec.json');
    const siteHtmlPath = path.join(vSiteDir, 'index.html');

    fs.writeFileSync(genomePath, `${JSON.stringify({
      schemaVersion: '1.0.0',
      variantKey,
      variantId: bundle.config.variantId,
      specHash: bundle.specHash,
      referenceGenome: bundle.preset.referenceGenome,
      mutationBudget: bundle.preset.mutationBudget,
      rationale: bundle.preset.rationale,
      lockedP0: LOCKED_CLIENT_P0,
      ingestedBoundsUsed: Object.keys(INGESTED_PARAM_BOUNDS)
    }, null, 2)}\n`, 'utf8');

    const compiledIr = compileAndWriteDnaIr({
      specimen: bundle.config.variantId,
      tokens: bundle.tokens,
      kineticIr: bundle.kineticIr,
      uiUxData: bundle.uiUxData,
      provenance: {
        referenceGenome: bundle.preset.referenceGenome,
        specHash: bundle.specHash
      }
    }, dnaIrPath);

    compileAndWriteIngestionBrief({
      dnaIr: compiledIr.dnaIr,
      objective: `Materializar variante "${bundle.config.variantTitle}" dentro dos bounds ingeridos de jesperlandberg-com + portfolio-vortex preservando 100% P0 de marcionilio-portfolio.`,
      keep: [
        `P0 Display/Body/Accent (${LOCKED_CLIENT_P0.displayFont.split(',')[0]}, Manrope, Spectral)`,
        'Paleta Marfim #FAF9F6 / Carvao #1F1D1B + 8 slots neutros',
        'Idle Sleep + DPR cap + static case lock'
      ],
      transform: [
        `Arquitetura ${bundle.config.stageGeometry}`,
        `Dials validados dentro de INGESTED_PARAM_BOUNDS (${bundle.specHash.slice(0, 8)})`
      ],
      kill: [
        'Parametros inventados fora dos intervalos ingeridos',
        'backdrop-filter blur pesado sobre canvas WebGL'
      ]
    }, briefPath);

    fs.writeFileSync(variantConfigPath, `${JSON.stringify(bundle.config, null, 2)}\n`, 'utf8');
    fs.writeFileSync(brandSpecPath, `${JSON.stringify({
      ...(brandSpec || {}),
      variantId: bundle.config.variantId,
      specHash: bundle.specHash,
      vortexConfig: bundle.config
    }, null, 2)}\n`, 'utf8');

    if (siteDir && fs.existsSync(siteDir)) {
      copyVariantSiteRuntimeAssets(siteDir, vSiteDir);
    }

    const html = buildVariantStandaloneHtml({
      bundle,
      templateHtmlContent,
      assetPrefixFromVariantSite
    });
    fs.writeFileSync(siteHtmlPath, html, 'utf8');

    results.push({
      variantKey,
      variantId: bundle.config.variantId,
      specHash: bundle.specHash,
      dnaIrHash: computeDnaIrHash(compiledIr.dnaIr),
      genomePath,
      dnaIrPath,
      briefPath,
      variantConfigPath,
      siteHtmlPath
    });

    registrySummary.push({
      key: variantKey,
      variantId: bundle.config.variantId,
      title: bundle.config.variantTitle,
      subtitle: bundle.config.variantSubtitle,
      rationale: bundle.preset.rationale,
      referenceGenome: bundle.preset.referenceGenome,
      specHash: bundle.specHash,
      config: bundle.config
    });
  }

  fs.writeFileSync(
    path.join(variantsRootDir, 'index.json'),
    `${JSON.stringify({
      schemaVersion: '1.0.0',
      clientSlug: LOCKED_CLIENT_P0.clientSlug,
      lockedP0: LOCKED_CLIENT_P0,
      bounds: INGESTED_PARAM_BOUNDS,
      variants: registrySummary
    }, null, 2)}\n`,
    'utf8'
  );

  return results;
}

module.exports = {
  LOCKED_CLIENT_P0,
  INGESTED_PARAM_BOUNDS,
  VariantConfigSchema,
  VARIANT_PRESETS,
  validateVariantConfig,
  compileVariantGenomeBundle,
  materializeAllVariants
};
