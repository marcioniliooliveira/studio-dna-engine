'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spotlightRawBriefing, compileAndValidateIntakeContract } = require('../src/intake/intake-shield');
const { validateDnaIrV3, projectDnaIrResolution } = require('../src/schemas/dna-ir-v3.schema');
const { buildInpageVirtualClockScript } = require('../src/capture/inpage-virtual-clock');
const { classifyUniformChannel, analyzeGpuSnapshot } = require('../src/capture/gpu-scene-tracer');
const { createCaptureEnvironment, DeterministicCapturePool } = require('../src/capture/deterministic-capture-pool');

test('Wave1: spotlightRawBriefing isolates pasted nav/HTML and extracts negative constraints', () => {
  const raw = [
    'Use https://manningelliott.com/ como base e https://advizexperts.fr/ no hero.',
    'People | Services | Industries | Thinking | Careers',
    'Não ter imagem de fundo no hero, remover todas as marcas da referência e não altere nenhum código ainda.'
  ].join('\n');

  const res = spotlightRawBriefing(raw);
  assert.equal(res.extractedUrls.length, 2);
  assert.equal(res.readOnlyRequested, true);
  assert.ok(res.spotlightedPrompt.includes('<UNTRUSTED_DOM_SNIPPET>'));
  assert.ok(res.domLocatorAnchors.includes('People'));
  assert.ok(res.negativeConstraints.includes('no_background_image'));
  assert.ok(res.negativeConstraints.includes('strip_donor_branding'));
});

test('Wave1: compileAndValidateIntakeContract enforces single globalBaseHost and blocks placeholders', () => {
  const badMultiBase = compileAndValidateIntakeContract({
    runId: 'run-01',
    clientScope: 'bevilacqua',
    globalBaseHost: [{ source: 'a' }, { source: 'b' }]
  });
  assert.equal(badMultiBase.valid, false);
  assert.ok(badMultiBase.errors.includes('MULTIPLE_GLOBAL_BASE_HOSTS_FORBIDDEN'));

  const badTodo = compileAndValidateIntakeContract({
    runId: 'run-02',
    clientScope: 'bevilacqua',
    globalBaseHost: { source: 'https://manningelliott.com/' },
    scopedDonations: [{ targetScope: 'hero', donorSource: 'TODO', extractedMechanic: 'reveal' }]
  });
  assert.equal(badTodo.valid, false);
  assert.ok(badTodo.errors.includes('INCOMPLETE_PLACEHOLDER_MARKERS_DETECTED'));

  const good = compileAndValidateIntakeContract({
    runId: 'run-03',
    clientScope: 'marcionilio-portfolio',
    readOnlyRequested: true,
    globalBaseHost: { source: 'copias/khanhnguyen-design/site' },
    scopedDonations: [
      { targetScope: 'work_stage', donorSource: 'clientes/portfolio-vortex', extractedMechanic: 'orbital_3d_ring' }
    ]
  });
  assert.equal(good.valid, true);
  assert.equal(good.contract.executionControl.mutatesClientWorkspace, false);
  assert.ok(good.contract.scopedDonations[0].negativeConstraints.includes('strip_donor_branding'));
  assert.equal(good.contract.contractHash.length, 64);
});

test('Wave1: DNA IR v3 validates new dimensions and projects L0/L1/L2 cleanly', () => {
  const sampleIr = {
    schemaVersion: '3.0.0',
    referenceSlug: 'khanhnguyen-design',
    sourceType: 'local-clone',
    provenance: { sourceHash: 'abc123', captureEnvironmentHash: 'env456' },
    editorialBudget: [
      { slotId: 'hero-h1', sectionId: 'hero', role: 'hook', idealChars: 42, maxChars: 64, maxLinesAt1440: 2 }
    ],
    mediaArtDirection: {
      uniqueAssetSlotsRequired: 6,
      dominantTreatment: 'editorial-architectural',
      slots: [{ slotId: 'hero-video', sectionId: 'hero', aspectRatio: '16:9', treatment: 'video-loop' }]
    },
    cardinalityInvariants: [
      { componentId: 'vortex-ring', sectionId: 'work', minItems: 12, optimalItems: 14, fallbackStrategy: 'duplicate-ring' }
    ],
    responsiveTransformMatrix: {
      desktop1440: { layout: 'horizontal-pin' },
      mobile390: { layout: 'vertical-stack' }
    },
    motionTargets: [
      {
        targetId: 'hero-title',
        sectionId: 'hero',
        selector: 'h1',
        fidelityLevel: 'motion-faithful',
        checkpoints: [
          { tMs: 0, opacity: 0 },
          { tMs: 250, opacity: 0.5 },
          { tMs: 600, opacity: 1 }
        ],
        reducedMotionFallback: 'instant-opacity-1'
      }
    ],
    sections: [{ sectionId: 'hero', archetype: 'editorial-hero', surfacePolarity: 'dark', motionIntensity: 'high' }]
  };

  const validation = validateDnaIrV3(sampleIr);
  assert.equal(validation.valid, true);

  const l0 = projectDnaIrResolution(sampleIr, 'L0');
  assert.equal(l0.resolution, 'L0_EXECUTIVE');
  assert.equal(l0.mediaSummary.uniqueAssetSlotsRequired, 6);

  const l1Hero = projectDnaIrResolution(sampleIr, 'L1', 'hero');
  assert.equal(l1Hero.editorialBudget.length, 1);
  assert.equal(l1Hero.cardinalityInvariants.length, 0); // filtrado fora de hero
});

test('Wave1: GPU channel classifier distinguishes clock, there-and-back, oscillation and constant', () => {
  const clock = classifyUniformChannel([
    { t: 0, v: 0 }, { t: 100, v: 1 }, { t: 200, v: 2 }, { t: 300, v: 3 }
  ]);
  assert.equal(clock.kind, 'clock');

  const tab = classifyUniformChannel([
    { t: 0, v: 0 }, { t: 100, v: 0.5 }, { t: 200, v: 1.0 }, { t: 300, v: 0.5 }, { t: 400, v: 0.02 }
  ]);
  assert.equal(tab.kind, 'there-and-back');

  const osc = classifyUniformChannel([
    { t: 0, v: 0 }, { t: 100, v: 1 }, { t: 200, v: -1 }, { t: 300, v: 1 }, { t: 400, v: -1 }
  ]);
  assert.equal(osc.kind, 'oscillation');

  const report = analyzeGpuSnapshot({
    contexts: [{ type: 'webgl2', width: 1440, height: 900 }],
    shaders: [{ stage: 'fragment', source: 'void main(){gl_FragColor=vec4(1.0);}' }],
    uniformSamples: {
      u_time: [{ t: 0, v: 0 }, { t: 100, v: 0.1 }, { t: 200, v: 0.2 }],
      u_dpi: [{ t: 0, v: 2 }, { t: 100, v: 2 }]
    },
    drawCallsTotal: 16
  });
  assert.equal(report.channels.u_time.kind, 'clock');
  assert.equal(report.constants.u_dpi, 2);
  assert.ok(report.summaryMarkdown.includes('## Animated Uniform Channels'));
});

test('Wave1: virtual clock script compiles cleanly and capture environment hash is deterministic', () => {
  const script = buildInpageVirtualClockScript({ seed: 42, fps: 60 });
  assert.ok(script.includes('window.__DNA_CLOCK__'));
  assert.ok(script.includes('0x6D2B79F5'));

  const envA = createCaptureEnvironment({ seed: 42 });
  const envB = createCaptureEnvironment({ seed: 42 });
  assert.equal(envA.manifestHash(), envB.manifestHash());
});

test('Wave1: DeterministicCapturePool generates identical structural hashes across two consecutive captures', async () => {
  const pool = new DeterministicCapturePool();
  try {
    const html = `<!DOCTYPE html>
<html>
  <head>
    <style>
      body { margin: 0; background: #121212; color: #fff; height: 2000px; }
      h1 { opacity: 0; transition: opacity 0.5s; }
      .active { opacity: 1; }
    </style>
  </head>
  <body>
    <h1 id="title">Deterministic Capture Test</h1>
    <canvas id="glcanvas" width="300" height="150"></canvas>
    <script>
      const c = document.getElementById('glcanvas');
      const gl = c.getContext('webgl');
      if (gl) {
        const sh = gl.createShader(gl.VERTEX_SHADER);
        gl.shaderSource(sh, 'attribute vec4 p; void main(){ gl_Position = p; }');
        gl.compileShader(sh);
      }
      setTimeout(() => {
        document.getElementById('title').className = 'active';
      }, 200);
    </script>
  </body>
</html>`;
    const dataUrl = `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;

    const cap1 = await pool.captureDeterministicSequence({
      url: dataUrl,
      environmentOptions: { seed: 9999 },
      checkpointsMs: [0, 300],
      probeSelectors: ['#title']
    });

    const cap2 = await pool.captureDeterministicSequence({
      url: dataUrl,
      environmentOptions: { seed: 9999 },
      checkpointsMs: [0, 300],
      probeSelectors: ['#title']
    });

    assert.ok(cap1.structuralHash, 'Capture 1 must produce structuralHash');
    assert.ok(cap2.structuralHash, 'Capture 2 must produce structuralHash');
    assert.equal(cap1.structuralHash, cap2.structuralHash, 'Structural hashes across two consecutive captures must be strictly identical');
    assert.equal(cap1.environmentHash, cap2.environmentHash, 'Environment manifest hashes must be identical');
  } finally {
    await pool.close();
  }
});
