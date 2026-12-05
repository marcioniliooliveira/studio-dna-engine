import { g as gsap } from "./setup.ehf6vWB0.js";
import { a as revealLines, r as onSectionReveal } from "./lineReveal.H_AATCsH.js";
import { w as waitForLoadingIntro } from "./loadingIntroGate.BVGlbxOq.js";
import { p as isReducedMotion } from "./motion.C0Ky0Fmd.js";

function initChapter2MoreWork() {
  const sectionEl = document.querySelector("[data-more-work-section]");
  if (!(sectionEl instanceof HTMLElement)) return () => {};

  const kickerEl = sectionEl.querySelector("[data-reveal-line]");
  const moreEl = sectionEl.querySelector("[data-more-work-more]");
  const workEl = sectionEl.querySelector("[data-more-work-work]");
  const targets = [kickerEl, moreEl, workEl].filter(Boolean);
  if (targets.length === 0) return () => {};

  if (isReducedMotion()) {
    gsap.set(targets, { opacity: 1 });
    return () => {};
  }

  let tl = null;
  const stopListener = onSectionReveal("work", () => {
    tl = revealLines(targets);
  });

  return () => {
    stopListener();
    tl?.kill();
  };
}

waitForLoadingIntro(() => {
  const killMoreWork = initChapter2MoreWork();
  window.addEventListener(
    "pagehide",
    (ev) => {
      if (!ev.persisted) killMoreWork();
    },
    { once: true }
  );
});
