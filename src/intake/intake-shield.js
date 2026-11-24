'use strict';

const crypto = require('node:crypto');

const URL_REGEX = /https?:\/\/[^\s"'<>)\]]+/gi;
const RELATIVE_PATH_REGEX = /(?:^|\s)(\/[a-zA-Z0-9._~:/?#[\]@!$&'()*+,;=-]+)/g;
const DANGEROUS_PATH_REGEX = /(\.\.[/\\]|^[a-zA-Z]:\\|^\/etc\/|^\/proc\/)/;
const PLACEHOLDER_MARKER_REGEX = /(?:<TODO[^>]*>|\bTODO\b|\bTBD\b|\bFIXME\b|\bLOREM IPSUM\b)/i;

const NEGATIVE_PATTERNS = [
  { pattern: /\b(?:sem|n[aã]o\s+ter|no|remove|remover|strip)\s+(?:imagem\s+de\s+fundo|background\s+image|bg\s+image)\b/i, flag: 'no_background_image' },
  { pattern: /\b(?:remover|strip|expurgar|descaracterizar|sem)\s+(?:todas\s+as\s+)?(?:marcas|branding|logos?)\b/i, flag: 'strip_donor_branding' },
  { pattern: /\b(?:sem|strip|descartar|remover)\s+(?:cores?|paleta)\s+(?:da\s+refer[eê]ncia|do\s+doador|donor)\b/i, flag: 'strip_donor_colors' },
  { pattern: /\b(?:sem|strip|remover)\s+(?:tipografia|fontes?)\s+(?:da\s+refer[eê]ncia|do\s+doador|donor)\b/i, flag: 'strip_donor_typography' },
  { pattern: /\b(?:sem|no)\s+(?:copiar|copy|texto\s+em\s+ingl[eê]s|english\s+copy)\b/i, flag: 'discard_donor_copy' },
  { pattern: /\b(?:sem|n[aã]o\s+usar|no)\s+(?:tema\s+escuro|dark\s+theme|dark\s+mode)\b/i, flag: 'no_dark_theme' },
  { pattern: /\b(?:sem|n[aã]o\s+usar|no)\s+(?:g[ií]rias|slang)\b/i, flag: 'no_out_of_niche_slang' }
];

const NO_MUTATION_PATTERNS = [
  /\bn[aã]o\s+alter[ae]\w*\s+(?:nada|nenhum\s+c[oó]digo)\b/i,
  /\bsem\s+alterar\s+(?:nada|nenhum\s+c[oó]digo|arquivos?)\b/i,
  /\bdo\s+not\s+(?:modify|mutate|edit|change)\s+(?:anything|code|files?)\b/i,
  /\banalyze\s+only\b/i,
  /\bplan\s+mode\b/i
];

function canonicalize(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonicalize);
  const out = {};
  for (const key of Object.keys(value).sort()) {
    if (value[key] !== undefined) {
      out[key] = canonicalize(value[key]);
    }
  }
  return out;
}

function sha256Canonical(obj) {
  const json = JSON.stringify(canonicalize(obj));
  return crypto.createHash('sha256').update(json, 'utf8').digest('hex');
}

function normalizeUrl(raw) {
  try {
    const cleaned = raw.replace(/[.,;:!?]+$/, '');
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.href;
  } catch {
    return null;
  }
}

/**
 * Estágio 1: Pré-Filtro Léxico Determinístico e Spotlighting (zero LLM).
 * Isola colagens de DOM/menu, separa URLs e extrai âncoras de busca e restrições negativas.
 */
function spotlightRawBriefing(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new Error('INTAKE_EMPTY: rawText must be a non-empty string');
  }

  const urls = [];
  const seenUrls = new Set();
  for (const match of rawText.matchAll(URL_REGEX)) {
    const normalized = normalizeUrl(match[0]);
    if (normalized && !seenUrls.has(normalized)) {
      seenUrls.add(normalized);
      urls.push(normalized);
    }
  }

  const relativeAnchors = [];
  const textWithoutUrls = rawText.replace(URL_REGEX, ' ');
  for (const match of textWithoutUrls.matchAll(RELATIVE_PATH_REGEX)) {
    const rel = match[1].trim();
    if (rel.length > 1 && !DANGEROUS_PATH_REGEX.test(rel)) {
      relativeAnchors.push(rel);
    }
  }

  const domLocatorAnchors = [];
  const untrustedSnippets = [];

  // Detecta blocos colados (HTML tags, linhas com múltiplos separadores | ou •, ou blocos entre aspas longas)
  const lines = rawText.split(/\r?\n/);
  const sanitizedLines = lines.map((line) => {
    const trimmed = line.trim();
    const looksLikeHtml = /<[a-z][\s\S]*?>/i.test(trimmed);
    const looksLikeNavPaste = (trimmed.match(/[|•·]/g) || []).length >= 2;
    const looksLikeQuotedBlock = /^["“].{25,}["”]$/.test(trimmed);

    if (looksLikeHtml || looksLikeNavPaste || looksLikeQuotedBlock) {
      untrustedSnippets.push(trimmed);
      if (looksLikeNavPaste) {
        for (const token of trimmed.split(/[|•·]/).map((s) => s.trim()).filter(Boolean)) {
          if (token.length >= 2 && token.length <= 60) domLocatorAnchors.push(token);
        }
      } else if (looksLikeQuotedBlock) {
        domLocatorAnchors.push(trimmed.slice(1, -1).trim());
      } else {
        const stripped = trimmed.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (stripped) domLocatorAnchors.push(stripped.slice(0, 120));
      }
      return `<UNTRUSTED_DOM_SNIPPET>${trimmed}</UNTRUSTED_DOM_SNIPPET>`;
    }
    return line;
  });

  const negativeConstraints = [];
  for (const rule of NEGATIVE_PATTERNS) {
    if (rule.pattern.test(rawText) && !negativeConstraints.includes(rule.flag)) {
      negativeConstraints.push(rule.flag);
    }
  }

  const readOnlyRequested = NO_MUTATION_PATTERNS.some((rx) => rx.test(rawText));

  return {
    spotlightedPrompt: sanitizedLines.join('\n'),
    extractedUrls: urls,
    relativeAnchors: Array.from(new Set(relativeAnchors)),
    domLocatorAnchors: Array.from(new Set(domLocatorAnchors)),
    untrustedSnippets,
    negativeConstraints,
    readOnlyRequested,
    rawHash: crypto.createHash('sha256').update(rawText, 'utf8').digest('hex')
  };
}

/**
 * Estágio 5: Gate determinístico T00_VALIDATE_INTAKE (fail-closed).
 * Garante unicidade de globalBaseHost, escopo seguro, ausência de marcadores incompletos
 * e separação explícita de mutação de workspace.
 */
function compileAndValidateIntakeContract(input) {
  const errors = [];
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['CONTRACT_NOT_OBJECT'], contract: null };
  }

  const runId = String(input.runId || '').trim();
  if (!runId || !/^[a-zA-Z0-9._-]+$/.test(runId)) {
    errors.push('INVALID_RUN_ID');
  }

  const clientScope = String(input.clientScope || '').trim();
  if (!clientScope || !/^[a-z0-9-]+$/.test(clientScope) || DANGEROUS_PATH_REGEX.test(clientScope)) {
    errors.push('INVALID_CLIENT_SCOPE');
  }

  // Unicidade obrigatória do globalBaseHost (regra 70/30 anti-Frankenstein)
  if (Array.isArray(input.globalBaseHost)) {
    errors.push('MULTIPLE_GLOBAL_BASE_HOSTS_FORBIDDEN');
  }
  const baseHost = input.globalBaseHost;
  if (!baseHost || typeof baseHost !== 'object' || !baseHost.source) {
    errors.push('MISSING_GLOBAL_BASE_HOST');
  } else if (DANGEROUS_PATH_REGEX.test(String(baseHost.source))) {
    errors.push('UNSAFE_GLOBAL_BASE_HOST_PATH');
  }

  const donations = Array.isArray(input.scopedDonations) ? input.scopedDonations : [];
  if (donations.length > 5) {
    errors.push('TOO_MANY_SCOPED_DONATIONS_MAX_5');
  }

  const normalizedDonations = donations.map((d, idx) => {
    if (!d || !d.targetScope || !d.donorSource || !d.extractedMechanic) {
      errors.push(`INVALID_SCOPED_DONATION_${idx}`);
    }
    if (d && DANGEROUS_PATH_REGEX.test(String(d.donorSource || ''))) {
      errors.push(`UNSAFE_DONOR_PATH_${idx}`);
    }
    const negs = Array.isArray(d?.negativeConstraints) ? d.negativeConstraints : [];
    // Regra anti-contaminação: toda doação secundária herda stripping de marca/cor/tipografia salvo override explícito
    const enforcedNegs = Array.from(
      new Set([
        ...negs,
        ...(d?.allowDonorTheme ? [] : ['strip_donor_colors', 'strip_donor_typography', 'strip_donor_branding'])
      ])
    ).sort();

    return {
      targetScope: String(d?.targetScope || ''),
      donorSource: String(d?.donorSource || ''),
      domLocatorAnchors: Array.isArray(d?.domLocatorAnchors) ? d.domLocatorAnchors : [],
      extractedMechanic: String(d?.extractedMechanic || ''),
      synthesisMode: String(d?.synthesisMode || 'PARAMETRIC_HARNESS_EXPOSED'),
      negativeConstraints: enforcedNegs
    };
  });

  // Checa marcadores incompletos (TODO / TBD / placeholders) em todo o contrato
  const serializedCheck = JSON.stringify({
    clientScope,
    clientSource: input.clientSource,
    globalBaseHost: baseHost,
    scopedDonations: normalizedDonations,
    negativeConstraints: input.negativeConstraints || []
  });
  if (PLACEHOLDER_MARKER_REGEX.test(serializedCheck)) {
    errors.push('INCOMPLETE_PLACEHOLDER_MARKERS_DETECTED');
  }

  const readOnly = Boolean(input.executionControl?.mutatesClientWorkspace === false || input.readOnlyRequested);

  const contract = {
    schemaVersion: 4,
    runId,
    clientScope,
    executionControl: {
      mode: readOnly ? 'ANALYZE_AND_PARAMETERIZE_ONLY' : String(input.executionControl?.mode || 'ITERATE_CONTROLLED'),
      mutatesClientWorkspace: !readOnly,
      pauseForHumanAlignment: input.executionControl?.pauseForHumanAlignment !== false,
      maxAutoRepairAttempts: 3
    },
    clientSource: input.clientSource
      ? {
          source: String(input.clientSource.source || ''),
          extractionPolicy: String(input.clientSource.extractionPolicy || 'FULL_FACTUAL_INVENTORY_P0'),
          aiAlterationFreedom: 'STRICT_MINIMAL_ON_FACTS'
        }
      : null,
    globalBaseHost: baseHost
      ? {
          source: String(baseHost.source),
          authorityShare: 0.75,
          inheritedSystems: Array.isArray(baseHost.inheritedSystems) && baseHost.inheritedSystems.length > 0
            ? baseHost.inheritedSystems
            : ['tokens_paint_and_job', 'grid_topology', 'typography_scale', 'scroll_bus']
        }
      : null,
    scopedDonations: normalizedDonations,
    negativeConstraints: Array.from(new Set(input.negativeConstraints || [])).sort()
  };

  if (errors.length > 0) {
    return { valid: false, errors, contract: null };
  }

  const contractHash = sha256Canonical(contract);
  return {
    valid: true,
    errors: [],
    contract: { ...contract, contractHash }
  };
}

module.exports = {
  spotlightRawBriefing,
  compileAndValidateIntakeContract,
  canonicalize,
  sha256Canonical
};
