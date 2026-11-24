'use strict';

const crypto = require('node:crypto');

/**
 * Script inpage para capturar programas WebGL 1/2, shaders, uniforms e draw passes
 * com overhead mínimo (seguro para hardware modesto).
 */
function buildInpageGpuTracerScript() {
  return `(() => {
    if (window.__DNA_GPU_TRACER__) return;

    const state = {
      contexts: [],
      shaders: [],
      uniformSamples: {},
      drawCallsTotal: 0,
      canvas2dOps: 0
    };

    const origGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, attrs) {
      const ctx = origGetContext.call(this, type, attrs);
      if (!ctx) return ctx;

      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') {
        state.contexts.push({
          type,
          width: this.width,
          height: this.height,
          alpha: Boolean(attrs?.alpha ?? true),
          antialias: Boolean(attrs?.antialias ?? true)
        });

        const uniformNames = new WeakMap();
        const origShaderSource = ctx.shaderSource.bind(ctx);
        ctx.shaderSource = (shader, src) => {
          state.shaders.push({
            stage: ctx.getShaderParameter(shader, ctx.SHADER_TYPE) === ctx.VERTEX_SHADER ? 'vertex' : 'fragment',
            source: String(src || '')
          });
          return origShaderSource(shader, src);
        };

        const origGetUniformLocation = ctx.getUniformLocation.bind(ctx);
        ctx.getUniformLocation = (program, name) => {
          const loc = origGetUniformLocation(program, name);
          if (loc) uniformNames.set(loc, String(name));
          return loc;
        };

        const recordUniform = (loc, val) => {
          const name = uniformNames.get(loc);
          if (!name) return;
          const t = typeof window.__DNA_CLOCK__?.now === 'function' ? window.__DNA_CLOCK__.now() : performance.now();
          if (!state.uniformSamples[name]) state.uniformSamples[name] = [];
          if (state.uniformSamples[name].length < 240) {
            state.uniformSamples[name].push({ t: Math.round(t), v: Number(val) });
          }
        };

        const origUniform1f = ctx.uniform1f.bind(ctx);
        ctx.uniform1f = (loc, v) => {
          recordUniform(loc, v);
          return origUniform1f(loc, v);
        };

        const origDrawArrays = ctx.drawArrays.bind(ctx);
        ctx.drawArrays = (...args) => {
          state.drawCallsTotal++;
          return origDrawArrays(...args);
        };

        const origDrawElements = ctx.drawElements.bind(ctx);
        ctx.drawElements = (...args) => {
          state.drawCallsTotal++;
          return origDrawElements(...args);
        };
      } else if (type === '2d') {
        state.contexts.push({ type: '2d', width: this.width, height: this.height });
      }

      return ctx;
    };

    window.__DNA_GPU_TRACER__ = {
      snapshot: () => ({
        contexts: state.contexts,
        shaders: state.shaders,
        uniformSamples: state.uniformSamples,
        drawCallsTotal: state.drawCallsTotal,
        sceneGraphHints: {
          hasThreeJs: Boolean(window.THREE || window.__THREE__),
          hasPixi: Boolean(window.PIXI),
          hasBabylon: Boolean(window.BABYLON)
        }
      })
    };
  })();`;
}

/**
 * Classifica a série temporal de um uniform em 5 regimes canônicos (inspirado no reanimate):
 * constant | clock | transition | there-and-back | oscillation | steps
 */
function classifyUniformChannel(samples) {
  if (!Array.isArray(samples) || samples.length < 2) {
    return { kind: 'constant', min: samples?.[0]?.v ?? 0, max: samples?.[0]?.v ?? 0, sampleCount: samples?.length || 0 };
  }

  const values = samples.map((s) => s.v).filter(Number.isFinite);
  if (values.length < 2) return { kind: 'constant', min: 0, max: 0, sampleCount: values.length };

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;
  if (span < 1e-5) {
    return { kind: 'constant', min, max, sampleCount: values.length };
  }

  let dirChanges = 0;
  let lastDir = 0;
  let discreteJumps = 0;
  let monoUp = true;
  let monoDown = true;

  for (let i = 1; i < values.length; i++) {
    const d = values[i] - values[i - 1];
    if (Math.abs(d) > 1e-5) {
      const dir = d > 0 ? 1 : -1;
      if (dir < 0) monoUp = false;
      if (dir > 0) monoDown = false;
      if (lastDir !== 0 && dir !== lastDir) dirChanges++;
      lastDir = dir;
      if (Math.abs(d) > span * 0.35) discreteJumps++;
    }
  }

  const startVal = values[0];
  const endVal = values[values.length - 1];
  const returnedToStart = Math.abs(endVal - startVal) <= span * 0.12;

  let kind = 'transition';
  if (discreteJumps >= 2 && discreteJumps <= values.length * 0.4) {
    kind = 'steps';
  } else if (monoUp || monoDown) {
    // Verifica se cresce linearmente com o tempo (regime clock)
    const first = samples[0];
    const mid = samples[Math.floor(samples.length / 2)];
    const last = samples[samples.length - 1];
    const dt1 = Math.max(1, mid.t - first.t);
    const dt2 = Math.max(1, last.t - mid.t);
    const slope1 = (mid.v - first.v) / dt1;
    const slope2 = (last.v - mid.v) / dt2;
    const slopeRatio = Math.abs(slope1) > 1e-7 ? Math.abs(slope2 / slope1) : 1;
    kind = slopeRatio > 0.82 && slopeRatio < 1.18 ? 'clock' : 'transition';
  } else if (dirChanges === 1 && returnedToStart) {
    kind = 'there-and-back';
  } else if (dirChanges >= 2) {
    kind = 'oscillation';
  }

  return {
    kind,
    min: Number(min.toFixed(4)),
    max: Number(max.toFixed(4)),
    start: Number(startVal.toFixed(4)),
    end: Number(endVal.toFixed(4)),
    durationMs: samples[samples.length - 1].t - samples[0].t,
    sampleCount: values.length
  };
}

/**
 * Processa o snapshot bruto do tracer e gera artefato estruturado + `gl/summary.md` (L1).
 */
function analyzeGpuSnapshot(snapshot) {
  const safe = snapshot || { contexts: [], shaders: [], uniformSamples: {}, drawCallsTotal: 0, sceneGraphHints: {} };
  const dedupShaders = [];
  const seenHashes = new Set();

  for (const sh of safe.shaders || []) {
    const hash = crypto.createHash('sha256').update(sh.source || '', 'utf8').digest('hex').slice(0, 12);
    if (!seenHashes.has(hash)) {
      seenHashes.add(hash);
      dedupShaders.push({ stage: sh.stage, hash, bytes: Buffer.byteLength(sh.source || '', 'utf8'), source: sh.source });
    }
  }

  const channels = {};
  const constants = {};
  for (const [name, samples] of Object.entries(safe.uniformSamples || {})) {
    const classified = classifyUniformChannel(samples);
    if (classified.kind === 'constant') {
      constants[name] = classified.min;
    } else {
      channels[name] = classified;
    }
  }

  const lines = [
    '# GPU & Scene Graph Summary (L1)',
    `- Contexts: ${(safe.contexts || []).map((c) => `${c.type}(${c.width}x${c.height})`).join(', ') || 'none'}`,
    `- Draw Calls Observed: ${safe.drawCallsTotal || 0}`,
    `- Unique Shaders: ${dedupShaders.length} (${dedupShaders.map((s) => `${s.stage}#${s.hash}`).join(', ') || 'none'})`,
    `- Scene Graph Hints: ${Object.entries(safe.sceneGraphHints || {}).filter(([, v]) => v).map(([k]) => k).join(', ') || 'raw-webgl'}`,
    '',
    '## Animated Uniform Channels',
    '| Uniform | Regime | Start -> End | Range [min, max] | Duration |',
    '| :--- | :--- | :--- | :--- | :--- |'
  ];

  const channelEntries = Object.entries(channels);
  if (channelEntries.length === 0) {
    lines.push('| *(none)* | — | — | — | — |');
  } else {
    for (const [name, c] of channelEntries) {
      lines.push(`| \`${name}\` | \`${c.kind}\` | ${c.start} -> ${c.end} | [${c.min}, ${c.max}] | ${c.durationMs}ms |`);
    }
  }

  if (Object.keys(constants).length > 0) {
    lines.push('', '## Constant Uniforms');
    for (const [k, v] of Object.entries(constants)) {
      lines.push(`- \`${k}\`: ${v}`);
    }
  }

  return {
    contexts: safe.contexts || [],
    shaders: dedupShaders,
    channels,
    constants,
    drawCallsTotal: safe.drawCallsTotal || 0,
    sceneGraphHints: safe.sceneGraphHints || {},
    summaryMarkdown: lines.join('\n')
  };
}

module.exports = {
  buildInpageGpuTracerScript,
  classifyUniformChannel,
  analyzeGpuSnapshot
};
