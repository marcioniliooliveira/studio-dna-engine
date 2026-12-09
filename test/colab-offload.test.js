'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

test('src/utils/playwright-offload exports offload helpers & merges Colab GPU args', () => {
  const offload = require('../src/utils/playwright-offload');
  assert.equal(typeof offload.resolveLaunchOptions, 'function');
  assert.equal(typeof offload.installPlaywrightOffloadHook, 'function');
  assert.equal(typeof offload.shouldRequireColab, 'function');

  const resolved = offload.resolveLaunchOptions(
    { headless: true, args: ['--no-sandbox', '--disable-gpu'] },
    {
      COLAB_GPU: '1',
      PLAYWRIGHT_LAUNCH_ARGS_JSON: JSON.stringify(['--use-gl=angle', '--use-angle=vulkan', '--no-sandbox'])
    }
  );

  assert.equal(resolved.headless, true);
  assert.ok(!resolved.args.includes('--disable-gpu'), '--disable-gpu must be stripped when COLAB_GPU=1');
  assert.ok(resolved.args.includes('--use-gl=angle'));
  assert.ok(resolved.args.includes('--use-angle=vulkan'));
  assert.equal(resolved.args.filter((a) => a === '--no-sandbox').length, 1, 'args must be deduplicated');
});

test('installPlaywrightOffloadHook enforces PLAYWRIGHT_REQUIRE_COLAB and supports PLAYWRIGHT_WS_ENDPOINT', async () => {
  const { installPlaywrightOffloadHook } = require('../src/utils/playwright-offload');

  let launched = 0;
  let connectedUrl = null;
  const mockChromium = {
    launch: async (opts) => {
      launched += 1;
      return { opts, close: async () => {} };
    },
    connect: async (wsUrl) => {
      connectedUrl = wsUrl;
      return {
        connected: true,
        newContext: async () => ({
          route: async () => {},
          close: async () => {}
        }),
        newPage: async () => ({}),
        close: async () => {}
      };
    }
  };

  // 1) Fail-closed when PLAYWRIGHT_REQUIRE_COLAB=1 and not in Colab / WS mode
  installPlaywrightOffloadHook(
    { chromium: mockChromium },
    () => ({ PLAYWRIGHT_REQUIRE_COLAB: '1' })
  );
  await assert.rejects(
    () => mockChromium.launch({ headless: true }),
    /Colab|COLAB/i
  );
  assert.equal(launched, 0);

  // 2) Route chromium.launch() to chromium.connect(wsEndpoint) when PLAYWRIGHT_WS_ENDPOINT is set
  const mockChromiumWs = {
    launch: async () => {
      launched += 1;
      return {};
    },
    connect: mockChromium.connect
  };
  installPlaywrightOffloadHook(
    { chromium: mockChromiumWs },
    () => ({ PLAYWRIGHT_WS_ENDPOINT: 'wss://colab-pw.example.trycloudflare.com/ws', PLAYWRIGHT_REQUIRE_COLAB: '1' })
  );
  const remoteBrowser = await mockChromiumWs.launch({ headless: true });
  assert.equal(connectedUrl, 'wss://colab-pw.example.trycloudflare.com/ws');
  assert.equal(remoteBrowser.connected, true);
  assert.equal(launched, 0);
});

test('portable scripts/colab-e2e suite contains all verifiers with zero hardcoded C:/Users paths', () => {
  const e2eDir = path.join(ROOT, 'scripts', 'colab-e2e');
  const expectedFiles = [
    'playwright-helper.mjs',
    'serve-local.mjs',
    'verify-vortex-perf.mjs',
    'verify-vortex-etapa2-lab.mjs',
    'verify-vortex-etapa1.mjs',
    'verify-site-alignment.mjs',
    'run-colab-suite.mjs'
  ];

  for (const file of expectedFiles) {
    const fp = path.join(e2eDir, file);
    assert.ok(fs.existsSync(fp), `Missing portable E2E file: ${file}`);
    const content = fs.readFileSync(fp, 'utf8');
    assert.ok(!/C:\/Users\/|c:\/Users\//i.test(content), `${file} still contains hardcoded Windows C:/Users path`);
    assert.ok(!content.includes('3f06fd5a-53eb-48b9-a893-b65985313d40'), `${file} still hardcodes session artifact ID`);
  }
});

test('scripts/colab-offload builds notebook preserving High-RAM T4 GPU metadata & collects pack files cleanly', () => {
  const offloadCli = require('../scripts/colab-offload');
  assert.equal(typeof offloadCli.buildColabNotebook, 'function');
  assert.equal(typeof offloadCli.collectEnginePackEntries, 'function');

  const nb = offloadCli.buildColabNotebook({
    driveNotebookId: '1UUFx0akLHijNqLoOFpijnCBeIpB0dYQa',
    baseMetadata: {
      colab: { machine_shape: 'hm', gpuType: 'T4', auth: 'keep' },
      accelerator: 'GPU'
    }
  });

  assert.equal(nb.nbformat, 4);
  assert.equal(nb.metadata.colab.machine_shape, 'hm');
  assert.equal(nb.metadata.colab.gpuType, 'T4');
  assert.equal(nb.metadata.accelerator, 'GPU');
  assert.ok(Array.isArray(nb.cells) && nb.cells.length >= 6, 'Notebook should include setup, GPU probe, E2E runner, preview, worker loop, and WS server cells');

  const joinedSource = nb.cells.map((c) => (Array.isArray(c.source) ? c.source.join('') : c.source)).join('\n');
  assert.ok(joinedSource.includes('nvidia-smi'), 'Notebook should check NVIDIA T4 GPU');
  assert.ok(joinedSource.includes('playwright install --with-deps chromium'), 'Notebook should install Playwright Chromium deps');
  assert.ok(joinedSource.includes('run-colab-suite.mjs'), 'Notebook should invoke universal Colab E2E runner');

  const entries = offloadCli.collectEnginePackEntries(ROOT);
  assert.ok(entries.includes('package.json'));
  assert.ok(entries.includes('src'));
  assert.ok(entries.includes('scripts'));
  assert.ok(!entries.includes('node_modules'));
  assert.ok(!entries.includes('copias'));
});
