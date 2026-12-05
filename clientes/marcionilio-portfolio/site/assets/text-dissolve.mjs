// GPU-Composited SVG Filter Text Reveal Dissolve Engine
// - Zero-shift: filters the real DOM element (SourceGraphic) directly -> 0.00px jump at rest
// - Generates static Perlin/value-noise PNG once per preset key; per-frame only updates 1 feColorMatrix
// - Exposes 3 presets (with T1 · Equilibrada as the public default) + granular per-word HUD drawer

export const SITE_REVEAL_PRESET = Object.freeze({
  baseDur: 1.5,
  baseStagger: 0,
  parentScale: 0.35,
  accentDelayAfterParent: 0.02,
  accentDur: 1.5,
  accentStagger: 0.04,
  accentEdge: 0.16,
  noiseScale: 5,
  baseEase: 'sine.out',
  accentEase: 'power3.out',
});

export const DISSOLVE_PRESET = Object.freeze({
  mode: 'dissolve',
  typography: {
    font: "'Instrument Serif', serif",
    weight: 400,
    fontSize: 78,
    lineHeight: 1.04,
    tracking: -0.03,
    maxWidth: 820,
    padTop: 0.18,
    align: 'left',
    textCase: 'none',
  },
  timing: {
    duration: SITE_REVEAL_PRESET.baseDur,
    stagger: SITE_REVEAL_PRESET.baseStagger,
    ease: SITE_REVEAL_PRESET.baseEase,
  },
  homeDissolve: {
    noiseScale: SITE_REVEAL_PRESET.noiseScale,
    edge: SITE_REVEAL_PRESET.accentEdge,
    dirMode: 0,
    dirBias: 0.25,
    seed: 0,
  },
  crispAtRest: true,
});

export const HELLO_WORDS_META = Object.freeze([
  { key: 'hello', text: 'Hello', lang: 'English' },
  { key: 'bonjour', text: 'Bonjour', lang: 'Français' },
  { key: 'hola', text: 'Hola', lang: 'Español' },
  { key: 'ciao', text: 'Ciao', lang: 'Italiano' },
  { key: 'ja', text: 'こんにちは', lang: '日本語' },
  { key: 'ola', text: 'Olá', lang: 'Português' },
]);

export const INTRO_TIMING_PRESETS = Object.freeze({
  '1': {
    id: '1',
    label: 'T1 · Equilibrada',
    words: {
      hello: { in: 0.45, hold: 0.10 },
      bonjour: { in: 0.45, hold: 0.10 },
      hola: { in: 0.45, hold: 0.10 },
      ciao: { in: 0.45, hold: 0.10 },
      ja: { in: 0.50, hold: 0.12 },
      ola: { in: 1.05, hold: 0.30 },
    },
    overlayFade: 0.50,
    heroDelayAfterOverlay: 0.02,
    heroDuration: 1.60,
    heroStagger: 0.35,
  },
  '2': {
    id: '2',
    label: 'T2 · Lenta',
    words: {
      hello: { in: 0.70, hold: 0.20 },
      bonjour: { in: 0.70, hold: 0.20 },
      hola: { in: 0.70, hold: 0.20 },
      ciao: { in: 0.70, hold: 0.20 },
      ja: { in: 0.70, hold: 0.20 },
      ola: { in: 1.30, hold: 0.40 },
    },
    overlayFade: 0.70,
    heroDelayAfterOverlay: 0.04,
    heroDuration: 2.00,
    heroStagger: 0.60,
  },
  '3': {
    id: '3',
    label: 'T3 · Cinema',
    words: {
      hello: { in: 0.90, hold: 0.25 },
      bonjour: { in: 0.90, hold: 0.25 },
      hola: { in: 0.90, hold: 0.25 },
      ciao: { in: 0.90, hold: 0.25 },
      ja: { in: 0.95, hold: 0.25 },
      ola: { in: 1.80, hold: 0.55 },
    },
    overlayFade: 0.85,
    heroDelayAfterOverlay: 0.06,
    heroDuration: 2.50,
    heroStagger: 0.75,
  },
});

const DEFAULT_INTRO_PRESET = '1';
const INTRO_STORAGE_KEY = 'marcionilio_intro_timing_preset';
const INTRO_CUSTOM_STORAGE_KEY = 'marcionilio_intro_custom_words_v2';

function cloneIntroConfig(base) {
  const words = {};
  for (const meta of HELLO_WORDS_META) {
    const src = base.words?.[meta.key] || { in: 0.7, hold: 0.2 };
    words[meta.key] = { in: Number(src.in), hold: Number(src.hold) };
  }
  return {
    id: base.id,
    label: base.label,
    words,
    overlayFade: Number(base.overlayFade),
    heroDelayAfterOverlay: Number(base.heroDelayAfterOverlay),
    heroDuration: Number(base.heroDuration),
    heroStagger: Number(base.heroStagger),
  };
}

export function getIntroTimingPresetId() {
  if (typeof window === 'undefined') return DEFAULT_INTRO_PRESET;
  const params = new URLSearchParams(window.location.search);
  const q = params.get('intro');
  if (q && INTRO_TIMING_PRESETS[q]) {
    try {
      window.localStorage.setItem(INTRO_STORAGE_KEY, q);
    } catch {}
    return q;
  }
  if (params.get('hud') !== '1') return DEFAULT_INTRO_PRESET;
  try {
    const saved = window.localStorage.getItem(INTRO_STORAGE_KEY);
    if (saved && INTRO_TIMING_PRESETS[saved]) return saved;
  } catch {}
  return DEFAULT_INTRO_PRESET;
}

export function getIntroTimingPreset() {
  return INTRO_TIMING_PRESETS[getIntroTimingPresetId()] || INTRO_TIMING_PRESETS[DEFAULT_INTRO_PRESET];
}

export function getActiveIntroConfig(presetId = getIntroTimingPresetId()) {
  const base = INTRO_TIMING_PRESETS[presetId] || INTRO_TIMING_PRESETS[DEFAULT_INTRO_PRESET];
  const cfg = cloneIntroConfig(base);
  if (typeof window === 'undefined' || new URLSearchParams(window.location.search).get('hud') !== '1') return cfg;
  try {
    const raw = window.localStorage.getItem(INTRO_CUSTOM_STORAGE_KEY);
    if (!raw) return cfg;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.presetId !== base.id) return cfg;
    if (parsed.words && typeof parsed.words === 'object') {
      for (const meta of HELLO_WORDS_META) {
        const w = parsed.words[meta.key];
        if (w && Number.isFinite(Number(w.in)) && Number.isFinite(Number(w.hold))) {
          cfg.words[meta.key] = {
            in: Math.max(0.12, Number(w.in)),
            hold: Math.max(0, Number(w.hold)),
          };
        }
      }
    }
    if (Number.isFinite(Number(parsed.overlayFade))) cfg.overlayFade = Math.max(0.15, Number(parsed.overlayFade));
    if (Number.isFinite(Number(parsed.heroDuration))) cfg.heroDuration = Math.max(0.4, Number(parsed.heroDuration));
    if (Number.isFinite(Number(parsed.heroStagger))) cfg.heroStagger = Math.max(0.05, Number(parsed.heroStagger));
  } catch {}
  return cfg;
}

export function saveActiveIntroConfig(cfg) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      INTRO_CUSTOM_STORAGE_KEY,
      JSON.stringify({
        presetId: cfg.id,
        words: cfg.words,
        overlayFade: cfg.overlayFade,
        heroDuration: cfg.heroDuration,
        heroStagger: cfg.heroStagger,
      })
    );
  } catch {}
}

export function clearIntroCustomOverrides() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(INTRO_CUSTOM_STORAGE_KEY);
  } catch {}
}

export function setIntroTimingPresetId(id) {
  const next = INTRO_TIMING_PRESETS[id] ? id : '2';
  clearIntroCustomOverrides();
  try {
    window.localStorage.setItem(INTRO_STORAGE_KEY, next);
  } catch {}
  const url = new URL(window.location.href);
  url.searchParams.set('intro', next);
  window.history.replaceState(null, '', url.toString());
}

export function getRevealABMode() {
  return 'b';
}

// GLSL-equivalent value noise baked once per key into an RGB PNG dataURL
function glslFract(x) {
  return x - Math.floor(x);
}

function glslRand(nx, ny) {
  return glslFract(Math.sin(nx * 12.9898 + ny * 4.1414) * 43758.5453);
}

function glslNoise(px, py) {
  const ipx = Math.floor(px);
  const ipy = Math.floor(py);
  let ux = px - ipx;
  let uy = py - ipy;
  ux = ux * ux * (3.0 - 2.0 * ux);
  uy = uy * uy * (3.0 - 2.0 * uy);
  const a = glslRand(ipx, ipy);
  const b = glslRand(ipx + 1.0, ipy);
  const c = glslRand(ipx, ipy + 1.0);
  const d = glslRand(ipx + 1.0, ipy + 1.0);
  const ab = a + (b - a) * ux;
  const cd = c + (d - c) * ux;
  const res = ab + (cd - ab) * uy;
  return res * res;
}

const NOISE_W = 128;
const NOISE_H = 72;
const NOISE_PNG_CACHE = new Map();
let sharedBakeCanvas = null;

function getNoiseDataUrl(scale, dirMode, dirBias, seed, verticalSpread = 0) {
  const vSpread = Number(verticalSpread.toFixed(2));
  const key = `${scale}|${dirMode}|${dirBias}|${seed.toFixed(2)}|${vSpread}`;
  const cached = NOISE_PNG_CACHE.get(key);
  if (cached) return cached;

  if (typeof document === 'undefined') return '';
  if (!sharedBakeCanvas) {
    sharedBakeCanvas = document.createElement('canvas');
    sharedBakeCanvas.width = NOISE_W;
    sharedBakeCanvas.height = NOISE_H;
  }
  const ctx = sharedBakeCanvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(NOISE_W, NOISE_H);
  const data = img.data;
  const seedX = seed * 1.37;
  const seedY = seed * 0.73;

  let i = 0;
  for (let py = 0; py < NOISE_H; py++) {
    const vY = py / (NOISE_H - 1);
    const uvY = 1.0 - vY;
    for (let px = 0; px < NOISE_W; px++) {
      const vX = px / (NOISE_W - 1);
      const n = glslNoise(vX * scale + seedX, uvY * scale + seedY);
      let field = n;
      if (dirMode === 1) field = n + (vX - n) * dirBias;
      else if (dirMode === 2) field = n + (uvY - n) * dirBias;
      else if (dirMode === 3) {
        const dx = vX - 0.5;
        const dy = vY - 0.5;
        const rad = Math.min(1, Math.sqrt(dx * dx + dy * dy) * 1.414);
        field = n + (rad - n) * dirBias;
      } else {
        field = n + ((1.0 - vX) - n) * dirBias;
      }

      if (vSpread > 0) {
        field = field * (1 - vSpread) + vY * vSpread;
      }

      const byte = Math.round(Math.max(0, Math.min(1, field)) * 255);
      data[i++] = byte;
      data[i++] = byte;
      data[i++] = byte;
      data[i++] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const url = sharedBakeCanvas.toDataURL('image/png');

  // Pre-decode so GPU SVG filter never sees an un-decoded frame
  const imgPreload = new Image();
  imgPreload.src = url;
  imgPreload.decode?.().catch(() => {});

  if (NOISE_PNG_CACHE.size > 48) NOISE_PNG_CACHE.clear();
  NOISE_PNG_CACHE.set(key, url);
  return url;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
let sharedDefsEl = null;
let filterSeq = 0;

function getSharedSvgDefs() {
  if (sharedDefsEl && sharedDefsEl.isConnected) return sharedDefsEl;
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('data-dissolve-svg-pool', '');
  svg.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:0;height:0;pointer-events:none;overflow:hidden;';
  const defs = document.createElementNS(SVG_NS, 'defs');
  svg.appendChild(defs);
  document.body.appendChild(svg);
  sharedDefsEl = defs;
  return defs;
}

// Pre-warm common boot noise textures once DOM is available
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const warm = () => {
    [0, 0.71, 1.42, 2.13, 2.84, 3.55, 1.7, 3.1].forEach((s) => {
      getNoiseDataUrl(DISSOLVE_PRESET.homeDissolve.noiseScale, DISSOLVE_PRESET.homeDissolve.dirMode, DISSOLVE_PRESET.homeDissolve.dirBias, s, 0);
    });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', warm, { once: true });
  } else {
    warm();
  }
}

const activeControllers = new WeakMap();

export function createDomDissolveController(el, options = {}) {
  if (!(el instanceof HTMLElement)) return null;

  const existing = activeControllers.get(el);
  if (existing) {
    existing.destroy();
  }

  const cfg = {
    noiseScale: options.noiseScale ?? DISSOLVE_PRESET.homeDissolve.noiseScale,
    edge: options.edge ?? DISSOLVE_PRESET.homeDissolve.edge,
    dirMode: options.dirMode ?? DISSOLVE_PRESET.homeDissolve.dirMode,
    dirBias: options.dirBias ?? DISSOLVE_PRESET.homeDissolve.dirBias,
    seed: options.seed ?? DISSOLVE_PRESET.homeDissolve.seed,
    crispAtRest: options.crispAtRest ?? DISSOLVE_PRESET.crispAtRest,
    keepCanvas: options.keepCanvas === true,
    minimumAlpha: options.minimumAlpha ?? 0,
  };

  const rect = el.getBoundingClientRect();
  const st = window.getComputedStyle(el);
  const fontSize = Number.parseFloat(st.fontSize) || 24;
  const approxLines = Math.max(1, Math.round((rect.height || fontSize * 1.2) / (fontSize * 1.15)));
  const verticalSpread = approxLines > 1 ? Math.min(0.45, approxLines * 0.08) : 0;

  const filterId = `dissolve-f-${++filterSeq}`;
  const defs = getSharedSvgDefs();
  const noiseUrl = getNoiseDataUrl(cfg.noiseScale, cfg.dirMode, cfg.dirBias, cfg.seed, verticalSpread);

  const filterEl = document.createElementNS(SVG_NS, 'filter');
  filterEl.setAttribute('id', filterId);
  filterEl.setAttribute('filterUnits', 'objectBoundingBox');
  filterEl.setAttribute('x', '-12%');
  filterEl.setAttribute('y', '-22%');
  filterEl.setAttribute('width', '124%');
  filterEl.setAttribute('height', '144%');
  filterEl.setAttribute('color-interpolation-filters', 'sRGB');

  const feImg = document.createElementNS(SVG_NS, 'feImage');
  feImg.setAttribute('href', noiseUrl);
  feImg.setAttribute('x', '-12%');
  feImg.setAttribute('y', '-22%');
  feImg.setAttribute('width', '124%');
  feImg.setAttribute('height', '144%');
  feImg.setAttribute('preserveAspectRatio', 'none');
  feImg.setAttribute('result', 'noise');

  const feMatrix = document.createElementNS(SVG_NS, 'feColorMatrix');
  feMatrix.setAttribute('in', 'noise');
  feMatrix.setAttribute('type', 'matrix');
  feMatrix.setAttribute('values', '0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0');
  feMatrix.setAttribute('result', 'mask');

  const feComp = document.createElementNS(SVG_NS, 'feComposite');
  feComp.setAttribute('in', 'SourceGraphic');
  feComp.setAttribute('in2', 'mask');
  feComp.setAttribute('operator', 'in');

  filterEl.appendChild(feImg);
  filterEl.appendChild(feMatrix);
  filterEl.appendChild(feComp);

  if (cfg.minimumAlpha > 0) {
    // Add the grain reveal over a readable portion of the original glyphs.
    feComp.setAttribute('result', 'revealed');
    const blend = document.createElementNS(SVG_NS, 'feComposite');
    blend.setAttribute('in', 'SourceGraphic');
    blend.setAttribute('in2', 'revealed');
    blend.setAttribute('operator', 'arithmetic');
    blend.setAttribute('k2', String(cfg.minimumAlpha));
    blend.setAttribute('k3', String(1 - cfg.minimumAlpha));
    filterEl.appendChild(blend);
  }

  let isMounted = false;
  let isFinished = false;
  let destroyed = false;

  function mount() {
    if (destroyed || isMounted) return;
    defs.appendChild(filterEl);
    isMounted = true;
  }

  function render(progress) {
    if (destroyed) return;
    const p = Math.max(0, Math.min(1, progress));
    if (!isMounted && p < 0.998) mount();

    if (p <= 0.002) {
      el.classList.remove('opacity-0');
      el.style.opacity = String(cfg.minimumAlpha);
      el.style.filter = '';
      el.removeAttribute('data-dissolving');
      isFinished = false;
      return;
    }

    if (cfg.crispAtRest && p >= 0.998) {
      if (!isFinished) {
        isFinished = true;
        el.classList.remove('opacity-0');
        el.style.opacity = '1';
        el.style.filter = '';
        el.removeAttribute('data-dissolving');
        if (!cfg.keepCanvas) {
          filterEl.remove();
          isMounted = false;
          activeControllers.delete(el);
        }
      }
      return;
    }

    isFinished = false;
    const edge = cfg.edge;
    const slope = -1 / Math.max(1e-4, 2 * edge);
    const shaped = Math.pow(p, 1.35);
    const mapped = (-edge - 0.02) + (1.0 + 2.0 * edge + 0.04) * shaped;
    const intercept = (mapped + edge) / Math.max(1e-4, 2 * edge);

    feMatrix.setAttribute(
      'values',
      `0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 ${slope.toFixed(4)} 0 0 0 ${intercept.toFixed(4)}`
    );

    el.classList.remove('opacity-0');
    el.style.opacity = '1';
    el.setAttribute('data-dissolving', 'true');
    const targetFilter = `url(#${filterId})`;
    if (el.style.filter !== targetFilter) {
      el.style.filter = targetFilter;
    }
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    el.style.filter = '';
    el.removeAttribute('data-dissolving');
    if (filterEl.parentNode) filterEl.remove();
    activeControllers.delete(el);
  }

  const ctrl = { mount, render, destroy, lineCount: approxLines };
  activeControllers.set(el, ctrl);
  return ctrl;
}

export function playDissolveTween(gsap, el, opts = {}) {
  const tl = gsap.timeline();
  if (!(el instanceof HTMLElement)) return tl;

  const duration = opts.duration ?? DISSOLVE_PRESET.timing.duration;
  const ease = opts.ease ?? DISSOLVE_PRESET.timing.ease;
  const delay = opts.delay ?? 0;
  const fromP = typeof opts.fromP === 'number' ? opts.fromP : 0;
  const toP = typeof opts.toP === 'number' ? opts.toP : 1;
  const proxy = { p: fromP };
  let controller = null;

  tl.call(() => {
    controller = createDomDissolveController(el, opts);
    if (controller) {
      controller.mount();
      controller.render(fromP);
    } else {
      el.classList.remove('opacity-0');
      el.style.opacity = toP >= 0.5 ? '1' : '0';
    }
  }, [], 0);

  tl.to(proxy, {
    p: toP,
    duration,
    ease,
    delay,
    onUpdate: () => controller?.render(proxy.p),
    onComplete: () => {
      controller?.render(toP);
      if (toP <= 0.002) {
        controller?.destroy();
        el.style.opacity = '0';
      }
      opts.onComplete?.();
    },
  }, 0);

  return tl;
}

export function collectDissolveAccents(elements) {
  const seen = new Set();
  const accents = [];
  for (const el of elements) {
    if (!(el instanceof HTMLElement)) continue;
    for (const em of el.querySelectorAll('[data-dissolve-accent]')) {
      if (em instanceof HTMLElement && !seen.has(em)) {
        seen.add(em);
        accents.push(em);
      }
    }
  }
  return accents;
}

export function cleanupDissolveTargets(elements = []) {
  const list = Array.isArray(elements) ? elements : [elements];
  const allNodes = [...list, ...collectDissolveAccents(list)];
  for (const node of allNodes) {
    if (!(node instanceof HTMLElement)) continue;
    activeControllers.get(node)?.destroy();
    node.style.filter = '';
    node.style.removeProperty('opacity');
    node.removeAttribute('data-dissolving');
  }
}

export function playAccentAwareDissolveSequence(gsap, rawTargets, opts = {}) {
  const tl = gsap.timeline();
  const targets = (Array.isArray(rawTargets) ? rawTargets : [rawTargets]).filter(
    (el) => el instanceof HTMLElement
  );
  if (targets.length === 0) return tl;

  const accents = collectDissolveAccents(targets);
  const scale = typeof opts.scale === 'number' && opts.scale > 0 ? opts.scale : 1;
  const preset = { ...SITE_REVEAL_PRESET, ...(opts.preset || {}) };
  const baseDur = preset.baseDur * scale;
  const baseStagger = preset.baseStagger * scale;
  const parentScale = Math.max(0.25, Math.min(1, preset.parentScale ?? 0.5));
  const accentDelay = Math.max(0.02, preset.accentDelayAfterParent * scale);
  const accentDur = preset.accentDur * scale;
  const accentStagger = preset.accentStagger * scale;
  const minimumAlpha = (element) => {
    if (!opts.keepTextReadable) return 0;
    return Number.parseFloat(getComputedStyle(element).fontSize) >= 24 ? 0.5 : 0.72;
  };

  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    cleanupDissolveTargets(targets);
    for (const node of [...targets, ...accents]) {
      node.classList.remove('opacity-0');
      node.style.opacity = '1';
    }
    return tl;
  }

  cleanupDissolveTargets(targets);
  if (!opts.keepTextReadable) {
    for (const em of accents) em.style.opacity = '0';
  }

  let maxBaseEnd = 0;
  let accentParentEnd = 0;

  targets.forEach((el, idx) => {
    const hasAccent = accents.some((em) => el.contains(em));
    const elDur = hasAccent ? baseDur * parentScale : baseDur;
    const at = opts.parallelBlocks ? 0 : idx * baseStagger;
    const end = at + elDur;
    maxBaseEnd = Math.max(maxBaseEnd, end);
    if (hasAccent) {
      accentParentEnd = Math.max(accentParentEnd, end);
    }
    tl.set(el, { opacity: 1 }, at);
    tl.add(
      playDissolveTween(gsap, el, {
        duration: elDur,
        ease: preset.baseEase,
        noiseScale: preset.noiseScale,
        edge: preset.accentEdge,
        dirMode: DISSOLVE_PRESET.homeDissolve.dirMode,
        dirBias: DISSOLVE_PRESET.homeDissolve.dirBias,
        seed: (opts.seed ?? 0) + idx * 0.45,
        crispAtRest: true,
        minimumAlpha: minimumAlpha(el),
      }),
      at
    );
  });

  if (accents.length > 0) {
    const parentFinish = accentParentEnd > 0 ? accentParentEnd : maxBaseEnd;
    const accentStart = parentFinish + accentDelay;
    accents.forEach((em, idx) => {
      tl.add(
        playDissolveTween(gsap, em, {
          duration: accentDur,
          ease: preset.accentEase,
          noiseScale: preset.noiseScale,
          edge: preset.accentEdge,
          dirMode: DISSOLVE_PRESET.homeDissolve.dirMode,
          dirBias: DISSOLVE_PRESET.homeDissolve.dirBias,
          seed: (opts.seed ?? 0) + 5.1 + idx * 0.65,
          crispAtRest: true,
          minimumAlpha: minimumAlpha(em),
        }),
        accentStart + idx * accentStagger
      );
    });
  }

  return tl;
}

// Mounts 3-option Intro Timing selector HUD + Granular Per-Word Timing Drawer in HTML
export function mountIntroTimingHud({ onReplayIntro } = {}) {
  if (typeof document === 'undefined') return () => {};
  const params = new URLSearchParams(window.location.search);
  if (params.get('hud') !== '1') return () => {};
  if (document.querySelector('[data-intro-timing-hud]')) return () => {};

  let currentId = getIntroTimingPresetId();
  let activeCfg = getActiveIntroConfig(currentId);
  let drawerOpen = false;

  const hud = document.createElement('aside');
  hud.setAttribute('data-intro-timing-hud', '');
  hud.setAttribute('aria-label', 'Opções de tempo da Intro');

  const buttonsHtml = Object.values(INTRO_TIMING_PRESETS)
    .map((p) => {
      const olaIn = p.words.ola.in;
      return `<button type="button" class="ab-hud-btn${p.id === currentId ? ' is-active' : ''}" data-intro-opt="${p.id}" title="Olá: ${olaIn}s | Hero: ${p.heroDuration}s">${p.label}</button>`;
    })
    .join('');

  const wordRowsHtml = HELLO_WORDS_META.map((meta) => {
    const w = activeCfg.words[meta.key];
    return `
      <div class="ab-hud-row" data-word-row="${meta.key}">
        <div class="ab-hud-row-title">
          <strong>${meta.text}</strong>
          <span>${meta.lang}</span>
        </div>
        <label class="ab-hud-field">
          <span>Reveal <em data-val="${meta.key}-in">${Math.round(w.in * 1000)}ms</em></span>
          <input type="range" min="150" max="3200" step="50" value="${Math.round(w.in * 1000)}" data-word-input="${meta.key}:in">
        </label>
        <label class="ab-hud-field">
          <span>Pausa <em data-val="${meta.key}-hold">${Math.round(w.hold * 1000)}ms</em></span>
          <input type="range" min="0" max="1200" step="50" value="${Math.round(w.hold * 1000)}" data-word-input="${meta.key}:hold">
        </label>
      </div>
    `;
  }).join('');

  hud.innerHTML = `
    <div class="ab-hud-inner">
      <span class="ab-hud-label">Intro</span>
      <div class="ab-hud-pills" role="group" aria-label="Tempo da intro">${buttonsHtml}</div>
      <button type="button" class="ab-hud-toggle" data-intro-toggle-granular aria-expanded="false" title="Ajustar tempo individual por palavra">⚙ Ajustar</button>
      <button type="button" class="ab-hud-replay" data-intro-replay title="Reproduzir intro com o tempo configurado">↺ Replay</button>
    </div>
    <div class="ab-hud-drawer" data-intro-granular-panel hidden>
      <div class="ab-hud-drawer-head">
        <span>Tempo granular por palavra</span>
        <span class="ab-hud-total" data-intro-total-dur></span>
      </div>
      <div class="ab-hud-grid">${wordRowsHtml}</div>
      <div class="ab-hud-global-grid">
        <label class="ab-hud-field">
          <span>Fade Overlay <em data-val="overlayFade">${Math.round(activeCfg.overlayFade * 1000)}ms</em></span>
          <input type="range" min="200" max="1200" step="50" value="${Math.round(activeCfg.overlayFade * 1000)}" data-global-input="overlayFade">
        </label>
        <label class="ab-hud-field">
          <span>Hero Reveal <em data-val="heroDuration">${Math.round(activeCfg.heroDuration * 1000)}ms</em></span>
          <input type="range" min="800" max="3600" step="50" value="${Math.round(activeCfg.heroDuration * 1000)}" data-global-input="heroDuration">
        </label>
        <label class="ab-hud-field">
          <span>Hero Stagger <em data-val="heroStagger">${Math.round(activeCfg.heroStagger * 1000)}ms</em></span>
          <input type="range" min="50" max="900" step="20" value="${Math.round(activeCfg.heroStagger * 1000)}" data-global-input="heroStagger">
        </label>
      </div>
      <div class="ab-hud-actions">
        <button type="button" class="ab-hud-btn" data-intro-reset>Resetar preset</button>
        <button type="button" class="ab-hud-btn" data-intro-copy>Copiar JSON</button>
        <button type="button" class="ab-hud-btn is-active" data-intro-replay>▶ Testar agora</button>
      </div>
    </div>
  `;
  document.body.appendChild(hud);

  const syncDrawerDom = () => {
    let totalMs = 0;
    for (const meta of HELLO_WORDS_META) {
      const w = activeCfg.words[meta.key];
      const inMs = Math.round(w.in * 1000);
      const holdMs = Math.round(w.hold * 1000);
      totalMs += inMs + holdMs;
      const inVal = hud.querySelector(`[data-val="${meta.key}-in"]`);
      const holdVal = hud.querySelector(`[data-val="${meta.key}-hold"]`);
      const inInp = hud.querySelector(`[data-word-input="${meta.key}:in"]`);
      const holdInp = hud.querySelector(`[data-word-input="${meta.key}:hold"]`);
      if (inVal) inVal.textContent = `${inMs}ms`;
      if (holdVal) holdVal.textContent = `${holdMs}ms`;
      if (inInp) inInp.value = String(inMs);
      if (holdInp) holdInp.value = String(holdMs);
    }
    for (const gKey of ['overlayFade', 'heroDuration', 'heroStagger']) {
      const ms = Math.round(activeCfg[gKey] * 1000);
      const valEl = hud.querySelector(`[data-val="${gKey}"]`);
      const inpEl = hud.querySelector(`[data-global-input="${gKey}"]`);
      if (valEl) valEl.textContent = `${ms}ms`;
      if (inpEl) inpEl.value = String(ms);
    }
    const totalEl = hud.querySelector('[data-intro-total-dur]');
    if (totalEl) {
      totalEl.textContent = `Loader: ${(totalMs / 1000).toFixed(2)}s`;
    }
  };
  syncDrawerDom();

  const onInput = (ev) => {
    const t = ev.target;
    if (!(t instanceof HTMLInputElement)) return;
    const wordSpec = t.getAttribute('data-word-input');
    if (wordSpec) {
      const [key, prop] = wordSpec.split(':');
      const ms = Number(t.value);
      if (key && activeCfg.words[key] && Number.isFinite(ms)) {
        activeCfg.words[key][prop] = ms / 1000;
        saveActiveIntroConfig(activeCfg);
        syncDrawerDom();
      }
      return;
    }
    const globalKey = t.getAttribute('data-global-input');
    if (globalKey && Number.isFinite(Number(t.value))) {
      activeCfg[globalKey] = Number(t.value) / 1000;
      saveActiveIntroConfig(activeCfg);
      syncDrawerDom();
    }
  };

  const onClick = (ev) => {
    const t = ev.target;
    if (!(t instanceof Element)) return;

    const toggleBtn = t.closest('[data-intro-toggle-granular]');
    if (toggleBtn) {
      drawerOpen = !drawerOpen;
      const drawer = hud.querySelector('[data-intro-granular-panel]');
      if (drawer) drawer.hidden = !drawerOpen;
      toggleBtn.setAttribute('aria-expanded', String(drawerOpen));
      toggleBtn.classList.toggle('is-active', drawerOpen);
      return;
    }

    const optBtn = t.closest('[data-intro-opt]');
    if (optBtn) {
      const id = optBtn.getAttribute('data-intro-opt');
      if (id && INTRO_TIMING_PRESETS[id]) {
        currentId = id;
        setIntroTimingPresetId(id);
        activeCfg = getActiveIntroConfig(id);
        hud.querySelectorAll('[data-intro-opt]').forEach((b) => {
          b.classList.toggle('is-active', b.getAttribute('data-intro-opt') === id);
        });
        syncDrawerDom();
        if (typeof onReplayIntro === 'function') onReplayIntro(id);
      }
      return;
    }

    if (t.closest('[data-intro-reset]')) {
      clearIntroCustomOverrides();
      activeCfg = getActiveIntroConfig(currentId);
      syncDrawerDom();
      if (typeof onReplayIntro === 'function') onReplayIntro(currentId);
      return;
    }

    const copyBtn = t.closest('[data-intro-copy]');
    if (copyBtn) {
      const payload = JSON.stringify(activeCfg, null, 2);
      navigator.clipboard?.writeText(payload).catch(() => {});
      const prev = copyBtn.textContent;
      copyBtn.textContent = 'Copiado!';
      window.setTimeout(() => {
        copyBtn.textContent = prev;
      }, 1200);
      return;
    }

    const replayBtn = t.closest('[data-intro-replay]');
    if (replayBtn && typeof onReplayIntro === 'function') {
      onReplayIntro(currentId);
    }
  };

  hud.addEventListener('input', onInput);
  hud.addEventListener('click', onClick);
  return () => {
    hud.removeEventListener('input', onInput);
    hud.removeEventListener('click', onClick);
    hud.remove();
  };
}
