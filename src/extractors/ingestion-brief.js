/**
 * L0 Ingestion Brief Compiler (Padrão Abyssal Garden — Teto Rígido de 2 KB)
 *
 * Gera o artefato compacto `INGESTION_BRIEF.md` (Camada L0) a partir de um
 * `dna-ir.json` validado. Entrega ao agente planejador o campo de decisão
 * completo (Objetivo, Prioridades em conflito, Hard Constraints, KEEP/TRANSFORM/KILL
 * e Done When) dentro de no máximo 2.048 bytes UTF-8, mantendo `skeleton.html`
 * e bundles JS fora do contexto inicial.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { validateDnaIr } = require('../../icm/_core/contracts');

const MAX_BRIEF_BYTES = 2048;
const MIN_ALLOWED_BYTES = 512;

const DEFAULT_PRIORITIES = [
  'Motion Physics & Stable Frame Pacing (<= 16.7ms)',
  'Brand OKLCH Surface & APCA Contrast (>= 60)',
  'Structural Divergence (Anti-Reskin via Mutation Budget)',
  'Runtime Cleanliness & Bundle Restraint'
];

const DEFAULT_HARD_CONSTRAINTS = [
  'Zero JS/WebGL runtime errors, zero broken images, zero horizontal overflow.',
  'Keep DNA-IR parameter IDs framework-neutral; isolate libs in bindings.',
  'Enforce prefers-reduced-motion dampening and overflow-x: clip on pinned ancestors.',
  'Never load raw skeleton.html into L0 planning context.'
];

const DEFAULT_DONE_WHEN = [
  'dna-ir.json passes validateDnaIr() fail-closed',
  'Scripted scroll telemetry passes (0 JS errors, 0 broken assets, <= 16.7ms pacing)',
  'Anti-slop gate and blind visual audit report zero blocker/major defects'
];

function utf8ByteLength(str) {
  return Buffer.byteLength(String(str || ''), 'utf8');
}

function truncateUtf8(str, maxBytes) {
  const buf = Buffer.from(String(str || ''), 'utf8');
  if (buf.length <= maxBytes) return String(str || '');
  // Garante corte limpo sem quebrar caracteres UTF-8 multibyte
  let end = Math.max(0, maxBytes);
  while (end > 0 && (buf[end] & 0xc0) === 0x80) {
    end -= 1;
  }
  return buf.subarray(0, end).toString('utf8');
}

function summarizeList(items, limit) {
  if (!Array.isArray(items) || items.length === 0) return 'none';
  const clean = items.map((x) => String(x).trim()).filter(Boolean);
  if (clean.length <= limit) return clean.join(', ');
  return `${clean.slice(0, limit).join(', ')} (+${clean.length - limit})`;
}

function deriveKeepTransformKill(dnaIr, overrides = {}) {
  const activeCaps = Object.entries(dnaIr.capabilities || {})
    .filter(([, cap]) => cap && cap.active)
    .map(([key]) => key)
    .sort();

  const hasPinned = (dnaIr.sections || []).some((s) => s.geometry && s.geometry.pinned);
  const hasWebgl = Boolean(dnaIr.capabilities && dnaIr.capabilities.webgl && dnaIr.capabilities.webgl.active);

  const keep = Array.isArray(overrides.keep) && overrides.keep.length > 0
    ? overrides.keep
    : [
        hasPinned ? 'Pinned scroll-bus timing & dwell cadence' : 'Section rhythm & optical spacing',
        hasWebgl ? '3D camera projection & frame pacing' : 'Easing curves & transition physics',
        'APCA legibility & zero-overflow invariants'
      ];

  const transform = Array.isArray(overrides.transform) && overrides.transform.length > 0
    ? overrides.transform
    : [
        'Palette (OKLCH synthesis) & surface tokens',
        'Typography hierarchy & client copy slots',
        'Grid geometry via mutation budget (>0.25)'
      ];

  const kill = Array.isArray(overrides.kill) && overrides.kill.length > 0
    ? overrides.kill
    : [
        'Original brand copy, logos & proprietary assets',
        'Third-party trackers & hydration leftovers',
        activeCaps.includes('motion') ? 'Hardcoded DOM selectors coupled to clone' : 'Redundant legacy CSS rules'
      ];

  return { keep, transform, kill };
}

function renderBriefMarkdown({
  specimen,
  objective,
  priorities,
  hardConstraints,
  profileLines,
  ktk,
  doneWhen
}) {
  const rowsCount = Math.max(ktk.keep.length, ktk.transform.length, ktk.kill.length);
  const tableRows = [];
  for (let i = 0; i < rowsCount; i += 1) {
    const k = (ktk.keep[i] || '-').replace(/\|/g, '/');
    const t = (ktk.transform[i] || '-').replace(/\|/g, '/');
    const x = (ktk.kill[i] || '-').replace(/\|/g, '/');
    tableRows.push(`| ${k} | ${t} | ${x} |`);
  }

  return [
    `# INGESTION BRIEF (L0) — ${specimen}`,
    '',
    '## OBJECTIVE',
    objective,
    '',
    '## PRIORITIES (in conflict order)',
    ...priorities.map((p, idx) => `${idx + 1}. ${p}`),
    '',
    '## HARD CONSTRAINTS',
    ...hardConstraints.map((c) => `- ${c}`),
    '',
    '## DNA PROFILE',
    ...profileLines.map((l) => `- ${l}`),
    '',
    '## KEEP / TRANSFORM / KILL',
    '| KEEP (Invariants) | TRANSFORM (Mutable) | KILL (Discard) |',
    '| --- | --- | --- |',
    ...tableRows,
    '',
    '## DONE WHEN',
    ...doneWhen.map((d) => `- [ ] ${d}`),
    ''
  ].join('\n');
}

/**
 * Compila o manifesto L0 (`INGESTION_BRIEF.md`) a partir de um `dna-ir.json` validado,
 * respeitando estritamente o limite de `maxBytes` (padrão 2.048 bytes UTF-8).
 */
function compileIngestionBrief({
  dnaIr,
  objective,
  priorities = DEFAULT_PRIORITIES,
  hardConstraints = DEFAULT_HARD_CONSTRAINTS,
  keep,
  transform,
  kill,
  doneWhen = DEFAULT_DONE_WHEN,
  maxBytes = MAX_BRIEF_BYTES
} = {}) {
  if (typeof maxBytes !== 'number' || !Number.isFinite(maxBytes) || maxBytes < MIN_ALLOWED_BYTES) {
    throw new Error(`[Ingestion Brief] maxBytes inválido (mínimo ${MIN_ALLOWED_BYTES} bytes)`);
  }

  const validation = validateDnaIr(dnaIr);
  if (!validation.valid) {
    throw new Error(`[Ingestion Brief] dnaIr inválido (fail-closed): ${validation.error}`);
  }

  const specimen = dnaIr.specimen.trim();
  const resolvedObjective =
    (typeof objective === 'string' && objective.trim()) ||
    `Recompose "${specimen}" from orthogonal DNA-IR preserving motion craft while diverging structurally from the raw clone.`;

  const activeCaps = Object.entries(dnaIr.capabilities || {})
    .filter(([, cap]) => cap && cap.active)
    .map(([name, cap]) => (cap.driver ? `${name}(${cap.driver})` : name))
    .sort();

  const sectionIds = (dnaIr.sections || []).map((s) => s.id);
  const adapters = Array.from(new Set((dnaIr.bindings || []).map((b) => b.adapter))).sort();

  const ktk = deriveKeepTransformKill(dnaIr, { keep, transform, kill });

  // Níveis progressivos de compactação determinística para caber em <= maxBytes sem perder seções-chave
  const compactAttempts = [
    { capLimit: 6, secLimit: 6, prioLimit: 4, constraintLimit: 4, ktkLimit: 3, doneLimit: 3 },
    { capLimit: 4, secLimit: 4, prioLimit: 4, constraintLimit: 3, ktkLimit: 2, doneLimit: 3 },
    { capLimit: 3, secLimit: 3, prioLimit: 3, constraintLimit: 3, ktkLimit: 2, doneLimit: 2 },
    { capLimit: 2, secLimit: 2, prioLimit: 3, constraintLimit: 2, ktkLimit: 1, doneLimit: 2 }
  ];

  let markdown = '';
  for (const cfg of compactAttempts) {
    const profileLines = [
      `Capabilities: ${summarizeList(activeCaps, cfg.capLimit)}`,
      `Sections (${sectionIds.length}): ${summarizeList(sectionIds, cfg.secLimit)}`,
      `Params/Bindings: ${(dnaIr.parameters || []).length} params, ${(dnaIr.bindings || []).length} bindings [${summarizeList(adapters, 5)}]`
    ];

    markdown = renderBriefMarkdown({
      specimen,
      objective: resolvedObjective,
      priorities: priorities.slice(0, cfg.prioLimit),
      hardConstraints: hardConstraints.slice(0, cfg.constraintLimit),
      profileLines,
      ktk: {
        keep: ktk.keep.slice(0, cfg.ktkLimit),
        transform: ktk.transform.slice(0, cfg.ktkLimit),
        kill: ktk.kill.slice(0, cfg.ktkLimit)
      },
      doneWhen: doneWhen.slice(0, cfg.doneLimit)
    });

    if (utf8ByteLength(markdown) <= maxBytes) {
      return markdown;
    }
  }

  // Fallback determinístico extremo (ex.: inputs customizados gigantes): corta com segurança UTF-8
  const suffix = '\n<!-- L0-cap -->\n';
  const suffixBytes = utf8ByteLength(suffix);
  const trimmed = truncateUtf8(markdown, maxBytes - suffixBytes).trimEnd();
  return `${trimmed}${suffix}`;
}

/**
 * Compila e grava `INGESTION_BRIEF.md` em disco validando o teto de 2 KB.
 */
function compileAndWriteIngestionBrief(input, outputPath) {
  if (typeof outputPath !== 'string' || !outputPath.trim()) {
    throw new Error('[Ingestion Brief] outputPath é obrigatório para gravação em disco');
  }
  const markdown = compileIngestionBrief(input);
  const resolved = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  fs.writeFileSync(resolved, markdown, 'utf8');

  return {
    markdown,
    outputPath: resolved,
    byteLength: utf8ByteLength(markdown)
  };
}

module.exports = {
  MAX_BRIEF_BYTES,
  DEFAULT_PRIORITIES,
  DEFAULT_HARD_CONSTRAINTS,
  DEFAULT_DONE_WHEN,
  utf8ByteLength,
  compileIngestionBrief,
  compileAndWriteIngestionBrief
};
