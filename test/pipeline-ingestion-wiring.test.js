'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { validateDnaIr } = require('../icm/_core/contracts');
const { MAX_BRIEF_BYTES, utf8ByteLength } = require('../src/extractors/ingestion-brief');
const { captureKineticTimeline } = require('../src/extractors/kinetic-capture');
const {
  createPipelineRunner,
  PipelineStageError
} = require('../src/pipeline/pipeline-runner');

function buildMockKineticIr(url) {
  return {
    sourceUrl: url,
    viewport: { width: 1440, height: 900, dpr: 2 },
    cssAnimations: [
      {
        id: 'hero-title-rise',
        targetSelector: '.hero-title',
        type: 'CSSAnimation',
        durationMs: 700,
        delayMs: 50,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        keyframes: []
      }
    ],
    gsapTimelines: [
      {
        triggerSelector: '#showcase',
        startBound: 'top top',
        endBound: 'bottom top',
        scrub: true,
        pin: true,
        tweens: [{ target: '.card', duration: 1.0, vars: { opacity: 1 } }]
      }
    ],
    webglRenders: [
      {
        canvasSelector: 'canvas.stage',
        cameraFov: 42,
        cameraTrajectorySamples: [{ time: 0, x: 0, y: 1, z: 5 }]
      }
    ],
    sanitizationReport: {
      blockedRequestsCount: 2,
      strippedScriptsCount: 1,
      isClean: true
    }
  };
}

function buildMockTokens() {
  return {
    name: 'Wired Specimen Tokens',
    colors: {
      palette: {
        bg: '#0c0d0e',
        surface: '#141517',
        accent: '#ff3a2f',
        text: '#e2e4e8'
      },
      bySection: {
        hero: { bg: '#0c0d0e', text: '#e2e4e8' }
      }
    },
    typography: {
      fonts: {
        display: 'Geist, sans-serif',
        mono: 'Geist Mono, monospace'
      },
      scaleFormula: 'clamp(1rem, 2.5vw, 3.5rem)'
    }
  };
}

function buildMockMotionContract() {
  return {
    schemaVersion: '3.0.0',
    capsuleSlug: 'wired-specimen',
    taxonomy: {
      archetype: 'magnetic-rail',
      trigger: 'scroll-linked',
      criticality: 'primary',
      physicalRegime: 'cubic-bezier-spline'
    },
    layer1_physicalTruth: {
      curveType: 'cubic-bezier',
      cssCubicBezier: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
      durationMs: 450,
      harmonicSpring: { zeta: 0.85, omegaN: 12.0 }
    },
    layer2_adaptiveSkill: {
      scaleVarName: '--scale',
      fluidMathExpression: 'calc(-1 * var(--scale))'
    }
  };
}

function buildBaseDependencies(outputDir, overrides = {}) {
  return {
    loadConfig: () => ({ outputDir }),
    normalizeUrl: (u) => u,
    getSiteSlug: () => 'wired-specimen',
    detectSiteType: async () => ({
      framework: 'next',
      siteType: 'webgl-editorial',
      cloneMode: 'hybrid',
      cloneCapacity: 94,
      warning: null
    }),
    cloneSite: async () => ({ cloned: true }),
    createAssetNormalizer: () => ({ normalizeAll: async () => {} }),
    extractDesignDna: async () => buildMockTokens(),
    extractUiUx: async () => ({ motionContract: buildMockMotionContract() }),
    generateStyleguide: async (_, outPath) => {
      fs.writeFileSync(outPath, '<html><body>styleguide</body></html>', 'utf8');
    },
    generateMasterSpec: async ({ outputPath }) => {
      fs.writeFileSync(outputPath, '# MASTER SPEC\n', 'utf8');
    },
    generateAssetManifest: async ({ outputPath }) => {
      const manifest = { assets: [] };
      fs.writeFileSync(outputPath, JSON.stringify(manifest), 'utf8');
      return manifest;
    },
    generatePromptCatalog: async ({ outputPath }) => {
      fs.writeFileSync(outputPath, '# AI PROMPTS\n', 'utf8');
    },
    ...overrides
  };
}

function listAllFilesRecursive(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listAllFilesRecursive(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

// ============================================================================
// 1. Modo `all`: Time Machine + dna-ir.json + INGESTION_BRIEF.md (zero PNGs)
// ============================================================================

test('pipeline-runner (mode=all): wires Time Machine, compiles fail-closed dna-ir.json and <=2KB INGESTION_BRIEF.md with zero PNGs', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pipeline-wiring-all-'));
  const vaultDir = path.join(tmpDir, 'vault');
  let masterSpecReceived = null;
  const kineticScenario = { id: 'details', scopeSelector: 'main' };
  const kineticActions = [{ type: 'click', selector: '#details', observe: ['#panel'] }];

  try {
    const deps = buildBaseDependencies(path.join(tmpDir, 'out'), {
      captureKineticTimeline: async (url, options) => {
        assert.deepEqual(options.actions, kineticActions);
        assert.deepEqual(options.scenario, kineticScenario);
        return { ...buildMockKineticIr(url),
          kineticScenario: { ...kineticScenario, plannedSteps: 1, viewport: { width: 390, height: 680 },
            candidates: [{ type: 'click', selector: '#details' }], truncated: false },
          interactionStates: [{ sequence: 0, type: 'click', selector: '#details',
            gaps: ['target-unavailable'], observations: [{ selector: '#details', found: false }] }] };
      },
      generateMasterSpec: async (payload) => {
        masterSpecReceived = payload;
        fs.writeFileSync(payload.outputPath, '# MASTER SPEC\n', 'utf8');
      }
    });

    const runner = createPipelineRunner(deps);
    const result = await runner.run({
      url: 'https://wired.example.com',
      mode: 'all',
      vaultDir,
      kineticActions,
      kineticScenario,
      recordExecution: true
    });

    assert.equal(result.status, 'completed');
    assert.ok(result.dnaIr);
    assert.deepStrictEqual(validateDnaIr(result.dnaIr), { valid: true });
    assert.equal(result.dnaIr.capabilities.motion.active, true);
    assert.equal(result.dnaIr.capabilities.webgl.active, true);
    assert.equal(result.dnaIrHash.length, 64);

    // Arquivos persistidos em masterFolder
    assert.ok(fs.existsSync(result.dnaIrPath));
    assert.ok(fs.existsSync(result.ingestionBriefPath));
    assert.ok(result.ingestionBriefBytes <= MAX_BRIEF_BYTES);

    const briefText = fs.readFileSync(result.ingestionBriefPath, 'utf8');
    assert.ok(utf8ByteLength(briefText) <= MAX_BRIEF_BYTES);
    assert.match(briefText, /# INGESTION BRIEF \(L0\) — wired-specimen/);
    assert.match(briefText, /Scenario details: 0\/1 steps captured\. 1\/1 detected targets unexercised/);
    const persisted = JSON.parse(fs.readFileSync(result.dnaIrPath, 'utf8'));
    assert.deepEqual(persisted.interactionStates[0].gaps, ['target-unavailable']);

    // Espelhamento limpo no Vault (apenas L0/L1, sem skeleton.html nem PNGs)
    const vaultSpecimenDir = path.join(vaultDir, 'wired-specimen');
    assert.ok(fs.existsSync(path.join(vaultSpecimenDir, 'dna-ir.json')));
    assert.ok(fs.existsSync(path.join(vaultSpecimenDir, 'INGESTION_BRIEF.md')));

    // Zero PNGs gravados pela ingestão em todo o diretório temporário
    const allFiles = listAllFilesRecursive(tmpDir);
    assert.equal(
      allFiles.some((f) => f.toLowerCase().endsWith('.png')),
      false,
      'Ingestão via Time Machine não deve salvar keyframes PNG em disco'
    );

    // MasterSpec recebe referência ao dnaIr já compilado
    assert.ok(masterSpecReceived && masterSpecReceived.dnaIr);
    assert.equal(masterSpecReceived.dnaIrPath, result.dnaIrPath);

    // Estágios registrados no status e ExecutionLedger com artifactHash
    const stageNames = result.stages.map((s) => s.name);
    assert.ok(stageNames.includes('capture-kinetic-timeline'));
    assert.ok(stageNames.includes('compile-dna-ir'));
    assert.ok(stageNames.includes('compile-ingestion-brief'));

    const ledgerPath = path.join(result.masterFolder, 'EXECUTION_LEDGER.json');
    assert.ok(fs.existsSync(ledgerPath));
    const ledgerRaw = fs.readFileSync(ledgerPath, 'utf8');
    assert.match(ledgerRaw, /sha256:/);
    assert.match(ledgerRaw, /compile-dna-ir/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ============================================================================
// 2. Modo `dna` sem Time Machine injetada (degradação limpa com tokens.json)
// ============================================================================

test('pipeline-runner (mode=dna): compiles valid DNA-IR without Time Machine dependency using fallback tokens.json', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pipeline-wiring-dna-'));
  try {
    const deps = buildBaseDependencies(tmpDir, {
      extractDesignDna: async (_, designSystemFolder) => {
        fs.writeFileSync(
          path.join(designSystemFolder, 'tokens.json'),
          JSON.stringify(buildMockTokens()),
          'utf8'
        );
        return null; // Simula extrator legado que só grava tokens.json em disco
      }
    });

    const runner = createPipelineRunner(deps);
    const result = await runner.run({
      url: 'https://static-dna.example.com',
      mode: 'dna'
    });

    assert.equal(result.status, 'completed');
    assert.deepStrictEqual(validateDnaIr(result.dnaIr), { valid: true });
    assert.equal(result.dnaIr.capabilities.surface.active, true);
    assert.equal(result.dnaIr.capabilities.motion.active, false);
    assert.equal(result.kineticIr, null);
    assert.equal(
      result.stages.some((s) => s.name === 'capture-kinetic-timeline'),
      false
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ============================================================================
// 3. Modo `clone`: isolado sem disparar captura cinética ou compilação DNA-IR
// ============================================================================

test('pipeline-runner (mode=clone): skips kinetic capture and DNA-IR compilation', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pipeline-wiring-clone-'));
  let kineticCalled = false;

  try {
    const deps = buildBaseDependencies(tmpDir, {
      captureKineticTimeline: async () => {
        kineticCalled = true;
        return buildMockKineticIr('https://clone-only.example.com');
      }
    });

    const runner = createPipelineRunner(deps);
    const result = await runner.run({
      url: 'https://clone-only.example.com',
      mode: 'clone'
    });

    assert.equal(result.status, 'completed');
    assert.equal(kineticCalled, false);
    assert.equal(result.dnaIr, null);
    assert.equal(result.dnaIrPath, null);
    assert.equal(result.ingestionBriefPath, null);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ============================================================================
// 4. Fail-Closed: erro no estágio `compile-dna-ir` lança PipelineStageError
// ============================================================================

test('pipeline-runner: fails closed with PipelineStageError when DNA-IR compilation fails', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pipeline-wiring-fail-'));
  try {
    const deps = buildBaseDependencies(tmpDir, {
      compileAndWriteDnaIr: () => {
        throw new Error('Schema violation simulated');
      }
    });

    const runner = createPipelineRunner(deps);
    await assert.rejects(
      () => runner.run({ url: 'https://broken.example.com', mode: 'dna' }),
      (err) => {
        assert.ok(err instanceof PipelineStageError);
        assert.equal(err.stage, 'compile-dna-ir');
        assert.match(err.message, /Schema violation simulated/);
        return true;
      }
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ============================================================================
// 5. Wrapper `captureKineticTimeline`: ciclo de vida completo e teardown seguro
// ============================================================================

test('captureKineticTimeline: attaches interceptor, sweeps scroll in memory and always closes browser/context', async () => {
  const events = [];
  const mockIr = buildMockKineticIr('https://time-machine.example.com');

  let scrollY = 0;
  const mockPage = {
    goto: async (url, opts) => {
      events.push(`goto:${url}:${opts.waitUntil}`);
    },
    waitForTimeout: async () => {
      events.push('wait');
    },
    evaluate: async (fn, arg) => {
      if (arg === undefined) {
        events.push('eval:height-or-reset');
        return fn.toString().includes('scrollHeight') ? 900 : scrollY;
      }
      scrollY = arg;
      events.push(`scroll:${arg}`);
      return undefined;
    }
  };

  const mockContext = {
    newPage: async () => mockPage,
    close: async () => {
      events.push('context.close');
    }
  };

  const mockBrowser = {
    newContext: async () => mockContext,
    close: async () => {
      events.push('browser.close');
    }
  };

  const mockChromium = {
    launch: async () => {
      events.push('browser.launch');
      return mockBrowser;
    }
  };

  const mockInterceptor = {
    attach: async () => {
      events.push('interceptor.attach');
    },
    extractKineticTimelineIR: async (url) => {
      events.push(`interceptor.extract:${url}`);
      return mockIr;
    },
    detach: async () => {
      events.push('interceptor.detach');
    }
  };

  const ir = await captureKineticTimeline('https://time-machine.example.com', {
    chromium: mockChromium,
    interceptorFactory: () => mockInterceptor,
    scrollSteps: 2,
    scrollStepDelayMs: 0,
    settleMs: 0
  });

  const { mechanismCapture, ...legacyIr } = ir;
  assert.deepStrictEqual(legacyIr, { ...mockIr, rootScroll: { status: 'captured', maxScrollY: 900, positions: [450, 900] } });
  assert.equal(mechanismCapture.status, 'partial');
  assert.ok(mechanismCapture.gaps.some(gap => gap.code === 'discovery-unobserved'));
  assert.ok(events.includes('interceptor.attach'));
  assert.ok(events.includes('scroll:450'));
  assert.ok(events.includes('scroll:900'));
  assert.ok(events.includes('interceptor.extract:https://time-machine.example.com'));
  assert.ok(events.includes('interceptor.detach'));
  assert.ok(events.includes('context.close'));
  assert.ok(events.includes('browser.close'));

  // Fail-closed em URL vazia
  await assert.rejects(() => captureKineticTimeline(''), /URL obrigatória/i);
});

// ============================================================================
// 5. Pipeline Runner passa uiUxData.webglCanvas ao compileDnaIr (sem livre interp.)
// ============================================================================

test('pipeline-runner (mode=all): wires uiUxData.webglCanvas shaders into compiled dna-ir.json', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pipeline-wiring-webgl-'));
  try {
    const deps = buildBaseDependencies(tmpDir, {
      getSiteSlug: () => 'jesper-webgl-specimen',
      extractUiUx: async () => ({
        motionContract: buildMockMotionContract(),
        webglCanvas: {
          canvasCount: 1,
          shadersCount: 1,
          shaders: [
            {
              type: 'fragment',
              source: 'uniform float u_sheetD;\nconst float LIGHT_GLOSS = 48.0;\nvoid main() { gl_FragColor = vec4(1.0); }'
            }
          ]
        }
      })
    });

    const runner = createPipelineRunner(deps);
    const result = await runner.run({
      url: 'https://jesperlandberg.com/',
      mode: 'all'
    });

    assert.equal(result.status, 'completed');
    assert.equal(result.dnaIr.capabilities.webgl.active, true);
    const persisted = JSON.parse(fs.readFileSync(result.dnaIrPath, 'utf8'));
    assert.equal(persisted.capabilities.webgl.active, true);
    assert.ok(persisted.parameters.some((p) => p.id.endsWith('light-gloss')));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
