'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const {
  routeTaskExecution,
  buildCacheablePromptEnvelope,
  DecisionCalibrationLedger
} = require('../src/execution/tier-latency-router');
const {
  assertDisjointWritePaths,
  executeParallelVariants,
  SectionPrefetchQueue
} = require('../src/orchestration/parallel-variant-runner');
const {
  verifyMotionIntermediateStates,
  runFailFastQualityFunnel
} = require('../src/qa/fail-fast-qa-orchestrator');
const {
  isSafeProxyTargetUrl,
  createV4WorkbenchApiHandler
} = require('../src/server/routes/v4-workbench-api');
const { compileArtDirectionIR } = require('../src/design/art-direction-ir');
const { buildOrthogonalVariantSpecs } = require('../src/design/variant-operators');

test('Wave3: 4-tier latency router enforces security invariants, auto-escalation and cacheable prefix', () => {
  const n0 = routeTaskExecution({ taskType: 'qa:n0_fast_gate' });
  assert.equal(n0.allowed, true);
  assert.equal(n0.tier.id, 'TIER_0_DETERMINISTIC');
  assert.equal(n0.executionMode, 'local-sync');

  const t1a = routeTaskExecution({ taskType: 'workbench:suggest_board_row' });
  assert.equal(t1a.tier.id, 'TIER_1A_FAST_DECISION');
  assert.equal(t1a.tier.canMutateFiles, false);
  assert.equal(t1a.tier.canApproveGate, false);

  const t1b = routeTaskExecution({ taskType: 'section:synthesize_variant_v3', attemptNumber: 1 });
  assert.equal(t1b.tier.id, 'TIER_1B_FAST_DIFFUSION_EDIT');

  // 3ª tentativa ou WebGL inédito escalona automaticamente para Tier 2
  const escalated = routeTaskExecution({ taskType: 'section:synthesize_variant_v3', attemptNumber: 3 });
  assert.equal(escalated.tier.id, 'TIER_2_FRONTIER_ARCHITECT');

  // 4ª tentativa é bloqueada para revisão humana
  const blocked4 = routeTaskExecution({ taskType: 'section:micro_repair_n0_n1', attemptNumber: 4 });
  assert.equal(blocked4.allowed, false);
  assert.equal(blocked4.status, 'human_review_required');

  // Segregação builder != verifier
  const collision = routeTaskExecution({
    taskType: 'qa:n2_visual_critic_sheet',
    builderActorId: 'agent-1',
    verifierActorId: 'agent-1'
  });
  assert.equal(collision.allowed, false);
  assert.equal(collision.reason, 'VERIFIER_NOT_INDEPENDENT');

  // Prefixo cacheável estável entre seções diferentes
  const ir = compileArtDirectionIR({ clientScope: 'demo', referenceSlug: 'ref-a' });
  const envA = buildCacheablePromptEnvelope({ artDirectionIR: ir, jobTokens: { a: '1' }, sectionDeltaL1: { sectionId: 'hero' } });
  const envB = buildCacheablePromptEnvelope({ artDirectionIR: ir, jobTokens: { a: '1' }, sectionDeltaL1: { sectionId: 'footer' } });
  assert.equal(envA.cacheKey, envB.cacheKey);
  assert.notEqual(envA.dynamicSuffixJson, envB.dynamicSuffixJson);
});

test('Wave3: DecisionCalibrationLedger records append-only outcomes and computes escalation threshold', () => {
  const tmpLedger = path.join(os.tmpdir(), `dna-cal-w3-${Date.now()}.jsonl`);
  try {
    const ledger = new DecisionCalibrationLedger(tmpLedger);
    for (let i = 0; i < 5; i++) {
      ledger.recordOutcome({
        decisionId: `d-${i}`,
        taskType: 'workbench:suggest_board_row',
        predictedLabel: 'Hero',
        confidenceRaw: 0.9,
        observedOutcome: 'Hero',
        matched: true
      });
    }
    const summary = ledger.summarize('workbench:suggest_board_row');
    assert.equal(summary.total, 5);
    assert.equal(summary.accuracy, 1);
    assert.equal(summary.requiresHumanEscalation, false);
  } finally {
    if (fs.existsSync(tmpLedger)) fs.unlinkSync(tmpLedger);
  }
});

test('Wave3: parallel variant runner blocks write-lock collision and speeds up disjoint variants', async () => {
  assert.throws(() => {
    assertDisjointWritePaths([
      { variantId: 'a', writePath: 'clientes/x/variants/hero' },
      { variantId: 'b', writePath: 'clientes/x/variants/hero/sub' }
    ]);
  }, /WRITE_LOCK_COLLISION/);

  const ir = compileArtDirectionIR({ clientScope: 'jean-pacheco', referenceSlug: 'ref-eng' });
  const specs = buildOrthogonalVariantSpecs({ clientScope: 'jean-pacheco', sectionId: 'hero', artDirectionIR: ir });

  const run = await executeParallelVariants({
    variantSpecs: specs,
    maxConcurrency: 3,
    executorFn: async (spec) => {
      await new Promise((r) => setTimeout(r, 45));
      return { generated: spec.variantId };
    }
  });
  assert.equal(run.allSucceeded, true);
  assert.equal(run.variants.length, 3);
  assert.ok(run.effectiveSpeedup >= 1.5, `Expected parallel speedup >= 1.5, got ${run.effectiveSpeedup}`);

  // Prefetch queue
  const queue = new SectionPrefetchQueue();
  let calls = 0;
  await queue.prefetch('sec-2', async () => {
    calls++;
    return { ready: true };
  });
  assert.equal(queue.consume('sec-2').data.ready, true);
  assert.equal(calls, 1);
});

test('Wave3: fail-fast QA short-circuits on N0 and catches final-frame false positive in N1', async () => {
  let n1Called = false;
  const fastFail = await runFailFastQualityFunnel({
    stage: 'iteration',
    n0Input: { html: '<a href="about:invalid#zCSafez">Link quebrado</a>' },
    runN1ProbeFn: async () => {
      n1Called = true;
      return {};
    }
  });
  assert.equal(fastFail.passed, false);
  assert.equal(fastFail.shortCircuitedAt, 'N0_FAST_STATIC');
  assert.equal(n1Called, false);

  // Reveal removido: elemento já nasce opacity:1 no t=0 e não muda nos checkpoints intermediários
  const staticFakeReveal = verifyMotionIntermediateStates(
    [
      { virtualTimeMs: 0, targets: [{ selector: 'h1', found: true, opacity: 1, transform: 'none', clipPath: 'none' }] },
      { virtualTimeMs: 250, targets: [{ selector: 'h1', found: true, opacity: 1, transform: 'none', clipPath: 'none' }] },
      { virtualTimeMs: 600, targets: [{ selector: 'h1', found: true, opacity: 1, transform: 'none', clipPath: 'none' }] }
    ],
    ['h1']
  );
  assert.equal(staticFakeReveal.passed, false);
  assert.equal(staticFakeReveal.failures[0].ruleId, 'N1-MOTION-FINAL-FRAME-FALSE-POSITIVE');

  // Reveal verdadeiro passando N0 + N1 + N2 (com atores segregados)
  const validPass = await runFailFastQualityFunnel({
    stage: 'lock',
    builderActorId: 'builder-v3',
    verifierActorId: 'verifier-v3',
    n0Input: { html: '<main><h1>Engenharia Estrutural</h1><a href="tel:+554432441084">Ligar</a></main>' },
    requiredRevealSelectors: ['h1'],
    runN1ProbeFn: async () => ({
      consoleErrors: [],
      failedRequests: [],
      scrollStates: [{ progress: 0, hasHorizontalOverflow: false }],
      timelineStates: [
        { virtualTimeMs: 0, targets: [{ selector: 'h1', found: true, opacity: 0, transform: 'matrix(1,0,0,1,0,24)', clipPath: 'none' }] },
        { virtualTimeMs: 250, targets: [{ selector: 'h1', found: true, opacity: 0.55, transform: 'matrix(1,0,0,1,0,10)', clipPath: 'none' }] },
        { virtualTimeMs: 600, targets: [{ selector: 'h1', found: true, opacity: 1, transform: 'none', clipPath: 'none' }] }
      ]
    }),
    runN2VisualCriticFn: async ({ verifierActorId }) => ({ approved: true, reviewer: verifierActorId })
  });
  assert.equal(validPass.passed, true);
  assert.equal(validPass.status, 'certified_lock');
});

test('Wave3: V4 Workbench HTTP API handles intake, H02 directions, lock manifest and SSRF guard', async () => {
  assert.equal(isSafeProxyTargetUrl('http://127.0.0.1:4000/').ok, false);
  assert.equal(isSafeProxyTargetUrl('file:///etc/passwd').ok, false);
  assert.equal(isSafeProxyTargetUrl('https://example.com/').ok, true);

  const tmpWorkspace = fs.mkdtempSync(path.join(os.tmpdir(), 'dna-w3-api-'));
  const handler = createV4WorkbenchApiHandler({
    workspaceRoot: tmpWorkspace,
    fetchImpl: async () => ({
      status: 200,
      headers: new Map([['content-type', 'text/html; charset=utf-8']]),
      text: async () => '<html><head><title>Ref</title></head><body><h1>Hero</h1></body></html>'
    })
  });

  const server = http.createServer(async (req, res) => {
    const handled = await handler(req, res);
    if (!handled) {
      res.writeHead(404);
      res.end();
    }
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    // 1. H02 directions
    const dirRes = await fetch(`${baseUrl}/api/v4/direction/propose`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clientScope: 'jean-pacheco', referenceSlug: 'khanhnguyen-design' })
    });
    assert.equal(dirRes.status, 200);
    const dirJson = await dirRes.json();
    assert.equal(dirJson.directions.length, 3);

    // 2. Capsule Lock rejeita HTML com about:invalid
    const badLock = await fetch(`${baseUrl}/api/v4/section/lock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientScope: 'jean-pacheco',
        sectionId: 'footer',
        html: '<a href="about:invalid#zCSafez">Tel</a>',
        isCapsuleCss: false
      })
    });
    assert.equal(badLock.status, 422);

    // 3. Capsule Lock aprova e grava build-manifest.json com SHA-256
    const goodLock = await fetch(`${baseUrl}/api/v4/section/lock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientScope: 'jean-pacheco',
        sectionId: 'hero',
        variantId: 'hero--variant-b-editorial',
        html: '<section><h1>Engenharia Civil</h1></section>',
        css: '@layer base, shell, capsules, overrides; @layer capsules { @scope ([data-dna-capsule="hero"]) { :scope { color: inherit; } } }'
      })
    });
    assert.equal(goodLock.status, 200);
    const lockJson = await goodLock.json();
    assert.equal(lockJson.locked, true);
    assert.equal(lockJson.artifactHash.length, 64);
    assert.equal(fs.existsSync(lockJson.manifestPath), true);

    // 4. Proxy bloqueia SSRF e injeta Highlight Box em URL externa válida
    const ssrfRes = await fetch(`${baseUrl}/api/v4/reference-proxy?url=${encodeURIComponent('http://127.0.0.1:8400/')}`);
    assert.equal(ssrfRes.status, 403);

    const okProxy = await fetch(`${baseUrl}/api/v4/reference-proxy?url=${encodeURIComponent('https://example.com/demo')}`);
    assert.equal(okProxy.status, 200);
    const proxiedHtml = await okProxy.text();
    assert.ok(proxiedHtml.includes('data-dna-highlight-overlay="true"'));
    assert.ok(proxiedHtml.includes('<base href="https://example.com/demo">'));
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tmpWorkspace, { recursive: true, force: true });
  }
});
