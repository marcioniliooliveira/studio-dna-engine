'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { sha256Canonical } = require('../intake/intake-shield');

const EXECUTION_TIERS = Object.freeze({
  TIER_0_DETERMINISTIC: {
    id: 'TIER_0_DETERMINISTIC',
    targetLatencyMs: 200,
    requiresLlm: false,
    structuredOutputOnly: true,
    canMutateFiles: false,
    canApproveGate: true,
    defaultModelRole: 'local-deterministic'
  },
  TIER_1A_FAST_DECISION: {
    id: 'TIER_1A_FAST_DECISION',
    targetLatencyMs: 1200,
    requiresLlm: true,
    structuredOutputOnly: true,
    canMutateFiles: false,
    canApproveGate: false,
    defaultModelRole: 'fast-decision-lite'
  },
  TIER_1B_FAST_DIFFUSION_EDIT: {
    id: 'TIER_1B_FAST_DIFFUSION_EDIT',
    targetLatencyMs: 2500,
    requiresLlm: true,
    patchFirst: true,
    canMutateFiles: true,
    canApproveGate: false,
    defaultModelRole: 'fast-diffusion-code-editor'
  },
  TIER_2_FRONTIER_ARCHITECT: {
    id: 'TIER_2_FRONTIER_ARCHITECT',
    targetLatencyMs: 20000,
    requiresLlm: true,
    supportsMultimodal: true,
    canMutateFiles: true,
    canApproveGate: false,
    defaultModelRole: 'frontier-architect-multimodal'
  }
});

const DEFAULT_MODEL_BINDINGS = Object.freeze({
  TIER_0_DETERMINISTIC: { provider: 'local', model: 'node-deterministic', mode: 'sync' },
  TIER_1A_FAST_DECISION: { provider: 'gemini', model: 'gemini-2.5-flash-lite', mode: 'standard' },
  TIER_1B_FAST_DIFFUSION_EDIT: { provider: 'gemini', model: 'gemini-diffusion-or-flash-patch', mode: 'standard' },
  TIER_2_FRONTIER_ARCHITECT: { provider: 'gemini', model: 'gemini-2.5-pro', mode: 'standard-or-batch' }
});

const TASK_TO_TIER = Object.freeze({
  // Tier 0 — Determinístico Local (5ms - 200ms, custo $0)
  'intake:spotlight': 'TIER_0_DETERMINISTIC',
  'qa:n0_fast_gate': 'TIER_0_DETERMINISTIC',
  'design:reconcile_cardinality': 'TIER_0_DETERMINISTIC',
  'design:apply_dtcg_tokens': 'TIER_0_DETERMINISTIC',
  'motion:classify_physics': 'TIER_0_DETERMINISTIC',
  'qa:build_contact_sheet': 'TIER_0_DETERMINISTIC',

  // Tier 1A — Decisão / Triagem Ultrarrápida (0.3s - 1.5s, Advisory/Shadow)
  'intake:quarantined_parse': 'TIER_1A_FAST_DECISION',
  'workbench:suggest_board_row': 'TIER_1A_FAST_DECISION',
  'design:conflict_gate_triage': 'TIER_1A_FAST_DECISION',
  'qa:classify_failure_route': 'TIER_1A_FAST_DECISION',

  // Tier 1B — Difusão / Edição Rápida por Patch (0.5s - 2.5s)
  'section:synthesize_variant_v3': 'TIER_1B_FAST_DIFFUSION_EDIT',
  'section:micro_repair_n0_n1': 'TIER_1B_FAST_DIFFUSION_EDIT',
  'section:transmute_copy_slots': 'TIER_1B_FAST_DIFFUSION_EDIT',

  // Tier 2 — Raciocínio Profundo & Crítica Multimodal (poucas chamadas por projeto)
  'architecture:compile_master_plan': 'TIER_2_FRONTIER_ARCHITECT',
  'section:synthesize_novel_webgl': 'TIER_2_FRONTIER_ARCHITECT',
  'qa:n2_visual_critic_sheet': 'TIER_2_FRONTIER_ARCHITECT'
});

/**
 * Resolve o provedor/modelo concreto para um Tier, permitindo overrides via
 * config/model-rates.json ou variáveis de ambiente sem acoplar o motor.
 */
function resolveModelBinding(tierId, overrides = {}) {
  const base = DEFAULT_MODEL_BINDINGS[tierId] || DEFAULT_MODEL_BINDINGS.TIER_2_FRONTIER_ARCHITECT;
  const custom = overrides && overrides[tierId] ? overrides[tierId] : {};
  return { ...base, ...custom };
}

/**
 * Decide o Tier ideal + política de concorrência respeitando perfil de hardware
 * e aplicando as regras invioláveis de segurança operacional.
 */
function routeTaskExecution({
  taskType,
  attemptNumber = 1,
  builderActorId = null,
  verifierActorId = null,
  hardwareProfile = 'low-spec',
  isNovelWebGL = false,
  interactive = true,
  modelOverrides = {}
}) {
  // Regra Inviolável 2: Limite rígido de 3 tentativas de autocorreção
  if (!Number.isInteger(attemptNumber) || attemptNumber < 1) {
    return {
      allowed: false,
      status: 'blocked',
      reason: 'INVALID_ATTEMPT_NUMBER'
    };
  }
  if (attemptNumber > 3) {
    return {
      allowed: false,
      status: 'human_review_required',
      reason: 'MAX_AUTO_REPAIR_ATTEMPTS_EXCEEDED'
    };
  }

  // Regra Inviolável 1: Segregação estrita de identidade em tarefas de verificação
  const isVerificationTask = String(taskType || '').startsWith('qa:');
  if (isVerificationTask && builderActorId && verifierActorId && builderActorId === verifierActorId) {
    return {
      allowed: false,
      status: 'blocked',
      reason: 'VERIFIER_NOT_INDEPENDENT'
    };
  }

  let tierKey = TASK_TO_TIER[taskType] || 'TIER_2_FRONTIER_ARCHITECT';

  // Escalonamento automático: WebGL/GLSL inédito ou 3ª tentativa recorrente sobe para Tier 2
  if (
    tierKey === 'TIER_1B_FAST_DIFFUSION_EDIT' &&
    (isNovelWebGL || attemptNumber === 3)
  ) {
    tierKey = 'TIER_2_FRONTIER_ARCHITECT';
  }

  const tier = EXECUTION_TIERS[tierKey];
  const modelBinding = resolveModelBinding(tierKey, modelOverrides);

  const maxConcurrency =
    hardwareProfile === 'low-spec'
      ? (tier.requiresLlm ? 3 : 2)
      : 6;

  const executionMode = !tier.requiresLlm
    ? 'local-sync'
    : (!interactive && tierKey === 'TIER_2_FRONTIER_ARCHITECT' ? 'batch-flex' : 'standard');

  return {
    allowed: true,
    status: 'routed',
    taskType,
    tier,
    modelBinding,
    attemptNumber,
    maxConcurrency,
    executionMode,
    useBatchWhenNonInteractive: tierKey === 'TIER_2_FRONTIER_ARCHITECT'
  };
}

/**
 * Constrói envelope de prompt com Prefixo Estático Cacheável no topo (KV Cache friendly)
 * e delta variável mínimo no final para cortar TTFT entre seções do mesmo site.
 */
function buildCacheablePromptEnvelope({
  artDirectionIR,
  jobTokens,
  universalRulesSummary = [],
  sectionDeltaL1 = {},
  taskInstruction = ''
}) {
  const staticPrefix = {
    schema: 'dna-v4-static-prefix',
    artDirectionHash: artDirectionIR?.artDirectionHash || 'none',
    lockedInvariants: artDirectionIR?.lockedInvariants || [],
    calibratedSpectrums: artDirectionIR?.calibratedSpectrums || {},
    jobTokens: jobTokens || {},
    universalRulesSummary
  };

  const prefixHash = sha256Canonical(staticPrefix);
  const dynamicSuffix = {
    sectionDeltaL1,
    taskInstruction: String(taskInstruction)
  };

  const staticPrefixJson = JSON.stringify(staticPrefix);
  const dynamicSuffixJson = JSON.stringify(dynamicSuffix);

  return {
    cacheKey: `dna-prefix-${prefixHash.slice(0, 16)}`,
    prefixHash,
    staticPrefixJson,
    dynamicSuffixJson,
    estimatedPrefixTokens: Math.ceil(staticPrefixJson.length / 4),
    estimatedSuffixTokens: Math.ceil(dynamicSuffixJson.length / 4)
  };
}

/**
 * Calibration Ledger (append-only JSONL) para auditar a precisão real de modelos
 * rápidos de decisão (Tier 1A) contra resultados observados pelos verificadores N0/N1/N2.
 * Decisões com baixa confiança ou acurácia histórica < 85% escalam para revisão humana.
 */
class DecisionCalibrationLedger {
  constructor(ledgerPath) {
    if (!ledgerPath) throw new Error('CALIBRATION_LEDGER_PATH_REQUIRED');
    this.ledgerPath = ledgerPath;
  }

  recordOutcome({
    decisionId,
    taskType,
    predictedLabel,
    confidenceRaw = 0,
    observedOutcome,
    matched,
    evidenceHash = null
  }) {
    if (!decisionId || !taskType) {
      throw new Error('CALIBRATION_RECORD_MISSING_ID_OR_TASK');
    }
    const core = {
      decisionId: String(decisionId),
      taskType: String(taskType),
      predictedLabel: String(predictedLabel ?? 'unknown'),
      confidenceRaw: Number(confidenceRaw),
      observedOutcome: String(observedOutcome ?? 'unknown'),
      matched: Boolean(matched),
      evidenceHash: evidenceHash ? String(evidenceHash) : null
    };
    const recordHash = sha256Canonical(core);
    const fullRecord = {
      recordedAt: new Date().toISOString(),
      ...core,
      recordHash
    };

    fs.mkdirSync(path.dirname(this.ledgerPath), { recursive: true });
    fs.appendFileSync(this.ledgerPath, JSON.stringify(fullRecord) + '\n', 'utf8');
    return fullRecord;
  }

  readAll() {
    if (!fs.existsSync(this.ledgerPath)) return [];
    const lines = fs.readFileSync(this.ledgerPath, 'utf8').split(/\r?\n/).filter(Boolean);
    return lines.map((line) => JSON.parse(line));
  }

  summarize(taskTypeFilter = null) {
    const all = this.readAll();
    const records = taskTypeFilter ? all.filter((r) => r.taskType === taskTypeFilter) : all;
    const total = records.length;
    const matched = records.filter((r) => r.matched).length;
    const accuracy = total > 0 ? Number((matched / total).toFixed(4)) : null;

    return {
      total,
      matched,
      mismatched: total - matched,
      accuracy,
      requiresHumanEscalation: accuracy === null || total < 5 || accuracy < 0.85
    };
  }
}

module.exports = {
  EXECUTION_TIERS,
  DEFAULT_MODEL_BINDINGS,
  TASK_TO_TIER,
  resolveModelBinding,
  routeTaskExecution,
  buildCacheablePromptEnvelope,
  DecisionCalibrationLedger
};
