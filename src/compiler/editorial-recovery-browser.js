'use strict';

for (const gallery of document.querySelectorAll('[data-gallery]')) {
  const controls = gallery.querySelector('.gallery-choices');
  const choices = Array.from(controls.querySelectorAll('[data-gallery-choice]'));
  const panels = Array.from(gallery.querySelectorAll('[data-gallery-panel]'));
  function select(index) {
    gallery.dataset.selectedIndex = index;
    choices.forEach((choice, i) => choice.setAttribute('aria-pressed', String(i === index)));
    panels.forEach((panel, i) => { panel.hidden = i !== index; });
  }
  choices.forEach((choice, index) => choice.addEventListener('click', () => select(index)));
  controls.addEventListener('keydown', event => {
    const index = choices.indexOf(event.target);
    if (index === -1 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = { ArrowLeft: (index - 1 + choices.length) % choices.length,
      ArrowRight: (index + 1) % choices.length, Home: 0, End: choices.length - 1 }[event.key];
    select(next);
    choices[next].focus();
  });
  select(0);
  controls.hidden = false;
}

const visitForm = document.querySelector('[data-visit-form]');
const visitSelect = visitForm.querySelector('select');
const visitResult = visitForm.querySelector('output');
visitForm.querySelector('button').disabled = false;
visitForm.addEventListener('submit', event => {
  event.preventDefault();
  const points = Array.from(visitSelect.options).slice(1).map(option => option.textContent);
  const start = visitSelect.selectedIndex - 1;
  visitResult.textContent = [...points.slice(start), ...points.slice(0, start)].join(' → ');
});

const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const heroStage = document.querySelector('[data-hero-range]');
const heroFilm = heroStage.querySelector('video');
const chapterFrames = Array.from(document.querySelectorAll('[data-chapter-frame]'));
const clampProgress = value => Math.min(1, Math.max(0, value));
let heroRange;
let heroUnit;
let chapterRanges = [];
let framePending = false;

function measureRanges() {
  heroRange = innerHeight * Number(heroStage.dataset.heroRange);
  heroUnit = Math.min(80, innerHeight * .1) / 100;
  chapterRanges = chapterFrames.map(frame => ({
    frame,
    start: frame.getBoundingClientRect().top + scrollY - innerHeight * .92,
    span: innerHeight * .48
  }));
}

function updateScrollMotion() {
  framePending = false;
  if (motionPreference.matches) return;
  const top = scrollY;
  const progress = clampProgress(top / heroRange);
  heroStage.style.setProperty('--hero-p', progress);
  heroStage.style.setProperty('--hero-title-y', `${progress * Number(heroStage.dataset.heroTitleTravel) * heroUnit}px`);
  heroStage.style.setProperty('--hero-media-y', `${progress * Number(heroStage.dataset.heroMediaTravel) * heroUnit}px`);
  for (const { frame, start, span } of chapterRanges) {
    const reveal = clampProgress((top - start) / span);
    frame.style.setProperty('--chapter-cut', `${(1 - reveal) * 18}%`);
  }
}

function scheduleMotion() {
  if (framePending || motionPreference.matches) return;
  framePending = true;
  requestAnimationFrame(updateScrollMotion);
}

function refreshLayout() {
  if (motionPreference.matches) return;
  measureRanges();
  scheduleMotion();
}

function syncMotionPreference() {
  if (motionPreference.matches) {
    heroFilm.pause();
    heroFilm.classList.remove('playing');
    return;
  }
  refreshLayout();
  if (!heroFilm.ended) {
    heroFilm.play().catch(() => { heroFilm.classList.remove('playing'); });
  }
}

heroFilm.addEventListener('playing', () => {
  if (!motionPreference.matches) heroFilm.classList.add('playing');
});
motionPreference.addEventListener('change', syncMotionPreference);
window.addEventListener('scroll', scheduleMotion, { passive: true });
window.addEventListener('resize', refreshLayout, { passive: true });
document.fonts.ready.then(refreshLayout);
new ResizeObserver(refreshLayout).observe(document.querySelector('main'));
syncMotionPreference();
