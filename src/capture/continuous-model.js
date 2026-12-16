'use strict';
const { z } = require('zod');
const { isDeepStrictEqual } = require('node:util');
const id = z.string().regex(/^[a-z][a-z0-9-]*$/);
const OutputSchema = z.object({ id, selector: z.string().min(1).optional(), index: z.number().int().nonnegative().default(0),
  expectedCount: z.number().int().positive().max(100).default(1),
  property: z.string().regex(/^(transform|opacity|clip-path|width|height|top|left|--[a-z0-9-]+)$/),
  unit: z.enum(['matrix', 'ratio', 'px', 'percentage-points', 'alpha-gradient']), tolerance: z.number().positive().max(1) }).passthrough();
const MechanismSchema = z.strictObject({ id, producer: z.strictObject({ kind: z.enum(['timeline', 'scroll-trigger', 'triggered-timeline']),
  selector: z.string().min(1).optional(), callback: z.enum(['onUpdate', 'onComplete', 'onEnter']).optional(),
  sourceIncludes: z.string().min(1).optional(), input: z.literal('progress').optional(), expectedCount: z.number().int().positive().max(100).default(1),
  index: z.number().int().nonnegative().default(0) }), outputs: z.array(OutputSchema).min(1).max(12) });
const ContinuousPlanSchema = z.strictObject({ id, url: z.url().refine(url => ['http:', 'https:'].includes(new URL(url).protocol)),
  settleMs: z.number().int().min(0).max(5000), scenarios: z.array(z.strictObject({ id,
    viewport: z.strictObject({ width: z.number().int().min(300).max(2000), height: z.number().int().min(300).max(1400) }), reducedMotion: z.boolean() })).min(1).max(3),
  mechanisms: z.array(MechanismSchema).min(1).max(4) }).superRefine((plan, ctx) => {
  for (const values of [plan.scenarios, plan.mechanisms]) if (new Set(values.map(v => v.id)).size !== values.length) ctx.addIssue({ code: 'custom', message: 'Duplicate identity' });
  for (const mechanism of plan.mechanisms) for (const output of mechanism.outputs) if (!output.selector) ctx.addIssue({ code: 'custom', message: 'Output selector required' });
});

// This function also runs against the live source function, never a reconstructed closure.
function qualifyEase(fn) {
  const knots = [], checks = []; let reason = null, maxInterpolationError = 0, maxRepeatError = 0;
  try {
    for (let i = 0; i <= 128; i++) {
      const progress = i / 128, value = fn(progress);
      if (!Number.isFinite(value)) throw new Error('non-finite-ease');
      knots.push({ progress, value });
    }
    for (let i = 127; i >= 0; i--) {
      const progress = (i + 0.37) / 128, value = fn(progress), again = fn(progress);
      if (!Number.isFinite(value) || !Number.isFinite(again)) throw new Error('non-finite-ease');
      const predicted = knots[i].value + (knots[i + 1].value - knots[i].value) * 0.37;
      maxInterpolationError = Math.max(maxInterpolationError, Math.abs(predicted - value));
      maxRepeatError = Math.max(maxRepeatError, Math.abs(value - again)); checks.push({ progress, value });
    }
    for (const point of [...knots].reverse()) maxRepeatError = Math.max(maxRepeatError, Math.abs(fn(point.progress) - point.value));
    if (!Number.isFinite(maxRepeatError) || maxRepeatError > 1e-9) reason = 'non-deterministic-ease';
    else if (maxInterpolationError > 0.0001) reason = 'ease-resolution-insufficient';
  } catch (error) { reason = error.message; }
  return { status: reason ? 'unqualified' : 'qualified-in-sampled-domain', domain: [0, 1], knots, checks,
    maxInterpolationError, maxRepeatError: Number.isFinite(maxRepeatError) ? maxRepeatError : null, reason };
}
function tokenizeCss(value) {
  if (typeof value !== 'string') throw new Error('CONTINUOUS_VALUE_UNSUPPORTED');
  const number = /[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:e[-+]?\d+)?/gi;
  const values = [], literals = []; let end = 0;
  for (const match of value.matchAll(number)) { literals.push(value.slice(end, match.index)); values.push(Number(match[0])); end = match.index + match[0].length; }
  literals.push(value.slice(end));
  if (!values.length || values.length > 512 || values.some(v => !Number.isFinite(v))) throw new Error('CONTINUOUS_VALUE_UNSUPPORTED');
  return { values, literals };
}
function splitCssList(value) {
  const parts = []; let depth = 0, start = 0;
  for (let i = 0; i < value.length; i++) {
    if (value[i] === '(') depth++;
    else if (value[i] === ')') depth--;
    else if (value[i] === ',' && depth === 0) { parts.push(value.slice(start, i).trim()); start = i + 1; }
    if (depth < 0) throw new Error('CONTINUOUS_GRADIENT_SYNTAX');
  }
  if (depth !== 0) throw new Error('CONTINUOUS_GRADIENT_SYNTAX');
  parts.push(value.slice(start).trim());
  return parts;
}
function colorAlpha(value) {
  const color = value.trim().toLowerCase();
  if (color === 'transparent') return 0;
  if (color === 'black' || color === 'white') return 1;
  const shortHex = /^#([\da-f])([\da-f])([\da-f])([\da-f])?$/i.exec(color);
  if (shortHex) return shortHex[4] ? parseInt(shortHex[4] + shortHex[4], 16) / 255 : 1;
  const longHex = /^#(?:[\da-f]{6})([\da-f]{2})?$/i.exec(color);
  if (longHex) return longHex[1] ? parseInt(longHex[1], 16) / 255 : 1;
  const rgb = /^rgba?\((.*)\)$/i.exec(color);
  if (!rgb) throw new Error('CONTINUOUS_GRADIENT_COLOR_UNSUPPORTED');
  const body = rgb[1].trim();
  const slash = /\/\s*([-+]?(?:\d*\.\d+|\d+\.?\d*))(%)?\s*$/.exec(body);
  if (slash) return Number(slash[1]) / (slash[2] ? 100 : 1);
  const components = body.split(',');
  if (components.length === 4) return Number(components[3].trim());
  return 1;
}
function parseAlphaGradient(value) {
  if (typeof value !== 'string') throw new Error('CONTINUOUS_GRADIENT_UNSUPPORTED');
  const match = /^linear-gradient\((.*)\)$/is.exec(value.trim());
  if (!match) throw new Error('CONTINUOUS_GRADIENT_UNSUPPORTED');
  const parts = splitCssList(match[1]);
  if (parts.length < 2) throw new Error('CONTINUOUS_GRADIENT_STOPS_REQUIRED');
  const direction = parts.shift();
  if (!/^(?:[-+]?(?:\d*\.\d+|\d+\.?\d*)deg|to\s+(?:top|bottom|left|right)(?:\s+(?:top|bottom|left|right))?)$/i.test(direction)) {
    throw new Error('CONTINUOUS_GRADIENT_DIRECTION_UNSUPPORTED');
  }
  const stops = [];
  for (const part of parts) {
    let color = part.trim(); const positions = [];
    while (true) {
      const position = /\s+([-+]?(?:\d*\.\d+|\d+\.?\d*)%)\s*$/.exec(color);
      if (!position) break;
      positions.unshift(Number(position[1].slice(0, -1)) / 100);
      color = color.slice(0, position.index).trim();
    }
    if (!positions.length || positions.length > 2) throw new Error('CONTINUOUS_GRADIENT_STOP_UNSUPPORTED');
    const alpha = colorAlpha(color);
    if (!Number.isFinite(alpha) || alpha < 0 || alpha > 1) throw new Error('CONTINUOUS_GRADIENT_ALPHA_INVALID');
    for (const position of positions) stops.push({ position, alpha });
  }
  for (let index = 0; index < stops.length; index++) {
    if (!Number.isFinite(stops[index].position) || stops[index].position < 0 || stops[index].position > 1) throw new Error('CONTINUOUS_GRADIENT_POSITIONS_INVALID');
    if (index > 0 && stops[index].position < stops[index - 1].position) stops[index].position = stops[index - 1].position;
  }
  if (stops[0].position > 0) stops.unshift({ position: 0, alpha: stops[0].alpha });
  if (stops.at(-1).position < 1) stops.push({ position: 1, alpha: stops.at(-1).alpha });
  return { direction, stops };
}
function sampleAlphaGradient(value, sampleCount = 257) {
  if (!Number.isInteger(sampleCount) || sampleCount < 3 || sampleCount > 1025) throw new Error('CONTINUOUS_GRADIENT_SAMPLE_COUNT');
  const { direction, stops } = parseAlphaGradient(value), values = [];
  for (let sample = 0; sample < sampleCount; sample++) {
    const position = sample / (sampleCount - 1); let index = 0;
    while (index + 1 < stops.length && position >= stops[index + 1].position) index++;
    const left = stops[index], right = stops[index + 1];
    if (!right || right.position === left.position) { values.push(left.alpha); continue; }
    const mix = Math.max(0, Math.min(1, (position - left.position) / (right.position - left.position)));
    values.push(left.alpha + (right.alpha - left.alpha) * mix);
  }
  return { direction, values };
}
function renderAlphaGradient(direction, values) {
  if (!Array.isArray(values) || values.length < 3 || values.some(value => !Number.isFinite(value))) throw new Error('CONTINUOUS_GRADIENT_VALUES_INVALID');
  const stops = values.map((alpha, index) => `rgba(0, 0, 0, ${Math.max(0, Math.min(1, alpha))}) ${index / (values.length - 1) * 100}%`);
  return `linear-gradient(${direction}, ${stops.join(', ')})`;
}
function compileContinuousModel(capture) {
  const { grid, knots, outputs, driver } = capture;
  if (capture.schemaVersion !== '1.0.0' || !Array.isArray(grid) || grid.length < 3 || grid.length > 1025 || grid[0] !== 0 || grid.at(-1) !== 1 ||
      grid.some((v, i) => !Number.isFinite(v) || i > 0 && v <= grid[i - 1])) throw new Error('CONTINUOUS_GRID_INVALID');
  if (!['time', 'scroll'].includes(driver?.kind) || !(driver.durationMs > 0) || !Number.isFinite(driver.durationMs)) throw new Error('CONTINUOUS_DRIVER_INVALID');
  if (!knots || knots.length !== grid.length || knots.some((k, i) => k.progress !== grid[i] || k.values.length !== outputs.length)) throw new Error('CONTINUOUS_KNOT_LOST');
  const parsed = outputs.map(output => OutputSchema.parse(output));
  if (new Set(parsed.map(o => o.id)).size !== parsed.length || new Set(parsed.map(o => `${o.selector}/${o.index}/${o.property}`)).size !== parsed.length) throw new Error('CONTINUOUS_OUTPUT_DUPLICATE');
  const tracks = parsed.map((output, index) => {
    const samples = knots.map(point => {
      if (output.unit !== 'alpha-gradient') return { progress: point.progress, ...tokenizeCss(point.values[index]) };
      const gradient = sampleAlphaGradient(point.values[index]);
      return { progress: point.progress, values: gradient.values, literals: [gradient.direction] };
    });
    if (samples.some(sample => !isDeepStrictEqual(sample.literals, samples[0].literals))) throw new Error(`CONTINUOUS_TEMPLATE_CHANGED:${output.id}`);
    return { ...output, literals: samples[0].literals, knots: samples.map(({ progress, values }) => ({ progress, values })) };
  });
  return { schemaVersion: '1.0.0', id: capture.id, driver, tracks };
}

// Numeric observer is separate from the interpolator. Matrix tolerance never loosens scale/rotation.
function compareContinuousValue(expected, actual, output) {
  if (output.unit === 'alpha-gradient') {
    try {
      const a = sampleAlphaGradient(expected), b = sampleAlphaGradient(actual);
      if (a.direction !== b.direction || a.values.length !== b.values.length) return { pass: false, maxError: null, reason: 'gradient-shape' };
      const errors = a.values.map((value, index) => Math.abs(value - b.values[index]));
      return { pass: errors.every(error => error <= output.tolerance), maxError: Math.max(...errors), reason: null };
    } catch (error) { return { pass: false, maxError: null, reason: error.message }; }
  }
  if (output.unit === 'matrix') {
    const matrix = value => {
      const match = /^(matrix|matrix3d)\(([^)]+)\)$/.exec(value);
      if (!match) return null;
      const numbers = match[2].split(',').map(Number);
      if (numbers.some(v => !Number.isFinite(v))) return null;
      if (match[1] === 'matrix' && numbers.length === 6) {
        const [a, b, c, d, e, f] = numbers;
        return [a, b, 0, 0, c, d, 0, 0, 0, 0, 1, 0, e, f, 0, 1];
      }
      return match[1] === 'matrix3d' && numbers.length === 16 ? numbers : null;
    };
    const a = matrix(expected), b = matrix(actual);
    if (!a || !b) return { pass: false, maxError: null, reason: 'matrix-parse' };
    const translations = new Set([12, 13, 14]);
    const errors = a.map((value, i) => Math.abs(value - b[i]));
    return { pass: errors.every((error, i) => error <= (translations.has(i) ? output.tolerance : 0.0001)),
      maxError: Math.max(...errors), reason: null };
  }
  const a = tokenizeCss(expected), b = tokenizeCss(actual);
  if (!isDeepStrictEqual(a.literals, b.literals) || a.values.length !== b.values.length) return { pass: false, maxError: null, reason: 'value-shape' };
  const errors = a.values.map((value, i) => Math.abs(value - b.values[i]));
  return { pass: errors.every(error => error <= output.tolerance),
    maxError: Math.max(...errors), reason: null };
}
module.exports = { ContinuousPlanSchema, compileContinuousModel, tokenizeCss, sampleAlphaGradient, renderAlphaGradient,
  compareContinuousValue, qualifyEase };
