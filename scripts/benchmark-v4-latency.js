'use strict';

const { performance } = require('node:perf_hooks');
const { runN0FastGate } = require('../src/qa/n0-fast-gate');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');
const { reconcileCardinality, buildIsolatedCapsuleCssEnvelope } = require('../src/design/dna-harmonizer');
const { buildContactSheetPng } = require('../src/qa/contact-sheet-builder');

function measureMs(fn) {
  const t0 = performance.now();
  const result = fn();
  return { ms: Number((performance.now() - t0).toFixed(2)), result };
}

// Expectations are authored independently of the selector implementation.
async function measureSections(samples) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dna-benchmark-'));
  const client = new Client({ name: 'section-benchmark', version: '1.0.0' });
  const transport = new StdioClientTransport({ command: process.execPath,
    args: [require.resolve('../src/mcp-server')], cwd: root, env: { STUDIO_DNA_WORKSPACE: root } });
  const dir = path.join(root, 'clientes', 'bench', 'site');
  const target = '<aside data-slot-bind="title" style="color:var(--ink)">Título único</aside>';
  const large = '<p>0123456789abc</p>'.repeat(10000);
  const cases = [
    ['nested', '<section><div>' + target + '</div></section>', 'section > div > aside', 'ok'],
    ['pin-wrapper', '<div class="pin-spacer"><main>' + target + '</main></div>', '.pin-spacer main aside', 'ok'],
    ['large-neighbor', large + target, 'aside', 'ok'],
    ['same-class', '<div class="copy"></div><aside class="copy"></aside>', '.copy', 'SECTION_AMBIGUOUS'],
    ['explicit-index', '<main><aside>UNRELATED</aside>' + target + '</main>', 'main aside:nth-of-type(2)', 'ok'],
    ['markup', target, '<aside>invented</aside>', 'SECTION_SELECTOR_INVALID'],
    ['missing-id', target, '#missing', 'SECTION_NOT_FOUND'],
    ['missing-class', target, '.missing', 'SECTION_NOT_FOUND'],
    ['duplicate-id', '<div id="d"></div><div id="d"></div>', '#d', 'SECTION_AMBIGUOUS'],
    ['malformed', target, '[', 'SECTION_SELECTOR_INVALID'],
    ['large-target', '<main>' + large + '</main>', 'main', 'CONTEXT_BUDGET_EXCEEDED'],
    ['utf8', '<main>' + '界'.repeat(2100) + '</main>', 'main', 'CONTEXT_BUDGET_EXCEEDED'],
    ['json-escaping', '<main>' + '"'.repeat(2000) + '</main>', 'main', 'CONTEXT_BUDGET_EXCEEDED'],
    ['large-intent', target, 'aside', 'CONTEXT_BUDGET_EXCEEDED', { taskIntent: 'a'.repeat(4000) }],
    ['slots', '<main>' + '<b data-slot="x">a</b>'.repeat(100) + '</main>', 'main', 'CONTEXT_BUDGET_EXCEEDED']
  ];
  try {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, '..', 'brand-spec.json'), JSON.stringify({ invariants: { P0: ['--ink'] } }));
    const start = performance.now();
    await client.connect(transport);
    const startupMs = performance.now() - start;
    const scenarios = [];
    for (const [id, body, selector, expected, extra] of cases) {
      const html = '<style>:root{--ink:#abc}</style><section>UNRELATED</section>' + body;
      fs.writeFileSync(path.join(dir, 'index.html'), html);
      const times = [];
      let passed = 0, maxBytes = 0;
      const outcomes = {};
      for (let i = 0; i < samples; i++) {
        const before = performance.now();
        let reply, value;
        try {
          reply = await client.callTool({ name: 'prune_context_for_task',
            arguments: { clientSlug: 'bench', targetSectionSelector: selector, ...extra } });
        } catch (err) {
          const code = 'rpc-error-' + (err.code ?? 'unknown');
          outcomes[code] = (outcomes[code] || 0) + 1;
          continue;
        } finally {
          times.push(performance.now() - before);
        }
        const serialized = JSON.stringify(reply);
        const bytes = Buffer.byteLength(serialized);
        maxBytes = Math.max(maxBytes, bytes);
        try { value = JSON.parse(reply.content[0].text); }
        catch { outcomes.invalidJson = (outcomes.invalidJson || 0) + 1; continue; }
        const outcome = reply.isError ? value.code : 'ok';
        outcomes[outcome] = (outcomes[outcome] || 0) + 1;
        const correct = expected === 'ok'
          ? value.prunedHtml?.includes(target) && !value.prunedHtml.includes('UNRELATED') &&
            value.slots?.length === 1 && value.slots[0].slotId === 'title' &&
            value.p0Tokens?.includes('--ink') && value.consumedVariables?.['--ink'] === '#abc'
          : !value.prunedHtml && !serialized.includes('UNRELATED') &&
            (expected !== 'CONTEXT_BUDGET_EXCEEDED' || (value.requiredBytes >= 6144 && value.p0Count === 1));
        if (outcome === expected && bytes < 6144 && correct) passed++;
      }
      times.sort((a, b) => a - b);
      const percentile = q => Number(times[Math.ceil(samples * q) - 1].toFixed(2));
      scenarios.push({ id, expected, outcomes, samples, passed, inputBytes: Buffer.byteLength(html), maxBytes,
        p50Ms: percentile(.5), p95Ms: percentile(.95) });
    }
    return { startupMs: Number(startupMs.toFixed(2)), scenarios };
  } finally {
    try { await client.close(); } finally { fs.rmSync(root, { recursive: true, force: true }); }
  }
}

async function runBenchmark({ samples = 20 } = {}) {
  if (!Number.isInteger(samples) || samples < 1) throw new Error('Invalid sample count');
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
  let n0Total = 0, n0Passed = 0;
  for (let i = 0; i < 50; i++) {
    const sample = measureMs(() => runN0FastGate({ html: sampleHtml, css: sampleCss, isCapsuleCss: true }));
    n0Total += sample.ms;
    if (sample.result.passed) n0Passed++;
  }
  const n0AvgMs = Number((n0Total / 50).toFixed(2));

  // Reconciliação de cardinalidade 8 -> 16
  const eight = Array.from({ length: 8 }, (_, i) => ({ id: i }));
  const card = measureMs(() =>
    reconcileCardinality({
      componentId: 'vortex-ring',
      clientItems: eight,
      invariant: { minItems: 12, fallbackStrategy: 'duplicate-ring' }
    })
  );

  // Contact Sheet PNG nativo (4 tiles 64x64)
  const tile = { width: 64, height: 64, data: new Uint8Array(64 * 64 * 4).fill(120) };
  const sheet = measureMs(() => buildContactSheetPng([tile, tile, tile, tile], { columns: 2 }));

  const { startupMs, scenarios } = await measureSections(samples);
  const validPng = sheet.result.pngBuffer.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
  const passed = n0Passed === 50 && n0AvgMs < 200 && card.result.renderCount === 16 && validPng &&
    scenarios.every(row => row.passed === samples);
  return {
    schemaVersion: 2, status: passed ? 'pass' : 'fail', scenarios,
    measuredAt: new Date().toISOString(),
    nodeVersion: process.version,
    platform: process.platform, arch: process.arch,
    transport: 'stdio', tool: 'prune_context_for_task', maxResultBytes: 6143,
    metrics: {
      n0FastGateAvgMs: n0AvgMs,
      n0Under200msBudget: n0AvgMs < 200,
      n0Passed, startupMs, validPng, renderCount: card.result.renderCount,
      cardinalityReconcile8to16Ms: card.ms,
      contactSheetPng4TilesMs: sheet.ms,
    }
  };

}

if (require.main === module) {
  runBenchmark().then(report => {
    if (process.argv.includes('--json')) console.log(JSON.stringify(report, null, 2));
    else {
      console.log(report.status, report.metrics);
      console.table(report.scenarios.map(({ outcomes, ...row }) => row));
    }
    if (report.status !== 'pass') process.exitCode = 1;
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { runBenchmark };
