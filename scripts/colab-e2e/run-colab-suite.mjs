import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createStaticSiteServer } from "./serve-local.mjs";
import { chromium, REPO_ROOT, SITE_DIR, ARTIFACT_DIR } from "./playwright-helper.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PRELOAD_PATH = path.join(REPO_ROOT, "scripts", "playwright-colab-preload.js");

function parseArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1];
  const eq = process.argv.find((a) => a.startsWith(`${flag}=`));
  return eq ? eq.slice(flag.length + 1) : fallback;
}

async function probeWebGL() {
  let browser = null;
  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 320, height: 240 } });
    const info = await page.evaluate(() => {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      if (!gl) return { supported: false, vendor: null, renderer: null };
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      const vendor = dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR);
      const renderer = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      return {
        supported: true,
        vendor,
        renderer,
        hardwareGpu: Boolean(renderer && !/swiftshader|llvmpipe|software/i.test(renderer)),
      };
    });
    await page.close();
    return info;
  } catch (err) {
    return { supported: false, error: err.message };
  } finally {
    if (browser) await browser.close().catch(() => {});
  }
}

function runCommandStep(label, cmd, args, extraEnv = {}) {
  const startedAt = Date.now();
  const prevNodeOpts = process.env.NODE_OPTIONS || "";
  const preloadFlag = `--require=${PRELOAD_PATH}`;
  const nodeOpts = prevNodeOpts.includes(preloadFlag)
    ? prevNodeOpts
    : `${prevNodeOpts} ${preloadFlag}`.trim();

  console.log(`\n=== [Colab E2E] Running ${label} ===`);
  const res = spawnSync(cmd, args, {
    cwd: REPO_ROOT,
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
    env: {
      ...process.env,
      COLAB_E2E: process.env.COLAB_E2E || "1",
      NODE_OPTIONS: nodeOpts,
      ...extraEnv,
    },
  });

  if (res.stdout) process.stdout.write(res.stdout);
  if (res.stderr) process.stderr.write(res.stderr);

  const durationMs = Date.now() - startedAt;
  const passed = res.status === 0;
  console.log(`=== [${passed ? "PASS" : "FAIL"}] ${label} (${durationMs}ms, exit=${res.status}) ===\n`);

  return {
    label,
    command: `${cmd} ${args.join(" ")}`,
    passed,
    exitCode: res.status ?? 1,
    durationMs,
    stdoutTail: (res.stdout || "").slice(-4000),
    stderrTail: (res.stderr || "").slice(-2000),
  };
}

async function main() {
  const target = parseArg("--target", process.env.E2E_TARGET || "portfolio");
  const clientSlug = parseArg("--client", process.env.CLIENT_SLUG || "marcionilio-portfolio");
  const customCmd = parseArg("--cmd", process.env.E2E_CUSTOM_CMD || null);
  const externalBaseUrl = process.env.BASE_URL || null;

  let staticServer = null;
  let activeBaseUrl = externalBaseUrl;
  const resolvedSiteDir = path.resolve(process.env.SITE_DIR || path.join(REPO_ROOT, "clientes", clientSlug, "site"));

  if (!activeBaseUrl && fs.existsSync(path.join(resolvedSiteDir, "index.html"))) {
    staticServer = createStaticSiteServer({
      siteDir: resolvedSiteDir,
      host: "127.0.0.1",
      port: Number(process.env.PORT || 4173),
    });
    const info = await staticServer.start();
    activeBaseUrl = info.baseUrl;
    console.log(`[Colab E2E] Static server listening on ${activeBaseUrl} -> ${resolvedSiteDir}`);
  }

  const webglProbe = await probeWebGL();
  console.log("[Colab E2E] WebGL Probe:", JSON.stringify(webglProbe));

  const sharedEnv = {
    BASE_URL: activeBaseUrl || "http://127.0.0.1:4173",
    SITE_DIR: resolvedSiteDir,
    ARTIFACT_DIR,
    COLAB_E2E: process.env.COLAB_E2E || "1",
  };

  const results = [];
  const wants = (name) => target === "all" || target.split(",").map((s) => s.trim()).includes(name);

  try {
    if (customCmd) {
      results.push(runCommandStep("custom", process.platform === "win32" ? "cmd.exe" : "bash", process.platform === "win32" ? ["/c", customCmd] : ["-lc", customCmd], sharedEnv));
    } else {
      if (wants("portfolio")) {
        for (const script of [
          "verify-vortex-perf.mjs",
          "verify-vortex-etapa2-lab.mjs",
          "verify-vortex-etapa1.mjs",
          "verify-site-alignment.mjs",
        ]) {
          results.push(
            runCommandStep(
              `portfolio:${script}`,
              process.execPath,
              [path.join(__dirname, script)],
              sharedEnv
            )
          );
        }
      }

      if (wants("unified")) {
        results.push(
          runCommandStep(
            `engine:unified-gate(${clientSlug})`,
            process.execPath,
            [path.join(REPO_ROOT, "scripts", "run-unified-gate.js"), clientSlug],
            sharedEnv
          )
        );
      }

      if (wants("engine-e2e")) {
        const e2eFiles = fs
          .readdirSync(path.join(REPO_ROOT, "test", "e2e"))
          .filter((f) => f.endsWith(".test.js"))
          .sort()
          .map((f) => path.join("test", "e2e", f));
        results.push(
          runCommandStep(
            "engine:node-test-e2e",
            process.execPath,
            ["--test", "--test-concurrency=1", ...e2eFiles],
            sharedEnv
          )
        );
      }

      if (wants("components")) {
        const compFiles = fs
          .readdirSync(path.join(REPO_ROOT, "test", "components"))
          .filter((f) => f.endsWith(".test.js"))
          .sort()
          .map((f) => path.join("test", "components", f));
        results.push(
          runCommandStep(
            "engine:components",
            process.execPath,
            ["--test", "--test-concurrency=1", ...compFiles],
            sharedEnv
          )
        );
      }

      if (wants("workstage")) {
        const marcionilioOliveiraDir = path.join(REPO_ROOT, "clientes", "marcionilio-oliveira", "site");
        if (fs.existsSync(marcionilioOliveiraDir)) {
          results.push(
            runCommandStep(
              "engine:playwright-workstage",
              process.platform === "win32" ? "npx.cmd" : "npx",
              ["playwright", "test", "tests/e2e/work-stage.spec.ts", "tests/e2e/challenger-viewport.spec.ts", "--workers=1"],
              sharedEnv
            )
          );
        } else {
          results.push({
            label: "engine:playwright-workstage",
            command: "npx playwright test tests/e2e/work-stage.spec.ts",
            passed: false,
            exitCode: 1,
            durationMs: 0,
            stdoutTail: "",
            stderrTail: `Missing fixture directory: ${marcionilioOliveiraDir}`,
          });
        }
      }
    }
  } finally {
    if (staticServer) await staticServer.close();
  }

  const artifacts = fs.existsSync(ARTIFACT_DIR)
    ? fs.readdirSync(ARTIFACT_DIR).filter((f) => /\.(png|json|log)$/i.test(f)).sort()
    : [];

  const summary = {
    executedAt: new Date().toISOString(),
    target,
    clientSlug,
    nodeVersion: process.version,
    platform: `${process.platform}/${process.arch}`,
    colabEnv: Boolean(process.env.COLAB_E2E === "1" || process.env.COLAB_GPU === "1"),
    webglProbe,
    passed: results.length > 0 && results.every((r) => r.passed),
    totalSuites: results.length,
    passedSuites: results.filter((r) => r.passed).length,
    failedSuites: results.filter((r) => !r.passed).length,
    results,
    artifacts,
  };

  const summaryPath = path.join(ARTIFACT_DIR, "colab-summary.json");
  fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2));
  console.log(`\n[Colab E2E] Summary written to ${summaryPath}`);
  console.log(JSON.stringify({ passed: summary.passed, passedSuites: summary.passedSuites, failedSuites: summary.failedSuites, webglProbe: summary.webglProbe }, null, 2));

  if (!summary.passed) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
