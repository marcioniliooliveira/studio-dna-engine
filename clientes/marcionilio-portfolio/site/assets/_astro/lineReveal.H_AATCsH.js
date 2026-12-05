import { S as SplitText } from "./index.CFpC6n-h.js";
import { g as gsap } from "./setup.ehf6vWB0.js";
import {
  DISSOLVE_PRESET,
  SITE_REVEAL_PRESET,
  playAccentAwareDissolveSequence,
} from "../text-dissolve.mjs";

if (typeof window !== "undefined") {
  window.__SITE_REVEAL_PRESET__ = SITE_REVEAL_PRESET;
}

const DEFAULTS = {
  yPercent: 102,
  staggerEach: 0.07,
  duration: 1.7,
  ease: "power2.out",
  gapBetweenBlocks: 0.2,
};

function normalizeOpts(opts = {}) {
  const scale = typeof opts.scale === "number" ? opts.scale : 1;
  return {
    scale,
    yPercent: typeof opts.yPercent === "number" ? opts.yPercent : DEFAULTS.yPercent,
    staggerEach: (typeof opts.staggerEach === "number" ? opts.staggerEach : DEFAULTS.staggerEach) * scale,
    duration: (typeof opts.duration === "number" ? opts.duration : DEFAULTS.duration) * scale,
    ease: opts.ease ?? DEFAULTS.ease,
    gapBetweenBlocks: (typeof opts.gapBetweenBlocks === "number" ? opts.gapBetweenBlocks : DEFAULTS.gapBetweenBlocks) * scale,
    parallelBlocks: opts.parallelBlocks === true,
    revertOnComplete: opts.revertOnComplete !== false,
    splitCollector: opts.splitCollector,
    forceSlide: opts.forceSlide === true,
  };
}

function wrapLinesWithOverflowMask(lines) {
  for (const line of lines) {
    const mask = document.createElement("span");
    mask.style.display = "block";
    mask.style.overflow = "hidden";
    mask.style.width = "100%";
    mask.style.contain = "paint";
    const parent = line.parentElement;
    if (parent) {
      parent.insertBefore(mask, line);
      mask.appendChild(line);
    }
  }
}

function collectLineGroups(elements, splitCollector) {
  return elements.map((node) => {
    const existing = [...node.querySelectorAll("[data-line]")].filter((el) => el.getClientRects().length > 0);
    if (existing.length > 0) return { lines: existing, split: null };
    const split = new SplitText(node, { types: "lines" });
    splitCollector?.push(split);
    const lines = (split.lines ?? []).filter(Boolean);
    wrapLinesWithOverflowMask(lines);
    return { lines, split };
  });
}

function findHideLines(node) {
  const manual = [...node.querySelectorAll("[data-line]")].filter((el) => el.getClientRects().length > 0);
  return manual.length > 0 ? manual : [...node.querySelectorAll(".line")].filter((el) => el.getClientRects().length > 0);
}

function revertSplitFor(node, splitCollector) {
  if (!splitCollector) return;
  const idx = splitCollector.findIndex((item) => {
    const first = item.lines?.[0];
    return first !== undefined && node.contains(first);
  });
  if (idx >= 0) {
    splitCollector[idx].revert();
    splitCollector.splice(idx, 1);
  }
}

function shouldUseDissolve(node, opts) {
  if (opts.forceSlide || !(node instanceof HTMLElement)) return false;
  if (node.closest("#fullscreen-menu") || node.closest("dialog")) return false;
  const attr = node.getAttribute("data-dissolve-reveal");
  if (attr === "off") return false;
  return true;
}

function revealLines(elements, rawOpts = {}) {
  const opts = normalizeOpts(rawOpts);
  const master = gsap.timeline();

  const dissolveTargets = [];
  const slideTargets = [];

  for (const el of elements) {
    if (!el) continue;
    if (shouldUseDissolve(el, opts)) dissolveTargets.push(el);
    else slideTargets.push(el);
  }

  let cursor = 0;

  if (dissolveTargets.length > 0) {
    const seq = playAccentAwareDissolveSequence(gsap, dissolveTargets, {
      scale: opts.scale,
      parallelBlocks: opts.parallelBlocks,
      seed: opts.seed ?? DISSOLVE_PRESET.homeDissolve.seed ?? 0,
    });
    master.add(seq, 0);
    if (!opts.parallelBlocks) {
      cursor = dissolveTargets.length * SITE_REVEAL_PRESET.baseStagger * opts.scale;
    }
  }

  if (slideTargets.length > 0) {
    const groups = collectLineGroups(slideTargets, opts.splitCollector);
    master.set(slideTargets, { opacity: 1 }, 0);
    groups.forEach((group) => {
      const { lines, split } = group;
      if (lines.length === 0) return;
      const sub = gsap.timeline({
        onComplete: () => {
          gsap.set(lines, { clearProps: "willChange" });
          if (opts.revertOnComplete) split?.revert();
        },
      });
      sub.set(lines, { willChange: "transform", force3D: true }, 0);
      sub.fromTo(
        lines,
        { yPercent: opts.yPercent, opacity: 1, force3D: true },
        { yPercent: 0, opacity: 1, duration: opts.duration, ease: opts.ease, stagger: opts.staggerEach, force3D: true, immediateRender: true },
        0
      );
      master.add(sub, opts.parallelBlocks ? 0 : cursor);
      if (!opts.parallelBlocks) cursor += opts.gapBetweenBlocks;
    });
  }

  return master;
}

function onSectionReveal(sectionKey, fn) {
  if (typeof window === "undefined") return () => {};
  let fired = false;
  const run = () => {
    if (fired) return;
    fired = true;
    fn();
  };
  if (window.__PORTFOLIO_REVEALED_SECTIONS__?.has(sectionKey)) {
    queueMicrotask(run);
  }
  const handler = (ev) => {
    if (ev?.detail?.section === sectionKey) {
      window.removeEventListener("portfolio:section-reveal", handler);
      run();
    }
  };
  window.addEventListener("portfolio:section-reveal", handler);
  return () => window.removeEventListener("portfolio:section-reveal", handler);
}

function hideLines(elements, rawOpts = {}) {
  const opts = normalizeOpts(rawOpts);
  const master = gsap.timeline();
  let cursor = 0;

  elements.forEach((el) => {
    const lines = findHideLines(el);
    if (lines.length === 0) {
      master.to(el, { opacity: 0, duration: opts.duration, ease: opts.ease, force3D: true }, opts.parallelBlocks ? 0 : cursor);
      if (!opts.parallelBlocks) cursor += opts.gapBetweenBlocks;
      return;
    }
    const sub = gsap.timeline({
      onComplete: () => {
        gsap.set(lines, { clearProps: "willChange,transform" });
        gsap.set(el, { opacity: 0 });
        revertSplitFor(el, opts.splitCollector);
      },
    });
    sub.set(lines, { willChange: "transform", force3D: true }, 0);
    sub.fromTo(
      lines,
      { yPercent: 0, opacity: 1, force3D: true },
      {
        yPercent: opts.yPercent,
        opacity: 1,
        duration: opts.duration,
        ease: opts.ease,
        stagger: { each: opts.staggerEach, from: "end" },
        force3D: true,
        immediateRender: false,
      },
      0
    );
    master.add(sub, opts.parallelBlocks ? 0 : cursor);
    if (!opts.parallelBlocks) cursor += opts.gapBetweenBlocks;
  });

  return master;
}

export { revealLines as a, hideLines as c, DEFAULTS as l, onSectionReveal as r };
