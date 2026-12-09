'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Ajv = require('ajv');
const { z } = require('zod');
const { buildMechanismReport } = require('./fixtures/mechanism-capture');
const { DnaIrSchema, validateDnaIr } = require('../icm/_core/contracts');
const { compileDnaIr, compileAndWriteDnaIr, computeDnaIrHash } = require('../src/extractors/dna-ir-compiler');
const { compileIngestionBrief, compileAndWriteIngestionBrief } = require('../src/extractors/ingestion-brief');
const { composeFromDnaIr, composeAndWriteFromDnaIr } = require('../src/pipeline/dna-composer');
const { createPipelineRunner } = require('../src/pipeline/pipeline-runner');
const { generateMasterSpec } = require('../src/generators/spec-generator');

function inputs() {
  return { specimen: 'transport-fixture',
    uiUxData: { mechanismCapture: buildMechanismReport('ui', 900),
      gsap: { observations: { tweens: [{ targets: [{ selector: '#frame-heading' }], vars: { yPercent: 100 } }],
        gaps: [{ code: 'callback-output-unmeasured' }] } } },
    kineticIr: { mechanismCapture: buildMechanismReport('kinetic', 390),
      runtimeObservations: { gsap: { tweens: [], callbackValues: [0, false, '', null] } },
      captureGaps: [{ code: 'function-ease-unmeasured' }] } };
}

function withDirectory(run) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'mechanism-context-'));
  const cleanup = () => {
    assert.equal(path.dirname(directory), os.tmpdir());
    fs.rmSync(directory, { recursive: true, force: true });
  };
  try {
    const result = run(directory);
    if (result?.then) return result.finally(cleanup);
    cleanup(); return result;
  } catch (error) { cleanup(); throw error; }
}

test('DNA-IR preserves both capture sources, all JSON values and supplied mechanism contracts without changing inputs', () => {
  const input = inputs();
  input.mechanismContracts = { schemaVersion: '1.0.0', scenarios: [], evidence: [], mechanisms: [], derivations: [] };
  const before = structuredClone(input);
  const dna = compileDnaIr(input);
  assert.deepEqual(dna.mechanismCapture.captures.map(item => item.id), ['ui-ux', 'kinetic']);
  assert.deepEqual(dna.mechanismCapture.captures[0].report, input.uiUxData.mechanismCapture);
  assert.deepEqual(dna.mechanismCapture.captures[0].runtimeObservations.gsap, input.uiUxData.gsap.observations);
  assert.deepEqual(dna.mechanismCapture.captures[1].report, input.kineticIr.mechanismCapture);
  assert.deepEqual(dna.mechanismCapture.captures[1].runtimeObservations, input.kineticIr.runtimeObservations);
  assert.deepEqual(dna.mechanismCapture.captures[1].captureGaps, input.kineticIr.captureGaps);
  assert.deepEqual(dna.mechanismContracts, input.mechanismContracts);
  assert.deepEqual(DnaIrSchema.parse(dna).mechanismCapture, dna.mechanismCapture);
  dna.mechanismCapture.captures[0].report.snapshots[0].curves[0].values[0] = -1;
  assert.deepEqual(input, before);
});

test('malformed or unsupported capture data is rejected by compiler and the ordinary DNA-IR validator', () => {
  for (const damage of [report => { report.schemaVersion = '8.0.0'; }, report => { delete report.snapshots; },
    report => { report.status = 'verified'; }, report => { report.snapshots[0].curves[0].values[0] = Infinity; }]) {
    const input = inputs(); damage(input.uiUxData.mechanismCapture);
    assert.throws(() => compileDnaIr(input), /mechanism|capture/i);
  }
  const legacy = compileDnaIr({ specimen: 'legacy' });
  assert.equal(validateDnaIr({ ...legacy, mechanismCapture: { schemaVersion: '1.0.0' } }).valid, false);
});

test('new capture schema stays synchronized with the standalone DNA-IR wire schema', () => {
  const { MechanismCaptureSchema } = require('../icm/_core/mechanism-capture');
  const wire = JSON.parse(fs.readFileSync(path.join(__dirname, '../icm/_core/dna-ir.schema.json'), 'utf8'));
  const generated = { ...z.toJSONSchema(MechanismCaptureSchema, { target: 'draft-7' }),
    $id: 'urn:studio-dna:mechanism-capture:1', title: 'Mechanism capture v1' };
  assert.deepEqual(wire.properties.mechanismCapture, generated);
  const ajv = new Ajv({ strict: false });
  ajv.addFormat('date-time', value => z.iso.datetime({ offset: true }).safeParse(value).success);
  const validate = ajv.compile(wire);
  assert.equal(validate(compileDnaIr(inputs())), true, JSON.stringify(validate.errors));
  assert.equal(validate({ ...compileDnaIr({ specimen: 'legacy' }), mechanismCapture: {} }), false);
});

test('L1 writing is idempotent, retains older revisions and rejects a corrupted existing revision', () => withDirectory(directory => {
  const { loadCompilerContext } = require('../src/pipeline/compiler-context');
  const input = inputs(), output = path.join(directory, 'dna-ir.json');
  const first = compileAndWriteDnaIr(input, output);
  assert.match(first.l1Ref.path, /^l1\/dna-ir\.v0\.1\.0\.[a-f0-9]{64}\.json$/);
  assert.equal(first.l1Ref.digest, `sha256:${first.hash}`);
  const originalBytes = fs.readFileSync(first.l1Path);
  const repeated = compileAndWriteDnaIr(input, output);
  assert.deepEqual(repeated.l1Ref, first.l1Ref);
  input.uiUxData.mechanismCapture.snapshots[0].typography[0].fontSize = '35px';
  const next = compileAndWriteDnaIr(input, output);
  assert.notEqual(next.l1Ref.digest, first.l1Ref.digest);
  assert.deepEqual(fs.readFileSync(first.l1Path), originalBytes);
  const context = loadCompilerContext({ rootDir: directory, l1Ref: first.l1Ref });
  assert.deepEqual(context.dnaIr, first.dnaIr);
  assert.deepEqual(context.mechanismCapture, first.dnaIr.mechanismCapture);
  assert.equal(context.captureStatus, 'partial');
  assert.throws(() => loadCompilerContext({ rootDir: directory, l1Ref: { ...first.l1Ref, path: '../dna-ir.json' } }), /path|reference|L1/i);
  fs.writeFileSync(first.l1Path, '{}');
  assert.throws(() => loadCompilerContext({ rootDir: directory, l1Ref: first.l1Ref }), /digest|integrity|hash/i);
  assert.throws(() => compileAndWriteDnaIr(inputs(), output), /digest|integrity|hash/i);
}));

test('L1 rejects metadata that JSON serialization would silently drop or change', () => withDirectory(directory => {
  const { writeDnaIrL1 } = require('../src/pipeline/compiler-context');
  for (const value of [undefined, Infinity, new Date('2026-12-08T12:00:00Z')]) {
    const dna = compileDnaIr(inputs());
    dna.provenance.unsupported = value;
    assert.throws(() => writeDnaIrL1(dna, directory), /JSON|serializ/i);
  }
}));

test('an observed label without snapshots does not promote capture coverage', () => {
  const { summarizeCapture } = require('../src/pipeline/compiler-context');
  const input = inputs();
  input.uiUxData.mechanismCapture.status = 'observed';
  input.uiUxData.mechanismCapture.snapshots = [];
  input.uiUxData.mechanismCapture.gaps = [];
  const dna = compileDnaIr({ specimen: input.specimen, uiUxData: input.uiUxData });
  assert.equal(summarizeCapture(dna).status, 'partial');
});

test('L0 retains the exact L1 pointer, digest and partial coverage warning under extreme UTF-8 compression', () => withDirectory(directory => {
  const result = compileAndWriteDnaIr(inputs(), path.join(directory, 'dna-ir.json'));
  for (const maxBytes of [512, 2048]) {
    const brief = compileIngestionBrief({ dnaIr: result.dnaIr, l1Ref: result.l1Ref, maxBytes,
      objective: 'Ação e composição '.repeat(1000), hardConstraints: ['Condição '.repeat(500)] });
    assert.ok(Buffer.byteLength(brief) <= maxBytes);
    assert.ok(brief.includes(result.l1Ref.path));
    assert.ok(brief.includes(result.l1Ref.digest));
    assert.match(brief, /partial/i);
  }
  const brief = compileAndWriteIngestionBrief({ dnaIr: result.dnaIr, l1Ref: result.l1Ref }, path.join(directory, 'INGESTION_BRIEF.md'));
  assert.ok(brief.markdown.includes(result.l1Ref.path));
  assert.throws(() => compileIngestionBrief({ dnaIr: result.dnaIr,
    l1Ref: { ...result.l1Ref, digest: `sha256:${'0'.repeat(64)}` } }), /digest|reference|L1/i);
}));

test('the actual composer receives the verified capture and records receipt without claiming rendering fidelity', () => withDirectory(directory => {
  const { loadCompilerContext } = require('../src/pipeline/compiler-context');
  const compiled = compileAndWriteDnaIr(inputs(), path.join(directory, 'dna-ir.json'));
  const compilerContext = loadCompilerContext({ rootDir: directory, l1Ref: compiled.l1Ref });
  const result = composeAndWriteFromDnaIr({ compilerContext }, path.join(directory, 'site.html'));
  assert.deepEqual(result.compilerContext.mechanismCapture, compiled.dnaIr.mechanismCapture);
  assert.deepEqual(result.dnaIr.mechanismCapture, compiled.dnaIr.mechanismCapture);
  assert.equal(result.inputManifest.source.digest, compiled.l1Ref.digest);
  assert.equal(result.inputManifest.artifactHash, result.outputHash);
  assert.equal(result.inputManifest.renderingStatus, 'not-evaluated');
  assert.ok(result.inputManifest.received.some(item => item.jsonPointer === '/mechanismCapture'));
  assert.deepEqual(JSON.parse(fs.readFileSync(result.inputManifestPath, 'utf8')), result.inputManifest);
  const changed = structuredClone(compiled.dnaIr);
  changed.mechanismCapture.captures[0].report.snapshots.pop();
  assert.throws(() => composeFromDnaIr({ dnaIr: changed, compilerContext }), /digest|context|source/i);
}));

test('legacy compilation keeps its document, file layout and composer input usable', () => withDirectory(directory => {
  const legacy = compileDnaIr({ specimen: 'legacy' });
  const before = JSON.stringify(legacy), hash = computeDnaIrHash(legacy);
  const compiled = compileAndWriteDnaIr({ specimen: 'legacy' }, path.join(directory, 'dna-ir.json'));
  compileAndWriteIngestionBrief({ dnaIr: compiled.dnaIr }, path.join(directory, 'INGESTION_BRIEF.md'));
  assert.deepEqual(fs.readdirSync(directory).sort(), ['INGESTION_BRIEF.md', 'dna-ir.json']);
  assert.equal(composeFromDnaIr({ dnaIr: legacy }).dnaIr.specimen, 'legacy');
  assert.equal(JSON.stringify(legacy), before);
  assert.equal(computeDnaIrHash(legacy), hash);
}));

test('pipeline and real MASTER_SPEC keep the L1 available in both output and the isolated Vault', () => withDirectory(async directory => {
  const { loadCompilerContext } = require('../src/pipeline/compiler-context');
  let received;
  const data = inputs();
  const deps = {
    loadConfig: () => ({ outputDir: path.join(directory, 'out') }), normalizeUrl: value => value,
    getSiteSlug: () => 'transport-fixture', detectSiteType: async () => ({ framework: 'static', siteType: 'editorial', cloneMode: 'static' }),
    cloneSite: async () => {}, createAssetNormalizer: () => ({ normalizeAll: async () => {} }),
    extractDesignDna: async () => ({}), extractUiUx: async () => data.uiUxData, captureKineticTimeline: async () => data.kineticIr,
    generateStyleguide: () => {}, generateMasterSpec: args => { received = args; return generateMasterSpec(args); },
    generateAssetManifest: () => ({ assets: [] }), generatePromptCatalog: () => {}
  };
  const result = await createPipelineRunner(deps).run({ url: 'https://fixture.example/', mode: 'all', vaultDir: path.join(directory, 'vault') });
  assert.deepEqual(received.compilerContext.mechanismCapture, result.dnaIr.mechanismCapture);
  assert.equal(received.compilerContext.l1Ref.digest, result.l1Ref.digest);
  assert.ok(fs.readFileSync(path.join(result.masterFolder, 'MASTER_SPEC.md'), 'utf8').includes(result.l1Ref.path));
  const rootDir = path.join(directory, 'vault', 'transport-fixture');
  const vaultContext = loadCompilerContext({ rootDir, l1Ref: result.l1Ref });
  assert.deepEqual(vaultContext.mechanismCapture, result.dnaIr.mechanismCapture);
  assert.ok(fs.readFileSync(path.join(rootDir, 'INGESTION_BRIEF.md'), 'utf8').includes(result.l1Ref.path));
  const dropping = createPipelineRunner({ ...deps, compileAndWriteDnaIr: (input, output) =>
    compileAndWriteDnaIr({ specimen: input.specimen }, output) });
  await assert.rejects(() => dropping.run({ url: 'https://fixture.example/', mode: 'all' }), error =>
    error.stage === 'compile-dna-ir' && /preserv|mechanismCapture/i.test(error.message));
}));
