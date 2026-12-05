'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_RULES_PATH = path.resolve(__dirname, '../../design-vault/00-governance/anti-slop-rules.v3.json');

function loadRulesV3(rulesPath = DEFAULT_RULES_PATH) {
  return JSON.parse(fs.readFileSync(rulesPath, 'utf8'));
}

/**
 * Executa auditoria estática ultrarrápida N0 sobre HTML + CSS + metadados da seção/página.
 */
function runN0FastGate({
  html = '',
  css = '',
  isCapsuleCss = false,
  bannedDonorBrands = [],
  editorialBudget = [],
  rules = null,
  artDirectionIR = null
}) {
  const startedAt = Date.now();
  const cfg = rules || loadRulesV3();
  const violations = [];

  // 1. Links inválidos ou sanitizados incorretamente (ex.: about:invalid#zCSafez)
  const hrefRegex = /href\s*=\s*["']([^"']*)["']/gi;
  const bannedHrefRegexes = (cfg.universalHardBlocks?.links?.bannedHrefPatterns || []).map((p) => new RegExp(p, 'i'));
  for (const match of html.matchAll(hrefRegex)) {
    const hrefVal = match[1];
    if (bannedHrefRegexes.some((rx) => rx.test(hrefVal))) {
      violations.push({
        ruleId: 'HARD-LINK-001',
        severity: 'error',
        message: `Invalid or sanitized href detected: "${hrefVal}"`
      });
    }
  }

  // 2. Diversidade de ativos de mídia e acessibilidade de alt
  const maxReuse = cfg.universalHardBlocks?.mediaDiversity?.maxIdenticalAssetReusesPerPage ?? 2;
  const requireAlt = Boolean(cfg.universalHardBlocks?.mediaDiversity?.requireAltOnContentImages);
  const imgTagRegex = /<(img|source)\b([^>]*)>/gi;
  const assetCounts = new Map();

  for (const match of html.matchAll(imgTagRegex)) {
    const tagName = match[1].toLowerCase();
    const attrs = match[2] || '';
    const srcMatch = attrs.match(/(?:^|\s)src\s*=\s*["']([^"']+)["']/i) ||
      attrs.match(/(?:^|\s)srcset\s*=\s*["']([^"'\s,]+)["']/i);
    if (srcMatch) {
      const src = srcMatch[1].trim();
      if (src && !src.startsWith('data:image/svg')) {
        assetCounts.set(src, (assetCounts.get(src) || 0) + 1);
      }
    }
    if (tagName === 'img' && requireAlt) {
      const isDecorative = /aria-hidden\s*=\s*["']true["']|role\s*=\s*["']presentation["']/i.test(attrs);
      const hasAltAttr = /\balt\s*=\s*["'][^"']*["']/i.test(attrs);
      if (!isDecorative && !hasAltAttr) {
        violations.push({
          ruleId: 'HARD-MEDIA-001',
          severity: 'error',
          message: `Content <img> missing alt attribute: ${srcMatch ? srcMatch[1] : '<img ...>'}`
        });
      }
    }
  }

  for (const [src, count] of assetCounts.entries()) {
    if (count > maxReuse) {
      violations.push({
        ruleId: 'HARD-MEDIA-001',
        severity: 'error',
        message: `Media asset reused ${count} times (max allowed: ${maxReuse}): ${src}`
      });
    }
  }

  // 3. Clichês de copy e vazamento de marcas doadoras
  const plainText = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();

  for (const term of cfg.universalHardBlocks?.copyIntegrity?.forbiddenTerms || []) {
    if (plainText.includes(term.toLowerCase())) {
      violations.push({
        ruleId: 'HARD-COPY-001',
        severity: 'error',
        message: `Banned AI-slop copy phrase found: "${term}"`
      });
    }
  }

  for (const donorBrand of bannedDonorBrands) {
    if (donorBrand && plainText.includes(donorBrand.toLowerCase())) {
      violations.push({
        ruleId: 'HARD-BRAND-LEAK-001',
        severity: 'error',
        message: `Residual donor brand leakage detected: "${donorBrand}"`
      });
    }
  }

  // 4. Higiene CSS de Cápsulas (!important e envelope @layer + @scope)
  if (css) {
    if (cfg.universalHardBlocks?.structuralHygiene?.forbidImportantInCapsules && /!important/i.test(css)) {
      violations.push({
        ruleId: 'HARD-STRUCT-001',
        severity: 'error',
        message: 'Forbidden !important found in CSS; use @layer + @scope + :where().'
      });
    }
    if (
      isCapsuleCss &&
      cfg.universalHardBlocks?.structuralHygiene?.requireDonutScopeEnvelope &&
      (!/@scope\s*\(/i.test(css) || !/@layer\b/i.test(css))
    ) {
      violations.push({
        ruleId: 'HARD-STRUCT-001',
        severity: 'error',
        message: 'Capsule CSS missing required @layer and @scope donut envelope.'
      });
    }

    // 5. Guardrail contextual de cor roxa AI (somente quando NÃO pertence à paleta oficial da marca)
    const purpleRule = cfg.contextualGuardrails?.banGenericAiPurpleGlow;
    const allowPurple = Boolean(artDirectionIR?.contextualOverrides?.allowPurpleHue);
    if (purpleRule && !allowPurple) {
      const lowerCss = css.toLowerCase();
      for (const hex of purpleRule.bannedHexCodes || []) {
        if (lowerCss.includes(hex.toLowerCase())) {
          violations.push({
            ruleId: 'CTX-COLOR-001',
            severity: 'error',
            message: `Generic AI purple hex "${hex}" detected outside official brand palette.`
          });
        }
      }
    }

    // 6. Guardrail contextual de easings genéricos padrão do browser
    const bannedEasings = cfg.contextualGuardrails?.motionPhysics?.bannedDefaultEasings || [];
    for (const easing of bannedEasings) {
      const easingRx = new RegExp(`(?:transition|animation)(?:-timing-function)?\\s*:[^;]*\\b${easing}\\b`, 'i');
      if (easingRx.test(css)) {
        violations.push({
          ruleId: 'CTX-MOT-001',
          severity: 'error',
          message: `Generic browser easing "${easing}" detected; use declared cubic-bezier or spring curve.`
        });
      }
    }
  }

  // 7. Orçamento Editorial (Copy-Slots marcados por data-slot)
  for (const slot of editorialBudget) {
    const escapedId = String(slot.slotId).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const slotRegex = new RegExp(`data-slot\\s*=\\s*["']${escapedId}["'][^>]*>([\\s\\S]*?)<\\/`, 'i');
    const found = html.match(slotRegex);
    if (found) {
      const slotText = found[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      if (slotText.length > slot.maxChars) {
        violations.push({
          ruleId: 'HARD-COPY-BUDGET-001',
          severity: 'error',
          message: `Slot "${slot.slotId}" exceeds editorialBudget (${slotText.length} > ${slot.maxChars} chars).`
        });
      }
    }
  }

  return {
    gate: 'N0_FAST_STATIC',
    passed: violations.length === 0,
    durationMs: Date.now() - startedAt,
    violationCount: violations.length,
    violations
  };
}

module.exports = {
  runN0FastGate,
  loadRulesV3
};
