import { w as waitForLoadingIntro } from './_astro/loadingIntroGate.BVGlbxOq.js';
import { g as gsap } from './_astro/setup.ehf6vWB0.js';
import { cleanupDissolveTargets, playAccentAwareDissolveSequence, SITE_REVEAL_PRESET } from './text-dissolve.mjs';

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const activeReveals = new Set();

export function animateEditorialText(elements, { duration = 1500 } = {}) {
  const targets = elements.filter(element => element instanceof HTMLElement);
  if (targets.length === 0) return;

  if (motionPreference.matches) {
    cleanupDissolveTargets(targets);
    return;
  }

  const timeline = playAccentAwareDissolveSequence(gsap, targets, {
    scale: duration / (SITE_REVEAL_PRESET.baseDur * 1000),
    preset: { baseEase: 'power2.out' }
  });
  for (const target of targets) target.style.opacity = '0';

  let finished = false;
  const deadline = window.setTimeout(finish, timeline.totalDuration() * 1000 + 450);
  timeline.eventCallback('onComplete', finish);
  activeReveals.add(finish);
  return finish;

  function finish() {
    if (finished) return;
    finished = true;
    activeReveals.delete(finish);
    window.clearTimeout(deadline);
    timeline.kill();
    cleanupDissolveTargets(targets);
  }
}

waitForLoadingIntro(() => {
  if (motionPreference.matches || !('IntersectionObserver' in window)) return;

  const pending = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || !pending.delete(entry.target)) continue;
      observer.unobserve(entry.target);
      animateEditorialText([entry.target]);
    }
  });

  for (const element of document.querySelectorAll('[data-editorial-reveal]')) {
    const rect = element.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < innerWidth &&
        rect.bottom > 0 && rect.top < innerHeight) continue;
    element.style.opacity = '0';
    pending.add(element);
    observer.observe(element);
  }

  function releasePending() {
    observer.disconnect();
    cleanupDissolveTargets([...pending]);
    pending.clear();
  }

  motionPreference.addEventListener('change', event => {
    if (!event.matches) return;
    releasePending();
    for (const finish of activeReveals) finish();
  });
  window.addEventListener('pagehide', event => {
    if (!event.persisted) releasePending();
  });
});

