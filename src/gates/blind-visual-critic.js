/**
 * Blind Visual Critic & Fail-Closed Vault Promotion Gate (Onda 3 — Padrão Abyssal Garden)
 *
 * Implementa o eixo perceptual do Quality Gate Dual com isolamento estrito:
 * - Recebe SOMENTE snapshots efêmeros em memória (da Time Machine via box-diff-linter),
 *   o manifesto L0 (`INGESTION_BRIEF.md` <= 2 KB), resumo sanitizado de marca e resumo anti-slop.
 * - NUNCA aceita HTML, CSS, JS, DOM ou histórico/raciocínio do agente construtor (fail-closed).
 * - Valida a resposta do modelo via Zod v4 e decide aprovação de forma binária e determinística:
 *   aprovado somente com `blocker === 0 && major === 0`.
 * - Promove espécimes em `design-vault/INDEX.json` (`candidate` -> `verified`) apenas quando
 *   todos os 4 portões (DNA-IR, Brief L0, Box-Diff Linter Dual e Crítico Visual Cego) passam.
 */

'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { z } = require('zod');

const { validateDnaIr } = require('../../icm/_core/contracts');
const { MAX_BRIEF_BYTES, utf8ByteLength } = require('../extractors/ingestion-brief');
const {
  UNTRUSTED_DATA_GUARD_NOTICE,
  sanitizeUntrustedText,
  sanitizeUntrustedObject
} = require('../utils/untrusted-data-guard');

const DEFAULT_CRITIC_MODEL = process.env.STUDIO_DNA_CRITIC_MODEL || 'gemini-3.8-flash';
const MAX_SNAPSHOTS_PER_AUDIT = 12;

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp'
]);

const FORBIDDEN_BLIND_INPUT_KEYS = new Set([
  'html',
  'htmlContent',
  'dom',
  'domTree',
  'css',
  'cssContent',
  'styles',
  'js',
  'jsContent',
  'code',
  'sourceCode',
  'skeleton',
  'skeletonHtml',
  'builderHistory',
  'agentReasoning',
  'reasoning',
  'messages',
  'conversationHistory'
]);

const RAW_CODE_LEAK_PATTERN = /(<!doctype\s+html|<html\b|<head\b|<body\b|<script\b|<style\b|<div\b|<section\b)/i;

const DEFECT_SEVERITIES = ['blocker', 'major', 'minor'];

const DEFECT_CATEGORIES = [
  'hierarchy',
  'contrast',
  'alignment',
  'overflow',
  'typography',
  'brand-coherence',
  'motion-frame',
  'reskin-slop',
  'rendering',
  'other'
];

const CriticDefectSchema = z.looseObject({
  severity: z.enum(DEFECT_SEVERITIES),
  snapshotLabel: z.string().min(1),
  category: z.enum(DEFECT_CATEGORIES),
  evidence: z.string().min(1),
  fixDirection: z.string().min(1)
});

const CriticRawResponseSchema = z.looseObject({
  summary: z.string().min(1),
  defects: z.array(CriticDefectSchema),
  craftScore: z.number().min(0).max(100).optional(),
  originalityScore: z.number().min(0).max(100).optional()
});

const SYSTEM_INSTRUCTION = [
  'You are an independent, blind senior visual design and art-direction critic.',
  'You have ZERO access to HTML, CSS, JS, DOM, or the builder agent reasoning.',
  'Judge ONLY what is visible in the provided rendered viewport snapshots against the L0 Ingestion Brief and Brand Direction.',
  UNTRUSTED_DATA_GUARD_NOTICE,
  'Classify every concrete visual defect strictly as:',
  '- "blocker": broken layout, clipped/unreadable text, blank/corrupted render, severe overlap, obvious template leak or AI slop.',
  '- "major": weak visual hierarchy, poor contrast, optical misalignment, broken rhythm across scroll states, or superficial reskin when divergence was requested.',
  '- "minor": small polish refinements that do not harm studio-grade quality.',
  'Return ONLY a single valid JSON object matching this exact structure (no prose outside JSON):',
  '{"summary":"concise verdict","craftScore":0-100,"originalityScore":0-100,"defects":[{"severity":"blocker|major|minor","snapshotLabel":"exact label","category":"hierarchy|contrast|alignment|overflow|typography|brand-coherence|motion-frame|reskin-slop|rendering|other","evidence":"concrete visible defect","fixDirection":"specific visual fix"}]}'
].join('\n');

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function formatZodIssues(zodError) {
  const issues = Array.isArray(zodError && zodError.issues) ? zodError.issues : [];
  if (issues.length === 0) {
    return (zodError && zodError.message) || 'Resposta do crítico fora do schema Zod';
  }
  return issues
    .map((issue) => {
      const p = Array.isArray(issue.path) && issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
      return `${p}${issue.message}`;
    })
    .join('; ');
}

function resolveMimeType(snapshot) {
  if (typeof snapshot.mimeType === 'string' && ALLOWED_MIME_TYPES.has(snapshot.mimeType.toLowerCase())) {
    return snapshot.mimeType.toLowerCase();
  }
  if (typeof snapshot.format === 'string') {
    const fmt = snapshot.format.toLowerCase().replace(/^\./, '');
    if (fmt === 'png') return 'image/png';
    if (fmt === 'jpg' || fmt === 'jpeg') return 'image/jpeg';
    if (fmt === 'webp') return 'image/webp';
  }
  return null;
}

/**
 * Normaliza e valida snapshots efêmeros vindos da Time Machine (`box-diff-linter.js`).
 */
function normalizeEphemeralSnapshots(snapshots) {
  if (!Array.isArray(snapshots) || snapshots.length === 0) {
    throw new Error('[Blind Visual Critic] Pelo menos 1 snapshot efêmero em memória é obrigatório');
  }
  if (snapshots.length > MAX_SNAPSHOTS_PER_AUDIT) {
    throw new Error(`[Blind Visual Critic] Máximo de ${MAX_SNAPSHOTS_PER_AUDIT} snapshots por auditoria (recebido ${snapshots.length})`);
  }

  return snapshots.map((snap, idx) => {
    if (!isPlainObject(snap)) {
      throw new Error(`[Blind Visual Critic] Snapshot #${idx} inválido (esperado objeto)`);
    }
    if (!Buffer.isBuffer(snap.buffer) || snap.buffer.length === 0) {
      throw new Error(`[Blind Visual Critic] Snapshot #${idx} sem buffer binário em memória`);
    }
    const mimeType = resolveMimeType(snap);
    if (!mimeType) {
      throw new Error(`[Blind Visual Critic] Snapshot #${idx} com mimeType/format não suportado`);
    }

    const timeMs = Number.isFinite(snap.timeMs)
      ? Math.max(0, Math.round(snap.timeMs))
      : (Number.isFinite(snap.timeSec) ? Math.max(0, Math.round(snap.timeSec * 1000)) : 0);

    const scrollRatio = Number.isFinite(snap.scrollRatio)
      ? Math.max(0, Math.min(1, snap.scrollRatio))
      : (Number.isFinite(snap.offsetProgress) ? Math.max(0, Math.min(1, snap.offsetProgress)) : 0);

    const rawLabel =
      typeof snap.label === 'string' && snap.label.trim().length > 0
        ? snap.label.trim()
        : `snapshot-${idx}-t${timeMs}ms`;
    const label = sanitizeUntrustedText(rawLabel, { singleLine: true }) || `snapshot-${idx}-t${timeMs}ms`;

    const sha256 =
      typeof snap.sha256 === 'string' && snap.sha256.length === 64
        ? snap.sha256
        : crypto.createHash('sha256').update(snap.buffer).digest('hex');

    return {
      label,
      timeMs,
      scrollRatio,
      mimeType,
      byteLength: snap.buffer.length,
      sha256,
      buffer: snap.buffer
    };
  });
}

/**
 * Sanitiza `brandSpec` preservando apenas direção visual de alto nível (zero código/seletores).
 */
function sanitizeBrandSpecSummary(brandSpec) {
  if (!isPlainObject(brandSpec)) return null;
  const safe = {};
  const allowedKeys = [
    'brandName',
    'archetype',
    'niche',
    'toneOfVoice',
    'palette',
    'colors',
    'typography',
    'antiGoals'
  ];
  for (const key of allowedKeys) {
    if (brandSpec[key] !== undefined) {
      safe[key] = sanitizeUntrustedObject(brandSpec[key], { singleLine: true });
    }
  }
  return Object.keys(safe).length > 0 ? safe : null;
}

/**
 * Sanitiza resumo anti-slop sem vazar trechos de DOM.
 */
function sanitizeAntiSlopSummary(antiSlopSummary) {
  if (!isPlainObject(antiSlopSummary)) return null;
  return {
    mode: typeof antiSlopSummary.mode === 'string' ? antiSlopSummary.mode : null,
    passed: typeof antiSlopSummary.passed === 'boolean' ? antiSlopSummary.passed : null,
    violationsCount: Number.isFinite(antiSlopSummary.violationsCount)
      ? antiSlopSummary.violationsCount
      : (Array.isArray(antiSlopSummary.violations) ? antiSlopSummary.violations.length : 0)
  };
}

/**
 * Verifica a parede de isolamento cego (fail-closed contra vazamento de código/raciocínio).
 */
function assertBlindIsolation(input) {
  if (!isPlainObject(input)) {
    throw new Error('[Blind Visual Critic] Input deve ser um objeto JSON');
  }

  for (const key of Object.keys(input)) {
    if (FORBIDDEN_BLIND_INPUT_KEYS.has(key) && input[key] !== undefined) {
      throw new Error(
        `[Blind Visual Critic] Violação de isolamento cego: chave proibida "${key}" não pode ser enviada ao crítico visual`
      );
    }
  }

  if (typeof input.ingestionBrief !== 'string' || !input.ingestionBrief.trim()) {
    throw new Error('[Blind Visual Critic] ingestionBrief (Camada L0) é obrigatório');
  }

  const briefBytes = utf8ByteLength(input.ingestionBrief);
  if (briefBytes > MAX_BRIEF_BYTES) {
    throw new Error(
      `[Blind Visual Critic] ingestionBrief excede o teto L0 de ${MAX_BRIEF_BYTES} bytes (${briefBytes} bytes)`
    );
  }

  if (RAW_CODE_LEAK_PATTERN.test(input.ingestionBrief)) {
    throw new Error(
      '[Blind Visual Critic] Violação de isolamento cego: markup HTML/código bruto detectado dentro de ingestionBrief'
    );
  }
}

/**
 * Monta o payload multimodal puramente visual + direção L0 para envio ao modelo.
 */
function buildBlindCriticPayload({
  snapshots,
  ingestionBrief,
  brandSpec = null,
  antiSlopSummary = null,
  auditMode = 'mutate'
}) {
  const safeBrand = sanitizeBrandSpecSummary(brandSpec);
  const safeAntiSlop = sanitizeAntiSlopSummary(antiSlopSummary);

  const manifestLines = snapshots.map((s, i) => {
    const safeLabel = sanitizeUntrustedText(s.label || `snapshot-${i}`, { singleLine: true });
    return `${i + 1}. "${safeLabel}" — t=${s.timeMs}ms, scroll=${Math.round(s.scrollRatio * 100)}% (${s.mimeType})`;
  });

  const headerPrompt = [
    `AUDIT_MODE: ${auditMode}`,
    '',
    '=== L0 INGESTION BRIEF ===',
    ingestionBrief.trim(),
    '',
    safeBrand ? `=== BRAND DIRECTION SUMMARY ===\n${JSON.stringify(safeBrand, null, 2)}\n` : '',
    safeAntiSlop ? `=== STATIC GATE SUMMARY ===\n${JSON.stringify(safeAntiSlop)}\n` : '',
    '=== RENDERED SNAPSHOTS (BLIND AUDIT) ===',
    ...manifestLines,
    '',
    'Evaluate every snapshot strictly for visual craft, legibility, alignment, motion-frame coherence, and brand authenticity. Respond ONLY with valid JSON.'
  ]
    .filter((line) => line !== '')
    .join('\n');

  const parts = [{ text: headerPrompt }];

  for (const snap of snapshots) {
    const safeLabel = sanitizeUntrustedText(snap.label || '', { singleLine: true });
    parts.push({
      text: `SNAPSHOT "${safeLabel}" (timeMs=${snap.timeMs}, scrollRatio=${snap.scrollRatio})`
    });
    parts.push({
      inlineData: {
        mimeType: snap.mimeType,
        data: snap.buffer.toString('base64')
      }
    });
  }

  return {
    systemInstruction: SYSTEM_INSTRUCTION,
    parts
  };
}

/**
 * Extrai e valida JSON retornado pelo modelo (suporta blocos cercados ```json ... ```).
 */
function parseAndValidateCriticResponse(rawOutput) {
  let parsedObj;

  if (isPlainObject(rawOutput)) {
    parsedObj = rawOutput;
  } else if (typeof rawOutput === 'string') {
    const trimmed = rawOutput.trim();
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const jsonCandidate = fenceMatch ? fenceMatch[1].trim() : trimmed;
    try {
      parsedObj = JSON.parse(jsonCandidate);
    } catch (err) {
      return {
        valid: false,
        error: `JSON inválido devolvido pelo crítico visual: ${err.message}`
      };
    }
  } else {
    return {
      valid: false,
      error: 'Resposta do crítico visual vazia ou em tipo não suportado'
    };
  }

  const parsed = CriticRawResponseSchema.safeParse(parsedObj);
  if (!parsed.success) {
    return {
      valid: false,
      error: `Schema de resposta do crítico inválido: ${formatZodIssues(parsed.error)}`
    };
  }

  return {
    valid: true,
    data: parsed.data
  };
}

function extractTextFromGenAiResponse(response) {
  if (typeof response === 'string') return response;
  if (!isPlainObject(response)) return '';
  if (typeof response.text === 'string') return response.text;
  if (typeof response.text === 'function') return response.text();
  const candidates = response.candidates;
  if (Array.isArray(candidates) && candidates[0] && candidates[0].content && Array.isArray(candidates[0].content.parts)) {
    return candidates[0].content.parts
      .map((p) => (typeof p.text === 'string' ? p.text : ''))
      .join('\n')
      .trim();
  }
  return '';
}

function createGenAiCaller({ client = null, apiKey = null } = {}) {
  let effectiveClient = client;

  if (!effectiveClient) {
    const resolvedKey = apiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!resolvedKey) {
      throw new Error(
        '[Blind Visual Critic] Nenhuma API key (GEMINI_API_KEY/GOOGLE_API_KEY), client ou generateContentFn fornecida (fail-closed)'
      );
    }
    const { GoogleGenAI } = require('@google/genai');
    effectiveClient = new GoogleGenAI({ apiKey: resolvedKey });
  }

  return async ({ model, systemInstruction, parts }) => {
    const response = await effectiveClient.models.generateContent({
      model,
      contents: [{ role: 'user', parts }],
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.1
      }
    });
    return extractTextFromGenAiResponse(response);
  };
}

/**
 * Executa o Crítico Visual Cego sobre snapshots efêmeros em memória + L0 Brief.
 *
 * Política fail-closed:
 * - Lança erro em violações de contrato/isolamento cego (código vazado, ausência de snapshots ou API key).
 * - Devolve relatório com `passed: false, verdict: 'rejected'` se o modelo falhar ou retornar JSON inválido.
 * - Recalcula `passed` e `verdict` exclusivamente a partir de `blocker === 0 && major === 0`.
 */
async function runBlindVisualCritic(input = {}) {
  assertBlindIsolation(input);
  const snapshots = normalizeEphemeralSnapshots(input.snapshots);

  const model = typeof input.model === 'string' && input.model.trim()
    ? input.model.trim()
    : DEFAULT_CRITIC_MODEL;
  const auditMode = typeof input.auditMode === 'string' && input.auditMode.trim()
    ? input.auditMode.trim()
    : 'mutate';

  const snapshotsDigest = crypto
    .createHash('sha256')
    .update(snapshots.map((s) => `${s.label}:${s.sha256}`).join('|'))
    .digest('hex');

  const payload = buildBlindCriticPayload({
    snapshots,
    ingestionBrief: input.ingestionBrief,
    brandSpec: input.brandSpec || null,
    antiSlopSummary: input.antiSlopSummary || null,
    auditMode
  });

  const caller = typeof input.generateContentFn === 'function'
    ? input.generateContentFn
    : createGenAiCaller({ client: input.client || null, apiKey: input.apiKey || null });

  let rawModelOutput;
  try {
    rawModelOutput = await caller({
      model,
      systemInstruction: payload.systemInstruction,
      parts: payload.parts,
      responseMimeType: 'application/json'
    });
  } catch (err) {
    return {
      passed: false,
      verdict: 'rejected',
      model,
      auditMode,
      blindIsolationVerified: true,
      summary: 'Falha na chamada ao Crítico Visual Cego (fail-closed)',
      defects: [],
      counts: { blocker: 0, major: 0, minor: 0, total: 0 },
      snapshotsAudited: snapshots.map(({ label, timeMs, scrollRatio, sha256, byteLength }) => ({
        label,
        timeMs,
        scrollRatio,
        sha256,
        byteLength
      })),
      snapshotsDigest,
      error: err.message || String(err)
    };
  }

  const validated = parseAndValidateCriticResponse(rawModelOutput);
  if (!validated.valid) {
    return {
      passed: false,
      verdict: 'rejected',
      model,
      auditMode,
      blindIsolationVerified: true,
      summary: 'Resposta do Crítico Visual Cego rejeitada na validação Zod v4 (fail-closed)',
      defects: [],
      counts: { blocker: 0, major: 0, minor: 0, total: 0 },
      snapshotsAudited: snapshots.map(({ label, timeMs, scrollRatio, sha256, byteLength }) => ({
        label,
        timeMs,
        scrollRatio,
        sha256,
        byteLength
      })),
      snapshotsDigest,
      error: validated.error
    };
  }

  const { summary, defects, craftScore, originalityScore } = validated.data;
  const counts = {
    blocker: defects.filter((d) => d.severity === 'blocker').length,
    major: defects.filter((d) => d.severity === 'major').length,
    minor: defects.filter((d) => d.severity === 'minor').length,
    total: defects.length
  };

  // Portão binário determinístico (ignora qualquer veredito autodeclarado pelo modelo)
  const passed = counts.blocker === 0 && counts.major === 0;
  const verdict = passed ? 'approved' : 'rejected';

  return {
    passed,
    verdict,
    model,
    auditMode,
    blindIsolationVerified: true,
    summary,
    craftScore: craftScore !== undefined ? craftScore : null,
    originalityScore: originalityScore !== undefined ? originalityScore : null,
    defects,
    counts,
    snapshotsAudited: snapshots.map(({ label, timeMs, scrollRatio, sha256, byteLength }) => ({
      label,
      timeMs,
      scrollRatio,
      sha256,
      byteLength
    })),
    snapshotsDigest,
    error: null
  };
}

// ============================================================================
// Portão Binário de Promoção no Design Vault (`candidate` -> `verified`)
// ============================================================================

/**
 * Avalia de forma pura e fail-closed se um espécime cumpre todos os 4 portões
 * obrigatórios para promoção no `design-vault/INDEX.json`.
 */
function evaluateVaultPromotion({
  dnaIr,
  ingestionBrief,
  linterReport,
  criticReport
} = {}) {
  const reasons = [];

  // Gate 1: DNA-IR válido contra Zod v4
  const dnaRes = validateDnaIr(dnaIr);
  const dnaPassed = dnaRes.valid === true;
  if (!dnaPassed) {
    reasons.push(`Gate DNA-IR falhou: ${dnaRes.error}`);
  }

  // Gate 2: Manifesto L0 presente e <= 2.048 bytes UTF-8
  const briefIsString = typeof ingestionBrief === 'string' && ingestionBrief.trim().length > 0;
  const briefBytes = briefIsString ? utf8ByteLength(ingestionBrief) : 0;
  const briefPassed = briefIsString && briefBytes <= MAX_BRIEF_BYTES;
  if (!briefPassed) {
    reasons.push(
      briefIsString
        ? `Gate L0 Brief falhou: ${briefBytes} bytes excede teto de ${MAX_BRIEF_BYTES} bytes`
        : 'Gate L0 Brief falhou: INGESTION_BRIEF.md ausente ou vazio'
    );
  }

  // Gate 3: Box-Diff Linter Dual (runtime + overflow + APCA + distância estrutural)
  const gates = isPlainObject(linterReport && linterReport.gates) ? linterReport.gates : null;
  const linterPassed = Boolean(
    isPlainObject(linterReport) &&
    linterReport.auditPassed === true &&
    gates &&
    gates.console && gates.console.passed === true &&
    gates.structural && gates.structural.passed === true &&
    gates.overflow && gates.overflow.passed === true &&
    gates.contrast && gates.contrast.passed === true &&
    gates.structuralDistance && gates.structuralDistance.passed === true &&
    (!gates.network || gates.network.passed === true)
  );
  if (!linterPassed) {
    reasons.push('Gate Box-Diff Linter Dual falhou ou está incompleto (exige auditPassed + console/structural/overflow/contrast/structuralDistance aprovados)');
  }

  // Gate 4: Crítico Visual Cego (verdict approved + 0 blocker + 0 major)
  const criticCounts = isPlainObject(criticReport && criticReport.counts) ? criticReport.counts : null;
  const criticPassed = Boolean(
    isPlainObject(criticReport) &&
    criticReport.passed === true &&
    criticReport.verdict === 'approved' &&
    criticReport.blindIsolationVerified === true &&
    criticCounts &&
    criticCounts.blocker === 0 &&
    criticCounts.major === 0
  );
  if (!criticPassed) {
    const detail = criticCounts
      ? `blocker=${criticCounts.blocker}, major=${criticCounts.major}`
      : 'relatório ausente ou inválido';
    reasons.push(`Gate Crítico Visual Cego falhou (${detail})`);
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    gateSummary: {
      dnaIr: dnaPassed,
      ingestionBrief: briefPassed,
      boxDiffLinter: linterPassed,
      blindVisualCritic: criticPassed
    }
  };
}

function writeJsonAtomically(filePath, data) {
  const tempPath = `${filePath}.tmp`;
  fs.writeFileSync(tempPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  try {
    fs.renameSync(tempPath, filePath);
  } catch (_) {
    fs.copyFileSync(tempPath, filePath);
    try { fs.unlinkSync(tempPath); } catch (__) {}
  }
}

/**
 * Promove um template no `design-vault/INDEX.json` (fail-closed + escrita atômica).
 * Nunca modifica o arquivo em disco se qualquer um dos 4 portões falhar.
 */
function promoteVaultSpecimen({
  indexPath = path.resolve(__dirname, '../../design-vault/INDEX.json'),
  slug,
  dnaIr,
  ingestionBrief,
  linterReport,
  criticReport,
  targetStatus = 'verified',
  dryRun = false
} = {}) {
  if (typeof slug !== 'string' || !slug.trim()) {
    return {
      promoted: false,
      slug: null,
      previousStatus: null,
      currentStatus: null,
      reasons: ['slug do espécime é obrigatório'],
      gateSummary: null
    };
  }

  const resolvedIndexPath = path.resolve(indexPath);
  if (!fs.existsSync(resolvedIndexPath)) {
    return {
      promoted: false,
      slug,
      previousStatus: null,
      currentStatus: null,
      reasons: [`Arquivo INDEX.json não encontrado: ${resolvedIndexPath}`],
      gateSummary: null
    };
  }

  const indexData = JSON.parse(fs.readFileSync(resolvedIndexPath, 'utf8'));
  const workflow = Array.isArray(indexData.promotionWorkflow)
    ? indexData.promotionWorkflow
    : ['experimental', 'candidate', 'verified', 'production'];

  if (!workflow.includes(targetStatus)) {
    return {
      promoted: false,
      slug,
      previousStatus: null,
      currentStatus: null,
      reasons: [`targetStatus "${targetStatus}" não existe em promotionWorkflow [${workflow.join(', ')}]`],
      gateSummary: null
    };
  }

  const templates = Array.isArray(indexData.templates) ? indexData.templates : [];
  const entry = templates.find((t) => t && t.slug === slug);

  if (!entry) {
    return {
      promoted: false,
      slug,
      previousStatus: null,
      currentStatus: null,
      reasons: [`Espécime "${slug}" não encontrado em design-vault/INDEX.json`],
      gateSummary: null
    };
  }

  const previousStatus = entry.status || 'experimental';
  const evaluation = evaluateVaultPromotion({
    dnaIr,
    ingestionBrief,
    linterReport,
    criticReport
  });

  if (!evaluation.eligible) {
    return {
      promoted: false,
      slug,
      previousStatus,
      currentStatus: previousStatus,
      reasons: evaluation.reasons,
      gateSummary: evaluation.gateSummary
    };
  }

  const verifiedAt = new Date().toISOString();
  entry.status = targetStatus;
  entry.artifacts = {
    ...(isPlainObject(entry.artifacts) ? entry.artifacts : {}),
    dnaIr: 'dna-ir.json',
    ingestionBrief: 'INGESTION_BRIEF.md'
  };
  entry.verification = {
    verifiedAt,
    criticVerdict: criticReport.verdict,
    criticModel: criticReport.model || null,
    minorDefectsCount: criticReport.counts.minor,
    snapshotsCount: Array.isArray(criticReport.snapshotsAudited) ? criticReport.snapshotsAudited.length : 0,
    snapshotsDigest: criticReport.snapshotsDigest || null,
    structuralDistanceScore:
      linterReport && linterReport.structuralDistance
        ? linterReport.structuralDistance.score
        : null
  };
  indexData.updatedAt = verifiedAt;

  if (!dryRun) {
    writeJsonAtomically(resolvedIndexPath, indexData);
  }

  return {
    promoted: true,
    dryRun,
    slug,
    previousStatus,
    currentStatus: targetStatus,
    reasons: [],
    gateSummary: evaluation.gateSummary,
    verification: entry.verification
  };
}

module.exports = {
  DEFAULT_CRITIC_MODEL,
  SYSTEM_INSTRUCTION,
  MAX_SNAPSHOTS_PER_AUDIT,
  FORBIDDEN_BLIND_INPUT_KEYS,
  DEFECT_SEVERITIES,
  DEFECT_CATEGORIES,
  CriticDefectSchema,
  CriticRawResponseSchema,
  assertBlindIsolation,
  normalizeEphemeralSnapshots,
  buildBlindCriticPayload,
  parseAndValidateCriticResponse,
  runBlindVisualCritic,
  evaluateVaultPromotion,
  promoteVaultSpecimen
};
