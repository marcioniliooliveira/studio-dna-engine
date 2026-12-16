'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildOrthogonalVariantSpecs } = require('../src/design/variant-operators');
const { executeParallelVariants } = require('../src/orchestration/parallel-variant-runner');

const legacyEntrypoints = [
  ['../src/pipeline/transmuter', 'runDeterministicTransmutation'],
  ['../src/pipeline/transmuter', 'transmuteClient'],
  ['../src/pipeline/dna-composer', 'applyGenomeCrossover'],
  ['../src/pipeline/dna-composer', 'applyMutationOperators'],
  ['../src/generators/client-factory', 'createClientProject'],
  ['../src/generators/slot-injector', 'injectContentSlots'],
  ['../src/compiler/editorial-composition', 'compileEditorialVariant'],
  ['../src/compiler/h02-section-executor', 'compileSection'],
  ['../src/compiler/edge-static-compiler', 'generateIndexHtml'],
  ['../src/compiler/nextjs-rsc-compiler', 'generatePageTsx'],
  ['../src/design/art-direction-ir', 'generateThreeVisualDirections'],
  ['../src/design/webgl-variant-genome', 'compileVariantGenomeBundle'],
  ['../src/design/webgl-variant-genome', 'materializeAllVariants'],
  ['../scripts/build-elyse-compositions', 'buildElyseCompositions']
];
for (const [modulePath, name] of legacyEntrypoints) test(`G9 blocks unmigrated ${name} before reading a client or writing output`, async () => {
  await assert.rejects(async () => name === 'buildElyseCompositions'
    ? require(modulePath)[name]('nonexistent-fixture-root', {})
    : require(modulePath)[name]({ approved: true, g9: { status: 'pass' } }), /G9_/);
});

test('G9 blocks legacy compilers and promotion even with caller human flags', () => {
  for (const [file, name] of [['edge-static-compiler', 'EdgeStaticCompiler'], ['nextjs-rsc-compiler', 'NextJsRscCompiler']]) {
    const Type = require(`../src/compiler/${file}`)[name];
    assert.throws(() => new Type().compile({ approved: true }), /G9_/);
  }
  const { PromotionStateMachine } = require('../src/orchestration/promotion-state-machine');
  const machine = new PromotionStateMachine();
  assert.throws(() => machine.promoteToCandidate({ artifact: 'fake', actorRole: 'human' }), /G9_/);
  assert.equal(machine.getState(), 'experimental');
});

test('G9 blocks legacy operator calls even when metadata and caller approval look valid', () => {
  assert.throws(() => buildOrthogonalVariantSpecs({ clientScope: 'local-fixture', sectionId: 'hero',
    artDirectionIR: { lockedInvariants: [], artDirectionHash: 'claimed' }, approved: true, g9: { status: 'pass' } }), /G9_/);
});

test('G9 blocks direct fan-out before invoking any executor', async () => {
  let calls = 0;
  await assert.rejects(() => executeParallelVariants({ variantSpecs: [{ variantId: 'fake', writePath: 'local-fixture/variant' }],
    executorFn: async () => { calls++; return 'unreviewed'; } }), /G9_/);
  assert.equal(calls, 0);
});

test('G9 blocks generation DAGs before storage or executors are invoked', async () => {
  let calls = 0;
  const scheduler = require('../src/orchestration/dag-scheduler').createDagScheduler({
    executors: { build: { execute: () => { calls++; } } }, verifier: { verify() {} },
    runStore: { loadRun() { calls++; throw new Error('Must not read'); } }, budgetGovernor: {} });
  await assert.rejects(() => scheduler.execute({ runRef: {}, blueprint: { nodes: [{ kind: 'build' }] } }), /G9_/);
  assert.equal(calls, 0);
});

test('G9 blocks native compiler and package writers without an in-memory authorization context', () => {
  assert.throws(() => require('../src/pipeline/mechanism-base-compiler').compileMechanismBase({ input: {}, review: {}, authorization: { approved: true } }), /G9_COMPILER_ACCESS_REQUIRED/);
  assert.throws(() => require('../src/quality/mechanism-artifact').writeMechanismArtifact({ approved: true }, 'unreachable/index.html'), /G9_COMPILER_ACCESS_REQUIRED/);
});

test('MCP legacy mutation tools cannot inspect clients before G9 migration', async () => {
  const server = require('../src/mcp').createStudioDnaMcpServer();
  try {
    for (const name of ['create_client_project', 'transmute_client_site', 'compile_dualstack', 'inject_content_slots', 'update_selected_element']) {
      const result = await server._registeredTools[name].handler({ clientSlug: 'nonexistent-g9-fixture', slug: 'nonexistent-g9-fixture', approved: true });
      assert.equal(result.isError, true, name); assert.match(result.content[0].text, /G9_MECHANISM_MIGRATION_REQUIRED/, name);
    }
  } finally { await server.close(); }
});

test('legacy H02, workbench rollback/selection and V2 orchestration cannot approve or publish variants', async t => {
  const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'g9-legacy-surfaces-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const h02 = require('../src/design/h02-section-gate').createH02SectionGate();
  assert.throws(() => h02.propose({ approved: true }), /G9_/);
  assert.throws(() => h02.authorize({ approved: true }), /G9_/);
  assert.throws(() => h02.claim({ approved: true }), /G9_/);
  const workbench = require('../src/workbench/elyse-comparison').createElyseComparison({ workspaceRoot: root });
  for (const name of ['change', 'rollback', 'choose']) assert.throws(() => workbench[name]({ approved: true }), /G9_/);
  const execute = require('../src/compiler/h02-section-executor').createH02SectionExecutor({ dataDir: root });
  await assert.rejects(() => execute({ approved: true }), /G9_/);
  const promote = require('../src/qa/h02-section-promotion').createH02PromotionService({ dataDir: root });
  assert.match((await promote('promote', { approved: true })).body.error, /G9_/);
  let status, body;
  await require('../src/server/routes/v2-orchestrate').handleV2Orchestrate({ method: 'POST' }, {
    writeHead(value) { status = value; }, end(value) { body = JSON.parse(value); }
  }, '/api/v2/orchestrate/run', { rootDir: root });
  assert.equal(status, 409); assert.match(body.error, /G9_/);
  assert.equal(fs.existsSync(path.join(root, 'clientes')), false);
});
