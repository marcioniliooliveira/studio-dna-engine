'use strict';

/**
 * test/framer-workspace-base.test.js
 *
 * Validates the Framer "Fresco" UI base workspace HTML and its preview-server routes:
 * 1. Existence and self-contained nature of src/workbench/framer-workspace-base.html
 * 2. Presence of Fresco & chromeStore CSS tokens, 5 shell zones, scope accent swap, and 9 Right Inspector sections
 * 3. GET /framer-workspace and GET /workbench/framer serving 200 OK HTML
 * 4. Non-regression on GET /workbench 302 redirect
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { once } = require('node:events');

const { startPreviewServer } = require('../src/server/preview-server');

const WORKSPACE_HTML_PATH = path.resolve(__dirname, '..', 'src', 'workbench', 'framer-workspace-base.html');

function requestTo(targetPort, pathname) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      host: '127.0.0.1',
      port: targetPort,
      path: pathname,
      method: 'GET',
      headers: { connection: 'close' }
    }, (res) => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: Buffer.concat(chunks).toString('utf8')
        });
      });
    });
    req.on('error', reject);
    req.end();
  });
}

test('Suite 1: framer-workspace-base.html contains Framer Fresco UI anatomy and valid inline script', () => {
  assert.ok(fs.existsSync(WORKSPACE_HTML_PATH), 'src/workbench/framer-workspace-base.html must exist');
  const html = fs.readFileSync(WORKSPACE_HTML_PATH, 'utf8');

  // Self-contained check: no external CDN script/stylesheet links
  assert.equal(/<(script|link)[^>]+https?:\/\//i.test(html), false, 'Must be 100% self-contained without external HTTP scripts/stylesheets');

  // Reactive chromeStore & Fresco tokens
  for (const token of [
    '--framerInternalUI-tabContentWidth',
    '--framerInternalUI-rightPanelWidth',
    '--framerInternalUI-chromeToolbarHeight',
    '--framerInternalUI-subHeaderHeight',
    '--framerInternalUI-floatingToolbarBottom',
    '--framerInternalUI-statusBarHeight',
    '--fresco-tint',
    '--fresco-panel-bg',
    '--fresco-row-height'
  ]) {
    assert.ok(html.includes(token), `Must define token ${token}`);
  }

  // Scope color swap (#0099ff page vs #8855ff component) and Light/Dark themes
  assert.ok(html.includes('#0099ff') || html.includes('#09f'), 'Must include page scope accent #0099ff');
  assert.ok(html.includes('#8855ff') || html.includes('#85f'), 'Must include component isolation scope accent #8855ff');
  assert.ok(html.includes('data-scope="component"'), 'Must support component isolation scope selector');
  assert.ok(html.includes('data-theme="light"'), 'Must support light theme toggle');

  // 5 structural zones + Canvas + Code mainView
  for (const marker of [
    'id="top-toolbar"',
    'id="isolation-subheader"',
    'id="left-panel"',
    'id="canvas-viewport"',
    'id="canvas-container"',
    'id="code-view-stage"',
    'id="floating-toolbar"',
    'id="status-bar"',
    'id="right-panel"'
  ]) {
    assert.ok(html.includes(marker), `Must include structural zone ${marker}`);
  }

  // Left panel tabs + Insert drawer
  for (const tab of ['Pages', 'Layers', 'Assets', 'Insert']) {
    assert.ok(html.includes(tab), `Must include Left Panel view/tab ${tab}`);
  }

  // Right panel tabs + 9 ordered Right Inspector sections (chunk-5R36M5YW.mjs)
  assert.ok(html.includes('Chat') && html.includes('Properties'), 'Must include Chat and Properties tabs');
  for (const sectionId of [
    'data-inspector-section="context-controls"',
    'data-inspector-section="position"',
    'data-inspector-section="size"',
    'data-inspector-section="layout"',
    'data-inspector-section="effects"',
    'data-inspector-section="overlays-cursor"',
    'data-inspector-section="styles"',
    'data-inspector-section="typography"',
    'data-inspector-section="scroll-a11y-overrides"'
  ]) {
    assert.ok(html.includes(sectionId), `Must include Right Inspector section ${sectionId}`);
  }

  // Validate inline JavaScript syntax using vm.Script compilation
  const scriptMatches = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.ok(scriptMatches.length > 0, 'Must contain inline script block');
  for (const match of scriptMatches) {
    assert.doesNotThrow(() => new vm.Script(match[1]), 'Inline script must parse cleanly without syntax errors');
  }
});

test('Suite 2: Preview Server exposes /framer-workspace and preserves /workbench 302 redirect', async () => {
  const fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-dna-framer-ws-'));
  const server = startPreviewServer({
    port: 0,
    rootDir: fixtureRoot,
    clientesDir: path.join(fixtureRoot, 'clientes'),
    silent: true
  });
  await once(server, 'listening');

  try {
    const port = server.address().port;

    const resPrimary = await requestTo(port, '/framer-workspace');
    assert.equal(resPrimary.statusCode, 200);
    assert.match(resPrimary.headers['content-type'], /^text\/html/);
    assert.ok(resPrimary.body.includes('--framerInternalUI-chromeToolbarHeight'));

    const resAlias = await requestTo(port, '/workbench/framer');
    assert.equal(resAlias.statusCode, 200);
    assert.match(resAlias.headers['content-type'], /^text\/html/);
    assert.ok(resAlias.body.includes('id="canvas-container"'));

    const resLegacyWorkbench = await requestTo(port, '/workbench');
    assert.equal(resLegacyWorkbench.statusCode, 302);
    assert.equal(
      resLegacyWorkbench.headers.location,
      '/clientes/marcionilio-oliveira/site/index.html?workbench=WorkStage&skipIntro=1'
    );
  } finally {
    await new Promise(resolve => server.close(resolve));
    fs.rmSync(fixtureRoot, { recursive: true, force: true });
  }
});
