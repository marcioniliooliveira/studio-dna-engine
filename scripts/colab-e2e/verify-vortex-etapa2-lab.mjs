import path from "node:path";
import { launchColabBrowser, ARTIFACT_DIR, urlFor } from "./playwright-helper.mjs";

const URL_SITE_DEFAULT = urlFor("/index.html");
const URL_LAB = urlFor("/vortex-lab.html");

function assert(cond, msg, failures) {
  if (!cond) failures.push(msg);
}

async function main() {
  const failures = [];
  const isRed = process.argv.includes("--red");
  const tag = isRed ? "red" : "green";
  const browser = await launchColabBrowser();

  // Part 1: Default index.html (WITHOUT ?hud=0) must NOT mount the floating INTRO pill
  const ctx1 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p1 = await ctx1.newPage();
  const siteErrs = [];
  p1.on("console", (m) => { if (m.type() === "error") siteErrs.push(m.text()); });
  p1.on("pageerror", (e) => siteErrs.push(e.message));

  await p1.goto(URL_SITE_DEFAULT, { waitUntil: "domcontentloaded" });
  await p1.waitForFunction(() => window.__HERO_SETTLED__ === true, null, { timeout: 22000 });
  await p1.waitForTimeout(400);

  const hudCountDefault = await p1.locator("[data-intro-timing-hud]").count();
  assert(hudCountDefault === 0, `Floating INTRO pill still visible on default index.html (count=${hudCountDefault})`, failures);

  await p1.evaluate(() => window.__TEST_SCROLL_TO_PORTAL_PROGRESS__?.(1, 0));
  await p1.waitForTimeout(700);
  await p1.screenshot({ path: path.join(ARTIFACT_DIR, `vortex-etapa2-${tag}-site-nopill.png`) });
  await ctx1.close();

  // Part 2: vortex-lab.html interactive controls & live WebGL parameter + Video Card checks
  const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p2 = await ctx2.newPage();
  const labErrs = [];
  const labBadHttp = [];
  p2.on("console", (m) => { if (m.type() === "error") labErrs.push(m.text()); });
  p2.on("pageerror", (e) => labErrs.push(e.message));
  p2.on("response", (r) => { if (r.status() >= 400) labBadHttp.push({ url: r.url(), status: r.status() }); });

  const resp = await p2.goto(URL_LAB, { waitUntil: "domcontentloaded" });
  assert(resp && resp.status() === 200, `vortex-lab.html returned status ${resp ? resp.status() : "null"}`, failures);

  if (resp && resp.status() === 200) {
    await p2.waitForFunction(() => window.__VORTEX_STAGE__?.webglReady === true && window.__VORTEX_LAB_API__, null, { timeout: 20000 });
    await p2.evaluate(() => document.fonts.ready);
    await p2.waitForTimeout(600);

    const initLab = await p2.evaluate(() => {
      const vx = document.querySelector(".vx");
      const hudRect = document.querySelector("[data-vx-lab-hud]")?.getBoundingClientRect();
      const capRect = document.querySelector(".vx-cap")?.getBoundingClientRect();
      return {
        theme: vx?.getAttribute("data-theme"),
        bg: vx ? getComputedStyle(vx).backgroundColor : null,
        state: window.__VORTEX_LAB_API__?.getState?.() || null,
        stage: window.__VORTEX_STAGE__ || null,
        hudVisible: Boolean(hudRect),
        hudCapOverlap: Boolean(hudRect && capRect && hudRect.bottom > capRect.top - 8),
        hasUpload: Boolean(document.querySelector("[data-vx-video-upload]")),
      };
    });

    assert(initLab.hudVisible, "Lab HUD missing", failures);
    assert(!initLab.hudCapOverlap, "Lab HUD overlaps .vx-cap caption block", failures);
    assert(initLab.hasUpload, "Video uploader input missing", failures);
    assert(initLab.theme === "light", `Lab should start in light Editorial Marfim mode, got ${initLab.theme}`, failures);
    assert(initLab.state?.paletteId === "editorial", `Lab default palette not 'editorial': ${JSON.stringify(initLab.state)}`, failures);
    assert(initLab.state?.mediaMode === "video-full", `Lab default mediaMode not 'video-full': ${JSON.stringify(initLab.state)}`, failures);
    assert(initLab.stage?.videoTextureCount >= 8, `Expected >=8 live video textures, got ${initLab.stage?.videoTextureCount}`, failures);
    assert(initLab.state?.rayAmt === 0 && initLab.state?.ringAmt === 0, `Default calm preset still has rays/rings > 0: ${JSON.stringify(initLab.state)}`, failures);

    await p2.screenshot({ path: path.join(ARTIFACT_DIR, `vortex-etapa2-${tag}-lab-light-video.png`) });

    // Switch to Editorial Dark (#1F1D1B) + Framed Video + custom Fresnel & Curvature sliders
    await p2.click('[data-lab-palette="editorial"][data-lab-theme="dark"]');
    await p2.click('[data-lab-media="video-framed"]');
    await p2.locator('[data-lab-slider="fresAmt"]').fill("0.1");
    await p2.locator('[data-lab-slider="fresAmt"]').dispatchEvent("input");
    await p2.locator('[data-lab-slider="restBend"]').fill("0.22");
    await p2.locator('[data-lab-slider="restBend"]').dispatchEvent("input");
    await p2.waitForTimeout(450);

    const updatedLab = await p2.evaluate(() => ({
      theme: document.querySelector(".vx")?.getAttribute("data-theme"),
      state: window.__VORTEX_LAB_API__?.getState?.(),
      maxBendK: window.__VORTEX_STAGE__?.maxBendK,
    }));
    assert(updatedLab.theme === "dark", `Dark switch failed: ${updatedLab.theme}`, failures);
    assert(updatedLab.state?.mediaMode === "video-framed", `Framed video switch failed`, failures);
    assert(Math.abs((updatedLab.state?.fresAmt ?? -1) - 0.10) < 0.01, `Fresnel slider failed: ${updatedLab.state?.fresAmt}`, failures);
    assert(updatedLab.maxBendK !== null && updatedLab.maxBendK <= 0.23, `Curvature slider did not clamp 3D bend: ${updatedLab.maxBendK}`, failures);

    await p2.screenshot({ path: path.join(ARTIFACT_DIR, `vortex-etapa2-${tag}-lab-dark-framed.png`) });

    // Test Case modal open + static lock in Lab
    await p2.click('[data-lab-action="open-case"]');
    await p2.waitForFunction(
      () => window.__VORTEX_STAGE__?.openCaseIndex !== null &&
            typeof window.__VORTEX_STAGE__?.openBendK === "number" &&
            window.__VORTEX_STAGE__.openBendK < 0.005 &&
            typeof window.__VORTEX_STAGE__?.openCardCamQuatDot === "number" &&
            window.__VORTEX_STAGE__.openCardCamQuatDot >= 0.9999,
      null,
      { timeout: 12000 }
    );
    await p2.waitForTimeout(150);
    const caseState = await p2.evaluate(() => ({
      openCaseIndex: window.__VORTEX_STAGE__?.openCaseIndex,
      quatDot: window.__VORTEX_STAGE__?.openCardCamQuatDot,
      openBendK: window.__VORTEX_STAGE__?.openBendK,
    }));
    assert(caseState.openCaseIndex !== null, "Lab open-case toggle failed", failures);
    assert(caseState.quatDot >= 0.9999 && caseState.openBendK < 0.005, `Lab open-case invariance broken: ${JSON.stringify(caseState)}`, failures);
    await p2.screenshot({ path: path.join(ARTIFACT_DIR, `vortex-etapa2-${tag}-lab-case.png`) });
    await p2.click(".vx-close");
    await p2.waitForTimeout(350);
  }
  await ctx2.close();

  // Part 3: Mobile 390x844 Lab check
  if (!isRed) {
    const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mp = await mCtx.newPage();
    await mp.goto(URL_LAB, { waitUntil: "domcontentloaded" });
    await mp.waitForFunction(() => window.__VORTEX_STAGE__?.webglReady === true, null, { timeout: 20000 });
    await mp.waitForTimeout(500);
    const mob = await mp.evaluate(() => ({ overflowX: document.documentElement.scrollWidth > window.innerWidth }));
    assert(!mob.overflowX, "Mobile horizontal overflow in vortex-lab.html", failures);
    await mp.screenshot({ path: path.join(ARTIFACT_DIR, `vortex-etapa2-${tag}-lab-mobile.png`) });
    await mCtx.close();
  }

  assert(siteErrs.length === 0, `Default index.html errors: ${JSON.stringify(siteErrs)}`, failures);
  assert(labErrs.length === 0, `Lab console/page errors: ${JSON.stringify(labErrs)}`, failures);
  assert(labBadHttp.length === 0, `Lab HTTP >=400 errors: ${JSON.stringify(labBadHttp)}`, failures);

  console.log(JSON.stringify({ mode: tag, passed: failures.length === 0, failureCount: failures.length, failures }, null, 2));
  await browser.close();
  if (failures.length > 0 && !isRed) process.exit(1);
}

main().catch((err) => { console.error(err); process.exit(1); });
