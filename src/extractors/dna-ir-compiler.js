/**
 * DNA-IR Deterministic Compiler (Onda 2 — Ingestão de Runtime)
 *
 * Compila a saída da Time Machine (`KineticTimelineIR`), tokens de design
 * (`tokens.json` — formato OP-XY ou PostCSS/W3C DTCG) e o `motionContract`
 * (`jev-classifier`) em um `dna-ir.json` canônico, determinístico e agnóstico
 * de framework, validado fail-closed contra `icm/_core/contracts.js`.
 */

'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { validateDnaIr } = require('../../icm/_core/contracts');
const { MechanismCaptureSchema } = require('../../icm/_core/mechanism-capture');
const { hasVersionedEvidence, writeDnaIrL1 } = require('../pipeline/compiler-context');
const { isDeepStrictEqual } = require('node:util');

const COMPILER_SCHEMA_VERSION = '0.1.0';
const COUPLED_LIB_REPLACEMENTS = [
  [/three\.js/gi, 'scene3d'],
  [/threejs/gi, 'scene3d'],
  [/gsap/gi, 'timeline'],
  [/spline/gi, 'curve'],
  [/react/gi, 'component'],
  [/vue/gi, 'view']
];
const COUPLED_LIB_CHECK = /(threejs|three\.js|gsap|spline|react|vue)/i;
const HEX_COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const MAX_CSS_VAR_COLORS = 16;

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Converte um identificador arbitrário (seletor, variável CSS ou slug)
 * em um segmento seguro e estritamente neutro de biblioteca.
 */
function sanitizeNeutralSegment(raw, fallback = 'item') {
  let clean = String(raw || '').trim().toLowerCase();
  for (const [pattern, replacement] of COUPLED_LIB_REPLACEMENTS) {
    clean = clean.replace(pattern, replacement);
  }
  clean = clean
    .replace(/^[-#.\s]+/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!clean || COUPLED_LIB_CHECK.test(clean)) {
    return fallback;
  }
  return clean;
}

/**
 * Garante que um `parameter.id` completo jamais contenha nomes de libs acopladas.
 */
function sanitizeParameterId(parts, fallback = 'param.generic') {
  const normalized = (Array.isArray(parts) ? parts : [parts])
    .map((part) => sanitizeNeutralSegment(part, ''))
    .filter(Boolean)
    .join('.');

  if (!normalized || COUPLED_LIB_CHECK.test(normalized)) {
    return fallback;
  }
  return normalized;
}

function parseFontSpec(rawFont) {
  if (isPlainObject(rawFont) && typeof rawFont.family === 'string' && rawFont.family.trim()) {
    return {
      family: rawFont.family.trim(),
      fallback: typeof rawFont.fallback === 'string' && rawFont.fallback.trim()
        ? rawFont.fallback.trim()
        : 'sans-serif'
    };
  }
  const parts = String(rawFont || '')
    .split(',')
    .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
    .filter(Boolean);
  if (parts.length === 0) return null;
  return {
    family: parts[0],
    fallback: parts.slice(1).join(', ') || 'sans-serif'
  };
}

function inferSectionRole(sectionId, isPinned = false) {
  const lower = String(sectionId || '').toLowerCase();
  if (lower.includes('hero')) return isPinned ? 'pinned-hero-stage' : 'primary-hero';
  if (lower.includes('strip') || lower.includes('showcase')) return 'technical-showcase';
  if (lower.includes('nav') || lower.includes('header')) return 'navigation-bar';
  if (lower.includes('footer')) return 'site-footer';
  if (lower.includes('gallery') || lower.includes('work')) return 'media-gallery';
  if (isPinned) return 'scroll-pinned-stage';
  return 'content-section';
}

function normalizeViewport(kineticIr) {
  const vp = isPlainObject(kineticIr && kineticIr.viewport) ? kineticIr.viewport : {};
  return {
    width: typeof vp.width === 'number' && Number.isFinite(vp.width) && vp.width > 0 ? vp.width : 1440,
    height: typeof vp.height === 'number' && Number.isFinite(vp.height) && vp.height > 0 ? vp.height : 900,
    dpr: typeof vp.dpr === 'number' && Number.isFinite(vp.dpr) && vp.dpr > 0 ? vp.dpr : 1
  };
}

function registerParameterAndBinding(store, param, binding = null) {
  let finalId = param.id;
  if (store.paramIds.has(finalId)) {
    let suffix = 2;
    while (store.paramIds.has(`${finalId}.${suffix}`)) {
      suffix += 1;
    }
    finalId = `${finalId}.${suffix}`;
  }
  store.paramIds.add(finalId);
  store.parameters.push({ ...param, id: finalId });

  if (binding && binding.adapter && binding.target && binding.property) {
    store.bindings.push({
      paramId: finalId,
      adapter: binding.adapter,
      target: String(binding.target),
      property: String(binding.property)
    });
  }
  return finalId;
}

function collectSurfaceTokens(tokens, store) {
  const colors = isPlainObject(tokens && tokens.colors) ? tokens.colors : {};
  let detectedCount = 0;

  // 1. Formato canônico OP-XY (`colors.palette`)
  if (isPlainObject(colors.palette)) {
    const keys = Object.keys(colors.palette).sort();
    for (const key of keys) {
      const value = colors.palette[key];
      if (typeof value !== 'string' || !value.trim()) continue;
      const isHex = HEX_COLOR_PATTERN.test(value.trim());
      registerParameterAndBinding(
        store,
        {
          id: sanitizeParameterId(['surface', 'palette', key], `surface.palette.c${detectedCount}`),
          category: 'surface',
          type: isHex ? 'ColorHex' : 'TokenRef',
          value: value.trim(),
          mutability: 'mutable',
          confidence: 0.96,
          origin: { source: 'token-compiler', method: 'palette-map' }
        },
        {
          adapter: 'css',
          target: ':root',
          property: `--color-${sanitizeNeutralSegment(key, 'tone')}`
        }
      );
      detectedCount += 1;
    }
  }

  // 2. Paleta por seção (`colors.bySection`)
  if (isPlainObject(colors.bySection)) {
    const sectionKeys = Object.keys(colors.bySection).sort();
    for (const secKey of sectionKeys) {
      const secPalette = colors.bySection[secKey];
      if (!isPlainObject(secPalette)) continue;
      const toneKeys = Object.keys(secPalette).sort();
      for (const toneKey of toneKeys) {
        const value = secPalette[toneKey];
        if (typeof value !== 'string' || !HEX_COLOR_PATTERN.test(value.trim())) continue;
        const cleanSec = sanitizeNeutralSegment(secKey, 'section');
        registerParameterAndBinding(
          store,
          {
            id: sanitizeParameterId([cleanSec, 'surface', toneKey], `${cleanSec}.surface.tone`),
            category: 'surface',
            type: 'ColorHex',
            value: value.trim(),
            mutability: 'mutable',
            confidence: 0.94,
            origin: { source: 'token-compiler', method: 'section-palette' }
          },
          {
            adapter: 'css',
            target: `#${cleanSec}`,
            property: `--${sanitizeNeutralSegment(toneKey, 'color')}`
          }
        );
        detectedCount += 1;
      }
    }
  }

  // 3. Formato PostCSS/Webflow (`colors.variables`), filtrado para hex válidos e limitado deterministicamente
  if (detectedCount === 0 && isPlainObject(colors.variables)) {
    const hexEntries = Object.entries(colors.variables)
      .filter(([, val]) => typeof val === 'string' && HEX_COLOR_PATTERN.test(val.trim()))
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(0, MAX_CSS_VAR_COLORS);

    for (const [varName, hexVal] of hexEntries) {
      registerParameterAndBinding(
        store,
        {
          id: sanitizeParameterId(['surface', 'var', varName], `surface.var.c${detectedCount}`),
          category: 'surface',
          type: 'ColorHex',
          value: hexVal.trim(),
          mutability: 'mutable',
          confidence: 0.9,
          origin: { source: 'token-compiler', method: 'css-custom-properties' }
        },
        {
          adapter: 'css',
          target: ':root',
          property: varName.startsWith('--') ? varName : `--${sanitizeNeutralSegment(varName, 'token')}`
        }
      );
      detectedCount += 1;
    }
  }

  return detectedCount;
}

function collectTypographyTokens(tokens, store) {
  const typo = isPlainObject(tokens && tokens.typography) ? tokens.typography : {};
  let detectedCount = 0;

  if (isPlainObject(typo.fonts)) {
    const roles = Object.keys(typo.fonts).sort();
    for (const role of roles) {
      const spec = parseFontSpec(typo.fonts[role]);
      if (!spec) continue;
      const cleanRole = sanitizeNeutralSegment(role, 'primary');
      registerParameterAndBinding(
        store,
        {
          id: sanitizeParameterId(['typography', 'family', cleanRole], 'typography.family.primary'),
          category: 'typography',
          type: 'FontSpec',
          value: spec,
          mutability: 'mutable',
          confidence: 0.96,
          origin: { source: 'token-compiler', method: 'typography-fonts' }
        },
        {
          adapter: 'css',
          target: ':root',
          property: `--font-${cleanRole}`
        }
      );
      detectedCount += 1;
    }
  } else {
    // Formato Elyse (`typography.h1`, `typography.paragraph`, etc.)
    const semanticTags = ['h1', 'h2', 'h3', 'paragraph', 'body', 'button'];
    for (const tag of semanticTags) {
      const entry = typo[tag];
      if (!isPlainObject(entry)) continue;
      const familyRaw = entry.fontFamily || entry.family;
      const spec = familyRaw ? parseFontSpec(familyRaw) : null;
      if (spec) {
        registerParameterAndBinding(
          store,
          {
            id: sanitizeParameterId(['typography', tag, 'family'], `typography.${tag}.family`),
            category: 'typography',
            type: 'FontSpec',
            value: spec,
            mutability: 'mutable',
            confidence: 0.88,
            origin: { source: 'token-compiler', method: 'computed-typography' }
          },
          {
            adapter: 'css',
            target: tag === 'paragraph' ? 'p' : tag,
            property: 'font-family'
          }
        );
        detectedCount += 1;
      }
    }
  }

  if (typeof typo.scaleFormula === 'string' && typo.scaleFormula.trim()) {
    registerParameterAndBinding(
      store,
      {
        id: 'typography.scale.fluid',
        category: 'typography',
        type: 'LengthClamp',
        value: typo.scaleFormula.trim(),
        mutability: 'mutable',
        confidence: 0.94,
        origin: { source: 'token-compiler', method: 'fluid-scale-formula' }
      },
      {
        adapter: 'css',
        target: ':root',
        property: '--type-scale-fluid'
      }
    );
    detectedCount += 1;
  }

  return detectedCount;
}

function normalizeMotionKeyframes(animation) {
  const frames = Array.isArray(animation.keyframes) ? structuredClone(animation.keyframes) : [];
  // Earlier CDP captures stored percentage offsets as numbers from 0 to 100.
  const legacyPercentOffsets = !animation.driver && frames.some(frame => frame.offset > 1);
  if (legacyPercentOffsets) {
    for (const frame of frames) {
      if (typeof frame.offset === 'number') frame.offset /= 100;
    }
  }
  return frames;
}

function collectKineticParameters(kineticIr, motionContract, store) {
  const cssAnimations = Array.isArray(kineticIr && kineticIr.cssAnimations)
    ? [...kineticIr.cssAnimations].sort((a, b) =>
        String(a?.trackId || a?.id || '').localeCompare(String(b?.trackId || b?.id || '')) ||
        String((a && a.targetSelector) || '').localeCompare(String((b && b.targetSelector) || ''))
      )
    : [];

  const scrollTimelines = Array.isArray(kineticIr && kineticIr.gsapTimelines)
    ? [...kineticIr.gsapTimelines].sort((a, b) =>
        String((a && a.triggerSelector) || '').localeCompare(String((b && b.triggerSelector) || ''))
      )
    : [];

  const webglRenders = Array.isArray(kineticIr && kineticIr.webglRenders)
    ? [...kineticIr.webglRenders].sort((a, b) =>
        String((a && a.canvasSelector) || '').localeCompare(String((b && b.canvasSelector) || ''))
      )
    : [];

  let pinnedCount = 0;
  let scrollLinkedCount = Array.isArray(kineticIr.scrollTracks) ? kineticIr.scrollTracks.length : 0;
  const motionTracks = [];

  // 1. Animações CSS / WAAPI capturadas pela Time Machine
  for (let i = 0; i < cssAnimations.length; i += 1) {
    const anim = cssAnimations[i];
    if (!isPlainObject(anim)) continue;
    const selector = typeof anim.targetSelector === 'string' && anim.targetSelector.trim()
      ? anim.targetSelector.trim()
      : 'body';
    const trackKey = sanitizeNeutralSegment(anim.trackId || anim.id || selector, `track-${i}`);
    const driver = anim.driver || 'unknown';
    if (driver === 'scroll' || driver === 'view') scrollLinkedCount += 1;
    const timing = Object.fromEntries(
      ['durationMs', 'delayMs', 'endDelayMs', 'iterations', 'iterationStart', 'direction', 'fill', 'easing']
        .filter(key => anim[key] !== undefined)
        .map(key => [key, anim[key]])
    );
    motionTracks.push({
      id: sanitizeParameterId(['motion', 'track', trackKey]),
      name: anim.name || anim.id || '',
      targetSelector: selector,
      ...(anim.pseudoElement ? { pseudoElement: anim.pseudoElement } : {}),
      driver,
      timing,
      keyframes: normalizeMotionKeyframes(anim)
    });

    if (typeof anim.durationMs === 'number' && Number.isFinite(anim.durationMs)) {
      registerParameterAndBinding(
        store,
        {
          id: sanitizeParameterId(['motion', 'track', trackKey, 'durationMs'], `motion.track.t${i}.durationMs`),
          category: 'motion',
          type: 'NumberRange',
          value: anim.durationMs,
          mutability: 'mutable',
          confidence: 0.96,
          origin: { source: 'cdp-timemachine', method: String(anim.type || 'waapi-capture') }
        },
        {
          adapter: 'css',
          target: selector,
          property: 'animation-duration'
        }
      );
    }

    if (typeof anim.easing === 'string' && anim.easing.trim()) {
      registerParameterAndBinding(
        store,
        {
          id: sanitizeParameterId(['motion', 'track', trackKey, 'easing'], `motion.track.t${i}.easing`),
          category: 'motion',
          type: 'StringText',
          value: anim.easing.trim(),
          mutability: 'mutable',
          confidence: 0.95,
          origin: { source: 'cdp-timemachine', method: 'easing-sampling' }
        },
        {
          adapter: 'css',
          target: selector,
          property: 'animation-timing-function'
        }
      );
    }
  }

  // 2. Timelines de scroll / coreografia (isolando o adaptador `gsap` apenas nos bindings)
  for (let i = 0; i < scrollTimelines.length; i += 1) {
    const tl = scrollTimelines[i];
    if (!isPlainObject(tl)) continue;
    const trigger = typeof tl.triggerSelector === 'string' && tl.triggerSelector.trim()
      ? tl.triggerSelector.trim()
      : 'window';
    const stageKey = sanitizeNeutralSegment(trigger, `stage-${i}`);
    const isPinned = Boolean(tl.pin);
    const hasScrub = Boolean(tl.scrub);

    if (isPinned) pinnedCount += 1;
    if (hasScrub || tl.triggerSelector) scrollLinkedCount += 1;

    registerParameterAndBinding(
      store,
      {
        id: sanitizeParameterId(['motion', 'stage', stageKey, 'pinned'], `motion.stage.s${i}.pinned`),
        category: 'composition',
        type: 'Boolean',
        value: isPinned,
        mutability: 'mutable',
        confidence: 0.97,
        origin: { source: 'cdp-timemachine', method: 'scroll-trigger-hook' }
      },
      {
        adapter: 'gsap',
        target: trigger,
        property: 'scrollTrigger.pin'
      }
    );

    const scrubIsNum = typeof tl.scrub === 'number' && Number.isFinite(tl.scrub);
    registerParameterAndBinding(
      store,
      {
        id: sanitizeParameterId(['interaction', 'stage', stageKey, 'scrub'], `interaction.stage.s${i}.scrub`),
        category: 'interaction',
        type: scrubIsNum ? 'NumberRange' : 'Boolean',
        value: scrubIsNum ? tl.scrub : hasScrub,
        mutability: 'mutable',
        confidence: 0.97,
        origin: { source: 'cdp-timemachine', method: 'scroll-trigger-hook' }
      },
      {
        adapter: 'gsap',
        target: trigger,
        property: 'scrollTrigger.scrub'
      }
    );

    if (tl.startBound || tl.endBound) {
      registerParameterAndBinding(
        store,
        {
          id: sanitizeParameterId(['motion', 'stage', stageKey, 'bounds'], `motion.stage.s${i}.bounds`),
          category: 'motion',
          type: 'StringText',
          value: `${tl.startBound || 'top bottom'} -> ${tl.endBound || 'bottom top'}`,
          mutability: 'mutable',
          confidence: 0.95,
          origin: { source: 'cdp-timemachine', method: 'scroll-trigger-bounds' }
        },
        {
          adapter: 'gsap',
          target: trigger,
          property: 'scrollTrigger.bounds'
        }
      );
    }

    const tweens = Array.isArray(tl.tweens) ? tl.tweens.slice(0, 8) : [];
    for (let t = 0; t < tweens.length; t += 1) {
      const tw = tweens[t];
      if (!isPlainObject(tw) || typeof tw.duration !== 'number' || !Number.isFinite(tw.duration)) continue;
      const targetStr = typeof tw.target === 'string' && tw.target.trim() ? tw.target.trim() : trigger;
      const targetKey = sanitizeNeutralSegment(targetStr, `tween-${t}`);
      registerParameterAndBinding(
        store,
        {
          id: sanitizeParameterId(['motion', 'stage', stageKey, targetKey, 'durationSec'], `motion.stage.s${i}.t${t}.durationSec`),
          category: 'motion',
          type: 'NumberRange',
          value: tw.duration,
          mutability: 'mutable',
          confidence: 0.94,
          origin: { source: 'cdp-timemachine', method: 'timeline-tween-capture' }
        },
        {
          adapter: 'gsap',
          target: targetStr,
          property: 'duration'
        }
      );
    }
  }

  // 3. Trajetórias de Câmera WebGL / 3D (isolando o adaptador `three` nos bindings)
  for (let i = 0; i < webglRenders.length; i += 1) {
    const render = webglRenders[i];
    if (!isPlainObject(render)) continue;
    const canvasSel = typeof render.canvasSelector === 'string' && render.canvasSelector.trim()
      ? render.canvasSelector.trim()
      : 'canvas';
    const sceneKey = sanitizeNeutralSegment(canvasSel, `viewport-${i}`);

    if (typeof render.cameraFov === 'number' && Number.isFinite(render.cameraFov)) {
      registerParameterAndBinding(
        store,
        {
          id: sanitizeParameterId(['scene', sceneKey, 'cameraFov'], `scene.v${i}.cameraFov`),
          category: 'geometry',
          type: 'NumberRange',
          value: render.cameraFov,
          mutability: 'mutable',
          confidence: 0.98,
          origin: { source: 'cdp-timemachine', method: 'webgl-camera-sniffer' }
        },
        {
          adapter: 'three',
          target: canvasSel,
          property: 'camera.fov'
        }
      );
    }

    const samples = Array.isArray(render.cameraTrajectorySamples) ? render.cameraTrajectorySamples : [];
    if (samples.length > 0) {
      registerParameterAndBinding(
        store,
        {
          id: sanitizeParameterId(['scene', sceneKey, 'trajectorySampleCount'], `scene.v${i}.trajectorySampleCount`),
          category: 'motion',
          type: 'NumberRange',
          value: samples.length,
          mutability: 'derived',
          confidence: 0.96,
          origin: { source: 'cdp-timemachine', method: 'webgl-trajectory-sampling' }
        },
        {
          adapter: 'three',
          target: canvasSel,
          property: 'camera.trajectory'
        }
      );
    }
  }

  // 4. JEV 2.0 Motion Contract (`jev-classifier`)
  if (isPlainObject(motionContract)) {
    const taxonomy = isPlainObject(motionContract.taxonomy) ? motionContract.taxonomy : null;
    const physical = isPlainObject(motionContract.layer1_physicalTruth) ? motionContract.layer1_physicalTruth : null;
    const adaptive = isPlainObject(motionContract.layer2_adaptiveSkill) ? motionContract.layer2_adaptiveSkill : null;

    if (taxonomy && typeof taxonomy.archetype === 'string' && taxonomy.archetype.trim()) {
      registerParameterAndBinding(
        store,
        {
          id: 'motion.archetype.primary',
          category: 'motion',
          type: 'Enum',
          value: taxonomy.archetype.trim(),
          mutability: 'invariant',
          confidence: 0.92,
          origin: { source: 'jev-classifier', method: 'kinetic-taxonomy' }
        },
        null
      );
    }

    if (physical && typeof physical.cssCubicBezier === 'string' && physical.cssCubicBezier.trim()) {
      registerParameterAndBinding(
        store,
        {
          id: 'motion.curve.primary',
          category: 'motion',
          type: 'StringText',
          value: physical.cssCubicBezier.trim(),
          mutability: 'mutable',
          confidence: 0.95,
          origin: { source: 'jev-classifier', method: 'physical-truth-curve' }
        },
        {
          adapter: 'css',
          target: ':root',
          property: '--motion-ease-primary'
        }
      );
    }

    if (physical && typeof physical.durationMs === 'number' && Number.isFinite(physical.durationMs)) {
      registerParameterAndBinding(
        store,
        {
          id: 'motion.duration.primaryMs',
          category: 'motion',
          type: 'NumberRange',
          value: physical.durationMs,
          mutability: 'mutable',
          confidence: 0.94,
          origin: { source: 'jev-classifier', method: 'physical-truth-duration' }
        },
        {
          adapter: 'css',
          target: ':root',
          property: '--motion-duration-primary'
        }
      );
    }

    if (physical && isPlainObject(physical.harmonicSpring)) {
      if (typeof physical.harmonicSpring.zeta === 'number' && Number.isFinite(physical.harmonicSpring.zeta)) {
        registerParameterAndBinding(
          store,
          {
            id: 'motion.spring.dampingRatio',
            category: 'motion',
            type: 'NumberRange',
            value: physical.harmonicSpring.zeta,
            mutability: 'mutable',
            confidence: 0.9,
            origin: { source: 'jev-classifier', method: 'harmonic-spring-fit' }
          },
          {
            adapter: 'generic-js',
            target: 'motion-bus',
            property: 'spring.zeta'
          }
        );
      }
      if (typeof physical.harmonicSpring.omegaN === 'number' && Number.isFinite(physical.harmonicSpring.omegaN)) {
        registerParameterAndBinding(
          store,
          {
            id: 'motion.spring.naturalFrequency',
            category: 'motion',
            type: 'NumberRange',
            value: physical.harmonicSpring.omegaN,
            mutability: 'mutable',
            confidence: 0.9,
            origin: { source: 'jev-classifier', method: 'harmonic-spring-fit' }
          },
          {
            adapter: 'generic-js',
            target: 'motion-bus',
            property: 'spring.omegaN'
          }
        );
      }
    }

    if (adaptive && typeof adaptive.scaleVarName === 'string' && adaptive.scaleVarName.trim()) {
      const expr = typeof adaptive.fluidMathExpression === 'string' && adaptive.fluidMathExpression.trim()
        ? adaptive.fluidMathExpression.trim()
        : `var(${adaptive.scaleVarName.trim()})`;
      registerParameterAndBinding(
        store,
        {
          id: 'motion.adaptive.scaleExpression',
          category: 'responsive',
          type: 'TokenRef',
          value: expr,
          mutability: 'mutable',
          confidence: 0.91,
          origin: { source: 'jev-classifier', method: 'adaptive-skill-layer' }
        },
        {
          adapter: 'css',
          target: ':root',
          property: adaptive.scaleVarName.trim()
        }
      );
    }
  }

  return {
    motionTracks,
    cssAnimationsCount: cssAnimations.length,
    scrollTimelinesCount: scrollTimelines.length,
    webglRendersCount: webglRenders.length,
    pinnedCount,
    scrollLinkedCount
  };
}

function inferShaderParamCategory(rawName) {
  const lower = String(rawName || '').toLowerCase();
  if (/(gloss|spec|diff|shade|wash|scrim|glint|lit|fog|color|bg|alpha)/.test(lower)) return 'surface';
  if (/(twist|rear|vel|spin|travel|warp|orbit|breath|hover|dent|bend|ball)/.test(lower)) return 'motion';
  if (/(clip|avoid|center|pos|rad|reach)/.test(lower)) return 'interaction';
  return 'geometry';
}

/**
 * Extrai constantes e uniforms GLSL capturados por `extractUiUx` (`webglCanvas`)
 * convertendo-os em parâmetros canônicos neutros com adapter `shader`.
 */
function collectWebglShaderParameters(uiUxData, store) {
  const webglCanvas = isPlainObject(uiUxData && uiUxData.webglCanvas) ? uiUxData.webglCanvas : null;
  if (!webglCanvas) {
    return { hasWebglCanvas: false, shadersCount: 0, extractedCount: 0 };
  }

  const shaders = Array.isArray(webglCanvas.shaders) ? webglCanvas.shaders : [];
  const webglContextCount = Number(webglCanvas.webglContextCount) || 0;
  const shadersCount = Number(webglCanvas.shadersCount) || shaders.length;
  const constMap = new Map();
  const uniformMap = new Map();

  for (let i = 0; i < shaders.length; i += 1) {
    const sh = shaders[i];
    if (!isPlainObject(sh) || typeof sh.source !== 'string') continue;
    const shaderKind = sh.type === 'vertex' || sh.type === 'fragment' ? sh.type : 'shader';
    const sourceId = crypto.createHash('sha256').update(sh.source).digest('hex').slice(0, 16);
    const target = `${shaderKind}-stage.${sourceId}`;

    const constMatches = sh.source.matchAll(/\bconst\s+(float|int)\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*([-+]?\d+(?:\.\d+)?)\s*;/g);
    for (const m of constMatches) {
      const name = m[2];
      const numVal = Number(m[3]);
      if (!Number.isFinite(numVal)) continue;
      constMap.set(`${target}.${name}`, { name, value: numVal, target });
    }

    const uniformMatches = sh.source.matchAll(/\buniform\s+(float|int|vec2|vec3|vec4|bool)\s+([A-Za-z_][A-Za-z0-9_]*)\s*;/g);
    for (const m of uniformMatches) {
      const name = m[2];
      if (!name.startsWith('u_') && !name.startsWith('u')) continue;
      uniformMap.set(`${target}.${name}`, { name, glslType: m[1], target });
    }
  }

  let extractedCount = 0;
  for (const key of Array.from(constMap.keys()).sort().slice(0, 32)) {
    const item = constMap.get(key);
    const { name } = item;
    const paramId = sanitizeParameterId(['shader', 'const', name], `shader.const.c${extractedCount}`);
    registerParameterAndBinding(
      store,
      {
        id: paramId,
        category: inferShaderParamCategory(name),
        type: 'NumberRange',
        value: item.value,
        mutability: 'mutable',
        confidence: 0.96,
        origin: { source: 'ui-ux-extractor', method: 'glsl-const-parser' }
      },
      {
        adapter: 'shader',
        target: item.target,
        property: name
      }
    );
    extractedCount += 1;
  }

  for (const key of Array.from(uniformMap.keys()).sort().slice(0, 32)) {
    const item = uniformMap.get(key);
    const { name } = item;
    const paramId = sanitizeParameterId(['shader', 'uniform', name], `shader.uniform.u${extractedCount}`);
    registerParameterAndBinding(
      store,
      {
        id: paramId,
        category: inferShaderParamCategory(name),
        type: 'StringText',
        value: item.glslType,
        mutability: 'mutable',
        confidence: 0.95,
        origin: { source: 'ui-ux-extractor', method: 'glsl-uniform-parser' }
      },
      {
        adapter: 'shader',
        target: item.target,
        property: name
      }
    );
    extractedCount += 1;
  }

  return {
    hasWebglCanvas: webglContextCount > 0 || shadersCount > 0,
    shadersCount,
    extractedCount
  };
}

function buildSections({ tokens, kineticIr, customSections, viewport }) {
  const sectionMap = new Map();

  const upsertSection = (id, patch) => {
    const cleanId = sanitizeNeutralSegment(id, 'section');
    const existing = sectionMap.get(cleanId);
    if (!existing) {
      sectionMap.set(cleanId, {
        id: cleanId,
        role: patch.role || inferSectionRole(cleanId, Boolean(patch.geometry && patch.geometry.pinned)),
        domSelector: patch.domSelector || `#${cleanId}`,
        geometry: patch.geometry || { viewportWidth: viewport.width, viewportHeight: viewport.height },
        mutability: patch.mutability || {
          copy: 'high',
          typography: 'high',
          palette: 'high',
          layout: 'medium'
        }
      });
    } else {
      sectionMap.set(cleanId, {
        ...existing,
        role: patch.role || existing.role,
        domSelector: patch.domSelector || existing.domSelector,
        geometry: { ...(existing.geometry || {}), ...(patch.geometry || {}) },
        mutability: { ...(existing.mutability || {}), ...(patch.mutability || {}) }
      });
    }
  };

  if (Array.isArray(customSections)) {
    for (const sec of customSections) {
      if (isPlainObject(sec) && typeof sec.id === 'string' && sec.id.trim()) {
        upsertSection(sec.id, sec);
      }
    }
  }

  if (isPlainObject(tokens && tokens.colors && tokens.colors.bySection)) {
    for (const secId of Object.keys(tokens.colors.bySection).sort()) {
      upsertSection(secId, {
        domSelector: `#${sanitizeNeutralSegment(secId, 'section')}`
      });
    }
  }

  if (Array.isArray(tokens && tokens.sections)) {
    for (let i = 0; i < tokens.sections.length; i += 1) {
      const sec = tokens.sections[i];
      if (typeof sec === 'string' && sec.trim()) {
        upsertSection(sec, {});
      } else if (isPlainObject(sec)) {
        const id = sec.id || sec.name || sec.selector || `section-${i + 1}`;
        upsertSection(id, {
          role: typeof sec.role === 'string' ? sec.role : undefined,
          domSelector: typeof sec.selector === 'string' ? sec.selector : undefined
        });
      }
    }
  }

  if (Array.isArray(kineticIr && kineticIr.gsapTimelines)) {
    for (let i = 0; i < kineticIr.gsapTimelines.length; i += 1) {
      const tl = kineticIr.gsapTimelines[i];
      if (!isPlainObject(tl)) continue;
      const selector = typeof tl.triggerSelector === 'string' && tl.triggerSelector.trim()
        ? tl.triggerSelector.trim()
        : `scroll-stage-${i + 1}`;
      const secId = sanitizeNeutralSegment(selector, `scroll-stage-${i + 1}`);
      const isPinned = Boolean(tl.pin);
      upsertSection(secId, {
        role: inferSectionRole(secId, isPinned),
        domSelector: selector,
        geometry: {
          pinned: isPinned,
          scrub: tl.scrub !== undefined ? tl.scrub : false,
          startBound: tl.startBound || 'top bottom',
          endBound: tl.endBound || 'bottom top'
        },
        mutability: {
          copy: 'high',
          typography: 'high',
          palette: 'high',
          layout: isPinned ? 'low' : 'medium'
        }
      });
    }
  }

  if (sectionMap.size === 0) {
    upsertSection('main', {
      role: 'primary-stage',
      domSelector: 'main',
      geometry: {
        viewportWidth: viewport.width,
        viewportHeight: viewport.height,
        dpr: viewport.dpr
      }
    });
  }

  return Array.from(sectionMap.values()).sort((a, b) => a.id.localeCompare(b.id));
}

function buildCapabilities({
  tokens,
  kineticSummary,
  shaderSummary,
  surfaceCount,
  typographyCount,
  motionContract
}) {
  const hasRuntimeMotion =
    kineticSummary.cssAnimationsCount > 0 || kineticSummary.scrollTimelinesCount > 0 ||
    kineticSummary.scrollLinkedCount > 0;
  const hasContractMotion = Boolean(isPlainObject(motionContract) && motionContract.taxonomy);
  const motionActive = hasRuntimeMotion || hasContractMotion;

  const hasWebglRuntime = kineticSummary.webglRendersCount > 0;
  const hasWebglShaderCapture = Boolean(shaderSummary && shaderSummary.hasWebglCanvas);
  const hasWebglTokenHint = Boolean(tokens && tokens.motion && tokens.motion.webgl);
  const webglActive = hasWebglRuntime || hasWebglShaderCapture || hasWebglTokenHint;

  const interactionActive =
    kineticSummary.scrollLinkedCount > 0 ||
    hasWebglRuntime ||
    hasWebglShaderCapture ||
    Boolean(
      isPlainObject(motionContract) &&
      isPlainObject(motionContract.taxonomy) &&
      motionContract.taxonomy.trigger
    );

  return {
    layout: {
      active: true,
      confidence: 0.95,
      driver: kineticSummary.pinnedCount > 0 ? 'css-sticky-stage' : 'css-flow-grid',
      provenance: 'dna-ir-compiler'
    },
    typography: {
      active: typographyCount > 0,
      confidence: typographyCount > 0 ? 0.95 : 0.7,
      driver: typographyCount > 0 ? 'dtcg-typography-tokens' : 'system-default',
      provenance: 'token-compiler'
    },
    surface: {
      active: surfaceCount > 0,
      confidence: surfaceCount > 0 ? 0.96 : 0.7,
      driver: surfaceCount > 0 ? 'dtcg-color-tokens' : 'unstyled',
      provenance: 'token-compiler'
    },
    motion: {
      active: motionActive,
      confidence: hasRuntimeMotion ? 0.97 : (hasContractMotion ? 0.88 : 0.9),
      driver: kineticSummary.scrollLinkedCount > 0
        ? 'scroll-linked-timeline'
        : (kineticSummary.cssAnimationsCount > 0 ? 'css-waapi' : (hasContractMotion ? 'jev-contract' : 'static')),
      provenance: hasRuntimeMotion ? 'cdp-timemachine' : 'jev-classifier'
    },
    webgl: {
      active: webglActive,
      confidence: hasWebglRuntime ? 0.98 : (hasWebglShaderCapture ? 0.96 : (hasWebglTokenHint ? 0.78 : 0.92)),
      driver: hasWebglRuntime
        ? 'threejs-camera-runtime'
        : (hasWebglShaderCapture ? (shaderSummary.shadersCount > 0 ? 'glsl-shader-pipeline' : 'webgl-context')
          : (hasWebglTokenHint ? String(tokens.motion.webgl) : 'none')),
      provenance: hasWebglRuntime ? 'cdp-timemachine' : (hasWebglShaderCapture ? 'ui-ux-extractor' : 'token-compiler')
    },
    interaction: {
      active: interactionActive,
      confidence: kineticSummary.scrollLinkedCount > 0 ? 0.95 : 0.85,
      driver: kineticSummary.scrollLinkedCount > 0 ? 'scroll-scrub-choreography' : 'standard-dom',
      provenance: 'cdp-timemachine'
    }
  };
}

function buildConstraints({ capabilities, kineticSummary }) {
  const constraints = [
    {
      id: 'c-viewport-zero-overflow',
      type: 'hard',
      source: 'viewport.baseline.width',
      target: 'document.scrollWidth',
      rule: 'scrollWidth <= innerWidth'
    },
    {
      id: 'c-apca-contrast-floor',
      type: 'adaptive',
      source: 'surface.palette.bg',
      target: 'surface.palette.text',
      rule: 'apca-minimum-contrast >= 60',
      compensation: {
        action: 'adjust-oklch-lightness',
        parameter: 'surface.palette.text',
        formula: 'clamp(L, 0.15, 0.96)'
      }
    }
  ];

  if (capabilities.motion.active) {
    constraints.push({
      id: 'c-motion-reduced-scaling',
      type: 'invariant',
      source: 'prefers-reduced-motion',
      target: 'motion.duration.primaryMs',
      rule: 'a11y-motion-dampening'
    });
  }

  if (kineticSummary.pinnedCount > 0) {
    constraints.push({
      id: 'c-pinned-stage-overflow-clip',
      type: 'hard',
      source: 'layout.overflow-x',
      target: 'motion.stage.pinned',
      rule: 'use overflow-x: clip instead of hidden on sticky ancestors'
    });
  }

  if (capabilities.webgl.active) {
    constraints.push({
      id: 'c-webgl-frame-pacing',
      type: 'adaptive',
      source: 'runtime.frameTimeMs',
      target: 'scene.camera.fov',
      rule: 'gpu-frame-time <= 16.7ms',
      compensation: {
        action: 'degrade-postprocessing-tier',
        parameter: 'performance.renderScale',
        formula: 'max(0.75, dpr * 0.85)'
      }
    });
  }

  return constraints;
}

function buildInvariants({ kineticIr, kineticSummary, capabilities }) {
  const invariants = [
    {
      id: 'inv-zero-runtime-errors',
      description: 'Hard invariant: zero uncaught JavaScript or WebGL execution errors during scripted scroll.',
      rule: 'pageErrors === 0'
    },
    {
      id: 'inv-framework-neutral-parameters',
      description: 'Architecture invariant: canonical DNA-IR parameter IDs remain framework-agnostic; libraries live only in bindings.',
      rule: 'no-coupled-lib-names-in-param-id'
    }
  ];

  if (kineticSummary.pinnedCount > 0) {
    invariants.push({
      id: 'inv-sticky-pin-continuity',
      description: 'Motion invariant: pinned scroll stages preserve scroll-bus continuity without horizontal bleed.',
      rule: 'sticky-ancestors-overflow-clip'
    });
  }

  if (capabilities.webgl.active) {
    invariants.push({
      id: 'inv-webgl-context-healthy',
      description: 'Rendering invariant: WebGL canvas preserves valid viewport projection and non-empty frame rendering.',
      rule: 'webgl-context-lost === false'
    });
  }

  if (isPlainObject(kineticIr && kineticIr.sanitizationReport) && kineticIr.sanitizationReport.isClean === true) {
    invariants.push({
      id: 'inv-sanitized-capture',
      description: 'Ingestion invariant: reference telemetry captured with trackers blocked and zero dirty script leaks.',
      rule: 'sanitizationReport.isClean === true'
    });
  }

  return invariants;
}

/**
 * Calcula hash SHA-256 determinístico de um DNA-IR compilado.
 */
function computeDnaIrHash(dnaIr) {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(dnaIr))
    .digest('hex');
}

function collectMechanismCapture({ uiUxData, kineticIr }) {
  const captures = [];
  if (uiUxData && (uiUxData.mechanismCapture !== undefined || uiUxData.gsap?.observations !== undefined || uiUxData.captureGaps !== undefined)) {
    captures.push({ id: 'ui-ux',
      ...(uiUxData.mechanismCapture !== undefined ? { report: uiUxData.mechanismCapture } : {}),
      ...(uiUxData.gsap?.observations !== undefined ? { runtimeObservations: { gsap: uiUxData.gsap.observations } } : {}),
      ...(uiUxData.captureGaps !== undefined ? { captureGaps: uiUxData.captureGaps } : {}) });
  }
  if (kineticIr && ['mechanismCapture', 'runtimeObservations', 'captureGaps'].some(key => kineticIr[key] !== undefined)) {
    captures.push({ id: 'kinetic',
      ...(kineticIr.mechanismCapture !== undefined ? { report: kineticIr.mechanismCapture } : {}),
      ...(kineticIr.runtimeObservations !== undefined ? { runtimeObservations: kineticIr.runtimeObservations } : {}),
      ...(kineticIr.captureGaps !== undefined ? { captureGaps: kineticIr.captureGaps } : {}) });
  }
  if (!captures.length) return undefined;
  const parsed = MechanismCaptureSchema.safeParse({ schemaVersion: '1.0.0', captures });
  if (!parsed.success) throw new Error(`[DNA-IR Compiler] Invalid mechanism capture: ${parsed.error.message}`);
  return structuredClone(parsed.data);
}

function assertCapturePreserved(input, dnaIr) {
  if (!isDeepStrictEqual(collectMechanismCapture(input), dnaIr.mechanismCapture) ||
      (input.mechanismContracts !== undefined && !isDeepStrictEqual(input.mechanismContracts, dnaIr.mechanismContracts))) {
    throw new Error('Source preservation failed at /mechanismCapture or /mechanismContracts');
  }
}

/**
 * Compila `tokens` + `kineticIr` + `motionContract` em um `dna-ir.json` canônico
 * validado fail-closed contra o schema Zod v4 de `icm/_core/contracts.js`.
 */
function compileDnaIr({
  specimen,
  name,
  tokens = {},
  kineticIr = null,
  motionContract = null,
  uiUxData = null,
  mechanismContracts,
  sections: customSections = null,
  provenance = {}
} = {}) {
  const resolvedSpecimen =
    (typeof specimen === 'string' && specimen.trim()) ||
    (isPlainObject(tokens) && typeof tokens.slug === 'string' && tokens.slug.trim()) ||
    (isPlainObject(motionContract) && typeof motionContract.capsuleSlug === 'string' && motionContract.capsuleSlug.trim()) ||
    '';

  if (!resolvedSpecimen) {
    throw new Error('[DNA-IR Compiler] Campo obrigatório "specimen" ausente ou vazio (fail-closed)');
  }

  if (tokens !== null && tokens !== undefined && !isPlainObject(tokens)) {
    throw new Error('[DNA-IR Compiler] "tokens" deve ser um objeto JSON válido');
  }

  if (kineticIr !== null && kineticIr !== undefined && !isPlainObject(kineticIr)) {
    throw new Error('[DNA-IR Compiler] "kineticIr" deve ser um objeto KineticTimelineIR válido');
  }

  const viewport = normalizeViewport(kineticIr);
  const store = {
    paramIds: new Set(),
    parameters: [],
    bindings: []
  };

  // Parâmetro baseline de viewport (invariante)
  registerParameterAndBinding(
    store,
    {
      id: 'viewport.baseline.width',
      category: 'responsive',
      type: 'NumberRange',
      value: viewport.width,
      mutability: 'invariant',
      confidence: 1.0,
      origin: { source: 'cdp-timemachine', method: 'viewport-telemetry' }
    },
    {
      adapter: 'dom',
      target: 'window',
      property: 'innerWidth'
    }
  );

  const surfaceCount = collectSurfaceTokens(tokens || {}, store);
  const typographyCount = collectTypographyTokens(tokens || {}, store);
  const kineticSummary = collectKineticParameters(kineticIr || {}, motionContract, store);
  const shaderSummary = collectWebglShaderParameters(uiUxData, store);
  const sections = buildSections({
    tokens: tokens || {},
    kineticIr: kineticIr || {},
    customSections,
    viewport
  });

  const capabilities = buildCapabilities({
    tokens: tokens || {},
    kineticSummary,
    shaderSummary,
    surfaceCount,
    typographyCount,
    motionContract
  });

  const constraints = buildConstraints({ capabilities, kineticSummary });
  const invariants = buildInvariants({
    kineticIr: kineticIr || {},
    kineticSummary,
    capabilities
  });
  const mechanismCapture = collectMechanismCapture({ uiUxData, kineticIr });

  // Ordenação determinística de parâmetros e bindings
  store.parameters.sort((a, b) => a.id.localeCompare(b.id));
  store.bindings.sort(
    (a, b) =>
      a.paramId.localeCompare(b.paramId) ||
      a.adapter.localeCompare(b.adapter) ||
      a.target.localeCompare(b.target) ||
      a.property.localeCompare(b.property)
  );

  const dnaIr = {
    schemaVersion: COMPILER_SCHEMA_VERSION,
    specimen: resolvedSpecimen,
    ...(typeof name === 'string' && name.trim()
      ? { name: name.trim() }
      : (isPlainObject(tokens) && typeof tokens.name === 'string' && tokens.name.trim()
          ? { name: tokens.name.trim() }
          : {})),
    capabilities,
    sections,
    parameters: store.parameters,
    bindings: store.bindings,
    ...(kineticSummary.motionTracks.length > 0 ? { motionTracks: kineticSummary.motionTracks } : {}),
    ...(kineticIr?.scrollTracks ? { scrollTracks: structuredClone(kineticIr.scrollTracks) } : {}),
    ...(kineticIr?.interactionStates ? { interactionStates: structuredClone(kineticIr.interactionStates) } : {}),
    ...(kineticIr?.kineticScenario ? { kineticScenario: structuredClone(kineticIr.kineticScenario) } : {}),
    ...(mechanismCapture ? { mechanismCapture } : {}),
    ...(mechanismContracts !== undefined ? { mechanismContracts: structuredClone(mechanismContracts) } : {}),
    constraints,
    invariants,
    provenance: {
      compiler: 'dna-ir-compiler',
      method: 'runtime-kinetic-and-token-synthesis',
      sourceUrl: (isPlainObject(kineticIr) && kineticIr.sourceUrl) || null,
      viewport,
      ...(kineticIr?.rootScroll ? { rootScroll: structuredClone(kineticIr.rootScroll) } : {}),
      sanitized: isPlainObject(kineticIr && kineticIr.sanitizationReport)
        ? Boolean(kineticIr.sanitizationReport.isClean)
        : null,
      ...(isPlainObject(provenance) ? provenance : {})
    }
  };

  // Trava Fail-Closed: nunca retorna DNA-IR fora do contrato Zod v4
  const validation = validateDnaIr(dnaIr);
  if (!validation.valid) {
    throw new Error(`[DNA-IR Compiler] Falha na validação fail-closed do DNA-IR: ${validation.error}`);
  }

  return dnaIr;
}

/**
 * Compila e grava `dna-ir.json` em disco de forma determinística.
 */
function compileAndWriteDnaIr(input, outputPath) {
  if (typeof outputPath !== 'string' || !outputPath.trim()) {
    throw new Error('[DNA-IR Compiler] outputPath é obrigatório para gravação em disco');
  }
  const dnaIr = compileDnaIr(input);
  const resolved = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  const versioned = hasVersionedEvidence(dnaIr) ? writeDnaIrL1(dnaIr, path.dirname(resolved)) : null;
  fs.writeFileSync(resolved, `${JSON.stringify(dnaIr, null, 2)}\n`, 'utf8');

  return {
    dnaIr,
    outputPath: resolved,
    hash: computeDnaIrHash(dnaIr),
    ...(versioned ?? {})
  };
}

module.exports = {
  COMPILER_SCHEMA_VERSION,
  sanitizeNeutralSegment,
  sanitizeParameterId,
  computeDnaIrHash,
  compileDnaIr,
  compileAndWriteDnaIr,
  collectMechanismCapture,
  assertCapturePreserved
};
