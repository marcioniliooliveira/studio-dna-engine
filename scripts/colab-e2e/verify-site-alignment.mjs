import path from "node:path";
import { launchColabBrowser, ARTIFACT_DIR, urlFor } from "./playwright-helper.mjs";

const URL_DESKTOP = urlFor("/index.html?hud=0&intro=2");
const URL_LAB = urlFor("/chapter1-lab.html?v=11");

function assert(cond, msg, failures) {
  if (!cond) failures.push(msg);
}

async function run() {
  const browser = await launchColabBrowser();
  const failures = [];
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const requestedFonts = [];

  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();

  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("response", (res) => {
    const u = res.url();
    if (res.status() >= 400) failedRequests.push({ url: u, status: res.status() });
    if (u.includes("/fonts/")) requestedFonts.push({ url: u, status: res.status() });
  });

  await page.goto(URL_DESKTOP, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.__HERO_SETTLED__ === true, null, { timeout: 22000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);

  // 1. Font license & family audit
  const fontAudit = await page.evaluate(() => {
    const heroName = document.querySelector("[data-hero-display-first]");
    const heroTag = document.querySelector("[data-loading-tagline]");
    const ch1Intro = document.querySelector("[data-about-reveal-intro]");
    const ch1Em = document.querySelector("[data-section='home-about'] [data-dissolve-accent]");
    return {
      manrope400: document.fonts.check('400 16px "Manrope"'),
      manrope500: document.fonts.check('500 16px "Manrope"'),
      spectralItalic: document.fonts.check('italic 400 16px "Spectral"'),
      instrumentSerif: document.fonts.check('400 24px "Instrument Serif"'),
      heroNameFont: heroName ? getComputedStyle(heroName).fontFamily : null,
      heroTagFont: heroTag ? getComputedStyle(heroTag).fontFamily : null,
      ch1IntroFont: ch1Intro ? getComputedStyle(ch1Intro).fontFamily : null,
      ch1EmFont: ch1Em ? getComputedStyle(ch1Em).fontFamily : null,
      ch1EmStyle: ch1Em ? getComputedStyle(ch1Em).fontStyle : null,
      ch1EmWeight: ch1Em ? getComputedStyle(ch1Em).fontWeight : null,
      heroOverflow: heroName && document.querySelector(".hero-olimpo-right")
        ? heroName.getBoundingClientRect().right > document.querySelector(".hero-olimpo-right").getBoundingClientRect().left + 4
        : null,
      accentCountHero: document.querySelectorAll("[data-section='loading'] [data-dissolve-accent]").length,
      accentCountCh1: document.querySelectorAll("[data-section='home-about'] [data-dissolve-accent]").length,
      accentCountServices: document.querySelectorAll("[data-services-section] [data-dissolve-accent]").length,
      accentCountCh3: document.querySelectorAll("#chapter3-stage-viewport [data-ch3-panel] [data-dissolve-accent]").length,
      accentCountCh5: document.querySelectorAll("#chapter3-stage-viewport [data-ch5-info] [data-dissolve-accent]").length,
      accentCountContact: document.querySelectorAll("[data-section='home-footer'] [data-dissolve-accent]").length,
      heroTagOpacity: heroTag ? getComputedStyle(heroTag).opacity : null,
      heroEmOpacities: [...document.querySelectorAll("[data-section='loading'] [data-dissolve-accent]")].map((e) => getComputedStyle(e).opacity),
      revealPreset: window.__SITE_REVEAL_PRESET__ || null,
    };
  });

  assert(
    fontAudit.revealPreset &&
      fontAudit.revealPreset.baseDur === 1.5 &&
      fontAudit.revealPreset.baseStagger === 0 &&
      fontAudit.revealPreset.parentScale === 0.35 &&
      fontAudit.revealPreset.accentDelayAfterParent === 0.02 &&
      fontAudit.revealPreset.accentDur === 1.5 &&
      fontAudit.revealPreset.accentStagger === 0.04 &&
      fontAudit.revealPreset.accentEdge === 0.16 &&
      fontAudit.revealPreset.noiseScale === 5 &&
      fontAudit.revealPreset.baseEase === "sine.out" &&
      fontAudit.revealPreset.accentEase === "power3.out",
    `Unexpected __SITE_REVEAL_PRESET__: ${JSON.stringify(fontAudit.revealPreset)}`,
    failures
  );
  assert(fontAudit.heroEmOpacities.length >= 2 && fontAudit.heroEmOpacities.every((o) => o === "1"), `Hero accents not settled: ${JSON.stringify(fontAudit.heroEmOpacities)}`, failures);

  const ppRequests = requestedFonts.filter((r) => /PPEditorial|PPNeue/i.test(r.url));
  assert(ppRequests.length === 0, `Proprietary PP font requested: ${JSON.stringify(ppRequests)}`, failures);
  assert(fontAudit.manrope400 && fontAudit.manrope500, "Manrope 400/500 not loaded", failures);
  assert(fontAudit.spectralItalic, "Spectral italic 400 not loaded", failures);
  assert(fontAudit.instrumentSerif, "Instrument Serif 400 not loaded", failures);
  assert(String(fontAudit.heroNameFont).includes("Instrument Serif"), `Hero display font is ${fontAudit.heroNameFont}`, failures);
  assert(String(fontAudit.heroTagFont).includes("Manrope"), `Hero body font is ${fontAudit.heroTagFont}`, failures);
  assert(String(fontAudit.ch1EmFont).includes("Spectral") && fontAudit.ch1EmStyle === "italic", `Ch1 accent font mismatch: ${fontAudit.ch1EmFont} ${fontAudit.ch1EmStyle}`, failures);
  assert(fontAudit.accentCountCh1 >= 3, `Expected >=3 Ch1 accents, got ${fontAudit.accentCountCh1}`, failures);
  assert(fontAudit.accentCountServices >= 2, `Expected >=2 Services accents, got ${fontAudit.accentCountServices}`, failures);
  assert(fontAudit.accentCountCh3 >= 4, `Expected >=4 Ch3 stage accents, got ${fontAudit.accentCountCh3}`, failures);
  assert(fontAudit.accentCountCh5 >= 5, `Expected >=5 Ch5 gallery accents, got ${fontAudit.accentCountCh5}`, failures);
  assert(fontAudit.accentCountContact >= 1, `Expected >=1 Contact accent, got ${fontAudit.accentCountContact}`, failures);
  assert(fontAudit.heroOverflow === false, "Hero name collides horizontally with tagline", failures);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, "prod-align-01-hero.png") });

  // 2. Scroll to Chapter I (About) flush at 1366px
  await page.evaluate(() => {
    window.scrollTo(0, 1366);
  });
  await page.waitForTimeout(300);

  const ch1EarlyPhase = await page.evaluate(() => {
    const intro = document.querySelector("[data-section='home-about'] [data-about-reveal-intro]");
    const baseSegs = [...document.querySelectorAll("[data-section='home-about'] [data-dissolve-base]")];
    const accents = [...document.querySelectorAll("[data-section='home-about'] [data-dissolve-accent]")];
    return {
      introDissolving: intro?.getAttribute("data-dissolving"),
      baseSegCount: baseSegs.length,
      accentOpacitiesEarly: accents.map((a) => getComputedStyle(a).opacity),
    };
  });
  assert(ch1EarlyPhase.introDissolving === "true", `Ch1 intro not dissolving early: ${JSON.stringify(ch1EarlyPhase)}`, failures);
  assert(ch1EarlyPhase.baseSegCount === 0, `Expected 0 inline [data-dissolve-base] spans, got ${ch1EarlyPhase.baseSegCount}`, failures);
  assert(ch1EarlyPhase.accentOpacitiesEarly.every((o) => o === "0"), `Ch1 accents appeared prematurely at 300ms: ${JSON.stringify(ch1EarlyPhase)}`, failures);

  await page.waitForTimeout(650);
  const ch1OverlapPhase = await page.evaluate(() => {
    const intro = document.querySelector("[data-section='home-about'] [data-about-reveal-intro]");
    const accents = [...document.querySelectorAll("[data-section='home-about'] [data-dissolve-accent]")];
    return {
      introFilterMid: intro?.style.filter || "",
      introOpacityMid: intro ? getComputedStyle(intro).opacity : null,
      accentOpacitiesMid: accents.map((a) => Number(getComputedStyle(a).opacity)),
    };
  });
  assert(
    ch1OverlapPhase.introFilterMid === "" &&
      ch1OverlapPhase.introOpacityMid === "1" &&
      ch1OverlapPhase.accentOpacitiesMid.some((o) => o > 0),
    `Ch1 expected clean settled <p> while highlights bloom around 950ms: ${JSON.stringify(ch1OverlapPhase)}`,
    failures
  );
  await page.screenshot({ path: path.join(ARTIFACT_DIR, "prod-align-mid-overlap.png") });

  await page.waitForTimeout(1600);

  const ch1Check = await page.evaluate(() => {
    const sec = document.querySelector("[data-section='home-about']");
    const bl = sec?.querySelector(".ch1-v11-bl");
    const prin = sec?.querySelector(".ch1-principles");
    const cta = sec?.querySelector("[data-about-cta]");
    const portrait = sec?.querySelector(".ch1-portrait-frame") || sec?.querySelector("[data-about-reveal-group-image-shell]");
    const intro = sec?.querySelector("[data-about-reveal-intro]");
    const accents = [...(sec?.querySelectorAll("[data-dissolve-accent]") || [])];
    const rBl = bl?.getBoundingClientRect();
    const rPrin = prin?.getBoundingClientRect();
    const rCta = cta?.getBoundingClientRect();
    const rPort = portrait?.getBoundingClientRect();
    return {
      hasV11: Boolean(sec?.querySelector(".ch1-layout-v11")),
      blPaddingTop: bl ? getComputedStyle(bl).paddingTop : null,
      blBorderTop: bl ? getComputedStyle(bl).borderTopStyle : null,
      midDeltaPx: rPrin && rCta ? Number(Math.abs((rPrin.top + rPrin.height / 2) - (rCta.top + rCta.height / 2)).toFixed(2)) : null,
      prinTopFromBorder: rBl && rPrin ? Number((rPrin.top - (rBl.top + 1)).toFixed(1)) : null,
      portraitOverlapBl: rBl && rPort ? (rPort.left < rBl.right && rPort.right > rBl.left && rPort.top < rBl.bottom && rPort.bottom > rBl.top) : null,
      introOpacity: intro ? getComputedStyle(intro).opacity : null,
      accentOpacities: accents.map((a) => getComputedStyle(a).opacity),
      residualFilters: document.querySelectorAll("#dissolve-svg-pool filter").length,
    };
  });

  assert(ch1Check.hasV11, "Chapter I missing .ch1-layout-v11 structure", failures);
  assert(ch1Check.blPaddingTop === "16px" && ch1Check.blBorderTop === "solid", `Ch1 footer border/padding wrong: ${JSON.stringify(ch1Check)}`, failures);
  assert(ch1Check.midDeltaPx !== null && ch1Check.midDeltaPx <= 2, `Ch1 footer center alignment delta=${ch1Check.midDeltaPx}px`, failures);
  assert(ch1Check.portraitOverlapBl === false, "Ch1 portrait overlaps bottom-left footer", failures);
  assert(ch1Check.introOpacity === "1", `Ch1 intro opacity=${ch1Check.introOpacity}`, failures);
  assert(ch1Check.accentOpacities.every((o) => o === "1"), `Ch1 accents not settled: ${JSON.stringify(ch1Check.accentOpacities)}`, failures);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, "prod-align-02-ch1.png") });

  // 3. Scroll to Services Entry & Ch3 Stage & test rapid forward/back scrub
  if (typeof (await page.evaluate(() => typeof window.__SCROLL_TO_CH3_INDEX__)) === "string" && await page.evaluate(() => typeof window.__SCROLL_TO_CH3_INDEX__ === "function")) {
    await page.evaluate(() => window.__SCROLL_TO_CH3_INDEX__(0, "instant"));
    await page.waitForTimeout(1800);
    await page.evaluate(() => window.__SCROLL_TO_CH3_INDEX__(2, "instant"));
    await page.waitForTimeout(180);
    await page.evaluate(() => window.__SCROLL_TO_CH3_INDEX__(1, "instant"));
    await page.waitForTimeout(2200);
    const ch3Check = await page.evaluate(() => {
      const p1 = document.querySelector('[data-ch3-panel="1"]');
      const desc = p1?.querySelector(".ch3-chapter-desc");
      const ems = [...(p1?.querySelectorAll("[data-dissolve-accent]") || [])];
      const p2Ems = [...(document.querySelector('[data-ch3-panel="2"]')?.querySelectorAll("[data-dissolve-accent]") || [])];
      return {
        p1DescOpacity: desc ? getComputedStyle(desc).opacity : null,
        p1EmOpacities: ems.map((e) => getComputedStyle(e).opacity),
        p2EmInlineOpacitiesAfterCancel: p2Ems.map((e) => e.style.opacity),
        poolFilters: document.querySelectorAll("#dissolve-svg-pool filter").length,
      };
    });
    assert(ch3Check.p1DescOpacity === "1", `Ch3 p1 desc opacity=${ch3Check.p1DescOpacity}`, failures);
    assert(ch3Check.p1EmOpacities.every((o) => o === "1"), `Ch3 p1 accents stuck: ${JSON.stringify(ch3Check.p1EmOpacities)}`, failures);
    assert(ch3Check.p2EmInlineOpacitiesAfterCancel.every((o) => o === "" || o === "1"), `Cancelled panel accent stuck at opacity 0: ${JSON.stringify(ch3Check.p2EmInlineOpacitiesAfterCancel)}`, failures);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, "prod-align-03-ch3-stage.png") });

    await page.evaluate(() => window.__SCROLL_TO_CH5_CARD__?.(2, "instant"));
    await page.waitForTimeout(2200);
    const ch5Check = await page.evaluate(() => {
      const info2 = document.querySelector('[data-ch5-info="2"]');
      const ems = [...(info2?.querySelectorAll("[data-dissolve-accent]") || [])];
      return {
        descOpacity: info2?.querySelector(".ch5-project-desc") ? getComputedStyle(info2.querySelector(".ch5-project-desc")).opacity : null,
        emOpacities: ems.map((e) => getComputedStyle(e).opacity),
      };
    });
    assert(ch5Check.descOpacity === "1" && ch5Check.emOpacities.every((o) => o === "1"), `Ch5 card2 check failed: ${JSON.stringify(ch5Check)}`, failures);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, "prod-align-04-ch4-gallery.png") });
  } else {
    failures.push("__SCROLL_TO_CH3_INDEX__ not available");
  }

  // 4. Scroll to end (Contact / Footer)
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(3500);
  const contactCheck = await page.evaluate(() => {
    const sec = document.querySelector("[data-section='home-footer']");
    const tagline = sec?.querySelector("[data-contact-tagline]");
    const ems = [...(sec?.querySelectorAll("[data-dissolve-accent]") || [])];
    const mail = sec?.querySelector("[data-from-link-underline]");
    return {
      taglineOpacity: tagline ? getComputedStyle(tagline).opacity : null,
      emOpacities: ems.map((e) => getComputedStyle(e).opacity),
      mailFont: mail ? getComputedStyle(mail).fontFamily : null,
      poolFilters: document.querySelectorAll("#dissolve-svg-pool filter").length,
    };
  });
  assert(contactCheck.taglineOpacity === "1", `Contact tagline opacity=${contactCheck.taglineOpacity}`, failures);
  assert(contactCheck.emOpacities.every((o) => o === "1"), `Contact accent opacity failed: ${JSON.stringify(contactCheck.emOpacities)}`, failures);
  assert(String(contactCheck.mailFont).includes("Manrope"), `Contact email font=${contactCheck.mailFont}`, failures);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, "prod-align-05-contact.png") });

  // 5. Mobile 390x844 check
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mPage = await mCtx.newPage();
  const mErrors = [];
  mPage.on("console", (msg) => {
    if (msg.type() === "error") mErrors.push(msg.text());
  });
  mPage.on("pageerror", (err) => mErrors.push(err.message));

  await mPage.goto(URL_DESKTOP, { waitUntil: "domcontentloaded" });
  await mPage.waitForFunction(() => window.__HERO_SETTLED__ === true, null, { timeout: 22000 });
  await mPage.evaluate(() => document.fonts.ready);
  await mPage.evaluate(() => {
    document.querySelector("[data-section='home-about']")?.scrollIntoView({ behavior: "instant" });
  });
  await mPage.waitForTimeout(3200);
  const mobileCheck = await mPage.evaluate(() => ({
    overflowX: document.documentElement.scrollWidth > window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    hasV11: Boolean(document.querySelector("[data-section='home-about'] .ch1-layout-v11")),
    emOpacities: [...document.querySelectorAll("[data-section='home-about'] [data-dissolve-accent]")].map((e) => getComputedStyle(e).opacity),
  }));
  assert(mobileCheck.overflowX === false, `Mobile horizontal overflow: ${mobileCheck.scrollWidth}/${mobileCheck.innerWidth}`, failures);
  assert(mobileCheck.emOpacities.every((o) => o === "1"), `Mobile Ch1 accents not settled: ${JSON.stringify(mobileCheck.emOpacities)}`, failures);
  await mPage.screenshot({ path: path.join(ARTIFACT_DIR, "prod-align-06-mobile-ch1.png") });
  await mCtx.close();

  // 6. Verify chapter1-lab.html halved Reveal panel & overlap screenshot
  const labPage = await context.newPage();
  const labErrors = [];
  labPage.on("console", (msg) => {
    if (msg.type() === "error") labErrors.push(msg.text());
  });
  labPage.on("pageerror", (err) => labErrors.push(err.message));
  await labPage.goto(URL_LAB, { waitUntil: "networkidle" });
  await labPage.evaluate(() => document.fonts.ready);
  await labPage.click('[data-action="toggle-reveal-panel"]');
  await labPage.waitForTimeout(120);
  await labPage.click("[data-reveal-play]");
  await labPage.waitForTimeout(950);
  const labMid = await labPage.evaluate(() => ({
    axis: document.querySelector("[data-tl-axis]")?.textContent?.trim(),
    accentOpacitiesMid: [...document.querySelectorAll("[data-dissolve-accent]")].map((a) => getComputedStyle(a).opacity),
    delayInput: document.querySelector('[data-reveal-input="accentDelayAfterParent"]')?.value,
  }));
  await labPage.screenshot({ path: path.join(ARTIFACT_DIR, "ch1-lab-mid-overlap.png") });
  await labPage.waitForTimeout(1700);
  const labEnd = await labPage.evaluate(() => ({
    accentOpacitiesEnd: [...document.querySelectorAll("[data-dissolve-accent]")].map((a) => getComputedStyle(a).opacity),
    residualFilters: document.querySelectorAll("#dissolve-svg-pool filter").length,
  }));
  assert(labEnd.accentOpacitiesEnd.every((o) => o === "1") && labEnd.residualFilters === 0, `Lab settle failed: ${JSON.stringify(labEnd)}`, failures);
  assert(labErrors.length === 0, `Lab errors: ${JSON.stringify(labErrors)}`, failures);

  assert(consoleErrors.length === 0, `Console errors: ${JSON.stringify(consoleErrors)}`, failures);
  assert(pageErrors.length === 0, `Page errors: ${JSON.stringify(pageErrors)}`, failures);
  assert(failedRequests.length === 0, `Failed requests: ${JSON.stringify(failedRequests)}`, failures);
  assert(mErrors.length === 0, `Mobile errors: ${JSON.stringify(mErrors)}`, failures);

  console.log(JSON.stringify({
    passed: failures.length === 0,
    failureCount: failures.length,
    failures,
    fontAudit,
    ch1EarlyPhase,
    ch1OverlapPhase,
    ch1Check,
    contactCheck,
    mobileCheck,
    labMid,
    labEnd,
    ppRequestCount: ppRequests.length,
  }, null, 2));

  await browser.close();
  if (failures.length > 0) process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
