'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { once } = require('node:events');
const { createHash } = require('node:crypto');
const { chromium } = require('playwright');
const { startPreviewServer } = require('../src/server/preview-server');

const root = path.resolve(__dirname, '..');
const endpoint = '/workbench/elyse';
const widths = [[1440, 900], [1024, 800], [390, 680], [320, 640]];
const scenes = ['home', 'project', 'modal-start', 'modal-end', 'modal-return'];
const variantId = 'editorial-reading';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

async function run(reportDir) {
  fs.mkdirSync(reportDir, { recursive: true });
  const server = startPreviewServer({ workspaceDir: root, port: 0, host: '127.0.0.1', silent: true,
    dbPath: path.join(reportDir, 'preview.sqlite'), hybridRepo: { init: async () => {} } });
  if (!server.listening) await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
    page.on('pageerror', error => errors.push(error.message));
    const read = async () => {
      const response = await page.request.get(`${origin}${endpoint}/state`);
      assert.equal(response.status(), 200, await response.text());
      return response.json();
    };
    const snapshot = async () => {
      await page.locator('.pair[aria-busy=false]').waitFor();
      const rows = await page.locator('.pair article').evaluateAll(items => items.map(item => ({
        id: item.dataset.variant, ...JSON.parse(item.dataset.snapshot)
      })));
      assert.equal(rows.length, 2);
      return rows;
    };
    const archiveCss = async (build, id) => {
      const response = await page.request.get(`${origin}${endpoint}/artifact/${build}/${id}/style.css`);
      assert.equal(response.status(), 200);
      return digest(await response.body());
    };

    await page.goto(`${origin}${endpoint}`, { waitUntil: 'load' });
    await snapshot();
    const baseline = await read();
    assert.equal(baseline.selection, null, 'Keep the pilot decision pending');
    const active = baseline.activeBuild;
    const baseCss = await archiveCss(active.buildId, variantId);
    const matrix = [];
    for (const [width, height] of widths) {
      await page.locator('#viewport').selectOption(`${width},${height}`);
      for (const scene of scenes) {
        await page.locator('#scene').selectOption(scene);
        const rows = await snapshot();
        for (const row of rows) {
          assert.equal(row.width, width);
          assert.equal(row.height, height);
          assert.equal(row.dialogOpen, scene === 'modal-start' || scene === 'modal-end');
          if (scene === 'home') assert.equal(row.pageY, 0);
          if (scene === 'project') assert.ok(row.pageY > 0);
          if (scene === 'modal-start') assert.equal(row.scrollTop, 0);
          if (scene === 'modal-end') {
            assert.ok(row.maxScroll > 0);
            assert.equal(row.scrollTop, row.maxScroll);
          }
          if (scene.startsWith('modal-')) assert.equal(row.pageY, row.pageBefore);
          if (scene === 'modal-return') assert.equal(row.focusRestored, true, JSON.stringify(row));
        }
        matrix.push({ width, height, scene, variants: rows });
      }
    }

    await page.locator('#viewport').selectOption('390,680');
    await page.locator('#scene').selectOption('home');
    const originalRow = (await snapshot()).find(row => row.id === variantId);
    const afterGutter = originalRow.gutter === baseline.adjustment.max ? baseline.adjustment.min : baseline.adjustment.max;
    let edit;
    let restored;
    try {
      await page.locator('#gutter').fill(String(afterGutter));
      const buildResponse = page.waitForResponse(response => response.url().endsWith(`${endpoint}/recompile`));
      await page.getByRole('button', { name: 'Recompilar' }).click();
      const response = await buildResponse;
      assert.equal(response.status(), 200, await response.text());
      edit = await response.json();
      const changedRows = await snapshot();
      assert.equal(changedRows.find(row => row.id === variantId).gutter, afterGutter);
      assert.equal(edit.activeBuild.briefHash, active.briefHash);
      assert.notEqual(edit.activeBuild.buildId, active.buildId);
      assert.notEqual(await archiveCss(edit.activeBuild.buildId, variantId), baseCss);
      assert.deepEqual(edit.activeBuild.variants[1].files, active.variants[1].files);
      assert.equal(edit.selection, null);
    } finally {
      const current = await read();
      if (current.activeRevision !== baseline.activeRevision && current.selection === null) {
        const rollbackResponse = page.waitForResponse(response => response.url().endsWith(`${endpoint}/rollback`));
        await page.getByRole('button', { name: 'Voltar à revisão anterior' }).click();
        const response = await rollbackResponse;
        assert.equal(response.status(), 200, await response.text());
        restored = await response.json();
      }
    }
    assert.equal(restored.activeBuild.buildId, active.buildId);
    assert.equal(await archiveCss(restored.activeBuild.buildId, variantId), baseCss);
    assert.equal((await snapshot()).find(row => row.id === variantId).gutter, originalRow.gutter);
    assert.equal(restored.selection, null);
    await page.locator('#revision').selectOption(String(edit.activeRevision));
    assert.equal((await snapshot()).find(row => row.id === variantId).gutter, afterGutter);
    assert.equal(await page.getByRole('button', { name: 'Aprovar variante' }).isDisabled(), true);
    await page.locator('#revision').selectOption(String(restored.activeRevision));
    await snapshot();
    assert.deepEqual(errors, []);

    await page.locator('#viewport').selectOption('1440,900');
    await snapshot();
    await page.screenshot({ path: path.join(reportDir, 'bancada-desktop.png'), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#viewport').selectOption('390,680');
    await page.locator('#scene').selectOption('modal-end');
    await snapshot();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.screenshot({ path: path.join(reportDir, 'bancada-mobile.png'), fullPage: true });
    const report = { passed: true, browser: browser.version(), decision: 'pending', matrix, edit: {
      variantId, from: originalRow.gutter, to: afterGutter, beforeBuild: active.buildId, changedBuild: edit.activeBuild.buildId,
      rollbackBuild: restored.activeBuild.buildId, originalCssRestored: true, unchangedVariant: 'architectural-frame',
      reviewedContract: active.artDirectionHash
    } };
    fs.writeFileSync(path.join(reportDir, 'workbench-verification.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify({ ...report, matrix: matrix.length }, null, 2));
  } finally {
    await browser.close();
    server.closeAllConnections?.();
    await new Promise(resolve => server.close(resolve));
  }
}

if (require.main === module) {
  const reportDir = process.argv[2];
  assert.ok(reportDir, 'Use: node scripts/verify-elyse-workbench.js <report-dir>');
  run(path.resolve(reportDir)).catch(error => { console.error(error); process.exitCode = 1; });
}
