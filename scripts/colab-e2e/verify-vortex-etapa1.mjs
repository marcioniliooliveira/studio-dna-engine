import fs from "node:fs";
import path from "node:path";
import { launchColabBrowser, SITE_DIR, ARTIFACT_DIR, urlFor } from "./playwright-helper.mjs";

const URL_DESKTOP = urlFor("/index.html?hud=0&intro=2");

function assert(cond, msg, failures) {
  if (!cond) failures.push(msg);
}

async function main() {
  const failures = [];
  const prefix = process.argv.includes("--red") ? "red" : "green";

  // 1. Static / Shader / CSS invariants
  const cssTxt = fs.readFileSync(path.join(SITE_DIR, "styles/vortex-stage.css"), "utf8");
  const mjsTxt = fs.readFileSync(path.join(SITE_DIR, "assets/vortex-stage.mjs"), "utf8");
  const htmlTxt = fs.readFileSync(path.join(SITE_DIR, "index.html"), "utf8");

  assert(!/Anybody Variable/i.test(cssTxt), "CSS still references Anybody Variable", failures);
  assert(!/data:font\/woff2;base64/i.test(cssTxt), "CSS still embeds base64 font bloat", failures);
  assert(/--font-serif[^)]*Instrument Serif/i.test(cssTxt), "CSS missing Instrument Serif --font-serif", failures);
  assert(/--font-sans[^)]*Manrope/i.test(cssTxt), "CSS .vx missing Manrope --font-sans", failures);
  assert(!/font-stretch\s*:\s*\d+%/i.test(cssTxt), "CSS still uses condensed font-stretch percentage", failures);

  assert(!/Anybody Variable/i.test(mjsTxt), "vortex-stage.mjs still references Anybody Variable", failures);
  assert(/if\s*\(\s*uGlintAmt\s*>\s*0\.001\s*\)/.test(mjsTxt) && /this\.glintAmt=\+cfg\.glintAmt\|\|0/.test(mjsTxt), "vortex-stage.mjs uGlint not gated to default 0", failures);
  assert(!/uHover\s*\*\s*0\.035/.test(mjsTxt), "vortex-stage.mjs still contains uHover * 0.035 brighten", failures);
  assert(/this\.scrollWarpAmt=\+cfg\.scrollWarpAmt\|\|0/.test(mjsTxt), "vortex-stage.mjs scrollWarpAmt does not default to 0", failures);
  assert(/this\.caseTiltAmt=\+cfg\.caseTiltAmt\|\|0/.test(mjsTxt) && /this\.caseTiltAmt>\.001/.test(mjsTxt), "vortex-stage.mjs caseTiltAmt not gated to default 0", failures);
  assert(/<html\s+lang="pt-BR"/i.test(htmlTxt), 'index.html missing lang="pt-BR"', failures);

  // 2. Runtime Playwright verification (1440x900 desktop + 390x844 mobile)
  const browser = await launchColabBrowser();
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("response", (res) => {
    if (res.status() >= 400) failedRequests.push({ url: res.url(), status: res.status() });
  });

  console.error(`[${prefix}] opening ${URL_DESKTOP}`);
  await page.goto(URL_DESKTOP, { waitUntil: "domcontentloaded" });
  console.error(`[${prefix}] waiting __HERO_SETTLED__`);
  await page.waitForFunction(() => window.__HERO_SETTLED__ === true, null, { timeout: 22000 });
  console.error(`[${prefix}] waiting __VORTEX_STAGE__`);
  await page.waitForFunction(() => window.__VORTEX_STAGE__?.ready === true && window.__VORTEX_STAGE__?.webglReady === true, null, { timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);

  await page.evaluate(() => window.__TEST_SCROLL_TO_PORTAL_PROGRESS__?.(0.5, 0));
  await page.waitForTimeout(350);
  const portalMid = await page.evaluate(() => {
    const vp = document.getElementById("jesper-work-stage-viewport");
    return {
      clipPath: vp?.style.clipPath || "",
      visibleCount: window.__VORTEX_STAGE__?.visibleCardsCount ?? 0,
    };
  });
  assert(portalMid.clipPath.includes("polygon") || portalMid.clipPath.includes("inset"), `Portal 50% clip-path broken: ${portalMid.clipPath}`, failures);

  await page.evaluate(() => window.__TEST_SCROLL_TO_PORTAL_PROGRESS__?.(1.0, 0));
  await page.waitForTimeout(900);

  const stageFontsAndCopy = await page.evaluate(() => {
    const vx = document.querySelector(".vx");
    const mark = document.querySelector(".vx-mark");
    const capBrand = document.querySelector(".vx-cap-brand");
    const caseH = document.querySelector(".vx-h");
    const navBtns = [...document.querySelectorAll(".vx-nav .vx-btn")].map((b) => b.textContent?.trim());
    const hintText = document.querySelector(".vx-hint")?.textContent?.trim() || "";
    const cursorBold = document.querySelector(".vx-cursor-pill b")?.textContent?.trim() || "";
    const railHeader = document.querySelector("header[data-intro-header]");
    return {
      instrumentLoaded: document.fonts.check('400 64px "Instrument Serif"'),
      manropeLoaded: document.fonts.check('400 16px "Manrope"'),
      vxFont: vx ? getComputedStyle(vx).fontFamily : "",
      markFont: mark ? getComputedStyle(mark).fontFamily : "",
      markWeight: mark ? getComputedStyle(mark).fontWeight : "",
      capBrandFont: capBrand ? getComputedStyle(capBrand).fontFamily : "",
      capBrandWeight: capBrand ? getComputedStyle(capBrand).fontWeight : "",
      caseHFont: caseH ? getComputedStyle(caseH).fontFamily : "",
      navBtns,
      hintText,
      cursorBold,
      railOpacity: railHeader ? getComputedStyle(railHeader).opacity : null,
      visibleCount: window.__VORTEX_STAGE__?.visibleCardsCount ?? 0,
    };
  });

  assert(stageFontsAndCopy.instrumentLoaded && stageFontsAndCopy.manropeLoaded, `Fonts not loaded: ${JSON.stringify(stageFontsAndCopy)}`, failures);
  assert(stageFontsAndCopy.vxFont.includes("Manrope"), `.vx font mismatch: ${stageFontsAndCopy.vxFont}`, failures);
  assert(stageFontsAndCopy.markFont.includes("Instrument Serif") && stageFontsAndCopy.markWeight === "400", `.vx-mark font/weight mismatch: ${stageFontsAndCopy.markFont} / ${stageFontsAndCopy.markWeight}`, failures);
  assert(stageFontsAndCopy.capBrandFont.includes("Instrument Serif") && stageFontsAndCopy.capBrandWeight === "400", `.vx-cap-brand font/weight mismatch: ${stageFontsAndCopy.capBrandFont} / ${stageFontsAndCopy.capBrandWeight}`, failures);
  assert(stageFontsAndCopy.caseHFont.includes("Instrument Serif"), `.vx-h font mismatch: ${stageFontsAndCopy.caseHFont}`, failures);
  assert(stageFontsAndCopy.navBtns.some((t) => /Índice\s*8/.test(t)), `Index button not pt-BR: ${JSON.stringify(stageFontsAndCopy.navBtns)}`, failures);
  assert(stageFontsAndCopy.navBtns.some((t) => t === "Contato"), `Contact button not pt-BR: ${JSON.stringify(stageFontsAndCopy.navBtns)}`, failures);
  assert(/Role para navegar/i.test(stageFontsAndCopy.hintText), `Hint not pt-BR: ${stageFontsAndCopy.hintText}`, failures);
  assert(stageFontsAndCopy.cursorBold === "Ver", `Cursor action pill not 'Ver': ${stageFontsAndCopy.cursorBold}`, failures);
  assert(stageFontsAndCopy.railOpacity === "0", `Left rail header did not collapse at portal 100%: ${stageFontsAndCopy.railOpacity}`, failures);
  assert(stageFontsAndCopy.visibleCount > 0, `No WebGL cards visible: ${stageFontsAndCopy.visibleCount}`, failures);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, `vortex-etapa1-${prefix}-spiral.png`) });

  await page.evaluate(() => {
    window.__WARP_SAMPLES__ = [];
    let active = true;
    const sample = () => {
      if (!active) return;
      const st = window.__VORTEX_STAGE__;
      if (st) window.__WARP_SAMPLES__.push({ warp: st.warp ?? null, maxBendK: st.maxBendK ?? null, disp: st.disp });
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
    window.__STOP_WARP_SAMPLE__ = () => { active = false; };
  });
  for (const pVal of [0.15, 0.45, 0.8, 0.25, 0.0]) {
    await page.evaluate((v) => window.__VORTEX_SET_SCROLL_PROGRESS__?.(v), pVal);
    await page.waitForTimeout(45);
  }
  await page.waitForTimeout(350);
  const warpTelemetry = await page.evaluate(() => {
    window.__STOP_WARP_SAMPLE__?.();
    const s = window.__WARP_SAMPLES__ || [];
    return {
      sampleCount: s.length,
      hasWarpProp: s.some((x) => typeof x.warp === "number"),
      maxWarp: s.reduce((m, x) => Math.max(m, Number(x.warp ?? 999)), 0),
      maxBendK: s.reduce((m, x) => Math.max(m, Number(x.maxBendK ?? 999)), 0),
    };
  });
  assert(warpTelemetry.hasWarpProp && warpTelemetry.maxWarp >= 0.01 && warpTelemetry.maxWarp <= 0.35, `Scroll elastic warp (0.2) out of expected range: ${JSON.stringify(warpTelemetry)}`, failures);
  assert(warpTelemetry.maxBendK > 0.35 && warpTelemetry.maxBendK <= 0.50, `Card resting spiral bend out of range (expected ~0.40..0.48): ${JSON.stringify(warpTelemetry)}`, failures);

  console.error(`[${prefix}] probing hover on WebGL cards`);
  let hoveredHit = null;
  for (let y = 180; y <= 720 && !hoveredHit; y += 90) {
    for (let x = 220; x <= 1220 && !hoveredHit; x += 120) {
      await page.mouse.move(x, y);
      await page.waitForTimeout(25);
      const st = await page.evaluate(() => ({
        isHover: document.querySelector(".vx-stage")?.classList.contains("is-hover") || false,
        cursorOn: document.querySelector(".vx-cursor")?.classList.contains("is-on") || false,
        hoverScale: window.__VORTEX_STAGE__?.hoveredScale ?? null,
      }));
      if (st.isHover && st.cursorOn) hoveredHit = { x, y, ...st };
    }
  }
  await page.waitForTimeout(250);
  const hoverAfterSettle = await page.evaluate(() => ({
    hoverScale: window.__VORTEX_STAGE__?.hoveredScale ?? null,
    isHover: document.querySelector(".vx-stage")?.classList.contains("is-hover") || false,
  }));
  assert(Boolean(hoveredHit), "Could not hover any visible card on .vx-stage", failures);
  assert(hoverAfterSettle.hoverScale !== null && hoverAfterSettle.hoverScale > 1.005, `Hover silent lift missing: ${JSON.stringify(hoverAfterSettle)}`, failures);

  if (hoveredHit) {
    await page.mouse.click(hoveredHit.x, hoveredHit.y);
  } else {
    await page.click(".vx-nav button[aria-expanded]");
    await page.waitForTimeout(250);
    await page.click(".vx-list button");
  }
  await page.waitForFunction(
    () => window.__VORTEX_STAGE__?.openCaseIndex !== null &&
          typeof window.__VORTEX_STAGE__?.openBendK === "number" &&
          window.__VORTEX_STAGE__.openBendK < 0.005,
    null,
    { timeout: 15000 }
  );
  await page.waitForTimeout(150);

  await page.mouse.move(180, 180);
  await page.waitForTimeout(350);
  const clipRect = await page.evaluate(() => {
    const slot = document.querySelector(".vx-slot")?.getBoundingClientRect();
    if (!slot) return null;
    return {
      x: Math.round(slot.left + slot.width * 0.25),
      y: Math.round(slot.top + slot.height * 0.25),
      width: Math.max(40, Math.round(slot.width * 0.5)),
      height: Math.max(40, Math.round(slot.height * 0.5)),
    };
  });
  const openStateA = await page.evaluate(() => ({
    openCaseIndex: window.__VORTEX_STAGE__?.openCaseIndex ?? null,
    quatDot: window.__VORTEX_STAGE__?.openCardCamQuatDot ?? null,
    openBendK: window.__VORTEX_STAGE__?.openBendK ?? null,
    kicker: document.querySelector(".vx-k")?.textContent?.trim(),
    dtRole: document.querySelector(".vx-dl dt")?.textContent?.trim(),
    ctaText: document.querySelector(".vx-cta")?.textContent?.trim(),
  }));
  const bufA = clipRect ? await page.screenshot({ clip: clipRect }) : null;

  await page.mouse.move(1260, 720);
  await page.waitForTimeout(450);
  const openStateB = await page.evaluate(() => ({
    quatDot: window.__VORTEX_STAGE__?.openCardCamQuatDot ?? null,
    openBendK: window.__VORTEX_STAGE__?.openBendK ?? null,
  }));
  const bufB = clipRect ? await page.screenshot({ clip: clipRect }) : null;

  assert(openStateA.openCaseIndex !== null, `Case did not open: ${JSON.stringify(openStateA)}`, failures);
  assert(
    typeof openStateA.quatDot === "number" && openStateA.quatDot >= 0.9999 &&
    typeof openStateB.quatDot === "number" && openStateB.quatDot >= 0.9999,
    `Open card orientation not locked to camera (e1 pointer tilt active?): A=${openStateA.quatDot} B=${openStateB.quatDot}`,
    failures
  );
  assert(typeof openStateA.openBendK === "number" && openStateA.openBendK < 0.005, `Open card not flattened: bendK=${openStateA.openBendK}`, failures);
  assert(/Estudo\s+\d+\s*\/\s*08/.test(openStateA.kicker || ""), `Case eyebrow not pt-BR: ${openStateA.kicker}`, failures);
  assert(openStateA.dtRole === "Função", `Case role label not 'Função': ${openStateA.dtRole}`, failures);
  assert(/Estudo completo/i.test(openStateA.ctaText || ""), `Case CTA not pt-BR: ${openStateA.ctaText}`, failures);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, `vortex-etapa1-${prefix}-case.png`) });

  console.error(`[${prefix}] opening index drawer`);
  await page.click(".vx-close");
  await page.waitForTimeout(550);
  await page.click(".vx-nav button:nth-of-type(2)");
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, `vortex-etapa1-${prefix}-index.png`) });

  await ctx.close();

  console.error(`[${prefix}] opening mobile 390x844`);
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mPage = await mCtx.newPage();
  const mErrors = [];
  mPage.on("console", (msg) => {
    if (msg.type() === "error") mErrors.push(msg.text());
  });
  mPage.on("pageerror", (err) => mErrors.push(err.message));

  await mPage.goto(URL_DESKTOP, { waitUntil: "domcontentloaded" });
  await mPage.waitForFunction(() => window.__HERO_SETTLED__ === true, null, { timeout: 22000 });
  await mPage.waitForFunction(() => window.__VORTEX_STAGE__?.ready === true, null, { timeout: 15000 });
  await mPage.evaluate(() => document.fonts.ready);
  await mPage.evaluate(() => window.__TEST_SCROLL_TO_PORTAL_PROGRESS__?.(1.0, 0));
  await mPage.waitForTimeout(900);
  const mob = await mPage.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
    capBrandFont: getComputedStyle(document.querySelector(".vx-cap-brand")).fontFamily,
  }));
  assert(!mob.overflowX, "Mobile horizontal overflow detected", failures);
  assert(mob.capBrandFont.includes("Instrument Serif"), `Mobile cap brand font mismatch: ${mob.capBrandFont}`, failures);
  await mPage.screenshot({ path: path.join(ARTIFACT_DIR, `vortex-etapa1-${prefix}-mobile.png`) });
  await mCtx.close();

  assert(consoleErrors.length === 0, `Desktop console errors: ${JSON.stringify(consoleErrors)}`, failures);
  assert(pageErrors.length === 0, `Desktop page errors: ${JSON.stringify(pageErrors)}`, failures);
  assert(failedRequests.length === 0, `Failed HTTP requests: ${JSON.stringify(failedRequests)}`, failures);
  assert(mErrors.length === 0, `Mobile errors: ${JSON.stringify(mErrors)}`, failures);

  console.log(JSON.stringify({
    mode: prefix,
    passed: failures.length === 0,
    failureCount: failures.length,
    failures,
    stageFontsAndCopy,
    warpTelemetry,
    hoveredHit,
    hoverAfterSettle,
    openStateA,
    openStateB,
    pngSameBytes: Boolean(bufA && bufB && Buffer.compare(bufA, bufB) === 0),
    mob,
  }, null, 2));

  await browser.close();
  if (failures.length > 0 && prefix !== "red") process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
