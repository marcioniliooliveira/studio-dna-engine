/**
 * DNA-IR Binding Adapters (Onda 4 — Composição Agnóstica de Seletores)
 *
 * Traduz `parameters` + `bindings` de um `dna-ir.json` validado em artefatos
 * determinísticos de renderização (CSS custom properties, mapa DOM sanitizado
 * e manifesto declarativo de runtime para `gsap`, `three`, `audio`, `shader`
 * e `generic-js`), eliminando dependência de seletores hardcoded do transmuter.
 */

'use strict';

const SUPPORTED_ADAPTERS = Object.freeze([
  'css',
  'dom',
  'gsap',
  'three',
  'audio',
  'shader',
  'generic-js'
]);

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Escapa caracteres HTML perigosos para prevenir XSS em texto e atributos.
 */
function escapeHtml(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sanitiza um valor CSS para impedir quebra de bloco `<style>` ou injeção de regras.
 */
function sanitizeCssValue(raw) {
  return String(raw === null || raw === undefined ? '' : raw)
    .replace(/<\/style/gi, '')
    .replace(/[;{}]/g, '')
    .replace(/\r?\n/g, ' ')
    .trim();
}

/**
 * Converte um parâmetro `FontSpec` ou string em declaração CSS válida de `font-family`.
 */
function formatFontSpecCss(value) {
  if (isPlainObject(value) && typeof value.family === 'string' && value.family.trim()) {
    const family = sanitizeCssValue(value.family).replace(/['"]/g, '');
    const fallback = typeof value.fallback === 'string' && value.fallback.trim()
      ? sanitizeCssValue(value.fallback)
      : 'sans-serif';
    return `"${family}", ${fallback}`;
  }
  return sanitizeCssValue(value || 'system-ui, sans-serif');
}

function formatCssPropertyValue(param) {
  if (!param) return '';
  if (param.type === 'FontSpec') {
    return formatFontSpecCss(param.value);
  }
  if (param.type === 'NumberRange' && typeof param.value === 'number') {
    return String(param.value);
  }
  if (param.type === 'ColorGradient' && isPlainObject(param.value)) {
    const tint = typeof param.value.tint === 'string' ? sanitizeCssValue(param.value.tint) : '#ffffff';
    return `linear-gradient(135deg, ${tint}14, transparent)`;
  }
  if (isPlainObject(param.value)) {
    return sanitizeCssValue(JSON.stringify(param.value));
  }
  return sanitizeCssValue(param.value);
}

function normalizeCssPropertyName(rawProperty) {
  const clean = sanitizeCssValue(rawProperty).replace(/[^a-zA-Z0-9_-]/g, '');
  return clean || '--dna-token';
}

function resolveSectionIdFromTarget(target) {
  const str = String(target || '').trim();
  const idMatch = str.match(/#([a-zA-Z0-9_-]+)/);
  if (idMatch) return idMatch[1].toLowerCase();
  return null;
}

/**
 * Aplica os adaptadores de binding declarados no `dna-ir.json` de forma determinística.
 *
 * @param {object} options
 * @param {object} options.dnaIr DNA-IR já validado contra `icm/_core/contracts.js`
 * @param {object} [options.contentSlots] Sobrescritas semânticas de copy por slot ou paramId
 * @returns {object} Artefatos de CSS, DOM escapado e manifesto declarativo de runtime
 */
function applyBindingAdapters({ dnaIr, contentSlots = {} } = {}) {
  if (!isPlainObject(dnaIr)) {
    throw new Error('[Binding Adapters] dnaIr deve ser um objeto JSON válido');
  }

  const slotsMap = isPlainObject(contentSlots.slots)
    ? contentSlots.slots
    : (isPlainObject(contentSlots) ? contentSlots : {});

  const paramById = new Map();
  for (const param of Array.isArray(dnaIr.parameters) ? dnaIr.parameters : []) {
    if (isPlainObject(param) && typeof param.id === 'string') {
      paramById.set(param.id, param);
    }
  }

  const rootCssVars = new Map();
  const scopedCssRules = new Map();
  const domBindingsBySection = {};
  const runtimeManifest = {
    gsap: [],
    three: [],
    audio: [],
    shader: [],
    'generic-js': []
  };
  const adapterCounts = {
    css: 0,
    dom: 0,
    gsap: 0,
    three: 0,
    audio: 0,
    shader: 0,
    'generic-js': 0
  };
  const appliedBindings = [];

  const sortedBindings = [...(Array.isArray(dnaIr.bindings) ? dnaIr.bindings : [])].sort(
    (a, b) =>
      String((a && a.adapter) || '').localeCompare(String((b && b.adapter) || '')) ||
      String((a && a.target) || '').localeCompare(String((b && b.target) || '')) ||
      String((a && a.property) || '').localeCompare(String((b && b.property) || '')) ||
      String((a && a.paramId) || '').localeCompare(String((b && b.paramId) || ''))
  );

  for (const binding of sortedBindings) {
    if (!isPlainObject(binding)) continue;
    const param = paramById.get(binding.paramId);
    if (!param) continue;

    const adapter = binding.adapter;
    if (!SUPPORTED_ADAPTERS.includes(adapter)) continue;

    if (adapter === 'css') {
      const propName = normalizeCssPropertyName(binding.property);
      const cssVal = formatCssPropertyValue(param);
      if (!cssVal) continue;

      const target = sanitizeCssValue(binding.target) || ':root';
      if (target === ':root') {
        rootCssVars.set(propName, cssVal);
      } else {
        if (!scopedCssRules.has(target)) {
          scopedCssRules.set(target, new Map());
        }
        scopedCssRules.get(target).set(propName, cssVal);
      }

      adapterCounts.css += 1;
      appliedBindings.push({
        paramId: binding.paramId,
        adapter,
        target,
        property: propName,
        resolvedValue: cssVal
      });
      continue;
    }

    if (adapter === 'dom') {
      const overrideVal = slotsMap[binding.paramId];
      const rawText = overrideVal !== undefined ? overrideVal : param.value;
      const safeText = escapeHtml(rawText);
      const sectionId = resolveSectionIdFromTarget(binding.target) || 'global';

      if (!domBindingsBySection[sectionId]) {
        domBindingsBySection[sectionId] = [];
      }
      domBindingsBySection[sectionId].push({
        paramId: binding.paramId,
        target: binding.target,
        property: binding.property,
        rawText: String(rawText === null || rawText === undefined ? '' : rawText),
        safeText
      });

      adapterCounts.dom += 1;
      appliedBindings.push({
        paramId: binding.paramId,
        adapter,
        target: binding.target,
        property: binding.property,
        resolvedValue: safeText
      });
      continue;
    }

    // Adaptadores de runtime (`gsap`, `three`, `audio`, `shader`, `generic-js`)
    // Emitidos em manifesto declarativo JSON (zero risco de erro JS offline)
    runtimeManifest[adapter].push({
      paramId: binding.paramId,
      category: param.category,
      type: param.type,
      target: binding.target,
      property: binding.property,
      value: param.value
    });
    adapterCounts[adapter] += 1;
    appliedBindings.push({
      paramId: binding.paramId,
      adapter,
      target: binding.target,
      property: binding.property,
      resolvedValue: param.value
    });
  }

  // Serialização determinística do CSS gerado pelos bindings
  const cssLines = [];
  if (rootCssVars.size > 0) {
    cssLines.push(':root {');
    for (const [prop, val] of Array.from(rootCssVars.entries()).sort(([a], [b]) => a.localeCompare(b))) {
      cssLines.push(`  ${prop}: ${val};`);
    }
    cssLines.push('}');
  }

  for (const [selector, propsMap] of Array.from(scopedCssRules.entries()).sort(([a], [b]) => a.localeCompare(b))) {
    cssLines.push(`${selector} {`);
    for (const [prop, val] of Array.from(propsMap.entries()).sort(([a], [b]) => a.localeCompare(b))) {
      cssLines.push(`  ${prop}: ${val};`);
    }
    cssLines.push('}');
  }

  return {
    cssVariablesBlock: cssLines.join('\n'),
    rootCssVars: Object.fromEntries(rootCssVars.entries()),
    domBindingsBySection,
    runtimeManifest,
    adapterCounts,
    appliedBindings
  };
}

module.exports = {
  SUPPORTED_ADAPTERS,
  escapeHtml,
  sanitizeCssValue,
  formatFontSpecCss,
  applyBindingAdapters
};
