'use strict';

const { runN0FastGate } = require('./n0-fast-gate');
const { buildContactSheetPng, buildTriptychPng } = require('./contact-sheet-builder');
const { routeTaskExecution } = require('../execution/tier-latency-router');

/**
 * Audita se cada alvo de reveal obrigatório realmente exibiu transição entre
 * o estado inicial, intermediário e final (um frame final visível nunca comprova reveal).
 */
function verifyMotionIntermediateStates(timelineStates = [], requiredRevealSelectors = []) {
  const failures = [];
  if (!Array.isArray(requiredRevealSelectors) || requiredRevealSelectors.length === 0) {
    return { passed: true, failures };
  }

  if (!Array.isArray(timelineStates) || timelineStates.length < 3) {
    return {
      passed: false,
      failures: [{
        ruleId: 'N1-MOTION-001',
        message: 'Insufficient timeline checkpoints: minimum 3 states (initial, intermediate, final) required.'
      }]
    };
  }

  const first = timelineStates[0];
  const last = timelineStates[timelineStates.length - 1];
  const intermediates = timelineStates.slice(1, -1);

  for (const selector of requiredRevealSelectors) {
    const startTarget = (first.targets || []).find((t) => t.selector === selector);
    const endTarget = (last.targets || []).find((t) => t.selector === selector);

    if (!startTarget?.found || !endTarget?.found) {
      failures.push({
        ruleId: 'N1-MOTION-002',
        selector,
        message: `Required motion target missing in DOM: "${selector}"`
      });
      continue;
    }

    // Falso positivo de frame final: já nasce totalmente opaco sem transform no t=0 e não muda em nenhum checkpoint
    const allStates = [startTarget, ...intermediates.map((s) => (s.targets || []).find((t) => t.selector === selector)).filter(Boolean), endTarget];
    const opacities = allStates.map((s) => s.opacity);
    const transforms = allStates.map((s) => s.transform);
    const clipPaths = allStates.map((s) => s.clipPath);

    const opacityChanged = Math.max(...opacities) - Math.min(...opacities) >= 0.15;
    const transformChanged = new Set(transforms).size > 1;
    const clipChanged = new Set(clipPaths).size > 1;

    if (!opacityChanged && !transformChanged && !clipChanged) {
      failures.push({
        ruleId: 'N1-MOTION-FINAL-FRAME-FALSE-POSITIVE',
        selector,
        message: `Target "${selector}" stayed static across all checkpoints (final frame visible does not prove reveal executed).`
      });
    }

    if (endTarget.opacity < 0.9) {
      failures.push({
        ruleId: 'N1-MOTION-STUCK-HIDDEN',
        selector,
        message: `Target "${selector}" remained stuck hidden at final checkpoint (opacity=${endTarget.opacity}).`
      });
    }
  }

  return {
    passed: failures.length === 0,
    failures
  };
}

/**
 * Executa o funil completo N0 -> N1 -> N2 em modo Fail-Fast.
 *
 * @param {object} params
 * @param {'iteration'|'lock'|'release'} [params.stage='iteration']
 * @param {number} [params.attemptNumber=1]
 * @param {string} [params.builderActorId]
 * @param {string} [params.verifierActorId]
 * @param {object} params.n0Input - Entradas para runN0FastGate ({ html, css, ... })
 * @param {Function} [params.runN1ProbeFn] - Função assíncrona que retorna evidência do DeterministicCapturePool
 * @param {string[]} [params.requiredRevealSelectors]
 * @param {Function} [params.runN2VisualCriticFn] - Função assíncrona do crítico multimodal independente
 * @param {object} [params.n2Frames] - `{ frames: RgbaFrame[] }` ou `{ refFrame, candFrame, blurRadius }`
 */
async function runFailFastQualityFunnel({
  stage = 'iteration',
  attemptNumber = 1,
  builderActorId = 'builder-agent',
  verifierActorId = 'verifier-agent',
  n0Input = {},
  runN1ProbeFn = null,
  requiredRevealSelectors = [],
  runN2VisualCriticFn = null,
  n2Frames = null
}) {
  const startedAt = Date.now();

  // Governança de tentativas e segregação de ator antes de qualquer trabalho
  const guard = routeTaskExecution({
    taskType: stage === 'iteration' ? 'qa:n0_fast_gate' : 'qa:n2_visual_critic_sheet',
    attemptNumber,
    builderActorId,
    verifierActorId
  });
  if (!guard.allowed) {
    return {
      passed: false,
      status: guard.status,
      reason: guard.reason,
      shortCircuitedAt: 'GOVERNANCE_GUARD',
      totalDurationMs: Date.now() - startedAt
    };
  }

  // ===== ESTÁGIO N0 (Estático, <200ms, 0 Browser, 0 LLM) =====
  const n0Result = runN0FastGate(n0Input);
  if (!n0Result.passed) {
    return {
      passed: false,
      status: 'failed_n0',
      shortCircuitedAt: 'N0_FAST_STATIC',
      totalDurationMs: Date.now() - startedAt,
      stages: { n0: n0Result, n1: null, n2: null }
    };
  }

  // ===== ESTÁGIO N1 (Runtime Geométrico & Estados Intermediários) =====
  let n1Result = null;
  if (typeof runN1ProbeFn === 'function') {
    const n1Start = Date.now();
    const probe = await runN1ProbeFn();
    const n1Failures = [];

    if ((probe.consoleErrors || []).length > 0) {
      n1Failures.push({
        ruleId: 'N1-CONSOLE-001',
        message: `Console/Page errors detected: ${probe.consoleErrors.join(' | ')}`
      });
    }
    if ((probe.failedRequests || []).length > 0) {
      n1Failures.push({
        ruleId: 'N1-NETWORK-001',
        message: `Failed network requests: ${probe.failedRequests.map((r) => r.url).join(', ')}`
      });
    }
    const overflowStates = (probe.scrollStates || []).filter((s) => s.hasHorizontalOverflow);
    if (overflowStates.length > 0) {
      n1Failures.push({
        ruleId: 'N1-OVERFLOW-001',
        message: `Horizontal overflow detected at scroll progress: ${overflowStates.map((s) => s.progress).join(', ')}`
      });
    }

    const motionCheck = verifyMotionIntermediateStates(probe.timelineStates, requiredRevealSelectors);
    n1Failures.push(...motionCheck.failures);

    n1Result = {
      gate: 'N1_RUNTIME_DETERMINISTIC',
      passed: n1Failures.length === 0,
      durationMs: Date.now() - n1Start,
      structuralHash: probe.structuralHash || null,
      failures: n1Failures
    };

    if (!n1Result.passed) {
      return {
        passed: false,
        status: 'failed_n1',
        shortCircuitedAt: 'N1_RUNTIME_DETERMINISTIC',
        totalDurationMs: Date.now() - startedAt,
        stages: { n0: n0Result, n1: n1Result, n2: null }
      };
    }
  }

  // Em iteração diária, para aqui com feedback ultra-rápido (sem gastar VLM)
  if (stage === 'iteration') {
    return {
      passed: true,
      status: 'passed_iteration',
      shortCircuitedAt: null,
      totalDurationMs: Date.now() - startedAt,
      stages: { n0: n0Result, n1: n1Result, n2: null }
    };
  }

  // ===== ESTÁGIO N2 (Contact Sheet + Crítico Multimodal Independente no Lock/Release) =====
  const n2Start = Date.now();
  let visualArtifact = null;
  if (n2Frames?.refFrame && n2Frames?.candFrame) {
    visualArtifact = buildTriptychPng(n2Frames.refFrame, n2Frames.candFrame, {
      blurRadius: n2Frames.blurRadius ?? 0
    });
  } else if (Array.isArray(n2Frames?.frames) && n2Frames.frames.length > 0) {
    visualArtifact = buildContactSheetPng(n2Frames.frames, { columns: n2Frames.columns });
  }

  let criticVerdict = { approved: true, notes: 'No VLM critic callback provided; deterministic N0+N1 passed.' };
  if (typeof runN2VisualCriticFn === 'function') {
    criticVerdict = await runN2VisualCriticFn({
      verifierActorId,
      visualArtifact,
      n1Result
    });
  }

  const n2Result = {
    gate: 'N2_MULTIMODAL_CRITIC',
    passed: Boolean(criticVerdict?.approved),
    durationMs: Date.now() - n2Start,
    verifierActorId,
    mismatchRatio: visualArtifact?.mismatchRatio ?? null,
    contactSheetBytes: visualArtifact?.pngBuffer?.length ?? 0,
    verdict: criticVerdict
  };

  return {
    passed: n2Result.passed,
    status: n2Result.passed ? `certified_${stage}` : 'failed_n2',
    shortCircuitedAt: n2Result.passed ? null : 'N2_MULTIMODAL_CRITIC',
    totalDurationMs: Date.now() - startedAt,
    stages: { n0: n0Result, n1: n1Result, n2: n2Result }
  };
}

module.exports = {
  verifyMotionIntermediateStates,
  runFailFastQualityFunnel
};
