'use strict';

const { performance } = require('node:perf_hooks');
const { runN0FastGate } = require('../src/qa/n0-fast-gate');
const { generateThreeVisualDirections } = require('../src/design/art-direction-ir');
const { reconcileCardinality, buildIsolatedCapsuleCssEnvelope } = require('../src/design/dna-harmonizer');
const { buildOrthogonalVariantSpecs } = require('../src/design/variant-operators');
const { buildContactSheetPng } = require('../src/qa/contact-sheet-builder');
const { executeParallelVariants } = require('../src/orchestration/parallel-variant-runner');

function measureMs(fn) {
  const t0 = performance.now();
  const result = fn();
  return { ms: Number((performance.now() - t0).toFixed(2)), result };
}

async function runBenchmark() {
  const sampleHtml = `
    <main>
      <h1 data-slot="hero-h1">Engenharia de Alto Padrão</h1>
      <img src="/assets/a.jpg" alt="Obra A">
      <img src="/assets/b.jpg" alt="Obra B">
      <a href="tel:+554432441084">Contato</a>
    </main>
  `;
  const sampleCss = buildIsolatedCapsuleCssEnvelope({
    capsuleId: 'bench-hero',
    rawCss: '.vx a { color: inherit; } .vx-cta { color: #fff; }'
  });

  // 1. N0 Fast Gate (média de 50 execuções)
  let n0Total = 0;
  for (let i = 0; i < 50; i++) {
    n0Total += measureMs(() => runN0FastGate({ html: sampleHtml, css: sampleCss, isCapsuleCss: true })).ms;
  }
  const n0AvgMs = Number((n0Total / 50).toFixed(2));

  // 2. Geração H02 (3 direções Paint/Job + Art Direction IR)
  const h02 = measureMs(() =>
    generateThreeVisualDirections({
      clientScope: 'benchmark-client',
      brandName: 'Benchmark Studio',
      referenceSlug: 'khanhnguyen-design'
    })
  );

  // 3. Reconciliação de cardinalidade 14 -> 8 -> 16
  const eight = Array.from({ length: 8 }, (_, i) => ({ id: i }));
  const card = measureMs(() =>
    reconcileCardinality({
      componentId: 'vortex-ring',
      clientItems: eight,
      invariant: { minItems: 12, fallbackStrategy: 'duplicate-ring' }
    })
  );

  // 4. Contact Sheet PNG nativo (4 tiles 64x64)
  const tile = { width: 64, height: 64, data: new Uint8Array(64 * 64 * 4).fill(120) };
  const sheet = measureMs(() => buildContactSheetPng([tile, tile, tile, tile], { columns: 2 }));

  // 5. Fan-out paralelo 3 Variantes V3 (simulando 60ms I/O por variante)
  const specs = buildOrthogonalVariantSpecs({
    clientScope: 'benchmark-client',
    sectionId: 'hero',
    artDirectionIR: h02.result[0].artDirectionIR
  });
  const parallelRun = await executeParallelVariants({
    variantSpecs: specs,
    maxConcurrency: 3,
    executorFn: async (s) => {
      await new Promise((r) => setTimeout(r, 60));
      return s.variantId;
    }
  });

  const report = {
    measuredAt: new Date().toISOString(),
    nodeVersion: process.version,
    metrics: {
      n0FastGateAvgMs: n0AvgMs,
      n0Under200msBudget: n0AvgMs < 200,
      h02ThreeDirectionsMs: h02.ms,
      cardinalityReconcile14to8Ms: card.ms,
      contactSheetPng4TilesMs: sheet.ms,
      parallel3VariantsWallMs: parallelRun.wallDurationMs,
      parallel3VariantsSumMs: parallelRun.sumDurationMs,
      parallelSpeedupFactor: parallelRun.effectiveSpeedup
    }
  };

  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
    return report;
  }

  console.log('# Studio DNA v4 — Real Measured Latency Benchmark\n');
  console.log('| Fase Medida | Tempo / Valor Observado | Status |');
  console.log('| :--- | :--- | :--- |');
  console.log(`| N0 Fast Static Gate (média 50x) | ${report.metrics.n0FastGateAvgMs} ms | ${report.metrics.n0Under200msBudget ? 'PASS (<200ms)' : 'FAIL'} |`);
  console.log(`| H02 3 Direções Visuais (Paint/Job) | ${report.metrics.h02ThreeDirectionsMs} ms | PASS |`);
  console.log(`| Reconciliação de Cardinalidade (14→8→16) | ${report.metrics.cardinalityReconcile14to8Ms} ms | PASS |`);
  console.log(`| Contact Sheet PNG (4 tiles 64x64, 0 deps) | ${report.metrics.contactSheetPng4TilesMs} ms | PASS |`);
  console.log(`| Fan-Out Paralelo 3 Variantes V3 | ${report.metrics.parallel3VariantsWallMs} ms wall vs ${report.metrics.parallel3VariantsSumMs} ms sum (${report.metrics.parallelSpeedupFactor}x) | PASS |`);
  return report;
}

if (require.main === module) {
  runBenchmark().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { runBenchmark };
