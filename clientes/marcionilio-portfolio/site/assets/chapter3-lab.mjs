const CHAPTER_DATA = [
  {
    id: '01',
    title: 'Web Design',
    slot: 'Design System interativo'
  },
  {
    id: '02',
    title: 'Creative Dev',
    slot: 'Estudos de micro-interação'
  },
  {
    id: '03',
    title: 'Frontend Build',
    slot: 'Telemetria & Core Web Vitals'
  },
  {
    id: '04',
    title: 'Internal Tools',
    slot: 'Pipeline & QA automatizado'
  }
];

const CH5_META = [
  { cat: 'Design Systems & Motion', tags: 'Direção Visual · Física de Scroll · Arquitetura Modular' },
  { cat: 'Plataforma Web', tags: 'Tokens Semânticos · Design System · Produto Digital' },
  { cat: 'Experiência Interativa', tags: 'Desenvolvimento Criativo · Física Tátil · Tipografia' },
  { cat: 'Editorial Digital', tags: 'Arquitetura Modular · Geração Estática · Grid Suíço' },
  { cat: 'Engenharia de Fluxo', tags: 'Automação · Motores Locais · Certificação E2E' }
];

const DEFAULT_CONFIG = {
  entryVariant: 'B',
  thumbVariant: 'T1',
  railVariant: 'R1',
  exitVariant: 'E3',
  entryW: 42,
  entryH: 52,
  thumbW: 115,
  counterZoom: 1.18
};

const ENTRY_DEFAULTS = {
  A: { entryW: 52, entryH: 88 },
  B: { entryW: 42, entryH: 52 },
  C: { entryW: 30, entryH: 34 }
};

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeInOutCubic(t) {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Computes distortion-free uniform scale + center-crop inset clip-path
 * mapping a 100vw x 100dvh stage cleanly into any target boxRect.
 */
function computeCoverFlip(boxRect, vw, vh) {
  const safeVw = Math.max(1, vw);
  const safeVh = Math.max(1, vh);
  const safeW = Math.max(1, boxRect.width);
  const safeH = Math.max(1, boxRect.height);

  const s = Math.max(safeW / safeVw, safeH / safeVh);
  const sw = safeVw * s;
  const sh = safeVh * s;
  const tx = boxRect.left - (sw - safeW) / 2;
  const ty = boxRect.top - (sh - safeH) / 2;
  const cx = Math.max(0, (sw - safeW) / (2 * s));
  const cy = Math.max(0, (sh - safeH) / (2 * s));

  return { tx, ty, s, cx, cy };
}

function parseInitialConfig() {
  const params = new URLSearchParams(window.location.search);
  const cfg = { ...DEFAULT_CONFIG };
  const entry = params.get('entry');
  const thumbs = params.get('thumbs');
  const rail = params.get('rail');
  const exit = params.get('exit');

  if (entry && ['A', 'B', 'C'].includes(entry)) {
    cfg.entryVariant = entry;
    Object.assign(cfg, ENTRY_DEFAULTS[entry]);
  }
  if (thumbs && ['T1', 'T2', 'T3'].includes(thumbs)) cfg.thumbVariant = thumbs;
  if (rail && ['R1', 'R2'].includes(rail)) cfg.railVariant = rail;
  if (exit && ['E1', 'E2', 'E3'].includes(exit)) cfg.exitVariant = exit;

  const numParam = (k, min, max) => {
    const str = params.get(k);
    if (str === null || str === '') return null;
    const raw = Number(str);
    return Number.isFinite(raw) ? clamp(raw, min, max) : null;
  };
  const ew = numParam('entryW', 24, 54);
  const eh = numParam('entryH', 28, 88);
  const tw = numParam('thumbW', 80, 160);
  const cz = numParam('counterZoom', 1.0, 1.3);
  if (ew !== null) cfg.entryW = ew;
  if (eh !== null) cfg.entryH = eh;
  if (tw !== null) cfg.thumbW = tw;
  if (cz !== null) cfg.counterZoom = cz;
  return cfg;
}

function initLab() {
  const scopeEl = document.body;
  const runwayEl = document.querySelector('[data-ch3-runway]');
  const railEl = document.querySelector('[data-lab-rail]');
  const hudEl = document.querySelector('[data-lab-hud]');
  const hudPhaseEl = document.querySelector('[data-hud-phase]');
  const entryLayerEl = document.querySelector('[data-entry-layer]');
  const entryLeftEl = document.querySelector('[data-entry-left]');
  const entryOverlayEl = document.querySelector('[data-entry-p1-overlay]');
  const entryAnchorEl = document.querySelector('[data-entry-anchor]');
  const scrollHintEl = document.querySelector('[data-scroll-hint]');
  const stageEl = document.querySelector('[data-ch3-stage]');
  const stageHudEl = document.querySelector('[data-ch3-stage-hud]');
  const mediaLayers = [...document.querySelectorAll('[data-ch3-media-slot]')];
  const mediaInners = [...document.querySelectorAll('[data-ch3-media-inner]')];
  const chapterPanels = [...document.querySelectorAll('[data-ch3-panel]')];
  const thumbButtons = [...document.querySelectorAll('[data-thumb-idx]')];
  const thumbProgressBars = [...document.querySelectorAll('[data-thumb-progress]')];
  const exitCh4El = document.querySelector('[data-exit-ch4]');
  const exitCh5El = document.querySelector('[data-exit-ch5]');
  const ch5TrackEl = document.querySelector('[data-ch5-track]');
  const ch5Cards = [...document.querySelectorAll('[data-ch5-card]')];
  const ch5Card1Anchor = document.querySelector('[data-ch5-card1-anchor]');
  const ch5ParallaxEls = [...document.querySelectorAll('[data-ch5-parallax]')];
  const ch5InfoPanels = [...document.querySelectorAll('[data-ch5-info]')];
  const ch5CatEl = document.querySelector('[data-ch5-cat]');
  const ch5TagsEl = document.querySelector('[data-ch5-tags]');
  const ch5ProgressThumbEl = document.querySelector('[data-ch5-progress-thumb]');

  const config = parseInitialConfig();

  const metrics = {
    vw: window.innerWidth,
    vh: window.innerHeight,
    entryBox: { left: 720, top: 200, width: 600, height: 460 },
    card1BaseBox: { left: 104, top: 560, width: 550, height: 309 },
    cardW: 550,
    cardPitch: 570,
    maxTrackX: 2280
  };

  let targetProgress = 0;
  let currentProgress = 0;
  let lastRenderState = {
    phase: 'entry',
    activeChapter: 0,
    activeCh5Card: 0,
    railHidden: false,
    stageRect: { x: 0, y: 0, width: 0, height: 0 }
  };

  function getSchedule(exitVariant) {
    if (exitVariant === 'E3') {
      return {
        runwayVh: 980,
        restEnd: 0.05,
        morphInEnd: 0.18,
        chaptersEnd: 0.56,
        morphOutEnd: 0.70,
        end: 1.0
      };
    }
    return {
      runwayVh: 640,
      restEnd: 0.07,
      morphInEnd: 0.27,
      chaptersEnd: 0.83,
      morphOutEnd: 1.0,
      end: 1.0
    };
  }

  function applyConfigToDom() {
    scopeEl.dataset.entry = config.entryVariant;
    scopeEl.dataset.thumbs = config.thumbVariant;
    scopeEl.dataset.rail = config.railVariant;
    scopeEl.dataset.exit = config.exitVariant;

    scopeEl.style.setProperty('--ch3-entry-w', `${config.entryW}vw`);
    scopeEl.style.setProperty('--ch3-entry-h', `${config.entryH}dvh`);
    scopeEl.style.setProperty('--ch3-thumb-w', `${config.thumbW}px`);
    scopeEl.style.setProperty('--ch3-thumb-h', `${Math.round((config.thumbW * 10) / 16)}px`);
    scopeEl.style.setProperty('--ch3-counter-zoom', String(config.counterZoom));

    const sched = getSchedule(config.exitVariant);
    scopeEl.style.setProperty('--runway-height', `${sched.runwayVh}dvh`);

    document.querySelectorAll('[data-config-key]').forEach((btn) => {
      const k = btn.dataset.configKey;
      const v = btn.dataset.configVal;
      btn.dataset.active = String(config[k] === v);
    });

    const sliderSync = {
      entryW: `${config.entryW}vw`,
      entryH: `${config.entryH}dvh`,
      thumbW: `${config.thumbW}px`,
      counterZoom: `${Number(config.counterZoom).toFixed(2)}x`
    };
    Object.entries(sliderSync).forEach(([k, label]) => {
      const input = document.querySelector(`[data-slider="${k}"]`);
      const valEl = document.querySelector(`[data-slider-val="${k}"]`);
      if (input) input.value = String(config[k]);
      if (valEl) valEl.textContent = label;
    });

    const url = new URL(window.location.href);
    url.searchParams.set('entry', config.entryVariant);
    url.searchParams.set('thumbs', config.thumbVariant);
    url.searchParams.set('rail', config.railVariant);
    url.searchParams.set('exit', config.exitVariant);
    url.searchParams.set('entryW', String(config.entryW));
    url.searchParams.set('entryH', String(config.entryH));
    url.searchParams.set('thumbW', String(config.thumbW));
    url.searchParams.set('counterZoom', String(config.counterZoom));
    window.history.replaceState(null, '', url.toString());
  }

  function measureAnchors() {
    metrics.vw = window.innerWidth;
    metrics.vh = window.innerHeight;

    if (entryAnchorEl) {
      const r = entryAnchorEl.getBoundingClientRect();
      metrics.entryBox = {
        left: r.left,
        top: r.top,
        width: Math.max(40, r.width),
        height: Math.max(40, r.height)
      };
    }

    if (ch5TrackEl && ch5Card1Anchor) {
      const prevTf = ch5TrackEl.style.transform;
      ch5TrackEl.style.transform = 'translate3d(0px, 0px, 0px)';
      const r = ch5Card1Anchor.getBoundingClientRect();
      ch5TrackEl.style.transform = prevTf;

      const cardGap = Number.parseFloat(getComputedStyle(ch5TrackEl).gap) || 20;
      const cardW = Math.max(120, r.width);
      const pitch = cardW + cardGap;
      metrics.card1BaseBox = {
        left: r.left,
        top: r.top,
        width: cardW,
        height: Math.max(80, r.height)
      };
      metrics.cardW = cardW;
      metrics.cardPitch = pitch;
      metrics.maxTrackX = pitch * 4;
    }
  }

  function computeScrollProgress() {
    if (!runwayEl) return 0;
    const maxScroll = Math.max(1, runwayEl.offsetHeight - window.innerHeight);
    return clamp(window.scrollY / maxScroll, 0, 1);
  }

  function setActiveChapterDom(idx, localProgress) {
    chapterPanels.forEach((p, i) => {
      p.dataset.active = String(i === idx);
    });
    thumbButtons.forEach((btn, i) => {
      btn.classList.toggle('entry--active', i === idx);
      const bar = thumbProgressBars[i];
      if (bar) {
        if (i === idx) {
          bar.style.transform = `scaleX(${clamp(localProgress, 0.04, 1).toFixed(3)})`;
        } else {
          bar.style.transform = 'scaleX(0)';
        }
      }
    });
  }

  function setActiveCh5CardDom(idx) {
    ch5InfoPanels.forEach((p, i) => {
      p.dataset.active = String(i === idx);
    });
    const meta = CH5_META[idx] || CH5_META[0];
    if (ch5CatEl) ch5CatEl.textContent = meta.cat;
    if (ch5TagsEl) ch5TagsEl.textContent = meta.tags;
  }

  function renderFrame(p) {
    const sched = getSchedule(config.exitVariant);
    const { vw, vh, entryBox, card1BaseBox } = metrics;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let phase = 'entry';
    let morphInT = 0;
    let chaptersP = 0;
    let morphOutT = 0;
    let ch5P = 0;

    if (p <= sched.restEnd) {
      phase = 'entry';
      morphInT = 0;
    } else if (p < sched.morphInEnd) {
      phase = 'morph-in';
      morphInT = (p - sched.restEnd) / (sched.morphInEnd - sched.restEnd);
    } else if (p < sched.chaptersEnd) {
      phase = 'chapters';
      morphInT = 1;
      chaptersP = (p - sched.morphInEnd) / (sched.chaptersEnd - sched.morphInEnd);
    } else if (p < sched.morphOutEnd) {
      morphInT = 1;
      chaptersP = 1;
      if (config.exitVariant === 'E3') {
        phase = 'morph-to-ch5';
        morphOutT = (p - sched.chaptersEnd) / (sched.morphOutEnd - sched.chaptersEnd);
      } else {
        phase = 'exit-ch4';
        morphOutT = (p - sched.chaptersEnd) / (sched.morphOutEnd - sched.chaptersEnd);
      }
    } else {
      morphInT = 1;
      chaptersP = 1;
      morphOutT = 1;
      if (config.exitVariant === 'E3') {
        phase = 'ch5-gallery';
        ch5P = (p - sched.morphOutEnd) / (1 - sched.morphOutEnd);
      } else {
        phase = 'exit-ch4';
      }
    }

    const easedIn = isReduced ? (morphInT > 0.5 ? 1 : 0) : easeInOutCubic(morphInT);
    const easedOut = isReduced ? (morphOutT > 0.5 ? 1 : 0) : easeInOutCubic(morphOutT);

    // 1. Entry Layer visibility & side retreat
    const entryAlpha = clamp(1 - morphInT * 1.45, 0, 1);
    if (entryLayerEl) {
      entryLayerEl.style.opacity = entryAlpha.toFixed(3);
      entryLayerEl.style.visibility = entryAlpha <= 0.01 ? 'hidden' : 'visible';
    }
    if (entryLeftEl) {
      const shiftY = -18 * easedIn;
      entryLeftEl.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0)`;
    }
    if (entryOverlayEl) {
      const overlayAlpha = clamp(1 - morphInT * 1.9, 0, 1);
      entryOverlayEl.style.opacity = overlayAlpha.toFixed(3);
    }
    if (scrollHintEl) {
      scrollHintEl.style.opacity = clamp(1 - morphInT * 3, 0, 1).toFixed(3);
    }

    // 2. Stage Transform & Clip-Path (Entry -> Fullscreen -> Exit)
    const entryFlip = computeCoverFlip(entryBox, vw, vh);
    let stageTx = lerp(entryFlip.tx, 0, easedIn);
    let stageTy = lerp(entryFlip.ty, 0, easedIn);
    let stageS = lerp(entryFlip.s, 1, easedIn);
    let stageCx = lerp(entryFlip.cx, 0, easedIn);
    let stageCy = lerp(entryFlip.cy, 0, easedIn);
    let stageOpacity = 1;

    // Reset exit layers
    if (exitCh4El) {
      exitCh4El.style.visibility = 'hidden';
      exitCh4El.style.opacity = '0';
      exitCh4El.style.transform = 'translate3d(100%, 0, 0)';
    }
    if (exitCh5El) {
      exitCh5El.style.visibility = config.exitVariant === 'E3' && (morphOutT > 0 || ch5P > 0) ? 'visible' : 'hidden';
      exitCh5El.style.opacity = config.exitVariant === 'E3' ? clamp(morphOutT * 1.6, 0, 1).toFixed(3) : '0';
    }

    // 3. Exit Kinematics
    let activeCh5Card = 0;
    let ulOffsetX = 0;

    if (config.exitVariant === 'E1' && morphOutT > 0) {
      if (exitCh4El) {
        exitCh4El.style.visibility = 'visible';
        exitCh4El.style.opacity = '1';
        exitCh4El.style.transform = `translate3d(${((1 - easedOut) * 100).toFixed(2)}%, 0, 0)`;
      }
      stageTx = -vw * 0.24 * easedOut;
    } else if (config.exitVariant === 'E2' && morphOutT > 0) {
      stageTx = lerp(0, entryFlip.tx, easedOut);
      stageTy = lerp(0, entryFlip.ty, easedOut);
      stageS = lerp(1, entryFlip.s, easedOut);
      stageCx = lerp(0, entryFlip.cx, easedOut);
      stageCy = lerp(0, entryFlip.cy, easedOut);
      if (exitCh4El) {
        exitCh4El.style.visibility = 'visible';
        exitCh4El.style.opacity = clamp((morphOutT - 0.35) / 0.65, 0, 1).toFixed(3);
        exitCh4El.style.transform = 'translate3d(0, 0, 0)';
      }
      stageOpacity = clamp(1 - Math.max(0, morphOutT - 0.55) / 0.45, 0, 1);
    } else if (config.exitVariant === 'E3' && (morphOutT > 0 || ch5P > 0)) {
      ulOffsetX = ch5P * metrics.maxTrackX;
      const liveCard1Box = {
        left: card1BaseBox.left - ulOffsetX,
        top: card1BaseBox.top,
        width: card1BaseBox.width,
        height: card1BaseBox.height
      };
      const ch5Flip = computeCoverFlip(liveCard1Box, vw, vh);

      if (ch5P <= 0) {
        stageTx = lerp(0, ch5Flip.tx, easedOut);
        stageTy = lerp(0, ch5Flip.ty, easedOut);
        stageS = lerp(1, ch5Flip.s, easedOut);
        stageCx = lerp(0, ch5Flip.cx, easedOut);
        stageCy = lerp(0, ch5Flip.cy, easedOut);
      } else {
        stageTx = ch5Flip.tx;
        stageTy = ch5Flip.ty;
        stageS = ch5Flip.s;
        stageCx = ch5Flip.cx;
        stageCy = ch5Flip.cy;
      }

      if (ch5TrackEl) {
        ch5TrackEl.style.transform = `translate3d(${(-ulOffsetX).toFixed(2)}px, 0, 0)`;
      }

      // Compute Card #0..#4 focus opacity & +-12.5% horizontal media parallax
      const trackFloatIdx = ch5P * 4;
      activeCh5Card = Math.round(trackFloatIdx);
      setActiveCh5CardDom(activeCh5Card);

      const card0Dist = Math.abs(trackFloatIdx - 0);
      const card0Op = clamp(1 - card0Dist * 0.45, 0.55, 1);
      if (ch5P > 0) {
        stageOpacity = liveCard1Box.left + liveCard1Box.width < -20 ? 0 : card0Op;
      }

      ch5Cards.forEach((cardEl, i) => {
        const dist = Math.abs(trackFloatIdx - i);
        const op = i === 0 ? 0 : clamp(1 - dist * 0.45, 0.55, 1);
        cardEl.style.opacity = i === 0 ? '1' : op.toFixed(3);
      });

      ch5ParallaxEls.forEach((el, idx) => {
        const cardIdx = idx + 1;
        const delta = clamp((cardIdx - trackFloatIdx) / 1.5, -1, 1);
        const pxShift = delta * (metrics.cardW * 0.125);
        el.style.transform = `translate3d(${pxShift.toFixed(2)}px, 0, 0)`;
      });

      if (ch5ProgressThumbEl) {
        const trackW = ch5ProgressThumbEl.parentElement?.clientWidth || 220;
        const thumbW = ch5ProgressThumbEl.clientWidth || 44;
        const maxTravel = Math.max(0, trackW - thumbW);
        ch5ProgressThumbEl.style.transform = `translate3d(${(ch5P * maxTravel).toFixed(2)}px, 0, 0)`;
      }
    }

    if (stageEl) {
      stageEl.style.transform = `translate3d(${stageTx.toFixed(2)}px, ${stageTy.toFixed(2)}px, 0) scale(${stageS.toFixed(5)})`;
      stageEl.style.clipPath =
        stageCx <= 0.1 && stageCy <= 0.1
          ? 'inset(0px)'
          : `inset(${stageCy.toFixed(2)}px ${stageCx.toFixed(2)}px)`;
      stageEl.style.opacity = stageOpacity.toFixed(3);
      stageEl.style.pointerEvents = phase === 'chapters' ? 'auto' : 'none';
      stageEl.style.zIndex = morphOutT >= 0.99 && config.exitVariant === 'E3' ? '32' : '30';
    }

    // 4. Fullscreen HUD Opacity (enters at end of morph-in, exits cleanly at start of exit)
    const hudInAlpha = clamp((morphInT - 0.62) / 0.35, 0, 1);
    const hudOutAlpha = morphOutT > 0 ? clamp(1 - morphOutT * 3.2, 0, 1) : 1;
    const stageHudAlpha = Math.min(hudInAlpha, hudOutAlpha);
    if (stageHudEl) {
      stageHudEl.style.opacity = stageHudAlpha.toFixed(3);
      stageHudEl.style.pointerEvents = stageHudAlpha > 0.5 ? 'auto' : 'none';
    }

    // 5. Chapter 01..04 Vertical Cross-Parallax & Camera Counter-Zoom
    const floatChapter = clamp(chaptersP * 3, 0, 3);
    const activeChapter = Math.round(floatChapter);
    const localInChapter = clamp((chaptersP * 4) - activeChapter, 0, 1);
    setActiveChapterDom(activeChapter, localInChapter);

    const counterScale = lerp(Number(config.counterZoom), 1.0, easedIn);
    const ch5InnerShift = config.exitVariant === 'E3' && ch5P > 0 ? clamp((0 - ch5P * 4) / 1.5, -1, 1) * 40 : 0;

    mediaLayers.forEach((layerEl, i) => {
      const diff = i - floatChapter;
      const yShiftPct = clamp(diff * 12, -14, 14);
      const isCurrent = i === activeChapter;
      const layerOp = i === 0 && floatChapter === 0
        ? 1
        : clamp(1 - Math.abs(diff) * 1.15, 0, 1);

      layerEl.style.transform = `translate3d(0, ${yShiftPct.toFixed(2)}%, 0)`;
      layerEl.style.opacity = layerOp.toFixed(3);
      layerEl.style.zIndex = isCurrent ? '2' : '1';
    });

    mediaInners.forEach((innerEl, i) => {
      const s = i === 0 ? counterScale : 1.0;
      const tx = i === 0 ? ch5InnerShift : 0;
      innerEl.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0) scale(${s.toFixed(4)})`;
    });

    // 6. Left Rail State Sync (R1 hides in fullscreen chapters, R2 stays visible)
    const shouldHideRail =
      config.railVariant === 'R1' &&
      (morphInT > 0.85 && morphOutT < 0.2);

    if (railEl) {
      railEl.dataset.railHidden = String(shouldHideRail);
      if (config.exitVariant === 'E3' && morphOutT >= 0.45) {
        railEl.dataset.railTone = 'light';
      } else if (config.exitVariant !== 'E3' && morphOutT >= 0.45) {
        railEl.dataset.railTone = 'sand';
      } else {
        railEl.dataset.railTone = 'dark';
      }
    }

    if (hudPhaseEl) {
      hudPhaseEl.textContent = `${phase} · ${Math.round(p * 100)}%`;
    }

    lastRenderState = {
      phase,
      activeChapter,
      activeCh5Card,
      railHidden: shouldHideRail,
      scrollProgress: Number(p.toFixed(4)),
      stageRect: {
        x: Math.round(stageTx + stageCx * stageS),
        y: Math.round(stageTy + stageCy * stageS),
        width: Math.round((vw - 2 * stageCx) * stageS),
        height: Math.round((vh - 2 * stageCy) * stageS)
      }
    };
  }

  function scrollToProgress(p, instant = false) {
    if (!runwayEl) return;
    const maxScroll = Math.max(1, runwayEl.offsetHeight - window.innerHeight);
    const y = Math.round(clamp(p, 0, 1) * maxScroll);
    window.scrollTo({ top: y, behavior: instant ? 'instant' : 'smooth' });
    if (instant) {
      targetProgress = clamp(p, 0, 1);
      currentProgress = targetProgress;
      renderFrame(currentProgress);
    }
  }

  function jumpToTarget(target, instant = false) {
    const sched = getSchedule(config.exitVariant);
    const chapterSpan = sched.chaptersEnd - sched.morphInEnd;
    const map = {
      entry: 0,
      morph50: (sched.restEnd + sched.morphInEnd) / 2,
      ch1: sched.morphInEnd + chapterSpan * 0.04,
      ch2: sched.morphInEnd + chapterSpan * 0.34,
      ch3: sched.morphInEnd + chapterSpan * 0.67,
      ch4: sched.morphInEnd + chapterSpan * 0.96,
      exit: config.exitVariant === 'E3' ? sched.morphOutEnd : 0.99,
      'ch5-card1': sched.morphOutEnd,
      'ch5-card2': sched.morphOutEnd + (1 - sched.morphOutEnd) * 0.25,
      'ch5-card3': sched.morphOutEnd + (1 - sched.morphOutEnd) * 0.5,
      'ch5-card4': sched.morphOutEnd + (1 - sched.morphOutEnd) * 0.75,
      'ch5-card5': 1.0
    };
    const p = map[target];
    if (typeof p === 'number') {
      scrollToProgress(p, instant);
    }
  }

  // Event bindings
  window.addEventListener(
    'scroll',
    () => {
      targetProgress = computeScrollProgress();
    },
    { passive: true }
  );

  window.addEventListener(
    'resize',
    () => {
      measureAnchors();
      renderFrame(currentProgress);
    },
    { passive: true }
  );

  thumbButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.thumbIdx || 0);
      jumpToTarget(`ch${idx + 1}`, false);
    });
  });

  ch5Cards.forEach((cardEl) => {
    cardEl.addEventListener('click', () => {
      const idx = Number(cardEl.dataset.ch5Card || 0);
      if (config.exitVariant === 'E3') {
        jumpToTarget(`ch5-card${idx + 1}`, false);
      }
    });
  });

  if (hudEl) {
    hudEl.addEventListener('click', (ev) => {
      const target = ev.target instanceof Element ? ev.target.closest('button') : null;
      if (!target) return;

      if (target.dataset.configKey) {
        const key = target.dataset.configKey;
        const val = target.dataset.configVal;
        config[key] = val;
        if (key === 'entryVariant' && ENTRY_DEFAULTS[val]) {
          Object.assign(config, ENTRY_DEFAULTS[val]);
        }
        applyConfigToDom();
        measureAnchors();
        renderFrame(currentProgress);
      } else if (target.dataset.jump) {
        jumpToTarget(target.dataset.jump, false);
      } else if (target.dataset.action === 'toggle-hud') {
        const next = hudEl.dataset.collapsed !== 'true';
        hudEl.dataset.collapsed = String(next);
        target.textContent = next ? 'Abrir Lab' : 'Ocultar';
      } else if (target.dataset.action === 'copy-preset') {
        const payload = JSON.stringify({ ...config, chapters: CHAPTER_DATA }, null, 2);
        navigator.clipboard?.writeText(payload).catch(() => {});
        const prev = target.textContent;
        target.textContent = 'Copiado!';
        setTimeout(() => {
          target.textContent = prev;
        }, 1400);
      }
    });

    hudEl.addEventListener('input', (ev) => {
      const input = ev.target;
      if (!(input instanceof HTMLInputElement) || !input.dataset.slider) return;
      const key = input.dataset.slider;
      config[key] = Number(input.value);
      applyConfigToDom();
      measureAnchors();
      renderFrame(currentProgress);
    });
  }

  // Smooth RAF loop (lerp inertial feel + instant settle)
  function tick() {
    const diff = targetProgress - currentProgress;
    if (Math.abs(diff) > 0.00015) {
      currentProgress += diff * 0.16;
      renderFrame(currentProgress);
    } else if (Math.abs(diff) > 0) {
      currentProgress = targetProgress;
      renderFrame(currentProgress);
    }
    requestAnimationFrame(tick);
  }

  applyConfigToDom();
  measureAnchors();
  targetProgress = computeScrollProgress();
  currentProgress = targetProgress;
  renderFrame(currentProgress);
  requestAnimationFrame(tick);

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      measureAnchors();
      renderFrame(currentProgress);
    });
  }

  window.__CH3_LAB__ = {
    getConfig: () => ({ ...config }),
    setConfig: (partial = {}) => {
      Object.assign(config, partial);
      if (partial.entryVariant && !partial.entryW && ENTRY_DEFAULTS[partial.entryVariant]) {
        Object.assign(config, ENTRY_DEFAULTS[partial.entryVariant]);
      }
      applyConfigToDom();
      measureAnchors();
      renderFrame(currentProgress);
      return { ...config };
    },
    jumpTo: (target, instant = true) => {
      jumpToTarget(target, instant);
      return lastRenderState;
    },
    getState: () => ({
      config: { ...config },
      ...lastRenderState
    })
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLab, { once: true });
} else {
  initLab();
}
