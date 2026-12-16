'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const {
  parseCliArgs, exportIdeBlindPacket, loadIdeVerdictForBuild,
  runVaultSpecimenPromotion
} = require('../scripts/vault-promote-specimen');

test('parseCliArgs: parses slug, dry-run, mode, model, min-distance and json flags', () => {
  const parsed = parseCliArgs([
    'local-test',
    '--dry-run',
    '--mode',
    'mutate',
    '--model',
    'gemini-2.5-pro',
    '--min-distance',
    '0.3',
    '--refresh-brief',
    '--json'
  ]);

  assert.equal(parsed.slug, 'local-test');
  assert.equal(parsed.dryRun, true);
  assert.equal(parsed.mode, 'mutate');
  assert.equal(parsed.model, 'gemini-2.5-pro');
  assert.equal(parsed.minStructuralDistance, 0.3);
  assert.equal(parsed.refreshBrief, true);
  assert.equal(parsed.json, true);
});


for (const dryRun of [true, false]) test('Vault refuses legacy mutation before IO, dryRun=' + dryRun, async t => {
  const vaultDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vault-block-'));
  t.after(() => fs.rmSync(vaultDir, { recursive: true, force: true }));
  const indexPath = path.join(vaultDir, 'INDEX.json');
  const raw = JSON.stringify({ templates: [{ slug: 'local-test', status: 'candidate' }] });
  fs.writeFileSync(indexPath, raw);
  for (const options of [{}, { refreshBrief: true }, { ideExportDir: vaultDir }, { ideVerdictPath: 'missing' }]) {
    await assert.rejects(runVaultSpecimenPromotion({ slug: 'local-test', vaultDir, dryRun, ...options }),
      { message: 'G9_MECHANISM_MIGRATION_REQUIRED:vault-mutate' });
    assert.equal(fs.readFileSync(indexPath, 'utf8'), raw);
    assert.deepEqual(fs.readdirSync(vaultDir), ['INDEX.json']);
  }
});

test('blind exchange forbids repo export and rejects mismatched DNA or build digests', t => {
  assert.throws(() => exportIdeBlindPacket({ exportDir: __dirname }), /fora do repositório/i);
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'blind-packet-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dnaIrHash = '1'.repeat(64), buildOutputHash = '2'.repeat(64);
  const buffer = require('./v2.6/fixtures/sample-png').createPngRgba(3, 3, () => [12, 34, 56, 255]);
  const { packetPath, expectedVerdictFile } = exportIdeBlindPacket({ exportDir: root, slug: 'local-test',
    mode: 'mutate', dnaIrHash, buildOutputHash, ingestionBrief: 'Inspect the heading.',
    ephemeralSnapshots: [{ label: 'initial', buffer, sha256: require('node:crypto').createHash('sha256').update(buffer).digest('hex') }] });
  const packet = JSON.parse(fs.readFileSync(packetPath, 'utf8'));
  for (const key of ['html', 'css', 'dom']) assert.equal(packet[key], undefined);
  assert.deepEqual(fs.readFileSync(packet.snapshots[0].filePath), buffer);
  const read = () => loadIdeVerdictForBuild({ verdictPath: expectedVerdictFile,
    expectedDnaIrHash: dnaIrHash, expectedBuildOutputHash: buildOutputHash });
  for (const key of ['dnaIrHash', 'buildOutputHash']) {
    fs.writeFileSync(expectedVerdictFile, JSON.stringify({ ...packet.verdictTemplate, [key]: '0'.repeat(64) }));
    assert.throws(read, new RegExp(key));
  }
  fs.writeFileSync(expectedVerdictFile, JSON.stringify(packet.verdictTemplate));
  assert.deepEqual(JSON.parse(read()), packet.verdictTemplate);
});
