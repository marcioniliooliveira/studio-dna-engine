import { g as gsap } from "./setup.ehf6vWB0.js";
import { s as safeRefresh } from "./safeRefresh.B6s9ntyA.js";
import { r as onSectionReveal } from "./lineReveal.H_AATCsH.js";
import { w as waitForLoadingIntro } from "./loadingIntroGate.BVGlbxOq.js";
import { p as isReducedMotion } from "./motion.C0Ky0Fmd.js";

function initServicesEntryArtwork(sectionEl) {
  const anchor = sectionEl.querySelector("[data-ch3-entry-anchor]");
  if (!anchor) return () => {};
  anchor.classList.remove("opacity-0");
  if (isReducedMotion()) return () => {};

  let reveal;
  const stop = onSectionReveal("ch3-entry", () => {
    reveal = gsap.fromTo(anchor, { clipPath: "inset(100% 0 0)" }, {
      clipPath: "inset(0 0 0)",
      duration: 1.05,
      ease: "power2.out",
      clearProps: "clipPath"
    });
  });
  return () => {
    stop();
    reveal?.kill();
  };
}

waitForLoadingIntro(() => {
  const sectionEl = document.querySelector("[data-services-section]");
  if (!sectionEl) return;
  const killServices = initServicesEntryArtwork(sectionEl);
  safeRefresh();
  window.addEventListener(
    "pagehide",
    (ev) => {
      if (!ev.persisted) killServices();
    },
    { once: true }
  );
});
