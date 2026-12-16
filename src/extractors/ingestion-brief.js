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
const { sanitizeUntrustedText } = require('../utils/untrusted-data-guard');
const { summarizeReferenceCoverage } = require('./reference-coverage');
const { hasVersionedEvidence, describeDnaIrL1, verifyDnaIrReference, writeDnaIrL1,
  summarizeCapture, loadCompilerContext } = require('../pipeline/compiler-context');
const { verifyMechanismDirectionRef, loadMechanismDirection } = require('../design/mechanism-art-direction');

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
  if (hasVersionedEvidence(dnaIr)) {
    const defaults = { keep: ['Source evidence and qualified P0 mechanisms'],
      transform: ['Only explicit approved P1 and derivation decisions'],
      kill: ['Only removals justified in the approved direction'] };
    return Object.fromEntries(Object.entries(defaults).map(([key, value]) => [key,
      Array.isArray(overrides[key]) && overrides[key].length ? overrides[key] : value]));
  }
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
  sourceNotice,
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
    ...(sourceNotice ? [sourceNotice, ''] : []),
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
  l1Ref,
  artDirectionRef,
  mechanismFidelity,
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

  const resolvedL1 = hasVersionedEvidence(dnaIr) || l1Ref !== undefined
    ? verifyDnaIrReference(dnaIr, l1Ref ?? describeDnaIrL1(dnaIr)) : null;
  const mechanismAware = hasVersionedEvidence(dnaIr);
  if (mechanismAware) {
    if (priorities === DEFAULT_PRIORITIES) priorities = ['Preserve qualified structure, typography and dynamics', 'Expose missing evidence and consumers'];
    if (hardConstraints === DEFAULT_HARD_CONSTRAINTS) hardConstraints = ['Use the exact L1 and current direction; no inferred defaults',
      'Human approval and current G9 are required before variants'];
    if (doneWhen === DEFAULT_DONE_WHEN) doneWhen = ['Required mechanism obligations pass on the immutable artifact', 'Pending decisions and unverified domains remain explicit'];
  }
  const capture = summarizeCapture(dnaIr);
  let sourceNotice = resolvedL1 ? `L1: [DNA-IR v${resolvedL1.dnaIrSchemaVersion}](${resolvedL1.path})\n` +
    `${resolvedL1.digest}\nCapture: ${capture.status}; ${capture.sources} sources, ${capture.snapshots} snapshots, ${capture.gaps} gaps. Rendering unverified.` : null;
  if (artDirectionRef !== undefined) {
    const direction = verifyMechanismDirectionRef(artDirectionRef, resolvedL1);
    sourceNotice += `\nDirection: [pending human approval](${direction.path})`;
  }
  if (mechanismFidelity !== undefined) {
    const report = require('../quality/mechanism-fidelity').readCurrentFidelity(mechanismFidelity);
    if (report.authority.source.digest !== resolvedL1?.digest) throw new Error('FIDELITY_L0_SOURCE_MISMATCH');
    const reportPath = path.resolve(mechanismFidelity.reportPath).replace(/\\/g, '/');
    if (/[<>\r\n]/.test(reportPath)) throw new Error('FIDELITY_L0_UNSAFE_REPORT_PATH');
    sourceNotice += `\nFidelity G4–G8: [${report.status}](<${reportPath}>)\n${report.digest}\nArtifact: ${report.artifactDigest}`;
  }
  const safeSpecimen = sanitizeUntrustedText(dnaIr.specimen, { singleLine: true }) || 'specimen';
  const specimen = sourceNotice ? truncateUtf8(safeSpecimen, artDirectionRef ? 32 : 80) : safeSpecimen;
  if (sourceNotice && utf8ByteLength(`# INGESTION BRIEF (L0) — ${specimen}\n\n${sourceNotice}\n\n`) > maxBytes - 32) {
    throw new Error('[Ingestion Brief] maxBytes cannot retain the required L1 reference and coverage notice');
  }
  const resolvedObjective =
    (typeof objective === 'string' && sanitizeUntrustedText(objective, { singleLine: true })) ||
    (mechanismAware ? `Qualify "${specimen}" through its versioned mechanism evidence and approved direction before derivation.`
      : `Recompose "${specimen}" from orthogonal DNA-IR preserving motion craft while diverging structurally from the raw clone.`);

  const activeCaps = Object.entries(dnaIr.capabilities || {})
    .filter(([, cap]) => cap && cap.active)
    .map(([name, cap]) => {
      const safeName = sanitizeUntrustedText(name, { singleLine: true });
      const safeDriver = cap.driver ? sanitizeUntrustedText(cap.driver, { singleLine: true }) : '';
      return safeDriver ? `${safeName}(${safeDriver})` : safeName;
    })
    .sort();

  const sectionIds = (dnaIr.sections || []).map((s) => sanitizeUntrustedText(s.id, { singleLine: true }));
  const adapters = Array.from(new Set((dnaIr.bindings || []).map((b) => b.adapter))).sort();
  const rootScrollStatus = dnaIr.provenance?.rootScroll?.status;
  const rootScrollNotice = ['partial', 'unavailable'].includes(rootScrollStatus)
    ? `Root scroll coverage is ${rootScrollStatus}. Treat unobserved positions as unverified.`
    : null;
  const coverage = dnaIr.provenance?.referenceCoverage && summarizeReferenceCoverage(dnaIr.provenance.referenceCoverage);
  const coverageNotice = coverage && `Coverage: ${coverage.relevant} relevant; ${coverage.inputs.absent} absent ` +
    `and ${coverage.inputs.generic} generic in the variant brief. ${coverage.recovery.observed} runtime recovered; ` +
    `${coverage.recovery.partial} partial. See referenceCoverage in DNA-IR.`;
  const coverageFocus = coverage?.focus.length ? `Recovery focus: ${coverage.focus.join(', ')}.` : null;
  const scenario = dnaIr.kineticScenario;
  let scenarioNotice;
  if (scenario) {
    const reached = (dnaIr.interactionStates ?? []).filter(step => step.gaps?.length === 0 &&
      Number.isInteger(step.sequence) && step.sequence < scenario.plannedSteps);
    const capturedSteps = new Set(reached.map(step => step.sequence)).size;
    const exercised = new Set(reached.map(step => `${step.type}:${step.selector}`));
    const pending = scenario.candidates.filter(item => !exercised.has(`${item.type}:${item.selector}`)).length;
    scenarioNotice = `Scenario ${scenario.id}: ${capturedSteps}/${scenario.plannedSteps} steps captured. ` +
      `${pending}/${scenario.candidates.length} detected targets unexercised${scenario.truncated ? ' (scan capped)' : ''}. ` +
      'See the replay report for runtime verification.';
  }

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
      ...(coverageNotice ? [coverageNotice] : []),
      ...(coverageFocus ? [coverageFocus] : []),
      ...(scenarioNotice ? [scenarioNotice] : []),
      ...(rootScrollNotice ? [rootScrollNotice] : []),
      `Capabilities: ${summarizeList(activeCaps, cfg.capLimit)}`,
      `Sections (${sectionIds.length}): ${summarizeList(sectionIds, cfg.secLimit)}`,
      `Params/Bindings: ${(dnaIr.parameters || []).length} params, ${(dnaIr.bindings || []).length} bindings [${summarizeList(adapters, 5)}]`
    ];

    markdown = renderBriefMarkdown({
      specimen,
      sourceNotice,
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
  const versioned = hasVersionedEvidence(input.dnaIr) || input.l1Ref !== undefined
    ? writeDnaIrL1(input.dnaIr, path.dirname(resolved)) : null;
  if (input.artDirectionRef) loadMechanismDirection({ rootDir: path.dirname(resolved), ref: input.artDirectionRef,
    compilerContext: loadCompilerContext({ rootDir: path.dirname(resolved), l1Ref: versioned.l1Ref }) });
  fs.writeFileSync(resolved, markdown, 'utf8');

  return {
    markdown,
    outputPath: resolved,
    byteLength: utf8ByteLength(markdown),
    ...(versioned ?? {})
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
