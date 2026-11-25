/**
 * Anti-Slop & Brand Safety Gate (DOM-Aware Cheerio Engine)
 *
 * Gate executável e rigoroso que analisa o DOM renderizável do HTML:
 * 1. Resíduos da marca clonada original em textos visíveis, títulos e tags alt.
 * 2. Metalinguagem de IA ou placeholders (lorem ipsum, chunks cognitivos, etc.).
 * 3. Slots não preenchidos ({SLOT_...}) e slots declarados vazios.
 * 4. Orçamento de comprimento de copy (+/- 15% budget) — obrigatório em modo `clone`
 *    (padrão / `budget.layout <= 0.25`) e dispensado apenas em modo `mutate`
 *    (`mode: 'mutate'` ou `budget.layout > 0.25` / `budget.structure > 0.25`).
 */

const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const {
  BANNED_SLOP_PATTERNS,
  findUnfilledSlots
} = require('../shared/anti-slop-patterns');

const GATE_MODES = Object.freeze({
  CLONE: 'clone',
  MUTATE: 'mutate'
});

const VALID_GATE_MODES = new Set(Object.values(GATE_MODES));
const DEFAULT_LAYOUT_MUTATION_THRESHOLD = 0.25;

function validateBudgetAxis(value, axisName) {
  if (value === undefined || value === null) return { valid: true, value: null };
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1) {
    return {
      valid: false,
      error: `[Anti-Slop Gate] Orçamento de mutação inválido em "${axisName}": esperado número entre 0.0 e 1.0`
    };
  }
  return { valid: true, value };
}

/**
 * Resolve de forma determinística e fail-closed o modo de auditoria (`clone` vs. `mutate`).
 */
function resolveAuditMode({
  mode,
  mutationBudget = null,
  mutation = null,
  layoutMutationThreshold = DEFAULT_LAYOUT_MUTATION_THRESHOLD
} = {}) {
  if (
    typeof layoutMutationThreshold !== 'number' ||
    !Number.isFinite(layoutMutationThreshold) ||
    layoutMutationThreshold < 0 ||
    layoutMutationThreshold > 1
  ) {
    return {
      valid: false,
      error: '[Anti-Slop Gate] layoutMutationThreshold deve ser um número entre 0.0 e 1.0'
    };
  }

  const effectiveBudget =
    mutationBudget ||
    (mutation && typeof mutation === 'object' ? mutation.budget : null) ||
    null;

  if (effectiveBudget !== null && (typeof effectiveBudget !== 'object' || Array.isArray(effectiveBudget))) {
    return {
      valid: false,
      error: '[Anti-Slop Gate] mutationBudget deve ser um objeto JSON'
    };
  }

  const layoutCheck = validateBudgetAxis(
    effectiveBudget ? effectiveBudget.layout : undefined,
    'budget.layout'
  );
  if (!layoutCheck.valid) return layoutCheck;

  const structureCheck = validateBudgetAxis(
    effectiveBudget ? effectiveBudget.structure : undefined,
    'budget.structure'
  );
  if (!structureCheck.valid) return structureCheck;

  if (mode !== undefined && mode !== null) {
    if (typeof mode !== 'string' || !VALID_GATE_MODES.has(mode)) {
      return {
        valid: false,
        error: `[Anti-Slop Gate] Modo inválido: "${mode}". Valores permitidos: "clone" ou "mutate"`
      };
    }
    return {
      valid: true,
      mode,
      reason: 'explicit-mode'
    };
  }

  const exceedsLayout = layoutCheck.value !== null && layoutCheck.value > layoutMutationThreshold;
  const exceedsStructure = structureCheck.value !== null && structureCheck.value > layoutMutationThreshold;

  if (exceedsLayout || exceedsStructure) {
    return {
      valid: true,
      mode: GATE_MODES.MUTATE,
      reason: exceedsLayout ? 'budget.layout-above-threshold' : 'budget.structure-above-threshold'
    };
  }

  return {
    valid: true,
    mode: GATE_MODES.CLONE,
    reason: 'default-clone'
  };
}

class AntiSlopGate {
  /**
   * Executa a auditoria completa de Anti-Slop no HTML e arquivos de spec.
   */
  static audit({
    htmlContent,
    brandSpec = {},
    contentSlots = {},
    referenceSlots = {},
    originalBrandKeywords = [],
    budgetTolerance = 0.15,
    mode,
    mutationBudget = null,
    mutation = null,
    layoutMutationThreshold = DEFAULT_LAYOUT_MUTATION_THRESHOLD
  }) {
    const violations = [];
    const stats = {
      slopMatches: 0,
      residualMatches: 0,
      unfilledSlots: 0,
      budgetWarnings: 0,
      budgetDivergences: 0,
      budgetBypassed: false
    };

    const modeResolution = resolveAuditMode({
      mode,
      mutationBudget,
      mutation,
      layoutMutationThreshold
    });

    if (!modeResolution.valid) {
      return {
        passed: false,
        mode: null,
        violations: [modeResolution.error],
        stats
      };
    }

    const activeMode = modeResolution.mode;

    if (!htmlContent || typeof htmlContent !== 'string') {
      return {
        passed: false,
        mode: activeMode,
        violations: ['Conteúdo HTML fornecido para auditoria é nulo ou vazio'],
        stats
      };
    }

    const $ = cheerio.load(htmlContent, { decodeEntities: false });

    // Extrair texto visível (removendo tags script e style para não falso-positivar em seletores CSS)
    const textNodes = [];
    $('body, head title, meta[name="description"]').each((_, el) => {
      const clone = $(el).clone();
      clone.find('script, style, noscript').remove();
      clone.find('*').after(' ');
      textNodes.push(clone.text());
    });

    const visibleText = textNodes.join(' ');

    // 1. Validar Padrões de Slop / Metalinguagem em texto visível (bloqueante em ambos os modos)
    for (const pattern of BANNED_SLOP_PATTERNS) {
      const match = visibleText.match(pattern);
      if (match) {
        violations.push(`[Anti-Slop] Metalinguagem ou placeholder proibido detectado: "${match[0]}"`);
        stats.slopMatches++;
      }
    }

    // 2. Validar Resíduos da Marca Original em textos e atributos alt/title (bloqueante em ambos os modos)
    for (const keyword of originalBrandKeywords) {
      if (!keyword || keyword.length < 3) continue;
      const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');

      if (regex.test(visibleText)) {
        violations.push(`[Residual Leak] Resíduo da marca original detectado no texto: "${keyword}"`);
        stats.residualMatches++;
      }

      // Checar atributos alt e title
      $('img[alt], a[title], button[title]').each((_, elem) => {
        const alt = $(elem).attr('alt') || '';
        const title = $(elem).attr('title') || '';
        if (regex.test(alt) || regex.test(title)) {
          violations.push(`[Residual Leak] Resíduo da marca original detectado em atributo: "${keyword}"`);
          stats.residualMatches++;
        }
      });
    }

    // 3. Validar Slots Não Preenchidos ({SLOT_...}) em todo o documento (bloqueante em ambos os modos)
    const uniqueUnfilled = findUnfilledSlots(htmlContent);
    for (const slotName of uniqueUnfilled) {
      violations.push(`[Unfilled Slot] Variável de slot não preenchida no build final: "${slotName}"`);
      stats.unfilledSlots++;
    }

    // 4. Validar Orçamento de Comprimento (bloqueante em `clone`, apenas informativo em `mutate`)
    const clientSlotsMap = contentSlots.slots || contentSlots;
    const refSlotsMap = referenceSlots.slots || referenceSlots;
    const isMutateMode = activeMode === GATE_MODES.MUTATE;
    stats.budgetBypassed = isMutateMode;

    for (const [key, clientVal] of Object.entries(clientSlotsMap)) {
      if (typeof clientVal !== 'string') continue;

      if (isMutateMode && clientVal.trim().length === 0) {
        violations.push(`[Empty Slot] Slot "${key}" declarado como string vazia em modo mutate`);
        stats.unfilledSlots++;
        continue;
      }

      if (refSlotsMap[key] && typeof refSlotsMap[key] === 'string') {
        const origLen = refSlotsMap[key].trim().length;
        const newLen = clientVal.trim().length;

        if (origLen > 10) {
          const ratio = newLen / origLen;
          if (ratio < (1 - budgetTolerance) || ratio > (1 + budgetTolerance)) {
            stats.budgetDivergences++;
            if (!isMutateMode) {
              violations.push(
                `[Character Budget Violation] Slot "${key}": Tamanho original ${origLen} chars vs novo ${newLen} chars (variação de ${((ratio - 1) * 100).toFixed(1)}%, limite permitido +/- ${(budgetTolerance * 100)}%)`
              );
              stats.budgetWarnings++;
            }
          }
        }
      }
    }

    const passed = violations.length === 0;

    return {
      passed,
      mode: activeMode,
      violations,
      stats
    };
  }

  /**
   * Executa a auditoria a partir de caminhos de arquivos em disco.
   */
  static auditClientDirectory(clientDir, refDir, options = {}) {
    const htmlPath = path.join(clientDir, 'site/index.html');
    const specPath = path.join(clientDir, 'brand-spec.json');
    const slotsPath = path.join(clientDir, 'content-slots.json');

    if (!fs.existsSync(htmlPath)) {
      return {
        passed: false,
        mode: null,
        violations: [`Arquivo não encontrado: ${htmlPath}`],
        stats: {}
      };
    }

    const htmlContent = fs.readFileSync(htmlPath, 'utf8');
    const brandSpec = fs.existsSync(specPath) ? JSON.parse(fs.readFileSync(specPath, 'utf8')) : {};
    const contentSlots = fs.existsSync(slotsPath) ? JSON.parse(fs.readFileSync(slotsPath, 'utf8')) : {};

    let referenceSlots = {};
    if (refDir) {
      const refSlotsPath = path.join(refDir, 'content-slots.json');
      if (fs.existsSync(refSlotsPath)) {
        referenceSlots = JSON.parse(fs.readFileSync(refSlotsPath, 'utf8'));
      }
    }

    const effectiveTolerance =
      typeof options.budgetTolerance === 'number' ? options.budgetTolerance : 0.15;

    return AntiSlopGate.audit({
      htmlContent,
      brandSpec,
      contentSlots,
      referenceSlots,
      originalBrandKeywords: options.originalBrandKeywords || [],
      budgetTolerance: effectiveTolerance,
      mode: options.mode,
      mutationBudget: options.mutationBudget || null,
      mutation: options.mutation || null,
      layoutMutationThreshold:
        typeof options.layoutMutationThreshold === 'number'
          ? options.layoutMutationThreshold
          : DEFAULT_LAYOUT_MUTATION_THRESHOLD
    });
  }
}

module.exports = {
  AntiSlopGate,
  BANNED_SLOP_PATTERNS,
  GATE_MODES,
  DEFAULT_LAYOUT_MUTATION_THRESHOLD,
  resolveAuditMode
};
