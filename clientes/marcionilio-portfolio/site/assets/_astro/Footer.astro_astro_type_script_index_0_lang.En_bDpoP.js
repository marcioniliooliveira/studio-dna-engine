import { s as safeRefresh } from "./safeRefresh.B6s9ntyA.js";
import { a as initFromLinkUnderlines, i as initToLinkUnderlines } from "./initLinkUnderline.DiQWWF0g.js";
import { w as waitForLoadingIntro } from "./loadingIntroGate.BVGlbxOq.js";

waitForLoadingIntro(() => {
  const footerEl = document.querySelector("[data-section='home-footer']");
  if (!(footerEl instanceof HTMLElement)) return;

  const killFromLinks = initFromLinkUnderlines(footerEl);
  const killToLinks = initToLinkUnderlines(footerEl);
  safeRefresh();
  window.addEventListener(
    "pagehide",
    (ev) => {
      if (!ev.persisted) {

        killFromLinks();
        killToLinks();
      }
    },
    { once: true }
  );
});
