import { g as gsap } from "./setup.ehf6vWB0.js";
import { r as readHeaderTheme, a as applyHeaderTheme } from "./headerTheme.BVy9gA6p.js";
import { m as markIntroDone, b as markHeaderReady, c as markTaglineReady } from "./loadingIntroGate.BVGlbxOq.js";
import {
  DISSOLVE_PRESET,
  SITE_REVEAL_PRESET,
  HELLO_WORDS_META,
  getIntroTimingPresetId,
  getActiveIntroConfig,
  playDissolveTween,
  collectDissolveAccents,
  cleanupDissolveTargets,
  mountIntroTimingHud,
} from "../text-dissolve.mjs";

const HEADER_DEFAULT_BG = "#3A3632";

function startSaoPauloClock(sectionEl) {
  const clockEl = sectionEl.querySelector("[data-clock]");
  if (!clockEl) return () => {};
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const update = () => {
    clockEl.textContent = fmt.format(new Date());
  };
  update();
  const id = window.setInterval(update, 30000);
  return () => window.clearInterval(id);
}

function syncHeaderForHero(sectionEl, headerEl) {
  sectionEl.dataset.headerBg = HEADER_DEFAULT_BG;
  const theme = readHeaderTheme(sectionEl);
  if (theme) applyHeaderTheme(headerEl, theme);
}

function notifyHeroSettled() {
  if (window.__HERO_SETTLED__) return;
  window.__HERO_SETTLED__ = true;
  window.dispatchEvent(new Event("portfolio:hero-settled"));
}

function showInstantHero(sectionEl, headerEl, overlayEl) {
  if (overlayEl) {
    overlayEl.style.display = "none";
    overlayEl.dataset.done = "true";
  }
  if (headerEl) gsap.set(headerEl, { opacity: 1 });
  const targets = [
    sectionEl.querySelector("[data-hero-display-first]"),
    sectionEl.querySelector("[data-hero-display-second]"),
    sectionEl.querySelector("[data-loading-tagline]"),
    sectionEl.querySelector("[data-hero-meta]"),
    ...sectionEl.querySelectorAll("[data-dissolve-accent]"),
  ].filter(Boolean);
  gsap.set(targets, { opacity: 1, clearProps: "transform,filter" });
  syncHeaderForHero(sectionEl, headerEl);
  markHeaderReady();
  markTaglineReady();
  markIntroDone();
  notifyHeroSettled();
}

function initHelloIntro() {
  const sectionEl = document.querySelector("[data-section='loading']");
  const headerEl = document.querySelector("[data-intro-header]");
  const overlayEl = document.getElementById("hello-loader-overlay");

  if (!sectionEl || !headerEl) {
    markIntroDone();
    notifyHeroSettled();
    return () => {};
  }

  const stopClock = startSaoPauloClock(sectionEl);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduced) {
    showInstantHero(sectionEl, headerEl, overlayEl);
    const unmountHud = mountIntroTimingHud();
    return () => {
      stopClock();
      unmountHud();
    };
  }

  const firstEl = sectionEl.querySelector("[data-hero-display-first]");
  const secondEl = sectionEl.querySelector("[data-hero-display-second]");
  const taglineEl = sectionEl.querySelector("[data-loading-tagline]");
  const metaEl = sectionEl.querySelector("[data-hero-meta]");
  const slotA = overlayEl?.querySelector("[data-hello-slot='a']") || overlayEl?.querySelector("[data-hello-word]");
  const slotB = overlayEl?.querySelector("[data-hello-slot='b']");
  const overlayLangEl = overlayEl?.querySelector("[data-hello-lang]");

  let activeTimeline = null;

  function runIntro(isReplay = false, presetId = getIntroTimingPresetId()) {
    if (activeTimeline) {
      activeTimeline.kill();
      activeTimeline = null;
    }

    const cfg = getActiveIntroConfig(presetId);
    const heroTargets = [firstEl, secondEl, taglineEl, metaEl].filter(Boolean);
    const tagAccents = collectDissolveAccents(taglineEl ? [taglineEl] : []);

    cleanupDissolveTargets(heroTargets);
    gsap.set(heroTargets, { opacity: 0, clearProps: "filter" });
    tagAccents.forEach((em) => {
      em.style.opacity = "0";
      em.style.filter = "";
    });
    if (!isReplay || Number(getComputedStyle(headerEl).opacity) < 0.5) {
      gsap.set(headerEl, { opacity: 0 });
    }

    const tl = gsap.timeline({
      onComplete: () => {
        activeTimeline = null;
        markHeaderReady();
        markTaglineReady();
        markIntroDone();
        notifyHeroSettled();
      },
    });
    activeTimeline = tl;

    if (overlayEl && slotA) {
      const slots = slotB ? [slotA, slotB] : [slotA];
      overlayEl.style.display = "flex";
      overlayEl.dataset.done = "false";
      gsap.set(overlayEl, { opacity: 1, yPercent: 0 });
      slots.forEach((s) => {
        s.style.filter = "";
        s.style.opacity = "0";
      });

      // Smooth sequential dissolve-in -> hold -> dissolve-out per word (zero text overlap)
      let cursor = 0;
      let finishAt = 0;
      HELLO_WORDS_META.forEach((entry, idx) => {
        const isLast = idx === HELLO_WORDS_META.length - 1;
        const slotEl = slots[idx % slots.length];
        const wCfg = cfg.words[entry.key] || { in: 0.7, hold: 0.2 };
        const inDur = Math.max(0.12, wCfg.in);
        const holdDur = Math.max(0, wCfg.hold);
        const at = cursor;

        tl.call(
          () => {
            slots.forEach((s) => {
              if (s !== slotEl) {
                s.style.filter = "";
                s.style.opacity = "0";
              }
            });
            slotEl.style.filter = "";
            slotEl.classList.remove("opacity-0");
            slotEl.textContent = entry.text;
            if (overlayLangEl) overlayLangEl.textContent = entry.lang;
          },
          [],
          at
        );

        tl.add(
          playDissolveTween(gsap, slotEl, {
            fromP: 0,
            toP: 1,
            duration: inDur,
            ease: "power2.out",
            noiseScale: DISSOLVE_PRESET.homeDissolve.noiseScale,
            edge: DISSOLVE_PRESET.homeDissolve.edge,
            seed: idx * 0.71,
            crispAtRest: true,
          }),
          at
        );

        const settledEnd = at + inDur + holdDur;
        if (!isLast) {
          const outDur = Math.min(0.32, Math.max(0.18, inDur * 0.34));
          tl.add(
            playDissolveTween(gsap, slotEl, {
              fromP: 1,
              toP: 0,
              duration: outDur,
              ease: "power2.in",
              noiseScale: DISSOLVE_PRESET.homeDissolve.noiseScale,
              edge: DISSOLVE_PRESET.homeDissolve.edge,
              seed: idx * 0.71 + 0.33,
              crispAtRest: false,
            }),
            settledEnd
          );
          cursor = settledEnd + outDur + 0.02;
          finishAt = cursor;
        } else {
          cursor = settledEnd;
          finishAt = settledEnd;
        }
      });

      const exitStart = finishAt;

      tl.to(
        overlayEl,
        {
          opacity: 0,
          duration: cfg.overlayFade,
          ease: "power2.out",
          onComplete: () => {
            overlayEl.style.display = "none";
            overlayEl.dataset.done = "true";
            slots.forEach((s) => {
              s.style.filter = "";
            });
          },
        },
        exitStart
      );

      // Hero dissolve starts cleanly strictly AFTER overlay fade ends
      const heroStart = exitStart + cfg.overlayFade + cfg.heroDelayAfterOverlay;
      tl.call(
        () => {
          markHeaderReady();
          markIntroDone();
        },
        [],
        heroStart
      );
      tl.addLabel("heroIn", heroStart);
    } else {
      markHeaderReady();
      markIntroDone();
      tl.addLabel("heroIn", 0);
    }

    tl.to(headerEl, { opacity: 1, duration: 0.9, ease: "power2.out" }, "heroIn");
    tl.call(() => syncHeaderForHero(sectionEl, headerEl), [], "heroIn");

    const heroStagger = cfg.heroStagger;

    if (firstEl) {
      tl.add(
        playDissolveTween(gsap, firstEl, {
          duration: cfg.heroDuration,
          ease: "power2.out",
          noiseScale: DISSOLVE_PRESET.homeDissolve.noiseScale,
          edge: DISSOLVE_PRESET.homeDissolve.edge,
          dirMode: DISSOLVE_PRESET.homeDissolve.dirMode,
          dirBias: DISSOLVE_PRESET.homeDissolve.dirBias,
          seed: 0,
          crispAtRest: true,
        }),
        "heroIn"
      );
    }

    if (secondEl) {
      const t2 = `heroIn+=${heroStagger.toFixed(2)}`;
      tl.add(
        playDissolveTween(gsap, secondEl, {
          duration: cfg.heroDuration,
          ease: "power2.out",
          noiseScale: DISSOLVE_PRESET.homeDissolve.noiseScale,
          edge: DISSOLVE_PRESET.homeDissolve.edge,
          dirMode: DISSOLVE_PRESET.homeDissolve.dirMode,
          dirBias: DISSOLVE_PRESET.homeDissolve.dirBias,
          seed: 1.7,
          crispAtRest: true,
        }),
        t2
      );
    }

    if (taglineEl) {
      const t3Start = heroStagger * 1.45;
      const t3 = `heroIn+=${t3Start.toFixed(2)}`;
      const fullTagDur = Math.max(1.2, cfg.heroDuration * 0.8);
      const tagDur = tagAccents.length > 0
        ? fullTagDur * (SITE_REVEAL_PRESET.parentScale ?? 0.5)
        : fullTagDur;
      tl.add(
        playDissolveTween(gsap, taglineEl, {
          duration: tagDur,
          ease: "power2.out",
          noiseScale: DISSOLVE_PRESET.homeDissolve.noiseScale,
          edge: DISSOLVE_PRESET.homeDissolve.edge,
          seed: 3.1,
          crispAtRest: true,
        }),
        t3
      );
      if (tagAccents.length > 0) {
        const tagAccentBase =
          t3Start + tagDur + Math.max(0.02, SITE_REVEAL_PRESET.accentDelayAfterParent);
        tagAccents.forEach((em, idx) => {
          tl.add(
            playDissolveTween(gsap, em, {
              duration: SITE_REVEAL_PRESET.accentDur,
              ease: SITE_REVEAL_PRESET.accentEase,
              noiseScale: SITE_REVEAL_PRESET.noiseScale,
              edge: SITE_REVEAL_PRESET.accentEdge,
              seed: 8.1 + idx * 0.65,
              crispAtRest: true,
            }),
            `heroIn+=${(tagAccentBase + idx * SITE_REVEAL_PRESET.accentStagger).toFixed(2)}`
          );
        });
      }
    }

    if (metaEl) {
      const t4 = `heroIn+=${(heroStagger * 2.05).toFixed(2)}`;
      tl.add(
        playDissolveTween(gsap, metaEl, {
          duration: Math.max(1.05, cfg.heroDuration * 0.68),
          ease: "power2.out",
          noiseScale: DISSOLVE_PRESET.homeDissolve.noiseScale,
          edge: DISSOLVE_PRESET.homeDissolve.edge,
          seed: 4.5,
          crispAtRest: true,
        }),
        t4
      );
    }
  }

  const startHandle = requestAnimationFrame(() => runIntro(false, getIntroTimingPresetId()));

  const unmountHud = mountIntroTimingHud({
    onReplayIntro: (presetId) => {
      const lenis = window.__ACTIVE_LENIS__;
      if (lenis && typeof lenis.scrollTo === "function") lenis.scrollTo(0, { immediate: true, force: true });
      else window.scrollTo(0, 0);
      runIntro(true, presetId);
    },
  });

  return () => {
    cancelAnimationFrame(startHandle);
    if (activeTimeline) activeTimeline.kill();
    markHeaderReady();
    markTaglineReady();
    markIntroDone();
    notifyHeroSettled();
    stopClock();
    unmountHud();
  };
}

const cleanup = initHelloIntro();
window.addEventListener(
  "pagehide",
  (ev) => {
    if (!ev.persisted) cleanup();
  },
  { once: true }
);
