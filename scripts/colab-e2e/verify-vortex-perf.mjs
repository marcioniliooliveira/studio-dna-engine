import fs from "node:fs";
import path from "node:path";
import { launchColabBrowser, SITE_DIR, ARTIFACT_DIR, urlFor } from "./playwright-helper.mjs";

function assert(cond, msg, failures) {
  if (!cond) failures.push(msg);
}

async function main() {
  const isRed = process.argv.includes("--red");
  const tag = isRed ? "red" : "green";
  const failures = [];

  const vxCss = fs.readFileSync(path.join(SITE_DIR, "styles/vortex-stage.css"), "utf8");
  const labCss = fs.readFileSync(path.join(SITE_DIR, "styles/vortex-lab.css"), "utf8");
  const mjs = fs.readFileSync(path.join(SITE_DIR, "assets/vortex-stage.mjs"), "utf8");
  const labMjs = fs.readFileSync(path.join(SITE_DIR, "assets/vortex-lab.mjs"), "utf8");

  const vxBlurCount = (vxCss.match(/backdrop-filter\s*:/gi) || []).length;
  const labBlurCount = (labCss.match(/backdrop-filter\s*:/gi) || []).length;
  const hasVertexBend = /uniform\s+float\s+uBend\s*;/.test(mjs);
  const hasRayGuard = /if\s*\(\s*uRayAmt\s*>\s*0\.001\s*\)/.test(mjs);
  const hasRingGuard = /if\s*\(\s*uRingAmt\s*>\s*0\.001\s*\)/.test(mjs);
  const hasCappedDpr = /Math\.min\s*\(\s*window\.devicePixelRatio\s*\|\|\s*1\s*,\s*1\.35\s*\)/.test(mjs);
  const hasLabCpuCanvasLoop = /canvas\.width\s*=\s*1024/.test(labMjs) || /ctx\.drawImage/.test(labMjs);

  assert(vxBlurCount === 0, `vortex-stage.css still has ${vxBlurCount} backdrop-filter rules`, failures);
  assert(labBlurCount === 0, `vortex-lab.css still has ${labBlurCount} backdrop-filter rules`, failures);
  assert(hasVertexBend, "vortex-stage.mjs still bends cards on CPU instead of vertex shader uBend", failures);
  assert(hasRayGuard && hasRingGuard, "vR backdrop shader missing ray/ring short-circuit guards", failures);
  assert(hasCappedDpr, "vortex-stage.mjs renderer pixelRatio not capped at 1.35", failures);
  assert(!hasLabCpuCanvasLoop, "vortex-lab.mjs still runs 1024x640 CPU canvas draw loops", failures);

  const browser = await launchColabBrowser();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();

  await page.addInitScript(() => {
    window.__GL_STATS__ = { texUploads: 0, drawCalls: 0, renderer: null, vendor: null };
    const origGetCtx = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (...args) {
      const gl = origGetCtx.apply(this, args);
      if (gl && !gl.__perfWrapped && (args[0] === "webgl" || args[0] === "webgl2")) {
        gl.__perfWrapped = true;
        try {
          const dbg = gl.getExtension("WEBGL_debug_renderer_info");
          if (dbg) {
            window.__GL_STATS__.vendor = gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL);
            window.__GL_STATS__.renderer = gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL);
          } else {
            window.__GL_STATS__.renderer = gl.getParameter(gl.RENDERER);
          }
        } catch {}
        const origTex = gl.texImage2D.bind(gl);
        gl.texImage2D = function (...tArgs) {
          window.__GL_STATS__.texUploads++;
          return origTex(...tArgs);
        };
        const origSub = gl.texSubImage2D.bind(gl);
        gl.texSubImage2D = function (...sArgs) {
          window.__GL_STATS__.texUploads++;
          return origSub(...sArgs);
        };
        const origDraw = gl.drawElements.bind(gl);
        gl.drawElements = function (...dArgs) {
          window.__GL_STATS__.drawCalls++;
          return origDraw(...dArgs);
        };
      }
      return gl;
    };
  });

  await page.goto(urlFor("/vortex-lab.html"), { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__VORTEX_STAGE__?.webglReady === true, null, { timeout: 20000 });
  // Allow initial one-time WebP decode + GPU texture uploads to settle before measuring steady-state active loop
  await page.waitForTimeout(2200);

  const bench = await page.evaluate(async () => {
    window.__GL_STATS__.texUploads = 0;
    window.__GL_STATS__.drawCalls = 0;
    const canvas = document.querySelector(".vx-stage canvas");
    const times = [];
    const start = performance.now();
    await new Promise((res) => {
      function tick(now) {
        times.push(now);
        if (now - start >= 1500) return res();
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    const deltas = [];
    for (let i = 1; i < times.length; i++) deltas.push(times[i] - times[i - 1]);
    deltas.sort((a, b) => a - b);
    const avgMs = deltas.reduce((s, v) => s + v, 0) / Math.max(1, deltas.length);
    const p95Ms = deltas[Math.floor(deltas.length * 0.95)] || 0;
    return {
      glVendor: window.__GL_STATS__.vendor,
      glRenderer: window.__GL_STATS__.renderer,
      canvasWidth: canvas?.width || 0,
      canvasHeight: canvas?.height || 0,
      framesRendered: deltas.length,
      avgFrameMs: Number(avgMs.toFixed(1)),
      p95FrameMs: Number(p95Ms.toFixed(1)),
      texUploadsDuring1500ms: window.__GL_STATS__.texUploads,
      drawCallsDuring1500ms: window.__GL_STATS__.drawCalls,
    };
  });

  assert(bench.canvasWidth <= Math.round(1440 * 1.35) + 2, `Canvas width too high under DPR 2: ${bench.canvasWidth}`, failures);
  assert(bench.texUploadsDuring1500ms === 0, `Static GPU reel mode still triggered ${bench.texUploadsDuring1500ms} per-frame texImage2D uploads!`, failures);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, `vortex-perf-${tag}.png`) });
  console.log(JSON.stringify({ mode: tag, passed: failures.length === 0, failureCount: failures.length, failures, bench }, null, 2));
  await browser.close();
  if (failures.length > 0 && !isRed) process.exit(1);
}

main().catch((err) => { console.error(err); process.exit(1); });
