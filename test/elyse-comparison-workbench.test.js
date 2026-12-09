'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { loadContract, recordApproval, ELYSE_SLUG } = require('../src/design/reference-art-direction');
const { buildElyseCompositions } = require('../scripts/build-elyse-compositions');

test('a scoped P1 change recompiles one variant, keeps both builds, and rolls back without choosing', t => {
  const { createElyseComparison } = require('../src/workbench/elyse-comparison');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'elyse-comparison-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const source = path.resolve(__dirname, '..');
  const client = path.join(root, 'clientes', 'elyse-pilot');
  const vault = path.join(root, 'design-vault', ELYSE_SLUG);
  const assets = path.join(client, 'inputs', 'assets');
  fs.mkdirSync(assets, { recursive: true });
  fs.mkdirSync(vault, { recursive: true });
  const testBrief = {
    brand: 'Estudo de arquitetura', headline: 'Abrir para o verde', premise: 'Uma casa em uma encosta.',
    pauseTitle: 'A inclinação', pause: 'O terreno organiza o percurso.', proofTitle: 'Detalhes do projeto',
    visitTitle: 'Visite o projeto', visit: 'Percorra o caminho entre os espaços.',
    exterior: { alt: 'Vista exterior', file: 'exterior.webp' }, courtyard: { alt: 'Pátio interno', file: 'patio.webp' },
    theme: { ink: '#182519', paper: '#eff1e5', night: '#1b2a20', chalk: '#f1f0e3', accent: '#d6e3ac', rule: '#86947d' },
    details: [{ title: 'Chegada', copy: 'A entrada acompanha a pedra.' }, { title: 'Pátio', copy: 'O jardim recolhe a água.' },
      { title: 'Terraço', copy: 'O terraço abre para o horizonte.' }]
  };
  fs.writeFileSync(path.join(client, 'briefing.json'), JSON.stringify(testBrief));
  for (const name of ['exterior.webp', 'patio.webp', 'bricolage.woff2', 'bricolage-OFL.txt']) {
    fs.writeFileSync(path.join(assets, name), `Digest fixture for ${name}`);
  }
  fs.copyFileSync(path.join(source, 'design-vault', ELYSE_SLUG, 'art-direction.json'), path.join(vault, 'art-direction.json'));
  const contract = loadContract(path.join(vault, 'art-direction.json'));
  recordApproval({ contract, dataDir: path.join(root, 'data'), clientScope: 'elyse-pilot', reviewer: 'Fixture', confirmedHash: contract.contractHash });
  const baseline = buildElyseCompositions(root);
  const service = createElyseComparison({ workspaceRoot: root, baselineBuildId: baseline.buildId });
  const read = () => service.view();
  const original = read();
  assert.equal(original.selection, null);
  assert.equal(original.activeBuild.buildId, baseline.buildId);
  const variantId = 'editorial-reading';
  const baselineGutter = original.activeBuild.variants.find(v => v.id === variantId).variation.mobileGutterPx;
  const value = contract.p1.mobileGutterPx.max;
  assert.notEqual(baselineGutter, value);
  assert.throws(() => service.change({ version: original.version, variantId, value: value + 1 }), /P1/);
  assert.equal(read().version, original.version);
  const updated = service.change({ version: original.version, variantId, value });
  assert.notEqual(updated.activeBuild.buildId, baseline.buildId);
  assert.equal(updated.activeBuild.briefHash, baseline.briefHash);
  const [newEditorial, newMedia] = updated.activeBuild.variants;
  assert.equal(newEditorial.variation.mobileGutterPx, value);
  assert.notEqual(newEditorial.files['style.css'], baseline.variants[0].files['style.css']);
  assert.deepEqual(newMedia.files, baseline.variants[1].files);
  assert.throws(() => service.rollback({ version: original.version }), /STALE/);
  const restored = service.rollback({ version: updated.version });
  assert.equal(restored.activeBuild.buildId, baseline.buildId);
  assert.notEqual(restored.revisions[1].buildId, baseline.buildId);
  assert.equal(restored.selection, null);
  assert.equal(service.readFile(updated.activeBuild.buildId, variantId, 'style.css').toString().includes(`--gutter-mobile: ${value}px`), true);
  assert.throws(() => service.readFile(baseline.buildId, variantId, '../build-manifest.json'));
  assert.throws(() => service.choose({ version: restored.version, variantId, reviewer: '' }), /HUMAN_REVIEW/);
  const chosen = service.choose({ version: restored.version, variantId, reviewer: 'Pessoa revisora do fixture' });
  assert.equal(chosen.selection.buildId, baseline.buildId);
  const rebuild = service.change({ version: chosen.version, variantId, value });
  assert.equal(rebuild.activeBuild.buildId, updated.activeBuild.buildId);
  assert.equal(rebuild.selection, null);
});
