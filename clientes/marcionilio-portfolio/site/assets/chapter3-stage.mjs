import { animateEditorialText } from './editorial-reveal.mjs?v=dissolve3';

const CH5_META = [
  { cat: 'Design Systems & Motion', tags: 'Direção Visual · Física de Scroll · Arquitetura Modular' },
  { cat: 'Plataforma Web', tags: 'Tokens Semânticos · Design System · Produto Digital' },
  { cat: 'Experiência Interativa', tags: 'Desenvolvimento Criativo · Física Tátil · Tipografia' },
  { cat: 'Editorial Digital', tags: 'Arquitetura Modular · Geração Estática · Grid Suíço' },
  { cat: 'Engenharia de Fluxo', tags: 'Automação · Motores Locais · Certificação E2E' }
];

const HEADER_THEMES = {
  dark: { bg: '#2e2b28', text: '#faf9f6', border: '#5a524d' },
  paper: { bg: '#faf9f6', text: '#2e2b28', border: '#b8b3ac' }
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

function applyHeaderTheme(headerEl, theme) {
  if (!headerEl || !theme) return;
  headerEl.style.setProperty('--header-bg', theme.bg);
  headerEl.style.setProperty('--header-text', theme.text);
  headerEl.style.setProperty('--header-border', theme.border);
  for (const rect of headerEl.querySelectorAll('svg rect')) {
    rect.setAttribute('fill', theme.text);
  }
}

function initChapter3Stage() {
  const viewportEl = document.getElementById('chapter3-stage-viewport');
  if (!viewportEl) return;

  const trackEl = viewportEl.querySelector('[data-ch3-viewport-track]');
  const stageMaskEl = viewportEl.querySelector('[data-ch3-stage-mask]');
  const stageEl = viewportEl.querySelector('[data-ch3-stage]');
  const stageScrimEl = viewportEl.querySelector('.ch3-stage-scrim');
  const stageHudEl = viewportEl.querySelector('[data-ch3-stage-hud]');
  const mediaLayers = [...viewportEl.querySelectorAll('[data-ch3-media-slot]')];
  const mediaInners = mediaLayers.map((l) => l.querySelector('.ch3-media-inner'));
  const chapterPanels = [...viewportEl.querySelectorAll('[data-ch3-panel]')];
  const thumbButtons = [...viewportEl.querySelectorAll('[data-thumb-idx]')];
  const thumbProgressBars = [...viewportEl.querySelectorAll('[data-thumb-progress]')];
  const exitCh5El = viewportEl.querySelector('[data-ch3-exit-ch5]');
  const ch5TrackEl = viewportEl.querySelector('[data-ch5-track]');
  const ch5Cards = [...viewportEl.querySelectorAll('[data-ch5-card]')];
  const ch5Card1Anchor = viewportEl.querySelector('[data-ch5-card1-anchor]');
  const ch5ParallaxEls = [...viewportEl.querySelectorAll('[data-ch5-parallax]')];
  const ch5InfoPanels = [...viewportEl.querySelectorAll('[data-ch5-info]')];
  const ch5CatEl = viewportEl.querySelector('[data-ch5-cat]');
  const ch5TagsEl = viewportEl.querySelector('[data-ch5-tags]');
  const ch5ProgressThumbEl = viewportEl.querySelector('[data-ch5-progress-thumb]');
  const ch5AllLinkEl = viewportEl.querySelector('.ch5-all-link');
  const ch5KickerEl = viewportEl.querySelector('.ch5-kicker');

  const servicesSec = document.querySelector('[data-services-section]');
  const entryLeftEl = servicesSec?.querySelector('[data-ch3-entry-left]');
  const entryOverlayEl = servicesSec?.querySelector('[data-ch3-entry-overlay]');
  const entryAnchorEl = servicesSec?.querySelector('[data-ch3-entry-anchor]');
  const headerEl = document.querySelector('header[data-intro-header]');

  const revealGroups = new Map();

  function cancelTextReveal(group) {
    revealGroups.get(group)?.();
    revealGroups.delete(group);
  }

  function revealStageText(group, elements) {
    cancelTextReveal(group);
    revealGroups.set(group, animateEditorialText(elements, { duration: 975 }));
  }

  const metrics = {
    measured: false,
    vw: window.innerWidth,
    vh: window.innerHeight,
    entryBox: { left: 750, top: 120, width: 620, height: 480 },
    card1BaseBox: { left: 104, top: 586, width: 550, height: 296 },
    cardW: 550,
    maxTrackX: 2280,
    thumbTrackW: 220,
    thumbW: 44
  };

  let lastRevealedChapter = -1;
  let lastRevealedCh5Card = -1;
  let ch5ChromeRevealed = false;
  let wasActive = false;

  let lastState = {
    active: false,
    phase: 'inactive',
    activeChapter: 0,
    activeCh5Card: 0,
    hideRail: false,
    resumeShiftX: 0,
    stageRect: { x: 0, y: 0, width: 0, height: 0 },
    card1Box: { left: 104, top: 586, width: 550, height: 296 }
  };

  function measureBoxes() {
    metrics.vw = window.innerWidth;
    metrics.vh = window.innerHeight;

    if (entryAnchorEl) {
      const r = entryAnchorEl.getBoundingClientRect();
      if (r.width > 10 && r.height > 10) {
        if (r.left >= -20 && r.left < metrics.vw - 20) {
          metrics.entryBox = {
            left: r.left,
            top: r.top,
            width: r.width,
            height: r.height
          };
        } else if (servicesSec) {
          const sr = servicesSec.getBoundingClientRect();
          if (sr.width > 10) {
            metrics.entryBox = {
              left: r.left - sr.left,
              top: r.top - sr.top,
              width: r.width,
              height: r.height
            };
          }
        }
      }
    }

    if (ch5TrackEl && ch5Card1Anchor) {
      const prevTf = ch5TrackEl.style.transform;
      ch5TrackEl.style.transform = 'translate3d(0px, 0px, 0px)';
      const r = ch5Card1Anchor.getBoundingClientRect();
      ch5TrackEl.style.transform = prevTf;

      if (r.width > 40 && r.height > 40) {
        const cardGap = Number.parseFloat(getComputedStyle(ch5TrackEl).gap) || 20;
        const cardW = r.width;
        const pitch = cardW + cardGap;
        metrics.card1BaseBox = {
          left: r.left,
          top: r.top,
          width: cardW,
          height: r.height
        };
        metrics.cardW = cardW;
        metrics.maxTrackX = pitch * 4;
      }
    }

    if (ch5ProgressThumbEl) {
      metrics.thumbTrackW = ch5ProgressThumbEl.parentElement?.clientWidth || 220;
      metrics.thumbW = ch5ProgressThumbEl.clientWidth || 44;
    }

    metrics.measured = true;
  }

  function setActiveChapterDom(idx, localProgress) {
    chapterPanels.forEach((p, i) => {
      p.dataset.active = String(i === idx);
    });
    thumbButtons.forEach((btn, i) => {
      btn.classList.toggle('entry--active', i === idx);
      const bar = thumbProgressBars[i];
      if (bar) {
        bar.style.transform = i === idx ? `scaleX(${clamp(localProgress, 0.04, 1).toFixed(3)})` : 'scaleX(0)';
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

  function setServicesHeaderTheme(isPaper) {
    if (!servicesSec) return;
    const t = isPaper ? HEADER_THEMES.paper : HEADER_THEMES.dark;
    if (servicesSec.dataset.headerBg !== t.bg) {
      servicesSec.dataset.headerBg = t.bg;
      servicesSec.dataset.headerText = t.text;
      servicesSec.dataset.headerBorder = t.border;
    }
    applyHeaderTheme(headerEl, t);
  }

  function syncStage(payload = {}) {
    const {
      active = false,
      morphInT = 0,
      chaptersP = 0,
      morphOutT = 0,
      ch5P = 0,
      resumeShiftX = 0,
      resumeShiftY = 0,
      isMobile = false
    } = payload;

    if (!active) {
      wasActive = false;
      if (lastRevealedChapter !== -1 || lastRevealedCh5Card !== -1 || ch5ChromeRevealed) {
        cancelTextReveal('ch3-chapter');
        cancelTextReveal('ch5-chrome');
        cancelTextReveal('ch5-card');
        lastRevealedChapter = -1;
        lastRevealedCh5Card = -1;
        ch5ChromeRevealed = false;
      }
      if (viewportEl.style.opacity !== '0') viewportEl.style.opacity = '0';
      if (viewportEl.style.visibility !== 'hidden') viewportEl.style.visibility = 'hidden';
      viewportEl.style.pointerEvents = 'none';
      viewportEl.style.zIndex = '16';
      if (stageHudEl) {
        stageHudEl.style.opacity = '0';
        stageHudEl.style.pointerEvents = 'none';
      }
      if (entryLeftEl) {
        entryLeftEl.style.opacity = '1';
        entryLeftEl.style.transform = 'translate3d(0, 0, 0)';
      }
      if (entryOverlayEl) entryOverlayEl.style.opacity = '1';
      if (entryAnchorEl) entryAnchorEl.style.opacity = '1';
      setServicesHeaderTheme(false);
      lastState = {
        ...lastState,
        active: false,
        phase: 'inactive',
        hideRail: false,
        resumeShiftX
      };
      return lastState;
    }

    if (!metrics.measured || !wasActive) {
      measureBoxes();
    }
    wasActive = true;
    const { vw, vh, entryBox, card1BaseBox } = metrics;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const easedIn = isReduced ? (morphInT > 0.5 ? 1 : 0) : easeInOutCubic(morphInT);
    const easedOut = isReduced ? (morphOutT > 0.5 ? 1 : 0) : easeInOutCubic(morphOutT);

    // Phase classification
    let phase = 'entry';
    if (resumeShiftX < -1 || resumeShiftY < -1) phase = 'resume-ch4';
    else if (ch5P > 0 || morphOutT >= 0.999) phase = 'ch5-gallery';
    else if (morphOutT > 0) phase = 'morph-to-ch5';
    else if (morphInT >= 0.999) phase = 'chapters';
    else if (morphInT > 0) phase = 'morph-in';

    viewportEl.style.visibility = 'visible';
    viewportEl.style.opacity = '1';
    viewportEl.style.pointerEvents = phase === 'chapters' || phase === 'ch5-gallery' ? 'auto' : 'none';
    viewportEl.style.zIndex = morphInT > 0.02 ? '114' : '16';

    if (trackEl) {
      trackEl.style.transform = `translate3d(${resumeShiftX.toFixed(2)}px, ${resumeShiftY.toFixed(2)}px, 0)`;
    }

    // Fade Entry B editorial copy out fast BEFORE morph mask grows over "01"
    const entryFade = clamp(1 - morphInT * 5.2, 0, 1);
    if (entryLeftEl) {
      entryLeftEl.style.opacity = entryFade.toFixed(3);
      entryLeftEl.style.transform = `translate3d(0, ${(-18 * easedIn).toFixed(2)}px, 0)`;
    }
    if (entryOverlayEl) {
      entryOverlayEl.style.opacity = clamp(1 - morphInT * 5.8, 0, 1).toFixed(3);
    }
    if (entryAnchorEl) {
      entryAnchorEl.style.opacity = morphInT > 0.002 ? '0' : '1';
    }

    // Exact linear box interpolation -> overflow:hidden mask (zero clip-path/scale desync!)
    let liveBox = { left: 0, top: 0, width: vw, height: vh };
    let stageOpacity = morphInT <= 0.002 ? 0 : 1;

    if (exitCh5El) {
      const ch5Alpha = morphOutT > 0 || ch5P > 0 ? clamp(morphOutT * 1.6, 0, 1) : 0;
      exitCh5El.style.visibility = ch5Alpha > 0 ? 'visible' : 'hidden';
      exitCh5El.style.opacity = ch5Alpha.toFixed(3);
    }

    let activeCh5Card = 0;
    if (morphOutT > 0 || ch5P > 0) {
      const ulOffsetX = ch5P * metrics.maxTrackX;
      const liveCard1Box = {
        left: card1BaseBox.left - ulOffsetX,
        top: card1BaseBox.top,
        width: card1BaseBox.width,
        height: card1BaseBox.height
      };

      if (ch5P <= 0) {
        liveBox = {
          left: lerp(0, liveCard1Box.left, easedOut),
          top: lerp(0, liveCard1Box.top, easedOut),
          width: lerp(vw, liveCard1Box.width, easedOut),
          height: lerp(vh, liveCard1Box.height, easedOut),
        };
      } else {
        liveBox = liveCard1Box;
      }

      if (ch5TrackEl) {
        ch5TrackEl.style.transform = `translate3d(${(-ulOffsetX).toFixed(2)}px, 0, 0)`;
      }

      const trackFloatIdx = ch5P * 4;
      activeCh5Card = Math.round(trackFloatIdx);
      setActiveCh5CardDom(activeCh5Card);

      const card0Dist = Math.abs(trackFloatIdx - 0);
      const card0Op = clamp(1 - card0Dist * 0.45, 0.55, 1);
      if (ch5P > 0) {
        stageOpacity = liveCard1Box.left + liveCard1Box.width < -20 ? 0 : card0Op;
      }

      ch5Cards.forEach((cardEl, i) => {
        if (i === 0) {
          cardEl.style.opacity = '1';
          return;
        }
        const dist = Math.abs(trackFloatIdx - i);
        cardEl.style.opacity = clamp(1 - dist * 0.45, 0.55, 1).toFixed(3);
      });

      ch5ParallaxEls.forEach((el, idx) => {
        const cardIdx = idx + 1;
        const delta = clamp((cardIdx - trackFloatIdx) / 1.5, -1, 1);
        const pxShift = delta * (metrics.cardW * 0.125);
        el.style.transform = `translate3d(${pxShift.toFixed(2)}px, 0, 0)`;
      });

      if (ch5ProgressThumbEl) {
        const maxTravel = Math.max(0, metrics.thumbTrackW - metrics.thumbW);
        ch5ProgressThumbEl.style.transform = `translate3d(${(ch5P * maxTravel).toFixed(2)}px, 0, 0)`;
      }
    } else if (morphInT < 0.999) {
      liveBox = {
        left: lerp(entryBox.left, 0, easedIn),
        top: lerp(entryBox.top, 0, easedIn),
        width: lerp(entryBox.width, vw, easedIn),
        height: lerp(entryBox.height, vh, easedIn),
      };
    }

    const mx = Math.round(liveBox.left);
    const my = Math.round(liveBox.top);
    const mw = Math.max(1, Math.round(liveBox.width));
    const mh = Math.max(1, Math.round(liveBox.height));

    if (stageMaskEl) {
      stageMaskEl.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      stageMaskEl.style.width = `${mw}px`;
      stageMaskEl.style.height = `${mh}px`;
      stageMaskEl.style.opacity = stageOpacity.toFixed(3);
      stageMaskEl.style.pointerEvents = phase === 'chapters' ? 'auto' : 'none';
      stageMaskEl.style.zIndex = morphOutT >= 0.99 ? '32' : '30';
    }
    if (stageEl) {
      stageEl.style.transform = 'none';
    }

    // Fullscreen HUD (bottom-left copy + T2 right thumbnail rail) + proportional dark scrim fade
    const hudInAlpha = clamp((morphInT - 0.62) / 0.35, 0, 1);
    const hudOutAlpha = morphOutT > 0 ? clamp(1 - morphOutT * 3.2, 0, 1) : 1;
    const stageHudAlpha = Math.min(hudInAlpha, hudOutAlpha);
    const scrimIn = clamp((morphInT - 0.12) / 0.72, 0, 1);
    const scrimOut = morphOutT > 0 ? clamp(1 - morphOutT * 1.4, 0, 1) : 1;
    if (stageScrimEl) {
      stageScrimEl.style.opacity = Math.min(scrimIn, scrimOut).toFixed(3);
    }
    const innerOverscanScale = morphOutT > 0
      ? lerp(1.12, 1, easedOut)
      : lerp(1, 1.12, easedIn);
    mediaInners.forEach((innerEl) => {
      if (innerEl) {
        innerEl.style.transform = `scale(${innerOverscanScale.toFixed(5)})`;
      }
    });
    if (stageHudEl) {
      stageHudEl.style.opacity = stageHudAlpha.toFixed(3);
      stageHudEl.style.pointerEvents = stageHudAlpha > 0.5 ? 'auto' : 'none';
    }

    // 4 Chapters Vertical Cross-Parallax (counterZoom fixed at 1.0)
    const floatChapter = clamp(chaptersP * 3, 0, 3);
    const activeChapter = Math.round(floatChapter);
    const localInChapter = clamp(chaptersP * 4 - activeChapter, 0, 1);
    setActiveChapterDom(activeChapter, localInChapter);

    if (stageHudAlpha > 0 && activeChapter !== lastRevealedChapter) {
      lastRevealedChapter = activeChapter;
      const panelEl = chapterPanels[activeChapter];
      if (panelEl) {
        revealStageText(
          'ch3-chapter',
          [
            panelEl.querySelector('.ch3-chapter-tag'),
            panelEl.querySelector('.ch3-chapter-title'),
            panelEl.querySelector('.ch3-chapter-desc'),
            panelEl.querySelector('.ch3-chapter-slot-note'),
          ]
        );
      }
    }

    const inCh5Ui = (morphOutT > 0 || ch5P > 0) && phase !== 'resume-ch4';
    if (inCh5Ui) {
      if (!ch5ChromeRevealed) {
        ch5ChromeRevealed = true;
        revealStageText('ch5-chrome', [ch5KickerEl, ch5AllLinkEl]);
      }
      if (activeCh5Card !== lastRevealedCh5Card) {
        lastRevealedCh5Card = activeCh5Card;
        const infoEl = ch5InfoPanels[activeCh5Card];
        revealStageText(
          'ch5-card',
          [
            ch5CatEl,
            ch5TagsEl,
            infoEl?.querySelector('.ch5-project-title'),
            infoEl?.querySelector('.ch5-project-desc'),
          ]
        );
      }
    }

    mediaLayers.forEach((layerEl, i) => {
      const diff = i - floatChapter;
      const yShiftPct = clamp(diff * 12, -14, 14);
      const isCurrent = i === activeChapter;
      const layerOp = i === 0 && floatChapter === 0 ? 1 : clamp(1 - Math.abs(diff) * 1.15, 0, 1);
      layerEl.style.transform = `translate3d(0, ${yShiftPct.toFixed(2)}%, 0)`;
      layerEl.style.opacity = layerOp.toFixed(3);
      layerEl.style.zIndex = isCurrent ? '2' : '1';
    });

    // R1 Left Rail Collapse & Theme Sync
    const hideRail = morphInT > 0.85 && morphOutT < 0.2;
    const usePaperHeader = morphOutT >= 0.45 && Math.abs(resumeShiftX) < vw * 0.4 && Math.abs(resumeShiftY) < vh * 0.4;
    if (resumeShiftX > -vw * 0.4 && resumeShiftY > -vh * 0.4) {
      setServicesHeaderTheme(usePaperHeader);
    }

    lastState = {
      active: true,
      isMobile,
      phase,
      activeChapter,
      activeCh5Card,
      hideRail,
      resumeShiftX,
      stageRect: {
        x: mx,
        y: my,
        width: mw,
        height: mh
      },
      card1Box: { ...card1BaseBox }
    };
    return lastState;
  }

  thumbButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.thumbIdx || 0);
      if (typeof window.__SCROLL_TO_CH3_INDEX__ === 'function') {
        window.__SCROLL_TO_CH3_INDEX__(idx, 'smooth');
      }
    });
  });

  ch5Cards.forEach((cardEl) => {
    cardEl.addEventListener('click', () => {
      const idx = Number(cardEl.dataset.ch5Card || 0);
      if (typeof window.__SCROLL_TO_CH5_CARD__ === 'function') {
        window.__SCROLL_TO_CH5_CARD__(idx, 'smooth');
      }
    });
  });

  if (ch5AllLinkEl) {
    ch5AllLinkEl.addEventListener('click', (ev) => {
      ev.preventDefault();
      if (typeof window.__EXIT_VORTEX_TO_CONTACT__ === 'function') {
        window.__EXIT_VORTEX_TO_CONTACT__();
      }
    });
  }

  let resizeRaf = 0;
  const scheduleMeasure = () => {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      measureBoxes();
    });
  };

  measureBoxes();
  window.addEventListener('resize', scheduleMeasure, { passive: true });
  if (document.fonts?.ready) {
    document.fonts.ready.then(scheduleMeasure);
  }

  window.__CH3_STAGE_SYNC__ = syncStage;
  window.__CH3_STAGE_STATE__ = () => ({ ...lastState });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initChapter3Stage, { once: true });
} else {
  initChapter3Stage();
}
