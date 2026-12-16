'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { calcAPCA } = require('../src/constraints/contrast');
const { applyBindingAdapters } = require('../src/pipeline/adapters/binding-adapters');
const {
  ensureApcaSafeColor,
  applyGenomeCrossover,
  composeFromDnaIr,
  composeAndWriteFromDnaIr
} = require('../src/pipeline/dna-composer');
const { buildRecoveryBase } = require('../src/quality/mechanism-readiness');
const { fidelityFixture } = require('./fixtures/mechanism-fidelity');
const { localDna } = require('./fixtures/local-dna');

test('applyBindingAdapters: compiles CSS vars, escapes DOM bindings and isolates runtime manifest without hardcoded selectors', () => {
  const dnaIr = { parameters: [], bindings: [] };
  for (const [adapter, ids] of Object.entries({ css: ['sans', 'bg', 'ink'], dom: ['hero.copy.brand', 'cta', 'heading', 'caption'],
    three: ['x', 'y', 'z'], audio: ['volume'] })) {
    for (const id of ids) {
      const value = { sans: '"Geist", sans-serif', bg: '#0c0d0e' }[id] ?? 'fixture';
      dnaIr.parameters.push({ id, value });
      dnaIr.bindings.push({ adapter, paramId: id, target: adapter === 'css' ? ':root' : '#hero', property: '--' + id });
    }
  }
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

test('legacy crossover and mutation operators cannot change locked or mutable parameters', () => {
  const dnaIr = localDna();
  const before = structuredClone(dnaIr);
  assert.throws(() => applyGenomeCrossover({ primaryDnaIr: dnaIr, donorDnaIrs: { motion: localDna() } }),
    { message: 'G9_MECHANISM_MIGRATION_REQUIRED:genome-crossover' });
  assert.throws(() => require('../src/pipeline/dna-composer').applyMutationOperators({ dnaIr, operators: ['invert-asymmetry'] }),
    { message: 'G9_MECHANISM_MIGRATION_REQUIRED:mutation-operators' });
  assert.deepEqual(dnaIr, before);
});

test('direct composition cannot use unreviewed overrides, mutations or operator budgets', () => {
  for (const change of [{ mutation: { mutationId: 'bad' } }, { operators: ['invert-asymmetry'] },
    { mutation: { budget: { layout: 0.1 } } }, { brandSpec: { approved: true } }]) {
    assert.throws(() => composeFromDnaIr({ dnaIr: localDna(), ...change }), { message: 'G9_COMPILER_ACCESS_REQUIRED' });
  }
});

test('ensureApcaSafeColor: automatically compensates low-contrast colors via OKLCH', () => {
  const compensated = ensureApcaSafeColor('#777777', '#828282', 70);
  assert.equal(compensated.compensated, true);
  assert.ok(Math.abs(calcAPCA(compensated.hex, '#828282')) >= 60);
  assert.deepEqual(ensureApcaSafeColor('#777777', '#828282', 70), compensated);
});

test('reviewed base is byte deterministic and direct writes cannot replace it', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'composer-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const { review } = fidelityFixture(root);
  const outputPath = path.join(root, 'base', 'index.html');
  const first = buildRecoveryBase({ review, outputPath });
  const again = buildRecoveryBase({ review, outputPath: path.join(root, 'repeat', 'index.html') });
  assert.equal(first.artifactManifest.digest, again.artifactManifest.digest);
  assert.deepEqual(first.artifactManifest.files, again.artifactManifest.files);
  assert.throws(() => composeAndWriteFromDnaIr({ mechanismReview: review, compilerContext: review.compilerContext }, outputPath),
    { message: 'G9_COMPILER_ACCESS_REQUIRED' });
  assert.equal(fs.readFileSync(outputPath, 'utf8'), first.html);
});
