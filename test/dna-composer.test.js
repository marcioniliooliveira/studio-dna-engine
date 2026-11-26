'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { validateDnaIr, validateMutation } = require('../icm/_core/contracts');
const { calcAPCA } = require('../src/constraints/contrast');
const { AntiSlopGate } = require('../src/qa/anti-slop-gate');
const { runBoxDiffLinter } = require('../scripts/box-diff-linter');
const { applyBindingAdapters } = require('../src/pipeline/adapters/binding-adapters');
const {
  ensureApcaSafeColor,
  applyGenomeCrossover,
  composeFromDnaIr,
  composeAndWriteFromDnaIr
} = require('../src/pipeline/dna-composer');

const OP_XY_DNA_PATH = path.resolve(__dirname, '../design-vault/op-xy-76-aura-build/dna-ir.json');

function loadOpXyDna() {
  return JSON.parse(fs.readFileSync(OP_XY_DNA_PATH, 'utf8'));
}

function buildDonorDnaIr() {
  return {
    schemaVersion: '0.1.0',
    specimen: 'editorial-kinetic-donor',
    capabilities: {
      layout: { active: true, confidence: 0.95, driver: 'editorial-grid' },
      motion: { active: true, confidence: 0.96, driver: 'scroll-scrub' }
    },
    sections: [
      {
        id: 'hero',
        role: 'editorial-split',
        geometry: { asymmetry: 'right-heavy', stage: 'split-60-40' }
      }
    ],
    parameters: [
      {
        id: 'motion.curve.donorPrimary',
        category: 'motion',
        type: 'StringText',
        value: 'cubic-bezier(0.16, 1, 0.3, 1)',
        mutability: 'mutable',
        confidence: 0.95
      },
      {
        id: 'hero.surface.donorAccent',
        category: 'surface',
        type: 'ColorHex',
        value: '#2563eb',
        mutability: 'mutable',
        confidence: 0.94
      }
    ],
    bindings: [
      {
        paramId: 'motion.curve.donorPrimary',
        adapter: 'css',
        target: ':root',
        property: '--motion-ease-donor'
      },
      {
        paramId: 'hero.surface.donorAccent',
        adapter: 'css',
        target: ':root',
        property: '--accent-donor'
      }
    ],
    constraints: [],
    invariants: [
      { id: 'inv-donor-clean', description: 'Zero runtime errors' }
    ]
  };
}

function buildMutationSpec(overrides = {}) {
  return {
    mutationId: 'mut-2026-wave4-001',
    parentBuildHash: 'sha256:baseline0001',
    intent: {
      description: 'Gerar variante estruturalmente distinta preservando craft e legibilidade APCA',
      strategy: 'parametric-recomposition'
    },
    budget: {
      content: 0.9,
      color: 0.85,
      typography: 0.6,
      material: 0.5,
      motion: 0.4,
      layout: 0.7,
      interaction: 0.3,
      structure: 0.65
    },
    requestedDelta: {},
    status: 'proposed',
    ...overrides
  };
}

// ============================================================================
// 1. Adaptadores de Binding & Segurança XSS
// ============================================================================

test('applyBindingAdapters: compiles CSS vars, escapes DOM bindings and isolates runtime manifest without hardcoded selectors', () => {
  const dnaIr = loadOpXyDna();
  const malicious = '<img src=x onerror=alert(1)>';

  const result = applyBindingAdapters({
    dnaIr,
    contentSlots: {
      'hero.copy.brand': malicious
    }
  });

  assert.ok(result.adapterCounts.css >= 3);
  assert.ok(result.adapterCounts.dom >= 4);
  assert.ok(result.adapterCounts.three >= 3);
  assert.ok(result.adapterCounts.audio >= 1);
  assert.match(result.cssVariablesBlock, /--sans:\s*"Geist", sans-serif;/);
  assert.match(result.cssVariablesBlock, /--bg:\s*#0c0d0e;/);

  const heroBindings = result.domBindingsBySection.hero;
  const brandBinding = heroBindings.find((b) => b.paramId === 'hero.copy.brand');
  assert.equal(brandBinding.safeText, '&lt;img src=x onerror=alert(1)&gt;');
  assert.equal(result.runtimeManifest.three.length, result.adapterCounts.three);
});

// ============================================================================
// 2. Crossover Multi-Referência (`referenceGenome`)
// ============================================================================

test('applyGenomeCrossover: imports mutable donor axes while preserving primary locked/invariant parameters', () => {
  const primary = loadOpXyDna();
  primary.parameters.push({
    id: 'motion.curve.donorPrimary',
    category: 'motion',
    type: 'StringText',
    value: 'linear',
    mutability: 'locked'
  });

  const donor = buildDonorDnaIr();
  const crossed = applyGenomeCrossover({
    primaryDnaIr: primary,
    donorDnaIrs: {
      motion: donor,
      surface: donor,
      spatial: donor
    },
    referenceGenome: {
      primary: 'op-xy-76-aura-build',
      donors: {
        motion: 'editorial-kinetic-donor',
        surface: 'editorial-kinetic-donor',
        spatial: 'editorial-kinetic-donor'
      }
    }
  });

  assert.deepStrictEqual(validateDnaIr(crossed.dnaIr), { valid: true });

  // Parâmetro locked da primária NÃO foi sobrescrito
  const lockedParam = crossed.dnaIr.parameters.find((p) => p.id === 'motion.curve.donorPrimary');
  assert.equal(lockedParam.value, 'linear');

  // Parâmetro mutável de superfície do doador FOI importado junto com o binding
  assert.ok(crossed.dnaIr.parameters.some((p) => p.id === 'hero.surface.donorAccent' && p.value === '#2563eb'));
  assert.ok(crossed.dnaIr.bindings.some((b) => b.paramId === 'hero.surface.donorAccent' && b.property === '--accent-donor'));
  assert.equal(crossed.dnaIr.sections[0].geometry.donorSpatialHint, 'right-heavy');
});

// ============================================================================
// 3. Travas Fail-Closed (Imutabilidade, Budget e Compensação APCA)
// ============================================================================

test('composeFromDnaIr: fails closed on locked/invariant mutation, insufficient budget or invalid mutation schema', () => {
  const dnaIr = loadOpXyDna();
  dnaIr.parameters[0].mutability = 'locked';

  // 1. Tentativa de mutar parâmetro locked
  assert.throws(
    () =>
      composeFromDnaIr({
        dnaIr,
        mutation: buildMutationSpec({
          requestedDelta: { [dnaIr.parameters[0].id]: { family: 'Comic Sans', fallback: 'cursive' } }
        })
      }),
    /Violação de imutabilidade/i
  );

  // 2. Budget insuficiente para operador estrutural
  assert.throws(
    () =>
      composeFromDnaIr({
        dnaIr: loadOpXyDna(),
        mutation: buildMutationSpec({ budget: { layout: 0.1 } }),
        operators: ['invert-asymmetry']
      }),
    /Budget insuficiente/i
  );

  // 3. Mutation inválida (sem intent)
  assert.throws(
    () =>
      composeFromDnaIr({
        dnaIr: loadOpXyDna(),
        mutation: { mutationId: 'bad' }
      }),
    /mutation inválida/i
  );
});

test('ensureApcaSafeColor & rebalance-palette: automatically compensates low-contrast colors via OKLCH', () => {
  const compensated = ensureApcaSafeColor('#777777', '#828282', 70);
  assert.equal(compensated.compensated, true);
  assert.ok(Math.abs(calcAPCA(compensated.hex, '#828282')) >= 60);

  const composed = composeFromDnaIr({
    dnaIr: loadOpXyDna(),
    mutation: buildMutationSpec(),
    operators: [
      {
        id: 'rebalance-palette',
        params: { bg: '#101216', text: '#1d2026', textMuted: '#22262e', accent: '#ffcc00' }
      }
    ],
    brandSpec: { brandName: 'Vektor Audio' },
    contentSlots: {
      HERO_TITLE: 'Vektor Audio Studio',
      HERO_CLAIM: 'Síntese modular de precisão com contraste calibrado.',
      STRIP_HEADLINE: 'Arquitetura tátil.',
      STRIP_CAPTION: 'Engenharia acústica sem compromisso.'
    }
  });

  assert.ok(Math.abs(calcAPCA(composed.palette.text, composed.palette.bg)) >= 70);
  assert.ok(Math.abs(calcAPCA(composed.palette.textMuted, composed.palette.surface)) >= 60);
  assert.ok(Math.abs(calcAPCA(composed.palette.accentText, composed.palette.accent)) >= 60);
  assert.ok(composed.mutation.derivedCompensations.some((c) => c.constraintId === 'c-apca-contrast-floor'));
  assert.deepStrictEqual(validateMutation(composed.mutation), { valid: true });
});

// ============================================================================
// 4. Determinismo Bit-a-Bit
// ============================================================================

test('composeFromDnaIr: is 100% deterministic (identical inputs produce identical SHA-256 outputHash)', () => {
  const input = {
    dnaIr: loadOpXyDna(),
    mutation: buildMutationSpec(),
    operators: ['invert-asymmetry', 'reorder-cadence'],
    brandSpec: { brandName: 'Monolith Instruments' },
    contentSlots: {
      HERO_TITLE: 'Monolith Instruments',
      HERO_CLAIM: 'Precisão analógica em chassi usinado.'
    }
  };

  const out1 = composeFromDnaIr(input);
  const out2 = composeFromDnaIr(input);

  assert.equal(out1.outputHash.length, 64);
  assert.equal(out1.outputHash, out2.outputHash);
  assert.equal(out1.html, out2.html);
});

// ============================================================================
// 5. E2E Headless Playwright: 2 Variantes Divergentes Passando no Quality Gate Dual
// ============================================================================

test('DNA Composer E2E (Playwright + Dual Gate): generates 2 structurally distinct studio-grade variants from the same dna-ir.json', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dna-composer-e2e-'));
  try {
    const specimenIr = loadOpXyDna();

    const baselineDir = path.join(tmpDir, 'baseline');
    const variantADir = path.join(tmpDir, 'variant-a');
    const variantBDir = path.join(tmpDir, 'variant-b');

    // Baseline (sem mutação estrutural -> vertical-stack)
    composeAndWriteFromDnaIr(
      {
        dnaIr: specimenIr,
        brandSpec: { brandName: 'Referência Base' },
        contentSlots: {
          HERO_TITLE: 'Referência Base',
          HERO_CLAIM: 'Layout vertical padrão de linha de base para medição de distância estrutural.',
          STRIP_HEADLINE: 'Exploração técnica.',
          STRIP_CAPTION: 'Seção de desempenho padrão.'
        }
      },
      path.join(baselineDir, 'site', 'index.html')
    );

    // Variante A: Grid assimétrico 5fr/7fr + paleta escura autoral + copy livre
    const variantASlots = {
      HERO_TITLE: 'Kinetik Acoustics',
      HERO_CLAIM: 'Engenharia sonora de alta precisão construída para palcos modulares, estúdios independentes e designers de som exigentes.',
      HERO_CTA: 'Explorar Sistema',
      STRIP_HEADLINE: 'Controle Tátil Contínuo',
      STRIP_CAPTION: 'Resposta imediata em alumínio anodizado com latência sub-milissegundo.'
    };
    const variantA = composeAndWriteFromDnaIr(
      {
        dnaIr: specimenIr,
        donorDnaIrs: { motion: buildDonorDnaIr() },
        mutation: buildMutationSpec({ mutationId: 'mut-variant-a' }),
        operators: [
          { id: 'invert-asymmetry', params: { direction: 'left-heavy' } },
          { id: 'rebalance-palette', params: { bg: '#0b0f14', accent: '#38bdf8' } },
          { id: 'retune-motion', params: { preset: 'snappy' } }
        ],
        brandSpec: { brandName: 'Kinetik Acoustics' },
        contentSlots: variantASlots
      },
      path.join(variantADir, 'site', 'index.html')
    );

    // Variante B: Trilho sticky transposto 4fr/8fr + banda de cadência + paleta clara editorial
    const variantBSlots = {
      HERO_TITLE: 'Atelier Forma',
      HERO_CLAIM: 'Mobiliário arquitetônico sob encomenda.',
      HERO_CTA: 'Agendar Visita',
      STRIP_HEADLINE: 'Matéria e Proporção',
      STRIP_CAPTION: 'Madeira certificada, pedra natural e encaixes mecânicos visíveis.',
      CADENCE_PROOF_TITLE: 'Evidência Construtiva',
      CADENCE_PROOF_BODY: 'Mais de 140 projetos autorais entregues em três continentes com rastreabilidade integral.'
    };
    const variantB = composeAndWriteFromDnaIr(
      {
        dnaIr: specimenIr,
        mutation: buildMutationSpec({ mutationId: 'mut-variant-b' }),
        operators: [
          { id: 'transpose-axis', params: { ratio: '4-8' } },
          { id: 'reorder-cadence', params: { bandId: 'cadence-proof' } },
          { id: 'rebalance-palette', params: { bg: '#f7f5f0', text: '#16181d', accent: '#1d4ed8' } },
          { id: 'scale-typography', params: { displayFamily: 'Space Grotesk', fallback: 'sans-serif' } }
        ],
        brandSpec: { brandName: 'Atelier Forma' },
        contentSlots: variantBSlots
      },
      path.join(variantBDir, 'site', 'index.html')
    );

    // 1. AntiSlopGate em modo `mutate` aprova ambas mesmo com copy fora de +/-15% e sem vazamento da marca original
    const refSlots = {
      HERO_CLAIM: 'a synthesizer, a sampler and a sequencer. one instrument, all black.'
    };
    const slopA = AntiSlopGate.audit({
      htmlContent: variantA.html,
      contentSlots: variantASlots,
      referenceSlots: refSlots,
      originalBrandKeywords: ['OP–XY', 'OP-XY'],
      mutation: variantA.mutation
    });
    const slopB = AntiSlopGate.audit({
      htmlContent: variantB.html,
      contentSlots: variantBSlots,
      referenceSlots: refSlots,
      originalBrandKeywords: ['OP–XY', 'OP-XY'],
      mutation: variantB.mutation
    });
    assert.equal(slopA.passed, true, `AntiSlop A falhou: ${slopA.violations.join('; ')}`);
    assert.equal(slopB.passed, true, `AntiSlop B falhou: ${slopB.violations.join('; ')}`);

    // 2. Box-Diff Linter Dual em Playwright headless
    const baselineReport = await runBoxDiffLinter(baselineDir, { silent: true, settleMs: 50 });
    assert.equal(baselineReport.auditPassed, true);

    const reportA = await runBoxDiffLinter(variantADir, {
      silent: true,
      settleMs: 50,
      mutation: variantA.mutation,
      baselineBoxes: baselineReport.layoutBoxes,
      minStructuralDistance: 0.2
    });
    assert.equal(reportA.auditPassed, true, `Variante A reprovou no Quality Gate Dual: ${JSON.stringify(reportA.gates)}`);
    assert.equal(reportA.gates.overflow.passed, true);
    assert.equal(reportA.gates.contrast.passed, true);
    assert.ok(reportA.structuralDistance.score >= 0.25, `Distância A vs Baseline baixa: ${reportA.structuralDistance.score}`);

    const reportB = await runBoxDiffLinter(variantBDir, {
      silent: true,
      settleMs: 50,
      mutation: variantB.mutation,
      baselineBoxes: baselineReport.layoutBoxes,
      minStructuralDistance: 0.2
    });
    assert.equal(reportB.auditPassed, true, `Variante B reprovou no Quality Gate Dual: ${JSON.stringify(reportB.gates)}`);
    assert.equal(reportB.gates.overflow.passed, true);
    assert.equal(reportB.gates.contrast.passed, true);
    assert.ok(reportB.structuralDistance.score >= 0.25, `Distância B vs Baseline baixa: ${reportB.structuralDistance.score}`);

    // 3. Variante B também diverge estruturalmente da Variante A
    const reportBvsA = await runBoxDiffLinter(variantBDir, {
      silent: true,
      settleMs: 50,
      mutation: variantB.mutation,
      baselineBoxes: reportA.layoutBoxes,
      minStructuralDistance: 0.2,
      writeReport: false
    });
    assert.equal(reportBvsA.auditPassed, true);
    assert.ok(reportBvsA.structuralDistance.score >= 0.2, `Distância B vs A baixa: ${reportBvsA.structuralDistance.score}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
