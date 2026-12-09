#!/usr/bin/env node
'use strict';

/**
 * Studio DNA Engine + Client Site -> Google Colab Playwright E2E Offload CLI
 *
 * Subcommands:
 *   node scripts/colab-offload.js pack [--client marcionilio-portfolio]
 *   node scripts/colab-offload.js push [--client marcionilio-portfolio]
 *   node scripts/colab-offload.js update-notebook [--notebook-id <ID>]
 *   node scripts/colab-offload.js submit [--target portfolio|engine-e2e|workstage|unified|all] [--client marcionilio-portfolio] [--cmd "..."] [--wait] [--timeout 900]
 *   node scripts/colab-offload.js pull [--out colab-artifacts] [--job <jobId>]
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const WORK_STATE_DIR = path.join(REPO_ROOT, '.colab-offload');
const MANIFEST_PATH = path.join(WORK_STATE_DIR, 'drive-manifest.json');
const DEFAULT_ARTIFACT_OUT = path.join(REPO_ROOT, 'colab-artifacts');

const DEFAULT_NOTEBOOK_ID = process.env.COLAB_NOTEBOOK_ID || '1UUFx0akLHijNqLoOFpijnCBeIpB0dYQa';
const DEFAULT_PARENT_FOLDER_ID = process.env.COLAB_FOLDER_ID || '1gpo9YMifD6f3W4sEqMs7VKHkkz1l1m34';
const OFFLOAD_FOLDER_NAME = 'e2e-offload';

const ENGINE_ALLOWLIST = [
  'package.json',
  'package-lock.json',
  '.npmrc',
  'playwright.config.ts',
  'tsconfig.json',
  'vite.bundle.config.mjs',
  'vite.config.mjs',
  'vitest.config.ts',
  'vitest.config.mjs',
  'src',
  'scripts',
  'bin',
  'test',
  'tests',
  '.agents'
];

function parseCliFlags(argv = process.argv.slice(2)) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const eq = token.indexOf('=');
      if (eq >= 0) {
        flags[token.slice(2, eq)] = token.slice(eq + 1);
      } else {
        const key = token.slice(2);
        const nxt = argv[i + 1];
        if (nxt && !nxt.startsWith('--')) {
          flags[key] = nxt;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else {
      positionals.push(token);
    }
  }
  return { command: positionals[0] || 'status', positionals, flags };
}

function tryParseJson(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    const startIdx = raw.search(/[\[{]/);
    if (startIdx >= 0) {
      try {
        return JSON.parse(raw.slice(startIdx));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function runGdrive(args, { expectJson = false, allowPlainFallback = false, stdioInherit = false } = {}) {
  const safeArgs = process.platform === 'win32'
    ? args.map((a) => (/[\s"&|<>^()]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a))
    : args;

  const spawnCmd = process.platform === 'win32' ? `gdrive ${safeArgs.join(' ')}` : 'gdrive';
  const spawnOpts = {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    stdio: stdioInherit ? 'inherit' : 'pipe',
    maxBuffer: 25 * 1024 * 1024,
    ...(process.platform === 'win32' ? { shell: true } : {})
  };

  const res = process.platform === 'win32'
    ? spawnSync(spawnCmd, spawnOpts)
    : spawnSync('gdrive', safeArgs, spawnOpts);

  if (res.status !== 0) {
    const errMsg = (res.stderr || res.stdout || res.error?.message || `exit ${res.status}`).trim();
    throw new Error(`gdrive ${args.join(' ')} failed: ${errMsg}`);
  }

  const raw = (res.stdout || '').trim();
  if (!expectJson) return raw;
  const parsed = tryParseJson(raw);
  if (parsed !== null || allowPlainFallback) return parsed;
  throw new Error(`Expected JSON from gdrive ${args.join(' ')}, got: ${raw.slice(0, 200)}`);
}

function loadManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  } catch {
    return {};
  }
}

function saveManifest(data) {
  fs.mkdirSync(WORK_STATE_DIR, { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(data, null, 2));
}

function collectEnginePackEntries(rootDir = REPO_ROOT) {
  return ENGINE_ALLOWLIST.filter((entry) => fs.existsSync(path.join(rootDir, entry)));
}

function resolveClientDir(clientSlug = 'marcionilio-portfolio', explicitDir = null) {
  if (explicitDir) {
    const abs = path.resolve(explicitDir);
    if (fs.existsSync(abs)) return abs;
    throw new Error(`Explicit client dir not found: ${abs}`);
  }
  const candidates = [
    path.join(REPO_ROOT, 'clientes', clientSlug),
    path.join(path.dirname(REPO_ROOT), 'studio-dna-projects', 'clientes', clientSlug)
  ];
  if (process.env.STUDIO_PROJECTS_DIR) {
    candidates.unshift(path.join(process.env.STUDIO_PROJECTS_DIR, 'clientes', clientSlug));
  }
  for (const c of candidates) {
    if (fs.existsSync(path.join(c, 'site'))) return c;
  }
  throw new Error(`Could not locate client "${clientSlug}" with a site/ directory in: ${candidates.join(', ')}`);
}

function createTarGz(outTarPath, baseDir, entries) {
  fs.mkdirSync(path.dirname(outTarPath), { recursive: true });
  const res = spawnSync('tar', ['-czf', outTarPath, '-C', baseDir, ...entries], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 25 * 1024 * 1024
  });
  if (res.status !== 0) {
    throw new Error(`tar -czf ${outTarPath} failed: ${(res.stderr || res.stdout || '').trim()}`);
  }
  const stat = fs.statSync(outTarPath);
  const sha256 = crypto.createHash('sha256').update(fs.readFileSync(outTarPath)).digest('hex');
  return { path: outTarPath, sizeBytes: stat.size, sha256 };
}

function packBundles({ clientSlug = 'marcionilio-portfolio', clientDir = null, outDir = WORK_STATE_DIR, withFixtures = false } = {}) {
  fs.mkdirSync(outDir, { recursive: true });
  const engineEntries = collectEnginePackEntries(REPO_ROOT);
  const engineTar = path.join(outDir, 'engine-bundle.tar.gz');
  const engineMeta = createTarGz(engineTar, REPO_ROOT, engineEntries);

  const resolvedClientDir = resolveClientDir(clientSlug, clientDir);
  const clientParent = path.dirname(resolvedClientDir);
  const clientBase = path.basename(resolvedClientDir);
  const clientAllowedFiles = ['site', 'DNA.md', 'brand-spec.json', 'content-slots.json', 'reference-selection.json']
    .filter((f) => fs.existsSync(path.join(resolvedClientDir, f)))
    .map((f) => path.posix.join(clientBase, f));

  const clientTar = path.join(outDir, 'client-bundle.tar.gz');
  const clientMeta = createTarGz(clientTar, clientParent, clientAllowedFiles);

  let fixturesMeta = null;
  if (withFixtures) {
    const fixtureEntries = [
      'design-vault',
      'clientes/marcionilio-oliveira',
      'clientes/flashtech-caso-04-growth',
      'copias/useplanes-com',
      'copias/jumpflex-com'
    ].filter((rel) => fs.existsSync(path.join(REPO_ROOT, rel)));
    if (fixtureEntries.length > 0) {
      fixturesMeta = createTarGz(path.join(outDir, 'fixtures-bundle.tar.gz'), REPO_ROOT, fixtureEntries);
    }
  }

  const meta = {
    packedAt: new Date().toISOString(),
    clientSlug,
    engineEntries,
    engineBundle: engineMeta,
    clientBundle: clientMeta,
    fixturesBundle: fixturesMeta
  };
  fs.writeFileSync(path.join(outDir, 'bundle-meta.json'), JSON.stringify(meta, null, 2));
  return meta;
}

function findChildByName(folderId, name, mimeType = null) {
  const items = runGdrive(['readonly', 'ls', folderId, '--max', '200', '--json'], { expectJson: true }) || [];
  return items.find((it) => it.name === name && (!mimeType || it.mimeType === mimeType)) || null;
}

function ensureDriveFolder(parentId, name) {
  const existing = findChildByName(parentId, name, 'application/vnd.google-apps.folder');
  if (existing) return existing;
  const created = runGdrive(['mutate', 'mkdir', name, '--parent', parentId, '--json'], {
    expectJson: true,
    allowPlainFallback: true
  });
  if (created?.id) return created;
  const resolved = findChildByName(parentId, name, 'application/vnd.google-apps.folder');
  if (!resolved) throw new Error(`Folder created but could not be resolved in Drive: ${name}`);
  return resolved;
}

function ensureDriveFile(parentId, localFilePath, mimeType = null) {
  const name = path.basename(localFilePath);
  const existing = findChildByName(parentId, name);
  const args = existing
    ? ['mutate', 'update', existing.id, localFilePath, '--json']
    : ['mutate', 'upload', localFilePath, '--parent', parentId, '--json'];
  if (mimeType) args.push('--mime-type', mimeType);
  const res = runGdrive(args, { expectJson: true, allowPlainFallback: true });
  if (res?.id) return res;
  const resolved = findChildByName(parentId, name);
  if (!resolved) throw new Error(`File uploaded/updated but could not be resolved in Drive: ${name}`);
  return resolved;
}

function ensureDriveTree(parentColabFolderId = DEFAULT_PARENT_FOLDER_ID) {
  const rootFolder = ensureDriveFolder(parentColabFolderId, OFFLOAD_FOLDER_NAME);
  const bundlesFolder = ensureDriveFolder(rootFolder.id, 'bundles');
  const resultsFolder = ensureDriveFolder(rootFolder.id, 'results');
  const latestResultsFolder = ensureDriveFolder(resultsFolder.id, 'latest');
  const queueFolder = ensureDriveFolder(rootFolder.id, 'queue');
  const pendingFolder = ensureDriveFolder(queueFolder.id, 'pending');
  const doneFolder = ensureDriveFolder(queueFolder.id, 'done');

  const manifest = {
    ...loadManifest(),
    parentColabFolderId,
    rootFolderId: rootFolder.id,
    bundlesFolderId: bundlesFolder.id,
    resultsFolderId: resultsFolder.id,
    latestResultsFolderId: latestResultsFolder.id,
    queueFolderId: queueFolder.id,
    pendingFolderId: pendingFolder.id,
    doneFolderId: doneFolder.id,
    updatedAt: new Date().toISOString()
  };
  saveManifest(manifest);
  return manifest;
}

function pushBundles({ clientSlug = 'marcionilio-portfolio', clientDir = null, parentFolderId = DEFAULT_PARENT_FOLDER_ID, withFixtures = false } = {}) {
  const packed = packBundles({ clientSlug, clientDir, withFixtures });
  const manifest = ensureDriveTree(parentFolderId);

  const engineDrive = ensureDriveFile(manifest.bundlesFolderId, packed.engineBundle.path);
  const clientDrive = ensureDriveFile(manifest.bundlesFolderId, packed.clientBundle.path);
  const fixturesDrive = packed.fixturesBundle
    ? ensureDriveFile(manifest.bundlesFolderId, packed.fixturesBundle.path)
    : null;
  const metaDrive = ensureDriveFile(manifest.bundlesFolderId, path.join(WORK_STATE_DIR, 'bundle-meta.json'));

  const updated = {
    ...manifest,
    clientSlug,
    engineFileId: engineDrive.id,
    clientFileId: clientDrive.id,
    fixturesFileId: fixturesDrive ? fixturesDrive.id : manifest.fixturesFileId || null,
    metaFileId: metaDrive.id,
    lastPushAt: new Date().toISOString()
  };
  saveManifest(updated);
  return { packed, drive: updated };
}

function makeMdCell(lines) {
  return {
    cell_type: 'markdown',
    metadata: {},
    source: lines.map((l) => (l.endsWith('\n') ? l : `${l}\n`))
  };
}

function makeCodeCell(lines, metadata = {}) {
  return {
    cell_type: 'code',
    execution_count: null,
    metadata,
    outputs: [],
    source: lines.map((l, idx) => (idx === lines.length - 1 ? l.replace(/\n$/, '') : (l.endsWith('\n') ? l : `${l}\n`)))
  };
}

function buildColabNotebook({ driveNotebookId = DEFAULT_NOTEBOOK_ID, baseMetadata = null } = {}) {
  const preservedMeta = baseMetadata && typeof baseMetadata === 'object' ? JSON.parse(JSON.stringify(baseMetadata)) : {};
  preservedMeta.colab = {
    provenance: [],
    machine_shape: 'hm',
    gpuType: 'T4',
    ...(preservedMeta.colab || {})
  };
  preservedMeta.kernelspec = preservedMeta.kernelspec || { name: 'python3', display_name: 'Python 3' };
  preservedMeta.language_info = preservedMeta.language_info || { name: 'python' };
  preservedMeta.accelerator = preservedMeta.accelerator || 'GPU';

  const cells = [
    makeMdCell([
      '# Studio DNA + Portfólio — Offload E2E Playwright (Colab High-RAM / GPU T4)',
      '',
      `Notebook ID: \`${driveNotebookId}\``,
      '',
      'Executa todas as suítes Playwright (Portfólio Vortex 3D, Unified Quality Gate, Engine E2E, Components e WorkStage) remotamente na VM Linux do Colab, sincronizando bundles e screenshots/relatórios direto com o Google Drive (`MyDrive/Colab Notebooks/e2e-offload`).',
      '',
      '**Fluxo:**',
      '1. Na máquina local, rode `npm run colab:push` (envia engine + site atualizado em segundos).',
      '2. Aqui no Colab (**Runtime → GPU T4**), execute **Célula 1 → Célula 2 → Célula 3** (`Run all` / `Ctrl+F9`).',
      '3. Para fila automática contínua a partir do Windows (`npm run colab:offload`), ative `ENABLE_WORKER_LOOP = True` na **Célula 5**.'
    ]),

    makeCodeCell([
      '#@title 1. Montar Google Drive e verificar GPU/RAM do Runtime',
      'import os, subprocess, json, shutil, time',
      'from pathlib import Path',
      'from google.colab import drive',
      '',
      "drive.mount('/content/drive', force_remount=False)",
      '',
      "OFFLOAD_ROOT = Path('/content/drive/MyDrive/Colab Notebooks/e2e-offload')",
      "BUNDLES_DIR = OFFLOAD_ROOT / 'bundles'",
      "RESULTS_DIR = OFFLOAD_ROOT / 'results'",
      "QUEUE_PENDING = OFFLOAD_ROOT / 'queue/pending'",
      "QUEUE_DONE = OFFLOAD_ROOT / 'queue/done'",
      'for d in [BUNDLES_DIR, RESULTS_DIR, RESULTS_DIR / "latest", QUEUE_PENDING, QUEUE_DONE]:',
      '    d.mkdir(parents=True, exist_ok=True)',
      '',
      "WORK_DIR = Path('/content/e2e-work')",
      "ENGINE_DIR = WORK_DIR / 'engine'",
      "ARTIFACTS_DIR = WORK_DIR / 'artifacts'",
      'WORK_DIR.mkdir(parents=True, exist_ok=True)',
      'ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)',
      '',
      'gpu_check = subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader"], capture_output=True, text=True)',
      'HAS_NVIDIA_GPU = gpu_check.returncode == 0',
      'print("GPU:", gpu_check.stdout.strip() if HAS_NVIDIA_GPU else "Sem GPU NVIDIA detectada (usará SwiftShader)")',
      'print("Offload root:", OFFLOAD_ROOT)',
      'print("Bundles presentes:", [p.name for p in sorted(BUNDLES_DIR.glob("*"))])'
    ]),

    makeCodeCell([
      '#@title 2. Provisionar Node 22 + Playwright Chromium + Probe WebGL GPU/SwiftShader',
      'import os, subprocess, json, time',
      '',
      'def sh(cmd, cwd=None):',
      '    print("$", cmd)',
      '    subprocess.run(cmd, shell=True, check=True, cwd=cwd)',
      '',
      '# 1) Garantir Node >= 20',
      'node_v = subprocess.run(["node", "-v"], capture_output=True, text=True)',
      'need_node = node_v.returncode != 0 or int(node_v.stdout.strip().lstrip("v").split(".")[0]) < 20',
      'if need_node:',
      '    sh("curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt-get install -y nodejs xvfb mesa-utils vulkan-tools libvulkan1")',
      'else:',
      '    print("Node OK:", node_v.stdout.strip())',
      '',
      '# 2) Desempacotar engine + cliente a partir do Drive (se meta mudou)',
      'engine_tar = BUNDLES_DIR / "engine-bundle.tar.gz"',
      'client_tar = BUNDLES_DIR / "client-bundle.tar.gz"',
      'fixtures_tar = BUNDLES_DIR / "fixtures-bundle.tar.gz"',
      'meta_file = BUNDLES_DIR / "bundle-meta.json"',
      'assert engine_tar.exists(), f"Bundle não encontrado: {engine_tar}. Rode `npm run colab:push` localmente."',
      '',
      'meta_hash = meta_file.read_text() if meta_file.exists() else str(engine_tar.stat().st_mtime)',
      'stamp_file = WORK_DIR / ".bundle-stamp"',
      'prev_stamp = stamp_file.read_text() if stamp_file.exists() else ""',
      '',
      'def sync_bundles_from_drive(force=False):',
      '    global prev_stamp',
      '    cur_meta = meta_file.read_text() if meta_file.exists() else str(engine_tar.stat().st_mtime)',
      '    if not force and cur_meta == prev_stamp and (ENGINE_DIR / "node_modules").exists():',
      '        print("Bundles e node_modules já estão sincronizados e em cache.")',
      '        return',
      '    ENGINE_DIR.mkdir(parents=True, exist_ok=True)',
      '    sh(f"tar --warning=no-unknown-keyword --no-same-owner -xzf \\"{engine_tar}\\" -C \\"{ENGINE_DIR}\\"")',
      '    clientes_dir = ENGINE_DIR / "clientes"',
      '    clientes_dir.mkdir(parents=True, exist_ok=True)',
      '    if client_tar.exists():',
      '        sh(f"tar --warning=no-unknown-keyword --no-same-owner -xzf \\"{client_tar}\\" -C \\"{clientes_dir}\\"")',
      '    if fixtures_tar.exists():',
      '        sh(f"tar --warning=no-unknown-keyword --no-same-owner -xzf \\"{fixtures_tar}\\" -C \\"{ENGINE_DIR}\\"")',
      '    if not (ENGINE_DIR / "node_modules").exists():',
      '        sh("npm install --no-audit --no-fund --legacy-peer-deps", cwd=str(ENGINE_DIR))',
      '    if not (WORK_DIR / ".pw-installed").exists():',
      '        sh("npx playwright install --with-deps chromium", cwd=str(ENGINE_DIR))',
      '        (WORK_DIR / ".pw-installed").write_text("1")',
      '    stamp_file.write_text(cur_meta)',
      '    prev_stamp = cur_meta',
      '',
      'sync_bundles_from_drive(force=True)',
      '',
      '# 3) Probe WebGL para selecionar automaticamente aceleração T4 GPU vs fallback SwiftShader',
      'probe_js = r"""',
      'const { chromium } = require("playwright");',
      'const candidates = [',
      '  { name: "vulkan", args: ["--no-sandbox","--disable-setuid-sandbox","--disable-dev-shm-usage","--ignore-gpu-blocklist","--enable-webgl","--use-gl=angle","--use-angle=vulkan","--enable-features=Vulkan"] },',
      '  { name: "gl-egl", args: ["--no-sandbox","--disable-setuid-sandbox","--disable-dev-shm-usage","--ignore-gpu-blocklist","--enable-webgl","--use-gl=angle","--use-angle=gl-egl"] },',
      '  { name: "egl", args: ["--no-sandbox","--disable-setuid-sandbox","--disable-dev-shm-usage","--ignore-gpu-blocklist","--enable-webgl","--use-gl=egl"] },',
      '  { name: "swiftshader", args: ["--no-sandbox","--disable-setuid-sandbox","--disable-dev-shm-usage","--enable-webgl","--enable-unsafe-swiftshader"] }',
      '];',
      '(async () => {',
      '  const results = [];',
      '  for (const c of candidates) {',
      '    let browser = null;',
      '    try {',
      '      browser = await chromium.launch({ headless: true, args: c.args });',
      '      const page = await browser.newPage();',
      '      const gl = await page.evaluate(() => {',
      '        const cv = document.createElement("canvas");',
      '        const ctx = cv.getContext("webgl2") || cv.getContext("webgl");',
      '        if (!ctx) return { ok: false };',
      '        const dbg = ctx.getExtension("WEBGL_debug_renderer_info");',
      '        const renderer = dbg ? ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : ctx.getParameter(ctx.RENDERER);',
      '        return { ok: true, renderer, hw: !/swiftshader|llvmpipe|software/i.test(renderer || "") };',
      '      });',
      '      results.push({ ...c, ...gl });',
      '      await browser.close();',
      '      if (gl.ok && gl.hw) break;',
      '    } catch (e) {',
      '      results.push({ name: c.name, args: c.args, ok: false, error: e.message });',
      '      if (browser) await browser.close().catch(() => {});',
      '    }',
      '  }',
      '  const best = results.find(r => r.ok && r.hw) || results.find(r => r.ok) || candidates[candidates.length - 1];',
      '  const out = { selected: best.name, hardwareGpu: Boolean(best.hw), renderer: best.renderer || null, args: best.args, results };',
      '  require("fs").writeFileSync("/content/e2e-work/pw-launch-args.json", JSON.stringify(out.args));',
      '  require("fs").writeFileSync("/content/e2e-work/webgl-probe.json", JSON.stringify(out, null, 2));',
      '  console.log("WebGL Probe OK:", out.selected, out.renderer);',
      '})();',
      '"""',
      'subprocess.run(["node", "-e", probe_js], cwd=str(ENGINE_DIR), check=True)',
      'PROBE_INFO = json.loads((WORK_DIR / "webgl-probe.json").read_text())',
      'print("WebGL Selecionado:", PROBE_INFO["selected"], "| HW GPU:", PROBE_INFO["hardwareGpu"], "| Renderer:", PROBE_INFO["renderer"])'
    ]),

    makeCodeCell([
      '#@title 3. Executar Suítes Playwright no Colab e salvar resultados no Drive',
      'import os, json, shutil, subprocess, time',
      '',
      'TARGET_SUITE = "portfolio" #@param ["portfolio", "unified", "engine-e2e", "components", "workstage", "all"]',
      'CLIENT_SLUG = "marcionilio-portfolio" #@param {type:"string"}',
      'CUSTOM_CMD = "" #@param {type:"string"}',
      '',
      'def execute_colab_suite(target=TARGET_SUITE, client_slug=CLIENT_SLUG, custom_cmd=CUSTOM_CMD, out_sub="latest"):',
      '    sync_bundles_from_drive(force=False)',
      '    run_art_dir = ARTIFACTS_DIR / out_sub',
      '    if run_art_dir.exists(): shutil.rmtree(run_art_dir)',
      '    run_art_dir.mkdir(parents=True, exist_ok=True)',
      '',
      '    env = os.environ.copy()',
      '    env["COLAB_E2E"] = "1"',
      '    env["COLAB_GPU"] = "1" if PROBE_INFO.get("hardwareGpu") else "0"',
      '    env["PLAYWRIGHT_LAUNCH_ARGS_JSON"] = (WORK_DIR / "pw-launch-args.json").read_text()',
      '    env["ARTIFACT_DIR"] = str(run_art_dir)',
      '    env["CLIENT_SLUG"] = client_slug',
      '    env["SITE_DIR"] = str(ENGINE_DIR / "clientes" / client_slug / "site")',
      '    env["E2E_TARGET"] = target',
      '',
      '    cmd = ["node", "scripts/colab-e2e/run-colab-suite.mjs", "--target", target, "--client", client_slug]',
      '    if custom_cmd:',
      '        cmd.extend(["--cmd", custom_cmd])',
      '',
      '    proc = subprocess.run(cmd, cwd=str(ENGINE_DIR), env=env)',
      '',
      '    drive_out = RESULTS_DIR / out_sub',
      '    if drive_out.exists(): shutil.rmtree(drive_out)',
      '    shutil.copytree(run_art_dir, drive_out)',
      '',
      '    stamp = time.strftime("%Y%m%d-%H%M%S")',
      '    shutil.copytree(run_art_dir, RESULTS_DIR / stamp)',
      '    print(f"Resultados copiados para Drive: {drive_out} (exit={proc.returncode})")',
      '    return proc.returncode, drive_out',
      '',
      'exit_code, LATEST_DRIVE_OUT = execute_colab_suite()',
      'assert exit_code == 0, f"Alguma suíte falhou (exit={exit_code}). Veja colab-summary.json em {LATEST_DRIVE_OUT}"'
    ]),

    makeCodeCell([
      '#@title 4. Visualizar Resumo JSON e Screenshots capturados',
      'import json',
      'from IPython.display import display, Image as IPyImage',
      '',
      'summary_path = LATEST_DRIVE_OUT / "colab-summary.json"',
      'if summary_path.exists():',
      '    data = json.loads(summary_path.read_text())',
      '    print("Status Geral:", "PASS" if data.get("passed") else "FAIL", f"({data.get(\'passedSuites\')}/{data.get(\'totalSuites\')})")',
      '    print("WebGL:", json.dumps(data.get("webglProbe")))',
      '    for r in data.get("results", []):',
      '        print(f" - {\'OK\' if r[\'passed\'] else \'FAIL\'} | {r[\'label\']} | {r[\'durationMs\']}ms")',
      '',
      'for png in sorted(LATEST_DRIVE_OUT.glob("*.png")):',
      '    print("\\nCaptura:", png.name)',
      '    display(IPyImage(filename=str(png), width=900))'
    ]),

    makeCodeCell([
      '#@title 5. (Opcional) Worker Loop Contínuo para Fila `npm run colab:offload`',
      'import time, json, shutil',
      '',
      'ENABLE_WORKER_LOOP = False #@param {type:"boolean"}',
      'POLL_SECONDS = 3 #@param {type:"number"}',
      '',
      'if ENABLE_WORKER_LOOP:',
      '    print("Worker Colab ativo! Monitorando:", QUEUE_PENDING)',
      '    while True:',
      '        jobs = sorted(QUEUE_PENDING.glob("*.json"))',
      '        for job_path in jobs:',
      '            job = json.loads(job_path.read_text())',
      '            job_id = job.get("jobId", job_path.stem)',
      '            print(f"[Worker] Executando job {job_id}: target={job.get(\'target\')} client={job.get(\'clientSlug\')}")',
      '            try:',
      '                sync_bundles_from_drive(force=bool(job.get("refreshBundles", True)))',
      '                rc, out_dir = execute_colab_suite(',
      '                    target=job.get("target", "portfolio"),',
      '                    client_slug=job.get("clientSlug", "marcionilio-portfolio"),',
      '                    custom_cmd=job.get("customCmd", ""),',
      '                    out_sub=f"jobs/{job_id}"',
      '                )',
      '                # Espelha também em latest/',
      '                latest_dir = RESULTS_DIR / "latest"',
      '                if latest_dir.exists(): shutil.rmtree(latest_dir)',
      '                shutil.copytree(out_dir, latest_dir)',
      '                done_payload = {**job, "finishedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "exitCode": rc, "passed": rc == 0, "resultsSubdir": f"jobs/{job_id}"}',
      '            except Exception as exc:',
      '                done_payload = {**job, "finishedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "exitCode": 1, "passed": False, "error": str(exc)}',
      '            (QUEUE_DONE / f"{job_id}.json").write_text(json.dumps(done_payload, indent=2))',
      '            job_path.unlink(missing_ok=True)',
      '            print(f"[Worker] Job {job_id} finalizado (passed={done_payload[\'passed\']})")',
      '        time.sleep(POLL_SECONDS)',
      'else:',
      '    print("Worker Loop desativado (mude ENABLE_WORKER_LOOP = True caso deseje escutar jobs do Windows automaticamente).")'
    ]),

    makeCodeCell([
      '#@title 6. (Opcional) Servidor WebSocket Playwright Remoto (`PLAYWRIGHT_WS_ENDPOINT`) via Cloudflared',
      'import subprocess, time, re, os',
      '',
      'START_PLAYWRIGHT_WS_SERVER = False #@param {type:"boolean"}',
      'PW_PORT = 9323 #@param {type:"integer"}',
      '',
      'if START_PLAYWRIGHT_WS_SERVER:',
      '    if not os.path.exists("/usr/local/bin/cloudflared"):',
      '        subprocess.run("curl -fsSL -o /usr/local/bin/cloudflared https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 && chmod +x /usr/local/bin/cloudflared", shell=True, check=True)',
      '    pw_log = open("/tmp/pw-server.log", "w")',
      '    cf_log = open("/tmp/cf-tunnel.log", "w")',
      '    pw_proc = subprocess.Popen(["npx", "playwright", "launch-server", "--browser", "chromium", "--port", str(PW_PORT)], cwd=str(ENGINE_DIR), stdout=pw_log, stderr=subprocess.STDOUT)',
      '    time.sleep(3)',
      '    cf_proc = subprocess.Popen(["cloudflared", "tunnel", "--no-autoupdate", "--url", f"http://127.0.0.1:{PW_PORT}"], stdout=cf_log, stderr=subprocess.STDOUT)',
      '    public_url = None',
      '    for _ in range(30):',
      '        txt = open("/tmp/cf-tunnel.log").read()',
      '        m = re.search(r"https://[a-z0-9-]+\\.trycloudflare\\.com", txt)',
      '        if m:',
      '            public_url = m.group(0)',
      '            break',
      '        time.sleep(1)',
      '    pw_txt = open("/tmp/pw-server.log").read()',
      '    ws_path_m = re.search(r"ws://127\\.0\\.0\\.1:\\d+(/\\S+)", pw_txt)',
      '    ws_suffix = ws_path_m.group(1) if ws_path_m else ""',
      '    if public_url:',
      '        wss_url = public_url.replace("https://", "wss://") + ws_suffix',
      '        print("==================================================")',
      '        print("Rode no Windows para executar Playwright remoto aqui:")',
      '        print(f"set PLAYWRIGHT_WS_ENDPOINT={wss_url}")',
      '        print("==================================================")',
      '    else:',
      '        print("Falha ao abrir túnel. Logs:", open("/tmp/cf-tunnel.log").read())',
      'else:',
      '    print("Playwright WS Server desativado.")'
    ])
  ];

  return {
    nbformat: 4,
    nbformat_minor: 0,
    metadata: preservedMeta,
    cells
  };
}

function updateNotebookOnDrive({ notebookId = DEFAULT_NOTEBOOK_ID } = {}) {
  fs.mkdirSync(WORK_STATE_DIR, { recursive: true });
  const existingPath = path.join(WORK_STATE_DIR, 'colab-existing.ipynb');
  let baseMetadata = null;
  try {
    runGdrive(['readonly', 'download', notebookId, '--out', existingPath]);
    const parsed = JSON.parse(fs.readFileSync(existingPath, 'utf8'));
    baseMetadata = parsed.metadata || null;
  } catch {
    baseMetadata = null;
  }

  const notebook = buildColabNotebook({ driveNotebookId: notebookId, baseMetadata });
  const outNbPath = path.join(WORK_STATE_DIR, 'colab-e2e-runner.ipynb');
  fs.writeFileSync(outNbPath, JSON.stringify(notebook, null, 2));

  const updated = runGdrive(
    ['mutate', 'update', notebookId, outNbPath, '--mime-type', 'application/vnd.google.colaboratory', '--json'],
    { expectJson: true }
  );
  return { outNbPath, driveFile: updated };
}

function downloadFolderFiles(folderId, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  const items = runGdrive(['readonly', 'ls', folderId, '--max', '200', '--json'], { expectJson: true }) || [];
  const downloaded = [];
  for (const item of items) {
    if (item.mimeType === 'application/vnd.google-apps.folder') continue;
    const outPath = path.join(destDir, item.name);
    runGdrive(['readonly', 'download', item.id, '--out', outPath]);
    downloaded.push(outPath);
  }
  return downloaded;
}

function pullResults({ outDir = DEFAULT_ARTIFACT_OUT, jobId = null, parentFolderId = DEFAULT_PARENT_FOLDER_ID } = {}) {
  const manifest = ensureDriveTree(parentFolderId);
  let targetFolderId = manifest.latestResultsFolderId;

  if (jobId) {
    const jobsRoot = findChildByName(manifest.resultsFolderId, 'jobs', 'application/vnd.google-apps.folder');
    const jobFolder = jobsRoot ? findChildByName(jobsRoot.id, jobId, 'application/vnd.google-apps.folder') : null;
    if (!jobFolder) throw new Error(`Job results folder not found on Drive for jobId=${jobId}`);
    targetFolderId = jobFolder.id;
  }

  const files = downloadFolderFiles(targetFolderId, outDir);
  return { outDir, count: files.length, files };
}

function submitJob({
  target = 'portfolio',
  clientSlug = 'marcionilio-portfolio',
  clientDir = null,
  customCmd = '',
  wait = false,
  withFixtures = false,
  timeoutSec = 900,
  parentFolderId = DEFAULT_PARENT_FOLDER_ID,
  outDir = DEFAULT_ARTIFACT_OUT
} = {}) {
  const needsFixtures = withFixtures || /\b(all|engine-e2e|workstage|components)\b/.test(target);
  const pushInfo = pushBundles({ clientSlug, clientDir, parentFolderId, withFixtures: needsFixtures });
  const jobId = `job-${Date.now()}`;
  const jobPayload = {
    jobId,
    submittedAt: new Date().toISOString(),
    target,
    clientSlug,
    customCmd,
    refreshBundles: true
  };
  const jobFilePath = path.join(WORK_STATE_DIR, `${jobId}.json`);
  fs.writeFileSync(jobFilePath, JSON.stringify(jobPayload, null, 2));
  const uploadedJob = ensureDriveFile(pushInfo.drive.pendingFolderId, jobFilePath);

  if (!wait) {
    return {
      status: 'queued',
      jobId,
      driveJobId: uploadedJob.id,
      notebookUrl: `https://colab.research.google.com/drive/${DEFAULT_NOTEBOOK_ID}?usp=sharing`,
      bundles: pushInfo.drive
    };
  }

  const deadline = Date.now() + timeoutSec * 1000;
  console.log(`[Colab Offload] Waiting up to ${timeoutSec}s for Colab Worker to finish ${jobId}...`);
  while (Date.now() < deadline) {
    const doneFile = findChildByName(pushInfo.drive.doneFolderId, `${jobId}.json`);
    if (doneFile) {
      const doneLocal = path.join(WORK_STATE_DIR, `${jobId}-done.json`);
      runGdrive(['readonly', 'download', doneFile.id, '--out', doneLocal]);
      const doneData = JSON.parse(fs.readFileSync(doneLocal, 'utf8'));
      const pulled = pullResults({ outDir, jobId, parentFolderId });
      return { status: 'completed', job: doneData, pulled };
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 4000);
  }

  throw new Error(
    `Timed out after ${timeoutSec}s waiting for Colab Worker on ${jobId}. ` +
    `Make sure notebook https://colab.research.google.com/drive/${DEFAULT_NOTEBOOK_ID} is open with ENABLE_WORKER_LOOP=True (or run Cells 1-3 manually).`
  );
}

function main() {
  const { command, flags } = parseCliFlags();
  const clientSlug = String(flags.client || 'marcionilio-portfolio');
  const clientDir = flags['client-dir'] ? String(flags['client-dir']) : null;
  const parentFolderId = String(flags['folder-id'] || DEFAULT_PARENT_FOLDER_ID);
  const outDir = flags.out ? path.resolve(String(flags.out)) : DEFAULT_ARTIFACT_OUT;

  const withFixtures = Boolean(flags['with-fixtures']);

  if (command === 'pack') {
    const res = packBundles({ clientSlug, clientDir, withFixtures });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (command === 'push') {
    const res = pushBundles({ clientSlug, clientDir, parentFolderId, withFixtures });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (command === 'update-notebook') {
    const notebookId = String(flags['notebook-id'] || DEFAULT_NOTEBOOK_ID);
    const res = updateNotebookOnDrive({ notebookId });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (command === 'pull') {
    const res = pullResults({ outDir, jobId: flags.job ? String(flags.job) : null, parentFolderId });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (command === 'submit') {
    const res = submitJob({
      target: String(flags.target || 'portfolio'),
      clientSlug,
      clientDir,
      customCmd: flags.cmd ? String(flags.cmd) : '',
      wait: Boolean(flags.wait),
      withFixtures,
      timeoutSec: Number(flags.timeout || 900),
      parentFolderId,
      outDir
    });
    console.log(JSON.stringify(res, null, 2));
    if (res.status === 'completed' && !res.job?.passed) process.exit(1);
    return;
  }

  console.error(`Unknown subcommand "${command}". Use: pack | push | update-notebook | submit | pull`);
  process.exit(1);
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error(err.message || err);
    process.exit(1);
  }
}

module.exports = {
  REPO_ROOT,
  DEFAULT_NOTEBOOK_ID,
  DEFAULT_PARENT_FOLDER_ID,
  ENGINE_ALLOWLIST,
  collectEnginePackEntries,
  resolveClientDir,
  packBundles,
  pushBundles,
  buildColabNotebook,
  updateNotebookOnDrive,
  pullResults,
  submitJob,
  runGdrive
};
