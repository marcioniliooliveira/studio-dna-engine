import { p as F } from "./motion.C0Ky0Fmd.js";
import { s as E } from "./safeRefresh.B6s9ntyA.js";
import { g as c, S as b } from "./setup.ehf6vWB0.js";
import { r as J, c as K } from "./horizontalScrollContainer.CTQOhTfX.js";
import { s as setDocScrollLocked } from "./documentScrollLock.Bf2ZIqRA.js";

const Z = 249, ee = 140, te = 85, re = 152, oe = 1.6, A = 8;

function syncRailHeader(shouldHide, isMobile) {
  const headerEl = document.querySelector("header[data-intro-header]");
  if (!headerEl) return;
  if (!headerEl.dataset.vortexRailReady) {
    headerEl.dataset.vortexRailReady = "true";
    headerEl.style.transition =
      "opacity 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.5s ease-out";
  }
  if (shouldHide) {
    headerEl.style.opacity = "0";
    headerEl.style.transform = isMobile ? "translateY(-100%)" : "translateX(-100%)";
    headerEl.style.pointerEvents = "none";
  } else {
    headerEl.style.opacity = "1";
    headerEl.style.transform = isMobile ? "translateY(0px)" : "translateX(0px)";
    headerEl.style.pointerEvents = "auto";
  }
}

function syncViewportClip(pp = 0, extraHideRail = false) {
  const viewportEl = document.getElementById("jesper-work-stage-viewport");
  const isMobile = window.matchMedia("(max-width: 767px)").matches;
  const rectEl = isMobile
    ? (document.querySelector("[data-more-work-mobile-rect]") || document.querySelector("[data-more-work-rect]"))
    : (document.querySelector("[data-more-work-rect]") || document.querySelector("[data-more-work-mobile-rect]"));

  syncRailHeader(pp >= 0.92 || extraHideRail, isMobile);
  if (!viewportEl) return;

  const hudAlpha = pp >= 0.999 ? 1 : pp < 0.72 ? 0 : (pp - 0.72) / 0.28;
  viewportEl.style.setProperty("--vx-hud-opacity", String(hudAlpha));
  const stageEl = viewportEl.querySelector(".vx-stage");

  if (pp >= 0.999) {
    if (viewportEl.style.clipPath !== "none") viewportEl.style.clipPath = "none";
    if (viewportEl.style.opacity !== "1") viewportEl.style.opacity = "1";
    viewportEl.style.pointerEvents = "auto";
    viewportEl.style.zIndex = "115";
    if (stageEl) {
      stageEl.style.transformOrigin = "50% 50%";
      stageEl.style.transform = "none";
    }
    return;
  }

  if (pp > 0.005 && rectEl) {
    const r = rectEl.getBoundingClientRect();
    const visible =
      r.width > 1 &&
      r.height > 1 &&
      r.right > 0 &&
      r.left < window.innerWidth &&
      r.bottom > 0 &&
      r.top < window.innerHeight;
    if (visible) {
      viewportEl.style.opacity = "1";
      viewportEl.style.pointerEvents = "none";
      viewportEl.style.zIndex = "15";
      viewportEl.style.clipPath = `polygon(${r.left}px ${r.top}px, ${r.right}px ${r.top}px, ${r.right}px ${r.bottom}px, ${r.left}px ${r.bottom}px)`;
      if (stageEl) {
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const minScale = isMobile ? 0.34 : 0.28;
        const s = minScale + (1 - minScale) * pp;
        stageEl.style.transformOrigin = `${cx}px ${cy}px`;
        stageEl.style.transform = `scale(${s})`;
      }
      return;
    }
  }

  if (viewportEl.style.clipPath !== "polygon(0 0, 0 0, 0 0, 0 0)") {
    viewportEl.style.clipPath = "polygon(0 0, 0 0, 0 0, 0 0)";
  }
  if (viewportEl.style.opacity !== "0") viewportEl.style.opacity = "0";
  viewportEl.style.pointerEvents = "none";
  viewportEl.style.zIndex = "15";
  if (stageEl) {
    stageEl.style.transform = "none";
  }
}

function activeLenis() {
  return window.__ACTIVE_LENIS__ || window.lenis || window.__lenis || null;
}

function scrollToTarget(st, tgt, behavior = "smooth") {
  const lenisInst = activeLenis();
  if (behavior === "instant") {
    if (lenisInst && typeof lenisInst.scrollTo === "function") {
      lenisInst.scrollTo(tgt, { immediate: true, force: true });
    }
    window.scrollTo(0, tgt);
    if (st) {
      st.scroll(tgt);
      st.update();
    }
    return;
  }

  if (lenisInst && typeof lenisInst.scrollTo === "function") {
    lenisInst.scrollTo(tgt, {
      duration: 0.75,
      easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    });
  } else {
    const scrollObj = { y: window.scrollY };
    c.to(scrollObj, {
      y: tgt,
      duration: 0.75,
      ease: "power2.inOut",
      onUpdate: () => {
        window.scrollTo(0, scrollObj.y);
        if (st) {
          st.scroll(scrollObj.y);
          st.update();
        }
      },
    });
  }
}

if (typeof window !== "undefined") {
  window.__SYNC_VIEWPORT_CLIP__ = syncViewportClip;
  window.addEventListener("vortex-scroll-lock", (ev) => {
    setDocScrollLocked(Boolean(ev.detail));
  });
}

function fe(e) {
  const t = e.querySelector("[data-horizontal-pin]");
  const r = e.querySelector("[data-horizontal-track]");
  if (!t || !r) return () => {};

  const o = c.matchMedia();
  const l = c.timeline({ defaults: { ease: "none" } });
  const w = window.matchMedia("(min-width: 768px)");
  let m;
  let y = !1;

  J(l);

  o.add("(min-width: 768px)", () => {
    let triggerPortalExit = null;
    const n = r.querySelector("[data-more-work-section]");
    const i = n?.querySelector("[data-more-work-rect]");
    const u = n?.querySelector("[data-more-work-more]");
    const a = n?.querySelector("[data-more-work-work]");
    const c3 = r.querySelector("[data-services-section]");

    const f = () => {
      I(n);
      c.set([r, i, u, a].filter(Boolean), { clearProps: "transform" });
    };
    const g = () => {
      f();
      requestAnimationFrame(() => {
        f();
        requestAnimationFrame(f);
      });
    };

    let d;
    const s = l;
    let T = !0;

    const x = () => {
      const P = d?.progress ?? m;
      d?.kill(!0, !0);
      s.clear();
      f();

      const v = se(t);
      const h = Math.max(0, r.scrollWidth - v.width);

      if (!F() && n && i && u && a) {
        const k = -n.offsetLeft + (v.width - n.offsetWidth) / 2;
        const p = Math.max(0, -k);
        const M_in = v.height;
        const M_hold = v.height * 4.0;
        const M_out = v.height * 1.0;

        const hasC3 = Boolean(c3);
        const k_c3 = hasC3 ? -c3.offsetLeft + (v.width - c3.offsetWidth) / 2 : -h;
        const p_between = Math.max(0, -k_c3 - p);
        const C3_in = hasC3 ? v.height * 1.1 : 0;
        const C3_hold = hasC3 ? v.height * 3.4 : 0;
        const C3_to_Ch5 = hasC3 ? v.height * 1.1 : 0;
        const Ch5_hold = hasC3 ? v.height * 2.8 : 0;
        const Q_after = Math.max(0, h - (-k_c3));
        const U = h + M_in + M_hold + M_out + C3_in + C3_hold + C3_to_Ch5 + Ch5_hold;

        const t1 = p;
        const t2 = p + M_in;
        const t3 = p + M_in + M_hold;
        const t4 = p + M_in + M_hold + M_out;
        const t5 = t4 + p_between;
        const t6 = t5 + C3_in;
        const t7 = t6 + C3_hold;
        const t8 = t7 + C3_to_Ch5;
        const t9 = t8 + Ch5_hold;

        const L = G(i, { width: Z, height: ee });
        const W = V(L, v);
        const O = (L.width / 2) * W;
        const R = $(oe);
        const _ = R;
        const q = -R;
        const D =
          ce({
            mwRect: i,
            mwMore: u,
            mwWork: a,
            coverScale: W,
            textOffset: O,
            moreInitialX: _,
            workStaggerX: q,
          }) / 2;
        const C = _ + D;
        const Y = -O + D;
        const H = q + D;
        const j = O + D;

        c.set(i, { scale: 0, transformOrigin: "center center", force3D: !0 });
        c.set(u, { x: C, force3D: !0 });
        c.set(a, { x: H, force3D: !0 });

        s.fromTo(r, { x: 0 }, { x: k, duration: p });
        s.addLabel("mwPause");
        s.fromTo(i, { scale: 0 }, { scale: W, force3D: !0, duration: M_in }, "mwPause");
        s.fromTo(u, { x: C }, { x: Y, force3D: !0, duration: M_in }, "mwPause");
        s.fromTo(a, { x: H }, { x: j, force3D: !0, duration: M_in }, "mwPause");
        s.addLabel("mwHold");
        s.to(i, { scale: W, duration: M_hold, ease: "none" }, "mwHold");
        s.addLabel("mwExit");
        s.fromTo(i, { scale: W }, { scale: 0, force3D: !0, duration: M_out, ease: "none" }, "mwExit");
        s.fromTo(u, { x: Y }, { x: C, force3D: !0, duration: M_out, ease: "none" }, "mwExit");
        s.fromTo(a, { x: j }, { x: H, force3D: !0, duration: M_out, ease: "none" }, "mwExit");
        s.addLabel("mwResume");
        s.fromTo(r, { x: k }, { x: k_c3, duration: p_between }, "mwResume");
        if (hasC3) {
          s.addLabel("c3In");
          s.to(r, { x: k_c3, duration: C3_in, ease: "none" }, "c3In");
          s.addLabel("c3Hold");
          s.to(r, { x: k_c3, duration: C3_hold, ease: "none" }, "c3Hold");
          s.addLabel("c3ToCh5");
          s.to(r, { x: k_c3, duration: C3_to_Ch5, ease: "none" }, "c3ToCh5");
          s.addLabel("ch5Hold");
          s.to(r, { x: k_c3, duration: Ch5_hold, ease: "none" }, "ch5Hold");
          s.addLabel("c3Resume");
          s.fromTo(r, { x: k_c3 }, { x: -h, duration: Q_after }, "c3Resume");
        }

        const emitSectionReveal = (sectionKey) => {
          const revealed = (window.__PORTFOLIO_REVEALED_SECTIONS__ =
            window.__PORTFOLIO_REVEALED_SECTIONS__ || new Set());
          if (revealed.has(sectionKey)) return;
          revealed.add(sectionKey);
          window.dispatchEvent(new CustomEvent("portfolio:section-reveal", { detail: { section: sectionKey } }));
        };

        const evaluateTime = (cur) => {
          let pp = 0;
          let holdP = 0;

          if (cur < t1) {
            pp = 0;
            holdP = 0;
          } else if (cur < t2) {
            pp = Math.min(1, Math.max(0, (cur - t1) / M_in));
            holdP = 0;
          } else if (cur <= t3) {
            pp = 1.0;
            holdP = Math.min(1, Math.max(0, (cur - t2) / M_hold));
          } else if (cur <= t4) {
            pp = Math.max(0, Math.min(1, 1 - (cur - t3) / M_out));
            holdP = 1;
          } else {
            pp = 0;
            holdP = 1;
          }

          if (cur >= v.width * 0.42) emitSectionReveal("about");
          if (cur >= Math.max(v.width * 1.42, p - v.width * 0.52)) emitSectionReveal("work");
          const ch3Threshold = hasC3 ? t4 + Math.max(v.width * 0.42, p_between * 0.45) : h;
          if (cur >= ch3Threshold) emitSectionReveal("ch3-entry");
          const contactThreshold = hasC3 ? t9 + Math.max(v.width * 0.42, Q_after * 0.45) : Math.max(0, h - v.width * 0.55);
          if (cur >= contactThreshold) emitSectionReveal("contact");

          let ch3Payload = { active: false };
          if (hasC3 && cur >= t5) {
            const resumeOffset = cur > t9 ? -(cur - t9) : 0;
            if (resumeOffset > -v.width - 2) {
              let morphInT = 0;
              let chaptersP = 0;
              let morphOutT = 0;
              let ch5P = 0;
              if (cur < t6) {
                morphInT = (cur - t5) / C3_in;
              } else if (cur < t7) {
                morphInT = 1;
                chaptersP = (cur - t6) / C3_hold;
              } else if (cur < t8) {
                morphInT = 1;
                chaptersP = 1;
                morphOutT = (cur - t7) / C3_to_Ch5;
              } else if (cur <= t9) {
                morphInT = 1;
                chaptersP = 1;
                morphOutT = 1;
                ch5P = (cur - t8) / Ch5_hold;
              } else {
                morphInT = 1;
                chaptersP = 1;
                morphOutT = 1;
                ch5P = 1;
              }
              ch3Payload = {
                active: true,
                morphInT,
                chaptersP,
                morphOutT,
                ch5P,
                resumeShiftX: resumeOffset,
                isMobile: false,
              };
            }
          }

          let ch3State = null;
          if (typeof window.__CH3_STAGE_SYNC__ === "function") {
            ch3State = window.__CH3_STAGE_SYNC__(ch3Payload);
          }

          syncViewportClip(pp, Boolean(ch3State?.hideRail));
          if (typeof window.__VORTEX_SET_PORTAL_VISIBLE__ === "function") {
            window.__VORTEX_SET_PORTAL_VISIBLE__(pp > 0.002);
          }
          if (typeof window.__VORTEX_SET_SCROLL_PROGRESS__ === "function") {
            window.__VORTEX_SET_SCROLL_PROGRESS__(holdP);
          }
        };

        d = b.create({
          trigger: t,
          animation: s,
          start: "top top",
          end: `+=${U}`,
          pin: !0,
          scrub: !0,
          anticipatePin: 1,
          invalidateOnRefresh: !0,
          fastScrollEnd: !0,
          preventOverlaps: !0,
          refreshPriority: 1,
          onUpdate: () => {
            evaluateTime(s.time());
          },
        });

        evaluateTime(0);

        if (typeof window !== "undefined") {
          window.__TEST_SCROLL_TO_PORTAL_PROGRESS__ = (tp, holdRatio = 0) => {
            const cl = Math.min(1, Math.max(0, tp));
            const hp = Math.min(1, Math.max(0, holdRatio));
            const localTime = cl >= 0.999 && hp > 0 ? t2 + hp * M_hold : p + cl * M_in;
            const tgt = d.start + localTime;
            s.time(localTime);
            scrollToTarget(d, tgt, "instant");
            evaluateTime(localTime);
          };

          window.__SCROLL_TO_VORTEX_INDEX__ = (idx, behavior = "smooth") => {
            const count = window.__VORTEX_STAGE__?.count || 8;
            const ratio = count > 1 ? Math.min(1, Math.max(0, idx / (count - 1))) : 0;
            const localTime = t2 + ratio * M_hold;
            const tgt = d.start + localTime;
            if (behavior === "instant") {
              s.time(localTime);
              scrollToTarget(d, tgt, "instant");
              evaluateTime(localTime);
            } else {
              scrollToTarget(d, tgt, behavior);
            }
          };

          window.__SCROLL_TO_CH3_INDEX__ = (idx, behavior = "smooth") => {
            const ratio = Math.min(1, Math.max(0, idx / 3));
            const safeRatio = idx === 0 ? 0.03 : idx === 3 ? 0.97 : ratio;
            const localTime = t6 + safeRatio * C3_hold;
            const tgt = d.start + localTime;
            if (behavior === "instant") {
              s.time(localTime);
              scrollToTarget(d, tgt, "instant");
              evaluateTime(localTime);
            } else {
              scrollToTarget(d, tgt, behavior);
            }
          };

          window.__SCROLL_TO_CH5_CARD__ = (idx, behavior = "smooth") => {
            const ratio = Math.min(1, Math.max(0, idx / 4));
            const localTime = t8 + ratio * Ch5_hold;
            const tgt = d.start + localTime;
            if (behavior === "instant") {
              s.time(localTime);
              scrollToTarget(d, tgt, "instant");
              evaluateTime(localTime);
            } else {
              scrollToTarget(d, tgt, behavior);
            }
          };

          window.__TEST_SCROLL_TO_CH3_STAGE__ = (target, behavior = "instant") => {
            const targets = {
              entry: t5,
              morph50: t5 + C3_in * 0.5,
              ch1: t6 + C3_hold * 0.03,
              ch2: t6 + C3_hold * 0.34,
              ch3: t6 + C3_hold * 0.67,
              ch4: t6 + C3_hold * 0.97,
              "ch5-card1": t8,
              "ch5-card2": t8 + Ch5_hold * 0.25,
              "ch5-card3": t8 + Ch5_hold * 0.5,
              "ch5-card4": t8 + Ch5_hold * 0.75,
              "ch5-card5": t9,
              "contact": U,
              "clients": U,
              "footer": U,
            };
            const localTime = targets[target] ?? t5;
            const tgt = d.start + localTime;
            if (behavior === "instant") {
              s.time(localTime);
              scrollToTarget(d, tgt, "instant");
              evaluateTime(localTime);
            } else {
              scrollToTarget(d, tgt, behavior);
            }
            return window.__CH3_STAGE_STATE__?.() || null;
          };

          window.__EXIT_VORTEX_TO_START__ = () => {
            scrollToTarget(d, 0, "smooth");
          };

          window.__EXIT_VORTEX_TO_CONTACT__ = () => {
            scrollToTarget(d, d.start + U, "smooth");
          };

          if (triggerPortalExit) {
            window.removeEventListener("work-portal-exit-request", triggerPortalExit);
          }
          triggerPortalExit = () => {
            const targetScroll = d.start + t5;
            scrollToTarget(d, targetScroll, "smooth");
          };
          window.__TRIGGER_PORTAL_EXIT__ = triggerPortalExit;
          window.addEventListener("work-portal-exit-request", triggerPortalExit);
        }
      } else {
        s.fromTo(r, { x: 0 }, { x: -h });
        d = b.create({
          trigger: t,
          animation: s,
          start: "top top",
          end: `+=${h}`,
          pin: !0,
          scrub: !0,
          anticipatePin: 1,
          invalidateOnRefresh: !0,
          fastScrollEnd: !0,
          preventOverlaps: !0,
          refreshPriority: 1,
        });
      }
      typeof P === "number" && d && ie(d, P);
    };

    x();
    document.fonts.ready.then(() => {
      T && (x(), E());
    });
    const S = X(() => {
      T && (x(), E());
    }, 150);
    window.addEventListener("resize", S);

    return () => {
      if (triggerPortalExit) {
        window.removeEventListener("work-portal-exit-request", triggerPortalExit);
      }
      T = !1;
      S.cancel();
      window.removeEventListener("resize", S);
      m = d?.progress ?? m;
      d?.kill(!0, !0);
      s.clear();
      g();
      !y && !w.matches && (ne(m), E());
    };
  });

  o.add("(max-width: 767px)", () => {
    const n = r.querySelector("[data-more-work-section]");
    const i = n?.querySelector("[data-more-work-mobile-rect]");
    const u = n?.querySelector("[data-more-work-more]");
    const a = n?.querySelector("[data-more-work-work]");
    const c3 = r.querySelector("[data-services-section]");
    if (!n || !i || !u || !a || F()) return;

    let f, g, fC3, gC3;
    let d = !0;
    let currentMobilePp = 0;
    let currentCh3HideRail = false;

    const s = () => {
      I(n);
      if (c3) I(c3);
      c.set([i, u, a].filter(Boolean), { clearProps: "transform" });
    };

    const T = () => {
      f?.kill(!0, !0);
      g?.kill();
      fC3?.kill(!0, !0);
      gC3?.kill();
      s();

      const P = n.offsetHeight;
      const P_in = P;
      const P_hold = P * 3.5;
      const P_out = P * 0.8;
      const P_total = P_in + P_hold + P_out;

      const v = G(i, { width: te, height: re });
      const h = V(v, { width: n.offsetWidth, height: n.offsetHeight });
      const k = (v.height / 2) * h;

      c.set(i, { scale: 0, transformOrigin: "center center", force3D: !0 });
      c.set([u, a], { x: 0, xPercent: -50, y: 0, force3D: !0 });

      const p = c.timeline({ defaults: { ease: "none" } });
      p.fromTo(i, { scale: 0 }, { scale: h, force3D: !0, duration: P_in }, 0);
      p.fromTo(u, { x: 0, xPercent: -50, y: 0 }, { x: 0, xPercent: -50, y: -k, force3D: !0, duration: P_in }, 0);
      p.fromTo(a, { x: 0, xPercent: -50, y: 0 }, { x: 0, xPercent: -50, y: k, force3D: !0, duration: P_in }, 0);
      p.to(i, { scale: h, duration: P_hold, ease: "none" }, P_in);
      p.fromTo(i, { scale: h }, { scale: 0, force3D: !0, duration: P_out, ease: "none" }, P_in + P_hold);
      p.fromTo(u, { x: 0, xPercent: -50, y: -k }, { x: 0, xPercent: -50, y: 0, force3D: !0, duration: P_out, ease: "none" }, P_in + P_hold);
      p.fromTo(a, { x: 0, xPercent: -50, y: k }, { x: 0, xPercent: -50, y: 0, force3D: !0, duration: P_out, ease: "none" }, P_in + P_hold);

      f = b.create({
        trigger: n,
        animation: p,
        start: "top top",
        end: `+=${P_total}`,
        pin: !0,
        pinSpacing: !0,
        scrub: !0,
        anticipatePin: 1,
        invalidateOnRefresh: !0,
        fastScrollEnd: !0,
        preventOverlaps: !0,
        onUpdate: () => {
          const cur = p.time();
          let pp = 0;
          let holdP = 0;
          if (cur < P_in) {
            pp = Math.min(1, Math.max(0, cur / P_in));
            holdP = 0;
          } else if (cur <= P_in + P_hold) {
            pp = 1.0;
            holdP = Math.min(1, Math.max(0, (cur - P_in) / P_hold));
          } else if (cur <= P_total) {
            pp = Math.max(0, Math.min(1, 1 - (cur - (P_in + P_hold)) / P_out));
            holdP = 1;
          } else {
            pp = 0;
            holdP = 1;
          }

          currentMobilePp = pp;
          syncViewportClip(pp, currentCh3HideRail);
          if (typeof window.__VORTEX_SET_PORTAL_VISIBLE__ === "function") {
            window.__VORTEX_SET_PORTAL_VISIBLE__(pp > 0.002);
          }
          if (typeof window.__VORTEX_SET_SCROLL_PROGRESS__ === "function") {
            window.__VORTEX_SET_SCROLL_PROGRESS__(holdP);
          }
        },
      });
      g = p;

      let C3_in = 0, C3_hold = 0, C3_to_Ch5 = 0, Ch5_hold = 0, C3_exit = 0, C3_total = 0;
      const evaluateC3Mobile = (cur, isActive) => {
        if (!c3 || !isActive || cur <= 0.5 || cur >= C3_total - 0.5) {
          currentCh3HideRail = false;
          window.__CH3_STAGE_SYNC__?.({ active: false, isMobile: true });
          syncViewportClip(f?.isActive ? currentMobilePp : 0, false);
          return;
        }
        let morphInT = 0, chaptersP = 0, morphOutT = 0, ch5P = 0, resumeShiftY = 0;
        if (cur < C3_in) {
          morphInT = cur / C3_in;
        } else if (cur < C3_in + C3_hold) {
          morphInT = 1;
          chaptersP = (cur - C3_in) / C3_hold;
        } else if (cur < C3_in + C3_hold + C3_to_Ch5) {
          morphInT = 1;
          chaptersP = 1;
          morphOutT = (cur - C3_in - C3_hold) / C3_to_Ch5;
        } else if (cur < C3_in + C3_hold + C3_to_Ch5 + Ch5_hold) {
          morphInT = 1;
          chaptersP = 1;
          morphOutT = 1;
          ch5P = (cur - C3_in - C3_hold - C3_to_Ch5) / Ch5_hold;
        } else {
          morphInT = 1;
          chaptersP = 1;
          morphOutT = 1;
          ch5P = 1;
          resumeShiftY = -((cur - (C3_in + C3_hold + C3_to_Ch5 + Ch5_hold)) / C3_exit) * window.innerHeight;
        }
        const st = window.__CH3_STAGE_SYNC__?.({
          active: true,
          morphInT,
          chaptersP,
          morphOutT,
          ch5P,
          resumeShiftY,
          isMobile: true,
        });
        currentCh3HideRail = Boolean(st?.hideRail);
        syncViewportClip(f?.isActive ? currentMobilePp : 0, currentCh3HideRail);
      };

      if (c3) {
        const vh = Math.max(window.innerHeight, c3.offsetHeight || 600);
        C3_in = vh * 0.9;
        C3_hold = vh * 3.0;
        C3_to_Ch5 = vh * 0.9;
        Ch5_hold = vh * 2.4;
        C3_exit = vh * 0.6;
        C3_total = C3_in + C3_hold + C3_to_Ch5 + Ch5_hold + C3_exit;

        const pC3 = c.timeline({ defaults: { ease: "none" } });
        pC3.to(c3, { duration: C3_total, ease: "none" });
        fC3 = b.create({
          trigger: c3,
          animation: pC3,
          start: "top top",
          end: `+=${C3_total}`,
          pin: !0,
          pinSpacing: !0,
          scrub: !0,
          anticipatePin: 1,
          invalidateOnRefresh: !0,
          fastScrollEnd: !0,
          preventOverlaps: !0,
          onUpdate: (self) => {
            evaluateC3Mobile(self.progress * C3_total, self.isActive || (self.progress > 0.002 && self.progress < 0.998));
          },
        });
        gC3 = pC3;
      }

      if (typeof window !== "undefined") {
        window.__TEST_SCROLL_TO_PORTAL_PROGRESS__ = (tp, holdRatio = 0) => {
          const cl = Math.min(1, Math.max(0, tp));
          const hp = Math.min(1, Math.max(0, holdRatio));
          const localTime = cl >= 0.999 && hp > 0 ? P_in + hp * P_hold : cl * P_in;
          const tgt = f.start + localTime;
          currentMobilePp = cl;
          p.time(localTime);
          scrollToTarget(f, tgt, "instant");
          currentMobilePp = cl;
          syncViewportClip(cl, currentCh3HideRail);
          if (typeof window.__VORTEX_SET_SCROLL_PROGRESS__ === "function") {
            window.__VORTEX_SET_SCROLL_PROGRESS__(hp);
          }
        };

        window.__SCROLL_TO_VORTEX_INDEX__ = (idx, behavior = "smooth") => {
          const count = window.__VORTEX_STAGE__?.count || 8;
          const ratio = count > 1 ? Math.min(1, Math.max(0, idx / (count - 1))) : 0;
          const localTime = P_in + ratio * P_hold;
          const tgt = f.start + localTime;
          if (behavior === "instant") p.time(localTime);
          scrollToTarget(f, tgt, behavior);
        };

        window.__SCROLL_TO_CH3_INDEX__ = (idx, behavior = "smooth") => {
          if (!fC3) return;
          const ratio = Math.min(1, Math.max(0, idx / 3));
          const safeRatio = idx === 0 ? 0.03 : idx === 3 ? 0.97 : ratio;
          const localTime = C3_in + safeRatio * C3_hold;
          const tgt = fC3.start + localTime;
          if (behavior === "instant") {
            scrollToTarget(fC3, tgt, "instant");
            evaluateC3Mobile(localTime, true);
          } else {
            scrollToTarget(fC3, tgt, behavior);
          }
        };

        window.__SCROLL_TO_CH5_CARD__ = (idx, behavior = "smooth") => {
          if (!fC3) return;
          const ratio = Math.min(1, Math.max(0, idx / 4));
          const localTime = C3_in + C3_hold + C3_to_Ch5 + ratio * Ch5_hold;
          const tgt = fC3.start + localTime;
          if (behavior === "instant") {
            scrollToTarget(fC3, tgt, "instant");
            evaluateC3Mobile(localTime, true);
          } else {
            scrollToTarget(fC3, tgt, behavior);
          }
        };

        window.__TEST_SCROLL_TO_CH3_STAGE__ = (target, behavior = "instant") => {
          if (!fC3) return null;
          const map = {
            entry: 0,
            morph50: C3_in * 0.5,
            ch1: C3_in + C3_hold * 0.03,
            ch2: C3_in + C3_hold * 0.34,
            ch3: C3_in + C3_hold * 0.67,
            ch4: C3_in + C3_hold * 0.97,
            "ch5-card1": C3_in + C3_hold + C3_to_Ch5,
            "ch5-card3": C3_in + C3_hold + C3_to_Ch5 + Ch5_hold * 0.5,
            "ch5-card5": C3_in + C3_hold + C3_to_Ch5 + Ch5_hold,
            clients: C3_total,
          };
          const localTime = map[target] ?? 0;
          const tgt = fC3.start + localTime;
          if (behavior === "instant") {
            scrollToTarget(fC3, tgt, "instant");
            evaluateC3Mobile(localTime, localTime > 0.5 && localTime < C3_total - 0.5);
          } else {
            scrollToTarget(fC3, tgt, behavior);
          }
          return window.__CH3_STAGE_STATE__?.() || null;
        };
      }
    };

    T();
    const x = () => {
      m = B();
      syncViewportClip(f?.isActive ? currentMobilePp : 0, currentCh3HideRail);
    };
    x();
    window.addEventListener("scroll", x, { passive: !0 });
    const mobileRevealMap = new Map([
      [t.querySelector('[data-section="home-about"]'), "about"],
      [n, "work"],
      [c3, "ch3-entry"],
      [t.querySelector('[data-section="home-footer"]'), "contact"],
    ]);
    const mobileIo =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const revealed = (window.__PORTFOLIO_REVEALED_SECTIONS__ =
                window.__PORTFOLIO_REVEALED_SECTIONS__ || new Set());
              for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const key = mobileRevealMap.get(entry.target);
                if (key && !revealed.has(key)) {
                  revealed.add(key);
                  window.dispatchEvent(new CustomEvent("portfolio:section-reveal", { detail: { section: key } }));
                }
                mobileIo.unobserve(entry.target);
              }
            },
            { threshold: 0.2 }
          )
        : null;
    if (mobileIo) {
      for (const el of mobileRevealMap.keys()) {
        if (el) mobileIo.observe(el);
      }
    }
    const S = X(() => {
      d && (T(), E());
    }, 150);
    window.addEventListener("resize", S);

    return () => {
      d = !1;
      mobileIo?.disconnect();
      S.cancel();
      window.removeEventListener("resize", S);
      window.removeEventListener("scroll", x);
      m = m ?? B();
      f?.kill(!0, !0);
      g?.kill();
      fC3?.kill(!0, !0);
      gC3?.kill();
      s();
    };
  });

  E();

  return () => {
    y = !0;
    o.revert();
    l.kill();
    K();
    E();
  };
}

function X(e, t) {
  let r;
  const o = () => {
    clearTimeout(r);
    r = setTimeout(e, t);
  };
  return o.cancel = () => clearTimeout(r), o;
}
function z(e, t, r) {
  return Math.min(r, Math.max(t, e));
}
function B() {
  const e = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  return z(window.scrollY / e, 0, 1);
}
function ne(e) {
  if (typeof e !== "number") return;
  const t = z(e, 0, 1);
  const r = () => {
    const o = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo(0, o * t);
  };
  r();
  requestAnimationFrame(() => {
    r();
    requestAnimationFrame(r);
  });
}
function ie(e, t) {
  const r = z(t, 0, 1);
  const o = () => {
    const l = e.start + (e.end - e.start) * r;
    e.scroll(l);
    e.update();
  };
  o();
  requestAnimationFrame(() => {
    o();
    requestAnimationFrame(o);
  });
}
function I(e) {
  const t = e?.parentElement;
  if (!e || !t?.classList.contains("pin-spacer")) return;
  t.parentElement?.insertBefore(e, t);
  t.remove();
  c.set(e, {
    clearProps:
      "position,top,left,right,bottom,width,height,maxWidth,maxHeight,margin,padding,boxSizing,transform",
  });
}
function N(e, t) {
  const r = document.createRange();
  r.selectNodeContents(e);
  const o = r.getBoundingClientRect();
  return t === "left" ? o.left : o.right;
}
function $(e) {
  const t = window.matchMedia("(min-width: 768px)").matches ? 144 : 39;
  return e * (window.innerWidth / t);
}
function G(e, t) {
  const r = window.getComputedStyle(e);
  const o = e.offsetWidth || Number.parseFloat(r.width);
  const l = e.offsetHeight || Number.parseFloat(r.height);
  const w = $(1);
  return {
    width: Number.isFinite(o) && o > 0 ? o : t.width * w,
    height: Number.isFinite(l) && l > 0 ? l : t.height * w,
  };
}
function se(e) {
  const t = document.documentElement;
  const r = e.clientWidth || t.clientWidth || window.innerWidth;
  const o = e.clientHeight || t.clientHeight || window.innerHeight;
  return { width: r, height: o };
}
function V(e, t) {
  return Math.max((t.width + A) / e.width, (t.height + A) / e.height);
}
function ce({ mwRect: e, mwMore: t, mwWork: r, coverScale: o, textOffset: l, moreInitialX: w, workStaggerX: m, progress: y = 0.35 }) {
  const n = o * y;
  const i = w + (-l - w) * y;
  const u = m + (l - m) * y;
  c.set(e, { scale: n, transformOrigin: "center center", force3D: !0 });
  c.set(t, { x: i, force3D: !0 });
  c.set(r, { x: u, force3D: !0 });
  const a = e.getBoundingClientRect();
  const f = a.left - N(t, "right");
  const g = N(r, "left") - a.right;
  return f - g;
}

export { fe as i };
