// Read-only fragments remain available. Full exports require a migrated consumer.
'use strict';
const { generateDonutScopeRule } = require('./kinetic-grammar-schema');

const MAX_MICRO_RUNTIME_BYTES = 15 * 1024; // 15,360 bytes (strictly < 15KB)

// ============================================================================
// 1. Kinetic Micro Runtime Source Code (<15KB)
// ============================================================================

function generateMicroRuntimeSource() {
  return `/**
 * Kinetic Micro-Runtime v2.0.0 (<15KB)
 * Ultra-lightweight WebGL Canvas, KTX2 Loader Bridge & Dynamic Anchor Coordinator
 */
(() => {
  'use strict';

  // --- 1. RAF Scroll Coordinator & FPS Telemetry ---
  class KineticScrollCoordinator {
    constructor() {
      this.scrollProgress = 0;
      this.targetScrollProgress = 0;
      this.lastTimestamp = performance.now();
      this.frameDeltas = [];
      this.subscribers = new Set();
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      window.addEventListener('scroll', () => this.onScroll(), { passive: true });
      window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => {
        this.reducedMotion = e.matches;
      });

      this.tick = this.tick.bind(this);
      requestAnimationFrame(this.tick);
    }

    onScroll() {
      const scrollY = window.scrollY || window.pageYOffset;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      this.targetScrollProgress = Math.min(Math.max(scrollY / maxScroll, 0), 1);
    }

    subscribe(callback) {
      this.subscribers.add(callback);
      return () => this.subscribers.delete(callback);
    }

    tick(now) {
      const delta = now - this.lastTimestamp;
      this.lastTimestamp = now;
      if (delta > 0 && delta < 100) {
        this.frameDeltas.push(delta);
        if (this.frameDeltas.length > 60) this.frameDeltas.shift();
      }

      if (this.reducedMotion) {
        this.scrollProgress = this.targetScrollProgress;
      } else {
        // Smooth lerp (damping ~0.1)
        this.scrollProgress += (this.targetScrollProgress - this.scrollProgress) * 0.1;
      }

      for (const cb of this.subscribers) {
        cb(this.scrollProgress, delta);
      }

      requestAnimationFrame(this.tick);
    }

    get averageFps() {
      if (this.frameDeltas.length === 0) return 60;
      const sum = this.frameDeltas.reduce((a, b) => a + b, 0);
      return Math.round(1000 / (sum / this.frameDeltas.length));
    }
  }

  // --- 2. Catmull-Rom Trajectory Interpolator ---
  class KineticTrajectory {
    constructor(samples = []) {
      this.samples = samples;
    }

    evaluate(s) {
      if (!this.samples || this.samples.length === 0) {
        return { position: [0, 0, 5], target: [0, 0, 0] };
      }
      if (this.samples.length === 1) {
        return { position: this.samples[0].position, target: this.samples[0].target };
      }

      const clampedS = Math.max(0, Math.min(s, 1));
      let idx = 0;
      for (let i = 0; i < this.samples.length - 1; i++) {
        if (clampedS >= this.samples[i].scrollProgress && clampedS <= this.samples[i + 1].scrollProgress) {
          idx = i;
          break;
        }
      }

      const p0 = this.samples[Math.max(0, idx - 1)];
      const p1 = this.samples[idx];
      const p2 = this.samples[Math.min(this.samples.length - 1, idx + 1)];
      const p3 = this.samples[Math.min(this.samples.length - 1, idx + 2)];

      const span = p2.scrollProgress - p1.scrollProgress;
      const t = span <= 0 ? 0 : (clampedS - p1.scrollProgress) / span;

      const interp = (v0, v1, v2, v3, u) => {
        const u2 = u * u;
        const u3 = u2 * u;
        return 0.5 * (
          (2 * v1) +
          (-v0 + v2) * u +
          (2 * v0 - 5 * v1 + 4 * v2 - v3) * u2 +
          (-v0 + 3 * v1 - 3 * v2 + v3) * u3
        );
      };

      const posX = interp(p0.position[0], p1.position[0], p2.position[0], p3.position[0], t);
      const posY = interp(p0.position[1], p1.position[1], p2.position[1], p3.position[1], t);
      const posZ = interp(p0.position[2], p1.position[2], p2.position[2], p3.position[2], t);

      const tgtX = interp(p0.target[0], p1.target[0], p2.target[0], p3.target[0], t);
      const tgtY = interp(p0.target[1], p1.target[1], p2.target[1], p3.target[1], t);
      const tgtZ = interp(p0.target[2], p1.target[2], p2.target[2], p3.target[2], t);

      return {
        position: [posX, posY, posZ],
        target: [tgtX, tgtY, tgtZ]
      };
    }
  }

  // --- 3. Dynamic Optical Anchor Coordinator ---
  class OpticalAnchorCoordinator {
    constructor(overlaySvg, badges = []) {
      this.svg = overlaySvg;
      this.badges = badges;
    }

    update(camPos, camTarget, fov = 45) {
      if (!this.svg) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.svg.setAttribute('viewBox', \`0 0 \${w} \${h}\`);

      let pathsHtml = '';

      for (const badge of this.badges) {
        const wp = badge.worldPoint;
        if (!wp) continue;

        // 3D -> 2D projection approximation
        const dx = wp[0] - camPos[0];
        const dy = wp[1] - camPos[1];
        const dz = wp[2] - camPos[2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;

        const screenX = (0.5 + (wp[0] / (dist * Math.tan((fov * Math.PI) / 360)))) * w;
        const screenY = (0.5 - (wp[1] / (dist * Math.tan((fov * Math.PI) / 360)))) * h;

        const clampedX = Math.max(20, Math.min(screenX, w - 240));
        const clampedY = Math.max(40, Math.min(screenY, h - 100));

        if (badge.element) {
          badge.element.style.transform = \`translate3d(\${clampedX}px, \${clampedY}px, 0)\`;
          badge.element.style.opacity = '1';
        }

        // Leader line SVG
        pathsHtml += \`<path d="M \${screenX.toFixed(1)} \${screenY.toFixed(1)} L \${(clampedX + 10).toFixed(1)} \${(clampedY + 10).toFixed(1)}" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.75" />\`;
      }

      this.svg.innerHTML = pathsHtml;
    }
  }

  // --- 4. WebGL Canvas & KTX2 Model Loader Bridge ---
  class KineticCanvasBridge {
    constructor(canvas, config = {}) {
      this.canvas = canvas;
      this.config = config;
      this.dpr = Math.min(window.devicePixelRatio || 1, config.dprLimit || 2);
      this.initContext();
      this.initResize();
    }

    initContext() {
      try {
        this.gl = this.canvas.getContext('webgl2', {
          alpha: this.config.alpha !== false,
          antialias: this.config.antialias !== false,
          powerPreference: 'high-performance'
        }) || this.canvas.getContext('webgl');
      } catch (e) {
        console.warn('[KineticMicro] WebGL context fallback:', e);
      }
    }

    initResize() {
      const resize = () => {
        const w = this.canvas.clientWidth || window.innerWidth;
        const h = this.canvas.clientHeight || window.innerHeight;
        this.canvas.width = Math.floor(w * this.dpr);
        this.canvas.height = Math.floor(h * this.dpr);
        if (this.gl) this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      };
      window.addEventListener('resize', resize, { passive: true });
      resize();
    }

    render(camState) {
      if (!this.gl) return;
      this.gl.clearColor(0, 0, 0, 0);
      this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    }
  }

  // --- 5. Micro Runtime Bootstrapper ---
  function initKineticMicroRuntime() {
    const scrollCoord = new KineticScrollCoordinator();

    // Initialize all kinetic stages
    const stages = document.querySelectorAll('.kinetic-stage');
    stages.forEach(stage => {
      const stageId = stage.dataset.stageId;
      const stageType = stage.dataset.stageType;
      const canvas = stage.querySelector('.kinetic-webgl-canvas');
      const overlaySvg = stage.querySelector('.kinetic-anchor-overlay');

      let canvasBridge = null;
      if (canvas) {
        canvasBridge = new KineticCanvasBridge(canvas, { dprLimit: 2 });
      }

      // Collect optical anchors
      const badgeElements = stage.querySelectorAll('.kinetic-anchor-badge');
      const badges = Array.from(badgeElements).map(el => {
        let wp = [0, 0, 0];
        try {
          wp = JSON.parse(el.dataset.worldPoint || '[0,0,0]');
        } catch (_) {}
        return { id: el.dataset.anchorId, worldPoint: wp, element: el };
      });

      const anchorCoord = overlaySvg ? new OpticalAnchorCoordinator(overlaySvg, badges) : null;
      const trajectory = new KineticTrajectory();

      scrollCoord.subscribe((s) => {
        const cam = trajectory.evaluate(s);
        if (canvasBridge) canvasBridge.render(cam);
        if (anchorCoord) anchorCoord.update(cam.position, cam.target);
      });
    });

    window.__kineticRuntime = {
      scrollCoord,
      version: '2.0.0',
      activeStagesCount: stages.length
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initKineticMicroRuntime);
  } else {
    initKineticMicroRuntime();
  }
})();
`;
}

// ============================================================================
// 2. CSS Generator with Scoped Donut Isolation
// ============================================================================

function generateScopedCss(spec) {
  const brandTheme = (spec.brandSpec && spec.brandSpec.theme) || {};
  const bgBase = brandTheme.bgBase || '#0a0a0c';
  const accent = brandTheme.accent || '#00f0ff';
  const textPrimary = brandTheme.textPrimary || '#ffffff';
  const textSecondary = brandTheme.textSecondary || '#94a3b8';
  const surface = brandTheme.surface || '#13131a';
  const fontFamily = brandTheme.fontFamily || 'Inter, -apple-system, BlinkMacSystemFont, sans-serif';

  let css = `/**
 * Kinetic Dual-Stack Edge CDN Scoped Stylesheet
 * Enforces Donut Scoping: @scope (.kinetic-stage) to ([data-kinetic-slot])
 */

:root {
  --bg-base: ${bgBase};
  --accent: ${accent};
  --text-primary: ${textPrimary};
  --text-secondary: ${textSecondary};
  --surface: ${surface};
  --font-family: ${fontFamily};
}

/* W3C Mobile Safeguard: Strictly 0px horizontal layout bleed */
html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  max-width: 100vw;
  overflow-x: clip !important;
  background-color: var(--bg-base);
  color: var(--text-primary);
  font-family: var(--font-family);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

* {
  box-sizing: border-box;
}

/* Donut Scope Invariant: Styles inside .kinetic-stage do not pierce into [data-kinetic-slot] */
@scope (.kinetic-stage) to ([data-kinetic-slot]) {
  :scope {
    position: relative;
    width: 100%;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 64px 24px;
    background-color: var(--bg-base);
    overflow: hidden;
  }

  .stage-inner {
    position: relative;
    width: 100%;
    max-width: 1400px;
    margin: 0 auto;
    z-index: 10;
  }

  .kinetic-canvas-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 1;
  }

  .kinetic-webgl-canvas {
    width: 100%;
    height: 100%;
    display: block;
  }

  .kinetic-anchor-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 15;
    color: var(--accent);
  }

  .kinetic-anchor-badge {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 20;
    padding: 12px 18px;
    border-radius: 8px;
    background: rgba(19, 19, 26, 0.85);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(0, 240, 255, 0.3);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
    max-width: 280px;
    transition: opacity 0.3s ease;
    pointer-events: auto;
  }

  .kinetic-anchor-badge h4 {
    margin: 0 0 4px 0;
    font-size: 14px;
    font-weight: 600;
    color: var(--accent);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .kinetic-anchor-badge p {
    margin: 0;
    font-size: 12px;
    color: var(--text-secondary);
    line-height: 1.4;
  }

  /* Primitive layouts */
  &.HeroCinematicStage {
    min-height: 100vh;
    text-align: center;
  }

  &.HorizontalPinRail {
    display: flex;
    flex-direction: row;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
  }

  &.InteractiveBento {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 24px;
  }

  &.StickyStoryChapters {
    position: sticky;
    top: 0;
  }
}

/* Fallback for non-@scope supporting browsers */
@supports not (scope: default) {
  .kinetic-stage:not([data-kinetic-slot]) {
    position: relative;
    width: 100%;
    min-height: 100vh;
    padding: 64px 24px;
    background-color: var(--bg-base);
    overflow: hidden;
  }

  .kinetic-stage .kinetic-canvas-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 1;
  }
}

/* Slots Isolation: Clean styling preserved inside slot boundaries */
[data-kinetic-slot] {
  all: unset;
  display: block;
  color: var(--text-primary);
}

[data-kinetic-slot][data-slot-type="heading"] {
  font-size: clamp(2rem, 5vw, 4.5rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.1;
  margin-bottom: 24px;
}

[data-kinetic-slot][data-slot-type="text"] {
  font-size: clamp(1rem, 1.5vw, 1.25rem);
  color: var(--text-secondary);
  line-height: 1.6;
  max-width: 640px;
}

[data-kinetic-slot][data-slot-type="button"] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 32px;
  background: var(--accent);
  color: #000000;
  font-weight: 600;
  border-radius: 9999px;
  text-decoration: none;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

[data-kinetic-slot][data-slot-type="button"]:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 240, 255, 0.4);
}

/* Mobile responsive constraints (390x844) */
@media (max-width: 768px) {
  .kinetic-stage {
    padding: 40px 16px;
  }
  [data-kinetic-slot][data-slot-type="heading"] {
    font-size: 2.25rem;
  }
  .kinetic-anchor-badge {
    max-width: 220px;
    padding: 10px 14px;
  }
}
`;

  return css;
}

function generateIndexHtml() {
  require('../quality/mechanism-readiness').denyLegacy('generateIndexHtml');
}

class EdgeStaticCompiler {
  compile() { require('../quality/mechanism-readiness').denyLegacy('compile'); }
}

module.exports = {
  EdgeStaticCompiler,
  generateMicroRuntimeSource,
  generateScopedCss,
  generateIndexHtml,
  MAX_MICRO_RUNTIME_BYTES
};
