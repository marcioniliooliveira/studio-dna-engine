'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { directionFixture } = require('./fixtures/mechanism-direction');
const { composeFromDnaIr } = require('../src/pipeline/dna-composer');
const { buildOrthogonalVariantSpecs } = require('../src/design/variant-operators');
const { execFileSync } = require('node:child_process');

function fixture(run) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mechanism-direction-'));
  const cleanup = () => { assert.equal(path.dirname(root), os.tmpdir()); fs.rmSync(root, { recursive: true, force: true }); };
  try { const result = run(root); if (result?.then) return result.finally(cleanup); cleanup(); return result; }
  catch (error) { cleanup(); throw error; }
}
const api = () => require('../src/design/mechanism-art-direction');
function prepare(root) {
  const input = directionFixture(root);
  const direction = api().createMechanismDirection(input);
  return { ...input, direction, dataDir: path.join(root, 'operator-data') };
}
function approve(value) {
  return api().recordMechanismApproval({ ...value, reviewer: 'Simulated human reviewer in isolated fixture', confirmedRevision: value.direction.revision });
}

test('mechanism-aware entry points cannot fall back to unreviewed generic variant presets', () => fixture(root => {
  const input = directionFixture(root);
  assert.throws(() => buildOrthogonalVariantSpecs({ clientScope: input.clientScope, sectionId: 'hero',
    dnaIrL1: input.compilerContext.dnaIr, artDirectionIR: {} }), /approval|mechanism/i);
  assert.throws(() => composeFromDnaIr({ compilerContext: input.compilerContext,
    operators: [{ id: 'invert-asymmetry' }] }), /approval/i);
}));

test('a global direction keeps P0/P1, units, origin, checks and actual content bound to the immutable L1', () => fixture(root => {
  const input = prepare(root);
  assert.equal(input.direction.source.digest, input.compilerContext.l1Ref.digest);
  assert.equal(input.direction.status, 'pending');
  assert.deepEqual(input.direction.mechanisms[0].p0, input.mechanisms[0].p0);
  assert.deepEqual(input.direction.contentMap, input.contentMap);
  assert.equal(api().inspectMechanismDirection(input).status, 'reviewable');
  const review = api().renderMechanismDirectionReview(input);
  assert.ok(review.includes(input.direction.revision));
  assert.ok(review.includes('Conteúdo próprio do projeto'));
  assert.ok(review.includes('heading-size'));
}));

test('drafts expose missing decisions and unclassified capture targets instead of inserting aesthetic defaults', () => fixture(root => {
  const input = directionFixture(root);
  const direction = api().createMechanismDirection({ ...input, mechanisms: [], contentMap: [] });
  assert.equal(direction.mechanisms[0].disposition, 'unresolved');
  assert.deepEqual(direction.mechanisms[0].p1, []);
  assert.equal(api().inspectMechanismDirection({ ...input, direction }).status, 'pending');
  assert.throws(() => api().recordMechanismApproval({ ...input, direction, dataDir: root, reviewer: 'fixture', confirmedRevision: direction.revision }), /pending|unresolved/i);
}));

test('units, checks, mechanism IDs and rule origins must resolve against the reviewed source', () => fixture(root => {
  for (const damage of [
    input => { input.mechanisms[0].p1[0].unit = '%'; },
    input => { input.mechanisms[0].p1[0].checkId = 'missing'; },
    input => { input.mechanisms[0].mechanismId = 'missing'; },
    input => { input.mechanisms[0].p0[0].origin.pointer = '/missing'; },
    input => { input.brief.initialState = true; input.mechanisms[0].p0[0].origin = { kind: 'brief', pointer: '/initialState' }; },
    input => { input.mechanisms[0].p1[0].min = 99; },
    input => { input.mechanisms[0].p1[0].min--; }
  ]) {
    const input = directionFixture(root); damage(input);
    assert.throws(() => api().createMechanismDirection(input), /unit|check|mechanism|origin|pointer|range|schema/i);
  }
}));

test('variants reject missing approval and caller-supplied approved flags', () => fixture(root => {
  const input = prepare(root);
  for (const extra of [{}, { approved: true }, { receipt: { status: 'approved', revision: input.direction.revision } }]) {
    assert.throws(() => api().authorizeMechanismVariant({ ...input, ...extra }), /approval/i);
  }
  assert.throws(() => buildOrthogonalVariantSpecs({ clientScope: input.clientScope, sectionId: 'hero',
    mechanismReview: { ...input, proposals: [input.proposal] } }), /approval/i);
  assert.throws(() => composeFromDnaIr({ compilerContext: input.compilerContext, operators: [{ id: 'invert-asymmetry' }] }), /approval/i);
}));

test('stored human approval binds scope, source, briefing, content and the entire decision revision', () => fixture(root => {
  const input = prepare(root);
  assert.throws(() => api().recordMechanismApproval({ ...input, reviewer: 'fixture', confirmedRevision: 'wrong' }), /confirmation/i);
  approve(input);
  const approved = api().authorizeMechanismVariant(input);
  assert.equal(approved.revision, input.direction.revision);
  for (const change of [
    value => { value.clientScope = 'another-project'; },
    value => { value.brief.objective = 'A different brief.'; },
    value => { value.contentMap[0].items[0].value = 'Changed content'; },
    value => { value.direction.mechanisms[0].p1[0].max++; }
  ]) {
    const changed = { ...input, brief: structuredClone(input.brief), contentMap: structuredClone(input.contentMap), direction: structuredClone(input.direction) };
    change(changed);
    assert.throws(() => api().authorizeMechanismVariant(changed), /scope|revision|content|brief|hash|approval/i);
  }
  const newer = directionFixture(root, { font: 34 });
  assert.throws(() => api().authorizeMechanismVariant({ ...input, compilerContext: newer.compilerContext }), /source|L1|digest/i);
}));

test('P1 values are explicit and bounded, P0 stays fixed and arbitrary proposal keys are rejected', () => fixture(root => {
  const input = prepare(root); approve(input);
  for (const values of [{}, { 'heading/heading-size': { value: 90, unit: 'px' } },
    { 'heading/heading-size': { value: 36, unit: '%' } },
    { ...input.proposal.values, 'heading/semantic-state': { value: true, unit: 'boolean' } },
    { ...input.proposal.values, 'heading/semantic-state': { value: null, unit: 'boolean' } },
    { ...input.proposal.values, unknown: { value: 1, unit: 'px' } }]) {
    assert.throws(() => api().authorizeMechanismVariant({ ...input, proposal: { ...input.proposal, values } }), /P0|P1|range|unit|unknown|missing/i);
  }
  const specs = buildOrthogonalVariantSpecs({ clientScope: input.clientScope, sectionId: 'hero',
    mechanismReview: { ...input, proposals: [input.proposal] } });
  assert.equal(specs.length, 1);
  assert.equal(specs[0].directionRevision, input.direction.revision);
  assert.equal(specs[0].source.digest, input.compilerContext.l1Ref.digest);
}));

test('discrete P1 choices stay explicit and do not turn into numeric midpoint presets', () => fixture(root => {
  const input = directionFixture(root);
  const { min, max, ...rule } = input.mechanisms[0].p1[0];
  input.brief.fontChoices = [min, 36, max];
  input.mechanisms[0].p1[0] = { ...rule, origin: { kind: 'brief', pointer: '/fontChoices' }, allowedValues: input.brief.fontChoices };
  const direction = api().createMechanismDirection(input);
  const review = { ...input, direction, dataDir: path.join(root, 'operator-data') };
  approve(review);
  assert.equal(api().authorizeMechanismVariant(review).parameterPatch['type.heading.size'], '36px');
  assert.throws(() => api().authorizeMechanismVariant({ ...review,
    proposal: { ...input.proposal, values: { 'heading/heading-size': { value: 35, unit: 'px' } } } }), /P1|choice/i);
}));

test('the global direction wire schema uses the same typed model and keeps pending separate from approval', () => fixture(root => {
  const { z } = require('zod');
  const Ajv = require('ajv');
  const { MechanismArtDirectionSchema } = require('../icm/_core/art-direction-contract');
  const wire = JSON.parse(fs.readFileSync(path.join(__dirname, '../icm/_core/art-direction.schema.json'), 'utf8'));
  assert.deepEqual(wire, { ...z.toJSONSchema(MechanismArtDirectionSchema, { target: 'draft-7' }),
    $id: 'urn:studio-dna:mechanism-art-direction:1', title: 'Mechanism art direction v1' });
  const validate = new Ajv({ strict: false }).compile(wire);
  const input = prepare(root);
  assert.equal(validate(input.direction), true, JSON.stringify(validate.errors));
  assert.equal(validate({ ...input.direction, status: 'approved' }), false);
  assert.equal(validate({ ...input.direction, approved: true }), false);
}));

test('static structural mechanisms can lock a graph without inventing numeric parameters', () => fixture(root => {
  const { writeDnaIrL1, loadCompilerContext } = require('../src/pipeline/compiler-context');
  const input = directionFixture(root);
  const dnaIr = structuredClone(input.compilerContext.dnaIr);
  const mechanism = dnaIr.mechanismContracts.mechanisms[0];
  mechanism.facets = ['structure']; mechanism.parameters = []; mechanism.states[0].values = {};
  mechanism.checks = [{ id: 'flow-check', dimension: 'structure', comparator: 'graph',
    scenarioIds: ['desktop'], targetIds: mechanism.targets.map(item => item.id), parameterIds: [], required: true }];
  const saved = writeDnaIrL1(dnaIr, root);
  input.compilerContext = loadCompilerContext({ rootDir: root, l1Ref: saved.l1Ref });
  input.contentMap = [];
  input.mechanisms[0].p1 = [];
  input.mechanisms[0].p0 = [{ id: 'graph', parameterId: null, value: mechanism.targets, unit: 'graph',
    origin: { kind: 'l1', pointer: '/mechanismContracts/mechanisms/0/targets' }, checkId: 'flow-check',
    intent: 'Retain the observed reading graph.', compilerBinding: null }];
  const direction = api().createMechanismDirection(input);
  assert.equal(api().inspectMechanismDirection({ ...input, direction }).status, 'reviewable');
}));

test('new raw capture targets and missing typed mechanisms remain pending until explicitly classified', () => fixture(root => {
  const { writeDnaIrL1, loadCompilerContext } = require('../src/pipeline/compiler-context');
  const { buildMechanismReport } = require('./fixtures/mechanism-capture');
  const input = directionFixture(root, { report: buildMechanismReport() });
  const dnaIr = structuredClone(input.compilerContext.dnaIr);
  dnaIr.mechanismCapture.captures[0].report.inventory.push({ key: '[]:#new', selector: '#new' });
  const saved = writeDnaIrL1(dnaIr, root);
  input.compilerContext = loadCompilerContext({ rootDir: root, l1Ref: saved.l1Ref });
  let direction = api().createMechanismDirection(input);
  assert.ok(api().inspectMechanismDirection({ ...input, direction }).pending.some(item => item.code === 'CAPTURE_TARGET_UNCLASSIFIED'));
  direction = api().createMechanismDirection({ ...input, exclusions: [{ captureId: 'ui-ux', targetKey: '[]:#new', reason: 'Out of the declared project scope, explicitly reviewed.' }] });
  assert.equal(api().inspectMechanismDirection({ ...input, direction }).status, 'reviewable');
  const review = api().renderMechanismDirectionReview({ ...input, direction });
  assert.ok(review.includes('[]:#new'));
  assert.ok(review.includes('Out of the declared project scope, explicitly reviewed.'));
  delete dnaIr.mechanismContracts;
  const raw = writeDnaIrL1(dnaIr, root);
  const compilerContext = loadCompilerContext({ rootDir: root, l1Ref: raw.l1Ref });
  direction = api().createMechanismDirection({ ...input, compilerContext, mechanisms: [], contentMap: [] });
  assert.ok(api().inspectMechanismDirection({ direction, compilerContext }).pending.some(item => item.code === 'MECHANISM_CONTRACTS_REQUIRED'));
}));

test('the local approval CLI rejects unattended approval and never creates a receipt', () => fixture(root => {
  const input = prepare(root);
  const filename = path.join(root, 'direction.json');
  fs.writeFileSync(filename, JSON.stringify(input.direction));
  assert.throws(() => execFileSync(process.execPath, ['scripts/art-direction.js', 'approve', filename, root, input.dataDir],
    { cwd: path.resolve(__dirname, '..'), encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }),
  error => /HUMAN_INTERACTIVE_TERMINAL_REQUIRED/.test(error.stderr));
  assert.equal(fs.existsSync(input.dataDir), false);
}));

test('the composer blocks a content mapping with no implemented consumer instead of falling back to generic copy', () => fixture(root => {
  const input = directionFixture(root);
  input.contentMap[0].targetSlot = 'UNIMPLEMENTED_TARGET_SLOT';
  const direction = api().createMechanismDirection(input);
  const review = { ...input, direction, dataDir: path.join(root, 'operator-data') };
  approve(review);
  assert.throws(() => composeFromDnaIr({ compilerContext: input.compilerContext, mechanismReview: review }), /consumer|unsupported/i);
}));

test('the composer blocks reviewed content aliases that would silently shadow another role', () => fixture(root => {
  const input = directionFixture(root);
  const firstSectionKey = input.compilerContext.dnaIr.sections[0].id.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
  input.contentMap.push({ ...structuredClone(input.contentMap[0]), id: 'competing-headline', targetSlot: `${firstSectionKey}_HEADLINE` });
  const direction = api().createMechanismDirection(input);
  const review = { ...input, direction, dataDir: path.join(root, 'operator-data') };
  approve(review);
  assert.throws(() => composeFromDnaIr({ compilerContext: input.compilerContext, mechanismReview: review }), /content.*collision/i);
}));

test('versioned pending direction survives persistence and its L0 link retains both source and decision revision', () => fixture(root => {
  const { compileAndWriteIngestionBrief } = require('../src/extractors/ingestion-brief');
  const { writeMechanismDirection, loadMechanismDirection } = api();
  const input = directionFixture(root);
  const stored = writeMechanismDirection({ ...input, rootDir: root });
  assert.deepEqual(loadMechanismDirection({ rootDir: root, ref: stored.ref, compilerContext: input.compilerContext }), stored.direction);
  assert.deepEqual(writeMechanismDirection({ ...input, rootDir: root }).ref, stored.ref);
  const brief = compileAndWriteIngestionBrief({ dnaIr: input.compilerContext.dnaIr,
    l1Ref: input.compilerContext.l1Ref, artDirectionRef: stored.ref, maxBytes: 512 }, path.join(root, 'INGESTION_BRIEF.md'));
  assert.ok(brief.byteLength <= 512);
  assert.ok(brief.markdown.includes(stored.ref.path));
  assert.ok(brief.markdown.includes(input.compilerContext.l1Ref.digest));
  assert.match(brief.markdown, /pending human approval/);
}));

test('pipeline materializes the pending global review in L0, MASTER_SPEC and the isolated Vault', () => fixture(async root => {
  const { createPipelineRunner } = require('../src/pipeline/pipeline-runner');
  const { generateMasterSpec } = require('../src/generators/spec-generator');
  const input = directionFixture(root);
  const mechanisms = input.mechanisms.map(item => ({ ...item,
    p0: item.p0.map(rule => ({ ...rule, compilerBinding: null })), p1: item.p1.map(rule => ({ ...rule, compilerBinding: null })) }));
  const result = await createPipelineRunner({
    loadConfig: () => ({ outputDir: path.join(root, 'out') }), normalizeUrl: value => value,
    getSiteSlug: () => 'direction-reference', detectSiteType: async () => ({ framework: 'static', siteType: 'editorial', cloneMode: 'static' }),
    cloneSite: async () => {}, createAssetNormalizer: () => ({ normalizeAll: async () => {} }), extractDesignDna: async () => ({}),
    extractUiUx: async () => null, generateStyleguide: () => {}, generateMasterSpec,
    generateAssetManifest: () => ({ assets: [] }), generatePromptCatalog: () => {}
  }).run({ url: 'https://fixture.example/', mode: 'all', vaultDir: path.join(root, 'vault'),
    mechanismContracts: input.compilerContext.dnaIr.mechanismContracts,
    mechanismDirection: { clientScope: input.clientScope, brief: input.brief, thesis: input.thesis, mechanisms, contentMap: input.contentMap } });
  assert.equal(result.mechanismDirection.status, 'pending');
  assert.equal(result.mechanismDirection.ref.sourceDigest, result.l1Ref.digest);
  assert.ok(fs.readFileSync(result.ingestionBriefPath, 'utf8').includes(result.mechanismDirection.ref.path));
  assert.ok(fs.readFileSync(path.join(result.masterFolder, 'MASTER_SPEC.md'), 'utf8').includes(result.mechanismDirection.ref.path));
  assert.ok(fs.existsSync(path.join(root, 'vault', 'direction-reference', result.mechanismDirection.ref.path)));
  assert.equal(fs.existsSync(path.join(root, 'operator-data')), false);
}));

test('content mapping rejects missing items, cross-scope assets, duplicated media and unavailable content', () => fixture(root => {
  for (const damage of [
    input => { input.contentMap[0].items = []; },
    input => { input.contentMap[0].items[0].clientScope = 'another-project'; },
    input => { input.contentMap[0].items[0].availability = 'unknown'; }
  ]) {
    const input = directionFixture(root); damage(input);
    const direction = api().createMechanismDirection(input);
    assert.equal(api().inspectMechanismDirection({ ...input, direction }).status, 'pending');
  }
  const input = directionFixture(root);
  const media = id => ({ ...input.contentMap[0], id, targetSlot: id, kind: 'image',
    items: [{ kind: 'image', clientScope: input.clientScope, availability: 'available',
      value: { assetId: 'same-asset', src: 'assets/fixture.webp', alt: 'Fixture media' } }] });
  input.contentMap.push(media('one'), media('two'));
  const direction = api().createMechanismDirection(input);
  assert.ok(api().inspectMechanismDirection({ ...input, direction }).pending.some(item => item.code === 'CONTENT_ASSET_REUSE'));
}));

test('the composer receives approved content and values and keeps rendering conformance unevaluated', () => fixture(root => {
  const input = prepare(root); approve(input);
  const result = composeFromDnaIr({ compilerContext: input.compilerContext, mechanismReview: input });
  assert.match(result.html, /Conteúdo próprio do projeto/);
  assert.equal(result.dnaIr.parameters.find(parameter => parameter.id === 'type.heading.size').value, '36px');
  assert.equal(result.dnaIr.parameters.find(parameter => parameter.id === 'interaction.allowed').value, false);
  assert.equal(result.inputManifest.artDirection.revision, input.direction.revision);
  assert.equal(result.inputManifest.renderingStatus, 'not-evaluated');
  assert.throws(() => composeFromDnaIr({ compilerContext: input.compilerContext, mechanismReview: input,
    contentSlots: { HERO_TITLE: 'Unreviewed override' } }), /content|override/i);
}));
