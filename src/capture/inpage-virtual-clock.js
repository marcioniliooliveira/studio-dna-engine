'use strict';

/**
 * Retorna código fonte JS autocontido para injeção via Playwright `addInitScript`.
 * Intercepta tempo de parede, timers, rAF, WAAPI e Math.random com seed determinístico.
 */
function buildInpageVirtualClockScript(options = {}) {
  const seed = Number.isInteger(options.seed) ? options.seed : 1337;
  const fps = Number.isFinite(options.fps) && options.fps > 0 ? options.fps : 60;
  const baseEpochMs = Number.isFinite(options.baseEpochMs) ? options.baseEpochMs : 1700000000000;

  return `(() => {
    if (window.__DNA_CLOCK__) return;

    // 1. Seeded PRNG (Mulberry32) para determinismo de partículas/ruído/shaders
    let state = (${seed} >>> 0);
    const seededRandom = () => {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    Math.random = seededRandom;

    // 2. Relógio virtual em passos fixos
    let nowMs = 0;
    const stepMs = 1000 / ${fps};
    let nextTimerId = 1;
    let nextRafId = 1;
    const timers = new Map();
    const rafQueue = new Map();

    const NativeDate = window.Date;
    class VirtualDate extends NativeDate {
      constructor(...args) {
        if (args.length === 0) {
          super(${baseEpochMs} + Math.floor(nowMs));
        } else {
          super(...args);
        }
      }
      static now() {
        return ${baseEpochMs} + Math.floor(nowMs);
      }
    }
    window.Date = VirtualDate;

    const perfNow = () => nowMs;
    try {
      Object.defineProperty(window.performance, 'now', { value: perfNow, configurable: true });
    } catch {
      window.performance.now = perfNow;
    }

    window.setTimeout = (fn, delay = 0, ...args) => {
      const id = nextTimerId++;
      timers.set(id, {
        fn,
        args,
        due: nowMs + Math.max(0, Number(delay) || 0),
        interval: null
      });
      return id;
    };

    window.clearTimeout = (id) => {
      timers.delete(id);
    };

    window.setInterval = (fn, interval = 16, ...args) => {
      const id = nextTimerId++;
      const safeInterval = Math.max(1, Number(interval) || 16);
      timers.set(id, {
        fn,
        args,
        due: nowMs + safeInterval,
        interval: safeInterval
      });
      return id;
    };

    window.clearInterval = (id) => {
      timers.delete(id);
    };

    const nativeRequestAnimationFrame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => {
      const id = nextRafId++;
      rafQueue.set(id, cb);
      return id;
    };

    window.cancelAnimationFrame = (id) => {
      rafQueue.delete(id);
    };

    function syncMediaAndAnimations(targetMs) {
      // Pausa e posiciona animações CSS/WAAPI no instante exato
      if (typeof document.getAnimations === 'function') {
        const anims = document.getAnimations({ subtree: true });
        for (const anim of anims) {
          if (anim.timeline !== document.timeline) continue;
          try {
            if (anim.playState === 'running') anim.pause();
            if (anim.startTime === null) anim.startTime = 0;
            anim.currentTime = targetMs;
          } catch {}
        }
      }
      // Posiciona elementos <video> se prontos
      const videos = document.querySelectorAll('video');
      for (const v of videos) {
        try {
          if (!v.paused) v.pause();
          if (Number.isFinite(v.duration) && v.duration > 0) {
            v.currentTime = (targetMs / 1000) % v.duration;
          }
        } catch {}
      }
    }

    function stepFrame() {
      nowMs += stepMs;

      // Executa timers vencidos em ordem determinística
      const dueList = [];
      for (const [id, entry] of timers.entries()) {
        if (entry.due <= nowMs) dueList.push([id, entry]);
      }
      dueList.sort((a, b) => a[1].due - b[1].due || a[0] - b[0]);

      for (const [id, entry] of dueList) {
        if (!timers.has(id)) continue;
        if (entry.interval !== null) {
          entry.due += entry.interval;
        } else {
          timers.delete(id);
        }
        try {
          if (typeof entry.fn === 'function') entry.fn(...entry.args);
        } catch (err) {
          console.error('[DNA_CLOCK_TIMER_ERROR]', err);
        }
      }

      // Executa callbacks rAF pendentes do frame atual
      const callbacks = Array.from(rafQueue.values());
      rafQueue.clear();
      for (const cb of callbacks) {
        try {
          cb(nowMs);
        } catch (err) {
          console.error('[DNA_CLOCK_RAF_ERROR]', err);
        }
      }

      syncMediaAndAnimations(nowMs);
    }

    window.__DNA_CLOCK__ = {
      seed: ${seed},
      fps: ${fps},
      now: () => nowMs,
      stepFrame,
      afterPaint: () => new Promise(resolve => nativeRequestAnimationFrame(() => nativeRequestAnimationFrame(resolve))),
      advance: (deltaMs) => {
        const frames = Math.max(1, Math.round(deltaMs / stepMs));
        for (let i = 0; i < frames; i++) stepFrame();
        return nowMs;
      }
    };
  })();`;
}

module.exports = { buildInpageVirtualClockScript };
