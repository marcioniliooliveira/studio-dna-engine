'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { validateDnaIr } = require('../icm/_core/contracts');
const {
  compileDnaIr,
  compileAndWriteDnaIr,
  computeDnaIrHash,
  sanitizeParameterId
} = require('../src/extractors/dna-ir-compiler');
const {
  MAX_BRIEF_BYTES,
  utf8ByteLength,
  compileIngestionBrief,
  compileAndWriteIngestionBrief
} = require('../src/extractors/ingestion-brief');

function buildFullKineticFixture() {
  return {
    sourceUrl: 'https://reference.example.com/op-xy',
    viewport: { width: 1440, height: 900, dpr: 2 },
    cssAnimations: [
      {
        id: 'hero-reveal',
        targetSelector: '.hero-headline',
        type: 'CSSAnimation',
        durationMs: 800,
        delayMs: 100,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        keyframes: [
          { offset: 0, properties: { opacity: '0', transform: 'translateY(40px)' } },
          { offset: 1, properties: { opacity: '1', transform: 'translateY(0)' } }
        ]
      }
    ],
    gsapTimelines: [
      {
        triggerSelector: '#hero',
        startBound: 'top top',
        endBound: 'bottom top',
        scrub: true,
        pin: true,
        tweens: [
          { target: '.hero-card', duration: 1.2, vars: { opacity: 1, y: 0 } }
        ]
      }
    ],
    webglRenders: [
      {
        canvasSelector: 'canvas.webgl-stage',
        cameraFov: 45,
        cameraTrajectorySamples: [
          { time: 0, x: 0, y: 1.5, z: 5, targetX: 0, targetY: 0, targetZ: 0 },
          { time: 500, x: 1.2, y: 1.3, z: 4.1, targetX: 0, targetY: 0, targetZ: 0 }
        ]
      }
    ],
    sanitizationReport: {
      blockedRequestsCount: 3,
      strippedScriptsCount: 1,
      isClean: true
    }
  };
}

function buildOpXyTokensFixture() {
  return {
    name: 'OP–XY Hardware Synthesizer Experience Tokens',
    slug: 'op-xy-76-aura-build',
    colors: {
      palette: {
        bg: '#0c0d0e',
        surface: '#141517',
        surfaceRaised: '#1c1d20',
        accent: '#ff3a2f',
        text: '#e2e4e8',
        textMuted: '#8b909a',
        border: '#23262b'
      },
      bySection: {
        hero: { bg: '#0c0d0e', surface: '#141517', text: '#e2e4e8', accent: '#ff3a2f' },
        strip: { bg: '#0c0d0e', surface: '#1c1d20', text: '#e2e4e8', accent: '#ff3a2f' }
      }
    },
    typography: {
      fonts: {
        display: 'Geist, sans-serif',
        body: 'Geist, sans-serif',
        mono: 'Geist Mono, monospace'
      },
      scaleFormula: 'clamp(1rem, 2.5vw, 3.5rem)'
    },
    motion: {
      engine: 'GSAP ScrollTrigger + Lenis',
      webgl: 'Three.js r186 + Draco WASM'
    }
  };
}

function buildMotionContractFixture() {
  return {
    schemaVersion: '3.0.0',
    capsuleSlug: 'op-xy-76-aura-build',
    taxonomy: {
      archetype: 'magnetic-rail',
      trigger: 'scroll-linked',
      criticality: 'primary',
      physicalRegime: 'cubic-bezier-spline'
    },
    layer1_physicalTruth: {
      curveType: 'cubic-bezier',
      cssCubicBezier: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
      controlPoints: [[0, 0], [0.215, 0.61], [0.355, 1], [1, 1]],
      durationMs: 450,
      delayMs: 0,
      harmonicSpring: { zeta: 0.85, omegaN: 12.0 }
    },
    layer2_adaptiveSkill: {
      scaleVarName: '--scale',
      fluidMathExpression: 'calc(-1 * var(--scale))',
      reducedMotionRule: '@media (prefers-reduced-motion: reduce) { * { animation: none; } }'
    }
  };
}

// ============================================================================
// 1. Compilação Completa (Time Machine + Tokens + JEV) & Determinismo
// ============================================================================

test('compileDnaIr: compiles full runtime telemetry + tokens + motionContract into valid, deterministic DNA-IR', () => {
  const input = {
    specimen: 'op-xy-76-aura-build',
    tokens: buildOpXyTokensFixture(),
    kineticIr: buildFullKineticFixture(),
    motionContract: buildMotionContractFixture()
  };

  const ir1 = compileDnaIr(input);
  const ir2 = compileDnaIr(input);

  // Validação estrita contra Zod v4 fail-closed
  assert.deepStrictEqual(validateDnaIr(ir1), { valid: true });

  // Determinismo bit-a-bit
  assert.equal(computeDnaIrHash(ir1), computeDnaIrHash(ir2));
  assert.deepStrictEqual(ir1, ir2);

  // Capabilities ortogonais ativadas corretamente
  assert.equal(ir1.capabilities.layout.active, true);
  assert.equal(ir1.capabilities.layout.driver, 'css-sticky-stage');
  assert.equal(ir1.capabilities.motion.active, true);
  assert.equal(ir1.capabilities.webgl.active, true);
  assert.equal(ir1.capabilities.interaction.active, true);
  assert.equal(ir1.capabilities.surface.active, true);
  assert.equal(ir1.capabilities.typography.active, true);

  // Seções combinadas de tokens.bySection + scrollTriggers
  const sectionIds = ir1.sections.map((s) => s.id);
  assert.ok(sectionIds.includes('hero'));
  assert.ok(sectionIds.includes('strip'));
  const heroSec = ir1.sections.find((s) => s.id === 'hero');
  assert.equal(heroSec.geometry.pinned, true);

  // Bindings isolando adaptadores corretamente
  const adapters = new Set(ir1.bindings.map((b) => b.adapter));
  assert.ok(adapters.has('css'));
  assert.ok(adapters.has('gsap'));
  assert.ok(adapters.has('three'));
  assert.ok(adapters.has('dom'));

  // Invariants e constraints derivados de runtime
  assert.ok(ir1.constraints.some((c) => c.id === 'c-pinned-stage-overflow-clip'));
  assert.ok(ir1.constraints.some((c) => c.id === 'c-webgl-frame-pacing'));
  assert.ok(ir1.invariants.some((inv) => inv.id === 'inv-sanitized-capture'));
});

// ============================================================================
// 2. Neutralidade de Framework em Seletores e Variáveis Contaminadas
// ============================================================================

test('compileDnaIr: sanitizes framework-coupled selectors/tokens into framework-neutral parameter IDs while preserving binding targets', () => {
  const dirtyKinetic = {
    sourceUrl: 'https://dirty-selectors.example.com',
    viewport: { width: 1280, height: 720, dpr: 1 },
    cssAnimations: [
      {
        id: 'gsap-react-fade',
        targetSelector: '.vue-spline-card',
        type: 'CSSAnimation',
        durationMs: 600,
        delayMs: 0,
        easing: 'ease-out',
        keyframes: []
      }
    ],
    gsapTimelines: [
      {
        triggerSelector: '#gsap-pin-section',
        startBound: 'top top',
        endBound: '+=1000',
        scrub: 0.5,
        pin: true,
        tweens: [{ target: '.threejs-overlay', duration: 0.8, vars: { y: -20 } }]
      }
    ],
    webglRenders: [
      {
        canvasSelector: '#threejs-canvas',
        cameraFov: 50,
        cameraTrajectorySamples: [{ time: 0, x: 0, y: 0, z: 3 }]
      }
    ],
    sanitizationReport: { blockedRequestsCount: 0, strippedScriptsCount: 0, isClean: true }
  };

  const dirtyTokens = {
    colors: {
      variables: {
        '--react-surface': '#111214',
        '--gsap-accent': '#ff5500'
      }
    }
  };

  const ir = compileDnaIr({
    specimen: 'dirty-selectors-site',
    tokens: dirtyTokens,
    kineticIr: dirtyKinetic
  });

  // Passa na validação estrita Zod v4 (que proíbe libs em parameters[].id)
  assert.deepStrictEqual(validateDnaIr(ir), { valid: true });

  const coupledRegex = /(threejs|three\.js|gsap|spline|react|vue)/i;
  for (const param of ir.parameters) {
    assert.equal(
      coupledRegex.test(param.id),
      false,
      `Parâmetro não sanitizado detectado: ${param.id}`
    );
  }

  // Seletores originais permanecem preservados nos bindings para execução
  assert.ok(ir.bindings.some((b) => b.adapter === 'three' && b.target === '#threejs-canvas'));
  assert.ok(ir.bindings.some((b) => b.adapter === 'gsap' && b.target === '#gsap-pin-section'));
  assert.equal(sanitizeParameterId(['motion', 'Three.js', 'gsap']), 'motion.scene3d.timeline');
});

// ============================================================================
// 3. Página Estática & Formato PostCSS/Elyse (Inputs Parciais)
// ============================================================================

test('compileDnaIr: gracefully compiles static non-animated pages and PostCSS CSS-variable tokens', () => {
  const staticKinetic = {
    sourceUrl: 'https://static-example.com',
    viewport: { width: 390, height: 844, dpr: 1 },
    cssAnimations: [],
    gsapTimelines: [],
    webglRenders: [],
    sanitizationReport: { blockedRequestsCount: 0, strippedScriptsCount: 0, isClean: true }
  };

  const elyseLikeTokens = {
    colors: {
      variables: {
        '--black-900': '#121717',
        '--green-700': '#254441',
        '--white-alpha-500': '#ffffff80',
        '--_fonts---size--h1': '27rem'
      }
    },
    typography: {
      h1: { fontFamily: 'Editorial New, serif', fontSize: '4rem' },
      paragraph: { fontFamily: 'Inter, sans-serif', fontSize: '1rem' }
    }
  };

  const ir = compileDnaIr({
    specimen: 'static-editorial-ref',
    tokens: elyseLikeTokens,
    kineticIr: staticKinetic
  });

  assert.deepStrictEqual(validateDnaIr(ir), { valid: true });
  assert.equal(ir.capabilities.motion.active, false);
  assert.equal(ir.capabilities.webgl.active, false);
  assert.equal(ir.capabilities.surface.active, true);
  assert.equal(ir.capabilities.typography.active, true);
  assert.equal(ir.sections.length, 1);
  assert.equal(ir.sections[0].id, 'main');
  assert.ok(ir.parameters.some((p) => p.type === 'ColorHex' && p.value === '#121717'));
  // Variáveis não-hex como 27rem não entram como ColorHex
  assert.equal(ir.parameters.some((p) => p.value === '27rem'), false);
});

// ============================================================================
// 4. Falha Fechada (Fail-Closed) em Entradas Inválidas
// ============================================================================

test('compileDnaIr: fails closed when specimen is missing or inputs have invalid root types', () => {
  assert.throws(() => compileDnaIr({}), /specimen/i);
  assert.throws(
    () => compileDnaIr({ specimen: 'bad-tokens', tokens: ['not-an-object'] }),
    /tokens/i
  );
  assert.throws(
    () => compileDnaIr({ specimen: 'bad-kinetic', kineticIr: 'invalid' }),
    /kineticIr/i
  );
});

// ============================================================================
// 5. Camada L0: INGESTION_BRIEF.md (Padrão Abyssal Garden <= 2 KB UTF-8)
// ============================================================================

test('compileIngestionBrief: generates Abyssal-style L0 brief strictly within 2048 UTF-8 bytes', () => {
  const ir = compileDnaIr({
    specimen: 'op-xy-76-aura-build',
    tokens: buildOpXyTokensFixture(),
    kineticIr: buildFullKineticFixture(),
    motionContract: buildMotionContractFixture()
  });

  const brief = compileIngestionBrief({ dnaIr: ir });
  const bytes = utf8ByteLength(brief);

  assert.ok(bytes > 300, 'Brief não deve estar vazio');
  assert.ok(bytes <= MAX_BRIEF_BYTES, `Brief excedeu 2 KB: ${bytes} bytes`);
  assert.match(brief, /^# INGESTION BRIEF \(L0\) — op-xy-76-aura-build/);
  assert.match(brief, /## OBJECTIVE/);
  assert.match(brief, /## PRIORITIES \(in conflict order\)/);
  assert.match(brief, /## HARD CONSTRAINTS/);
  assert.match(brief, /## KEEP \/ TRANSFORM \/ KILL/);
  assert.match(brief, /## DONE WHEN/);

  // Determinismo do Brief
  assert.equal(brief, compileIngestionBrief({ dnaIr: ir }));
});

test('compileIngestionBrief: enforces 2048-byte hard cap even on massive DNA-IR and fails closed on invalid DNA-IR', () => {
  const manySections = Array.from({ length: 40 }, (_, i) => ({
    id: `section-editorial-showcase-module-${i + 1}`,
    role: 'content-section',
    domSelector: `#section-${i + 1}`
  }));

  const massiveIr = compileDnaIr({
    specimen: 'mega-editorial-reference-2026',
    tokens: buildOpXyTokensFixture(),
    kineticIr: buildFullKineticFixture(),
    motionContract: buildMotionContractFixture(),
    sections: manySections
  });

  const brief = compileIngestionBrief({ dnaIr: massiveIr });
  assert.ok(
    utf8ByteLength(brief) <= MAX_BRIEF_BYTES,
    `Brief massivo excedeu 2 KB: ${utf8ByteLength(brief)} bytes`
  );

  // Fail-closed se receber DNA-IR inválido
  assert.throws(
    () => compileIngestionBrief({ dnaIr: { specimen: 'broken' } }),
    /inválido/i
  );
  assert.throws(
    () => compileIngestionBrief({ dnaIr: massiveIr, maxBytes: 128 }),
    /maxBytes/i
  );
});

// ============================================================================
// 6. Gravação em Disco (compileAndWriteDnaIr + compileAndWriteIngestionBrief)
// ============================================================================

test('compileAndWrite helpers: persist valid dna-ir.json and <= 2KB INGESTION_BRIEF.md without PNG keyframes', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dna-ir-compiler-test-'));
  try {
    const dnaPath = path.join(tmpDir, 'dna-ir.json');
    const briefPath = path.join(tmpDir, 'INGESTION_BRIEF.md');

    const dnaOut = compileAndWriteDnaIr(
      {
        specimen: 'op-xy-76-aura-build',
        tokens: buildOpXyTokensFixture(),
        kineticIr: buildFullKineticFixture(),
        motionContract: buildMotionContractFixture()
      },
      dnaPath
    );

    const briefOut = compileAndWriteIngestionBrief({ dnaIr: dnaOut.dnaIr }, briefPath);

    assert.ok(fs.existsSync(dnaPath));
    assert.ok(fs.existsSync(briefPath));
    assert.equal(dnaOut.hash.length, 64);
    assert.ok(briefOut.byteLength <= MAX_BRIEF_BYTES);

    const parsedFromDisk = JSON.parse(fs.readFileSync(dnaPath, 'utf8'));
    assert.deepStrictEqual(validateDnaIr(parsedFromDisk), { valid: true });

    const files = fs.readdirSync(tmpDir);
    assert.deepStrictEqual(files.sort(), ['INGESTION_BRIEF.md', 'dna-ir.json']);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ============================================================================
// 7. Ingestão WebGL via uiUxData.webglCanvas (Shaders GLSL sem Time Machine 3D)
// ============================================================================

test('compileDnaIr: extracts GLSL shader constants & activates webgl capability from uiUxData.webglCanvas', () => {
  const ir = compileDnaIr({
    specimen: 'jesperlandberg-com',
    tokens: {
      colors: { palette: {} },
      typography: { fonts: { body: 'sans, sans-serif' } }
    },
    kineticIr: {
      sourceUrl: 'https://jesperlandberg.com/',
      viewport: { width: 1440, height: 900, dpr: 2 },
      cssAnimations: [],
      gsapTimelines: [],
      webglRenders: [],
      sanitizationReport: { isClean: true }
    },
    uiUxData: {
      webglCanvas: {
        canvasCount: 1,
        shadersCount: 2,
        shaders: [
          {
            type: 'vertex',
            source: `
              uniform float u_sheetD;
              uniform float u_sheetV;
              const float SHEET_BANK = -0.16;
              const float SHEET_VTWIST = 1.8;
              void main() { gl_Position = vec4(position, 1.0); }
            `
          },
          {
            type: 'fragment',
            source: `
              uniform float u_dent;
              uniform float u_ballWarp;
              const float LIGHT_GLOSS = 48.0;
              const float LIGHT_SPEC = 0.35;
              void main() { gl_FragColor = vec4(1.0); }
            `
          }
        ]
      }
    }
  });

  assert.deepStrictEqual(validateDnaIr(ir), { valid: true });
  assert.equal(ir.capabilities.webgl.active, true);
  assert.equal(ir.capabilities.webgl.provenance, 'ui-ux-extractor');
  assert.ok(ir.constraints.some((c) => c.id === 'c-webgl-frame-pacing'));
  assert.ok(ir.invariants.some((inv) => inv.id === 'inv-webgl-context-healthy'));

  const glossParam = ir.parameters.find((p) => p.id.endsWith('light-gloss'));
  assert.ok(glossParam, 'Expected parsed GLSL LIGHT_GLOSS parameter');
  assert.equal(glossParam.value, 48.0);
  const shaderBinding = ir.bindings.find((b) => b.paramId === glossParam.id);
  assert.equal(shaderBinding?.adapter, 'shader');
});

test('compileDnaIr accepts legacy CDP captures with percentage keyframe offsets', () => {
  const dna = compileDnaIr({
    specimen: 'legacy-cdp',
    kineticIr: { cssAnimations: [{
      id: '1', type: 'CSSAnimation', targetSelector: '#legacy',
      durationMs: 600, easing: 'linear',
      keyframes: [0, 1, 100].map(offset => ({ offset, properties: { opacity: String(offset / 100) } }))
    }] }
  });
  assert.deepEqual(dna.motionTracks[0].keyframes.map(frame => frame.offset), [0, 0.01, 1]);
});
