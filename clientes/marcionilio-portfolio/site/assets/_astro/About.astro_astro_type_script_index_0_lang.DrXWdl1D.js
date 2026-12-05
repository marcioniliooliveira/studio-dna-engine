import { p as initScrollImageReveal } from "./initScrollImageReveals.u9E5zVAx.js";
import { s as safeRefresh } from "./safeRefresh.B6s9ntyA.js";
import { g as gsap } from "./setup.ehf6vWB0.js";
import { i as initToLinkUnderlines } from "./initLinkUnderline.DiQWWF0g.js";
import { r as onSectionReveal } from "./lineReveal.H_AATCsH.js";
import { w as waitForLoadingIntro } from "./loadingIntroGate.BVGlbxOq.js";
import { p as isReducedMotion } from "./motion.C0Ky0Fmd.js";

function initAboutPortrait(sectionEl) {
  const imgShell = sectionEl.querySelector("[data-about-reveal-group-image-shell]");
  const overlayEl = imgShell?.querySelector("[data-reveal-image-overlay]");
  const imageEl = imgShell?.querySelector("[data-reveal-image]");
  if (!overlayEl || !imageEl) return () => {};

  if (isReducedMotion()) {
    const portrait = initScrollImageReveal(overlayEl, imageEl);
    return () => portrait.kill();
  }

  let portraitTimeline;
  const stopListener = onSectionReveal("about", () => {
    portraitTimeline = gsap.timeline().add(initScrollImageReveal(overlayEl, imageEl), 0.25);
  });
  return () => {
    stopListener();
    portraitTimeline?.kill();
  };
}

waitForLoadingIntro(() => {
  const sectionEl = document.querySelector("[data-section='home-about']");
  if (!(sectionEl instanceof HTMLElement)) return;
  const killPortrait = initAboutPortrait(sectionEl);
  const killLinks = initToLinkUnderlines(sectionEl);
  safeRefresh();
  window.addEventListener(
    "pagehide",
    (ev) => {
      if (!ev.persisted) {
        killPortrait();
        killLinks();
      }
    },
    { once: true }
  );
});
