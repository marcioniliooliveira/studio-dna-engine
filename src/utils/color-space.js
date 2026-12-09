'use strict';

/**
 * Zero-dependency CSS wide-gamut color parser & normalizer (CommonJS).
 * Supports #hex (#rgb/#rgba/#rrggbb/#rrggbbaa), rgb()/rgba(), hsl()/hsla(),
 * hwb(), oklch(), oklab(), lch(), lab(), color(srgb|display-p3 ...), and color-mix().
 */

const NAMED_COLORS = Object.freeze({
  transparent: null,
  black: '#000000',
  white: '#ffffff',
  red: '#ff0000',
  green: '#008000',
  blue: '#0000ff',
  yellow: '#ffff00',
  cyan: '#00ffff',
  magenta: '#ff00ff',
  silver: '#c0c0c0',
  gray: '#808080',
  grey: '#808080',
  cornflowerblue: '#6495ed'
});

function clamp255(v) {
  return Math.min(255, Math.max(0, Math.round(v)));
}

function channelsToHex(r, g, b) {
  return `#${[r, g, b].map((c) => clamp255(c).toString(16).padStart(2, '0')).join('')}`;
}

function linearChannelToSrgb(c) {
  const clamped = Math.min(1, Math.max(0, c));
  const s = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * (clamped ** (1 / 2.4)) - 0.055;
  return s * 255;
}

function linearToRgbChannels(r, g, b) {
  return [
    clamp255(linearChannelToSrgb(r)),
    clamp255(linearChannelToSrgb(g)),
    clamp255(linearChannelToSrgb(b))
  ];
}

function oklabToRgbChannels(L, a, b) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;
  return linearToRgbChannels(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  );
}

function displayP3ToRgbChannels(r, g, b) {
  const toLinear = (c) => {
    const clamped = Math.min(1, Math.max(0, c));
    return clamped <= 0.04045 ? clamped / 12.92 : ((clamped + 0.055) / 1.055) ** 2.4;
  };
  const [R, G, B] = [r, g, b].map(toLinear);
  return linearToRgbChannels(
    1.2249401765 * R - 0.2249401765 * G,
    -0.0420568565 * R + 1.0420568565 * G,
    -0.0196375546 * R - 0.0786360456 * G + 1.0982736001 * B
  );
}

function parseNumericToken(token, percentScale = null) {
  const t = String(token || '').trim().toLowerCase();
  if (t === 'none') return 0;
  if (percentScale !== null && t.endsWith('%')) {
    return (parseFloat(t) / 100) * percentScale;
  }
  return parseFloat(t);
}

function parseHueDegrees(token) {
  const t = String(token || '').trim().toLowerCase();
  if (t === 'none') return 0;
  if (t.endsWith('turn')) return parseFloat(t) * 360;
  if (t.endsWith('grad')) return parseFloat(t) * 0.9;
  if (t.endsWith('rad')) return (parseFloat(t) * 180) / Math.PI;
  return parseFloat(t);
}

function hslToRgbChannels(hDeg, sPct, lPct) {
  const h = ((hDeg % 360) + 360) % 360;
  const s = Math.min(1, Math.max(0, sPct / 100));
  const l = Math.min(1, Math.max(0, lPct / 100));
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [clamp255(f(0) * 255), clamp255(f(8) * 255), clamp255(f(4) * 255)];
}

function hwbToRgbChannels(hDeg, wPct, bPct) {
  let w = Math.max(0, wPct / 100);
  let b = Math.max(0, bPct / 100);
  if (w + b >= 1) {
    const gray = clamp255((w / (w + b)) * 255);
    return [gray, gray, gray];
  }
  const rgb = hslToRgbChannels(hDeg, 100, 50).map((c) => c / 255);
  return rgb.map((c) => clamp255((c * (1 - w - b) + w) * 255));
}

function splitAlphaPart(inner) {
  const slashIdx = inner.indexOf('/');
  if (slashIdx === -1) return { main: inner.trim(), alpha: 1 };
  const main = inner.slice(0, slashIdx).trim();
  const alphaStr = inner.slice(slashIdx + 1).trim();
  const alpha = parseNumericToken(alphaStr, 1);
  return { main, alpha };
}

/**
 * Parses a CSS color string into `{ r, g, b, alpha, hex }`, or `null` if invalid/transparent.
 * @param {string} value
 * @returns {{ r: number, g: number, b: number, alpha: number, hex: string } | null}
 */
function parseCssColor(value) {
  if (typeof value !== 'string') return null;
  const v = value.trim().toLowerCase();
  if (!v || v === 'transparent') return null;

  if (Object.prototype.hasOwnProperty.call(NAMED_COLORS, v)) {
    const namedHex = NAMED_COLORS[v];
    if (!namedHex) return null;
    return parseCssColor(namedHex);
  }

  const hexMatch = v.match(/^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (hexMatch) {
    const h = hexMatch[1].length <= 4
      ? [...hexMatch[1]].map((c) => c + c).join('')
      : hexMatch[1];
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    const alpha = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    if (alpha <= 0) return null;
    return { r, g, b, alpha, hex: channelsToHex(r, g, b) };
  }

  const fnMatch = v.match(/^(rgba?|hsla?|hwb|oklch|oklab|color)\(([^)]*)\)$/);
  if (!fnMatch) return null;
  const kind = fnMatch[1];
  const rawInner = fnMatch[2].trim();

  if (kind === 'color') {
    const space = rawInner.startsWith('display-p3')
      ? 'display-p3'
      : (rawInner.startsWith('srgb') ? 'srgb' : null);
    if (!space) return null;
    const { main, alpha } = splitAlphaPart(rawInner.slice(space.length));
    const comps = main.split(/\s+/).filter(Boolean).map((p) => parseNumericToken(p, 1));
    if (comps.length < 3 || !comps.every(Number.isFinite) || !Number.isFinite(alpha) || alpha <= 0) {
      return null;
    }
    const [r, g, b] = space === 'srgb'
      ? comps.slice(0, 3).map((c) => clamp255(c * 255))
      : displayP3ToRgbChannels(comps[0], comps[1], comps[2]);
    return { r, g, b, alpha, hex: channelsToHex(r, g, b) };
  }

  const hasSlash = rawInner.includes('/');
  let mainPart = rawInner;
  let alpha = 1;
  if (hasSlash) {
    const split = splitAlphaPart(rawInner);
    mainPart = split.main;
    alpha = split.alpha;
  }
  const parts = mainPart.split(/[\s,]+/).filter(Boolean);
  if (!hasSlash && parts.length > 3) {
    alpha = parseNumericToken(parts[3], 1);
  }
  if (!Number.isFinite(alpha) || alpha <= 0 || parts.length < 3) return null;

  if (kind === 'rgb' || kind === 'rgba') {
    const ch = parts.slice(0, 3).map((p) => parseNumericToken(p, 255));
    if (!ch.every(Number.isFinite)) return null;
    const [r, g, b] = ch.map(clamp255);
    return { r, g, b, alpha, hex: channelsToHex(r, g, b) };
  }

  if (kind === 'hsl' || kind === 'hsla') {
    const h = parseHueDegrees(parts[0]);
    const s = parseNumericToken(parts[1], 100);
    const l = parseNumericToken(parts[2], 100);
    if (![h, s, l].every(Number.isFinite)) return null;
    const [r, g, b] = hslToRgbChannels(h, s, l);
    return { r, g, b, alpha, hex: channelsToHex(r, g, b) };
  }

  if (kind === 'hwb') {
    const h = parseHueDegrees(parts[0]);
    const w = parseNumericToken(parts[1], 100);
    const bVal = parseNumericToken(parts[2], 100);
    if (![h, w, bVal].every(Number.isFinite)) return null;
    const [r, g, b] = hwbToRgbChannels(h, w, bVal);
    return { r, g, b, alpha, hex: channelsToHex(r, g, b) };
  }

  if (kind === 'oklch' || kind === 'oklab') {
    const L = parseNumericToken(parts[0], 1);
    let rgb;
    if (kind === 'oklch') {
      const C = parseNumericToken(parts[1], 0.4);
      const H = parseHueDegrees(parts[2]);
      if (![L, C, H].every(Number.isFinite)) return null;
      const rad = (H * Math.PI) / 180;
      rgb = oklabToRgbChannels(L, C * Math.cos(rad), C * Math.sin(rad));
    } else {
      const a = parseNumericToken(parts[1], 0.4);
      const bVal = parseNumericToken(parts[2], 0.4);
      if (![L, a, bVal].every(Number.isFinite)) return null;
      rgb = oklabToRgbChannels(L, a, bVal);
    }
    const [r, g, b] = rgb;
    if (![r, g, b].every(Number.isFinite)) return null;
    return { r, g, b, alpha, hex: channelsToHex(r, g, b) };
  }

  return null;
}

/**
 * Normalizes a CSS color value to `#rrggbb`, compositing alpha over `backdrop`.
 */
function normalizeColorToHex(value, backdrop = '#ffffff') {
  const parsed = parseCssColor(value);
  if (!parsed) return null;
  if (parsed.alpha >= 1) return parsed.hex;

  const bgParsed = parseCssColor(backdrop) || { r: 255, g: 255, b: 255 };
  const r = parsed.r * parsed.alpha + bgParsed.r * (1 - parsed.alpha);
  const g = parsed.g * parsed.alpha + bgParsed.g * (1 - parsed.alpha);
  const b = parsed.b * parsed.alpha + bgParsed.b * (1 - parsed.alpha);
  return channelsToHex(r, g, b);
}

const CSS_COLOR_SYNTAX_PATTERN = /^(?:#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})|(?:rgba?|hsla?|hwb|oklch|oklab|lch|lab|color|color-mix)\s*\(.+\))$/i;

/**
 * Returns true if `value` is a CSS color literal or color function (`oklch`, `color-mix`, etc.).
 */
function isCssColorString(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (CSS_COLOR_SYNTAX_PATTERN.test(trimmed)) return true;
  return Object.prototype.hasOwnProperty.call(NAMED_COLORS, trimmed.toLowerCase());
}

/**
 * Compares two CSS colors (including wide-gamut spaces) with optional per-channel sRGB tolerance.
 */
function areCssColorsEquivalent(colorA, colorB, tolerance = 2) {
  if (!colorA || !colorB) return colorA === colorB;
  if (String(colorA).trim().toLowerCase() === String(colorB).trim().toLowerCase()) return true;

  const parsedA = parseCssColor(String(colorA));
  const parsedB = parseCssColor(String(colorB));
  if (!parsedA || !parsedB) return false;

  return (
    Math.abs(parsedA.r - parsedB.r) <= tolerance &&
    Math.abs(parsedA.g - parsedB.g) <= tolerance &&
    Math.abs(parsedA.b - parsedB.b) <= tolerance
  );
}

module.exports = {
  parseCssColor,
  normalizeColorToHex,
  isCssColorString,
  areCssColorsEquivalent
};
