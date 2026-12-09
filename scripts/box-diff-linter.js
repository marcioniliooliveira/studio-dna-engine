'use strict';

const { chromium } = require('playwright');
const { installPlaywrightOffloadHook } = require('../src/utils/playwright-offload');
installPlaywrightOffloadHook({ chromium });
const crypto = require('node:crypto');
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');

const { calcAPCA } = require('../src/constraints/contrast');
const {
  GATE_MODES,
  DEFAULT_LAYOUT_MUTATION_THRESHOLD,
  resolveAuditMode
} = require('../src/qa/anti-slop-gate');
const { KineticTimelineInterceptor } = require('../src/cdp/kinetic-timeline-interceptor');

const DEFAULT_VIEWPORT = Object.freeze({ width: 1440, height: 900 });
const DEFAULT_MIN_STRUCTURAL_DISTANCE = 0.20;
const DEFAULT_MAX_OVERFLOW_PX = 1;
const DEFAULT_APCA_THRESHOLDS = Object.freeze({
  bodyMinLc: 60,
  largeMinLc: 45,
  largeFontSizePx: 24,
  largeBoldFontSizePx: 18.66
});
const DEFAULT_SNAPSHOT_CHECKPOINTS = Object.freeze([
  { label: 't0-initial', scrollRatio: 0.0, timeMs: 0 },
  { label: 't1-mid-scroll', scrollRatio: 0.5, timeMs: 500 },
  { label: 't2-end-scroll', scrollRatio: 1.0, timeMs: 1000 }
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.otf': 'font/otf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4'
};

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function roundNumber(val, decimals = 4) {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

/**
 * Normaliza uma lista de bounding boxes para o espaço [0, 1] x [0, 1]
 * invariante à altura total do documento e à largura do viewport.
 */
function normalizeLayoutBoxes(boxes = [], viewportWidth = DEFAULT_VIEWPORT.width) {
  if (!Array.isArray(boxes)) return [];

  const valid = boxes.filter(
    (b) =>
      b &&
      typeof b === 'object' &&
      Number.isFinite(b.width) &&
      Number.isFinite(b.height) &&
      b.width > 0 &&
      b.height > 0
  );

  if (valid.length === 0) return [];

  const minTop = Math.min(...valid.map((b) => (Number.isFinite(b.top) ? b.top : 0)));
  const maxBottom = Math.max(
    ...valid.map((b) => (Number.isFinite(b.top) ? b.top : 0) + b.height)
  );
  const totalHeight = Math.max(1, maxBottom - minTop);
  const maxRight = Math.max(
    ...valid.map((b) => (Number.isFinite(b.left) ? b.left : 0) + b.width)
  );
  const normWidth = Math.max(
    1,
    Number.isFinite(viewportWidth) && viewportWidth > 0 ? viewportWidth : maxRight
  );

  return valid.map((b, idx) => {
    const top = Number.isFinite(b.top) ? b.top : 0;
    const left = Number.isFinite(b.left) ? b.left : 0;
    return {
      index: idx,
      tag: String(b.tag || 'section').toLowerCase(),
      x1: left / normWidth,
      y1: (top - minTop) / totalHeight,
      x2: (left + b.width) / normWidth,
      y2: (top - minTop + b.height) / totalHeight
    };
  });
}

function computeRectIoU(a, b) {
  const ix1 = Math.max(a.x1, b.x1);
  const iy1 = Math.max(a.y1, b.y1);
  const ix2 = Math.min(a.x2, b.x2);
  const iy2 = Math.min(a.y2, b.y2);

  const interW = Math.max(0, ix2 - ix1);
  const interH = Math.max(0, iy2 - iy1);
  const interArea = interW * interH;

  const areaA = Math.max(0, a.x2 - a.x1) * Math.max(0, a.y2 - a.y1);
  const areaB = Math.max(0, b.x2 - b.x1) * Math.max(0, b.y2 - b.y1);
  const unionArea = areaA + areaB - interArea;

  if (unionArea <= 0) return 0;
  return interArea / unionArea;
}

/**
 * Calcula a distância estrutural normalizada [0.0..1.0] entre duas silhuetas de seções.
 * - 0.0000 = geometria e tags idênticas (clone / reskin puro)
 * - 1.0000 = divergência estrutural máxima
 */
function computeStructuralDistance(candidateBoxes = [], baselineBoxes = [], options = {}) {
  const viewportWidth = options.viewportWidth || DEFAULT_VIEWPORT.width;
  const normCandidate = normalizeLayoutBoxes(candidateBoxes, viewportWidth);
  const normBaseline = normalizeLayoutBoxes(baselineBoxes, viewportWidth);

  if (normCandidate.length === 0 && normBaseline.length === 0) {
    return {
      score: 0,
      candidateCount: 0,
      baselineCount: 0,
      pairedCount: 0,
      meanIoU: 1
    };
  }

  if (normCandidate.length === 0 || normBaseline.length === 0) {
    return {
      score: 1,
      candidateCount: normCandidate.length,
      baselineCount: normBaseline.length,
      pairedCount: 0,
      meanIoU: 0
    };
  }

  const maxLen = Math.max(normCandidate.length, normBaseline.length);
  const minLen = Math.min(normCandidate.length, normBaseline.length);

  let totalDistance = 0;
  let totalIoU = 0;

  for (let i = 0; i < minLen; i += 1) {
    const iou = computeRectIoU(normCandidate[i], normBaseline[i]);
    const iouDistance = 1 - iou;
    const tagDistance = normCandidate[i].tag === normBaseline[i].tag ? 0 : 1;
    totalIoU += iou;
    totalDistance += 0.8 * iouDistance + 0.2 * tagDistance;
  }

  // Seções excedentes ou ausentes somam distância máxima (1.0 por bloco não pareado)
  totalDistance += maxLen - minLen;

  const score = Math.max(0, Math.min(1, totalDistance / maxLen));

  return {
    score: roundNumber(score, 4),
    candidateCount: normCandidate.length,
    baselineCount: normBaseline.length,
    pairedCount: minLen,
    meanIoU: roundNumber(totalIoU / minLen, 4)
  };
}

/**
 * Avalia amostras de contraste usando o motor nativo APCA 0.0.98G-4g (`src/constraints/contrast.js`).
 */
function evaluateContrastSamples(samples = [], thresholds = {}) {
  const cfg = { ...DEFAULT_APCA_THRESHOLDS, ...(thresholds || {}) };
  const violations = [];
  let minObservedAbsLc = null;

  for (const sample of samples) {
    if (!sample || !sample.textRgb || !sample.bgRgb) continue;
    let lc;
    try {
      lc = calcAPCA(sample.textRgb, sample.bgRgb);
    } catch (_) {
      continue;
    }

    const absLc = Math.abs(lc);
    if (minObservedAbsLc === null || absLc < minObservedAbsLc) {
      minObservedAbsLc = absLc;
    }

    const fontSize = Number(sample.fontSizePx) || 16;
    const fontWeight = Number(sample.fontWeight) || 400;
    const isLarge =
      fontSize >= cfg.largeFontSizePx ||
      (fontWeight >= 700 && fontSize >= cfg.largeBoldFontSizePx);
    const requiredLc = isLarge ? cfg.largeMinLc : cfg.bodyMinLc;

    if (absLc < requiredLc) {
      violations.push({
        selector: sample.selector || sample.tag || 'text',
        textPreview: sample.textPreview || '',
        fontSizePx: roundNumber(fontSize, 2),
        fontWeight,
        lc: roundNumber(lc, 2),
        absLc: roundNumber(absLc, 2),
        requiredLc
      });
    }
  }

  return {
    passed: violations.length === 0,
    checkedCount: samples.length,
    minObservedAbsLc: minObservedAbsLc !== null ? roundNumber(minObservedAbsLc, 2) : null,
    violationsCount: violations.length,
    violations
  };
}

/**
 * Avalia o gate de Distância Estrutural conforme o modo (`clone` vs `mutate`).
 */
function evaluateStructuralDistanceGate({
  mode = GATE_MODES.CLONE,
  candidateBoxes = [],
  baselineBoxes = null,
  minStructuralDistance = DEFAULT_MIN_STRUCTURAL_DISTANCE,
  requireBaseline = false,
  viewportWidth = DEFAULT_VIEWPORT.width
}) {
  if (!Array.isArray(baselineBoxes)) {
    if (requireBaseline && mode === GATE_MODES.MUTATE) {
      return {
        evaluated: false,
        passed: false,
        score: null,
        minRequired: minStructuralDistance,
        reason: 'Baseline de referência obrigatório ausente em modo mutate (fail-closed)'
      };
    }
    return {
      evaluated: false,
      passed: true,
      score: null,
      minRequired: mode === GATE_MODES.MUTATE ? minStructuralDistance : 0,
      reason: 'baseline-not-provided'
    };
  }

  const distance = computeStructuralDistance(candidateBoxes, baselineBoxes, { viewportWidth });

  if (mode !== GATE_MODES.MUTATE) {
    return {
      evaluated: true,
      passed: true,
      ...distance,
      minRequired: 0,
      reason: 'clone-mode-informational'
    };
  }

  const passed = distance.score >= minStructuralDistance;
  return {
    evaluated: true,
    passed,
    ...distance,
    minRequired: minStructuralDistance,
    reason: passed
      ? 'divergent-structure-approved'
      : `Reskin Excessivo: structuralDistanceScore ${distance.score} abaixo do mínimo ${minStructuralDistance} exigido em modo mutate`
  };
}

function resolveBaselineBoxes(options = {}) {
  if (Array.isArray(options.baselineBoxes)) {
    return options.baselineBoxes;
  }
  if (typeof options.baselineReportPath === 'string' && options.baselineReportPath.trim()) {
    const resolved = path.resolve(options.baselineReportPath);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Arquivo baselineReportPath não encontrado: ${resolved}`);
    }
    const parsed = JSON.parse(fs.readFileSync(resolved, 'utf8'));
    if (Array.isArray(parsed && parsed.layoutBoxes)) {
      return parsed.layoutBoxes;
    }
    throw new Error(`baselineReportPath inválido (layoutBoxes ausente): ${resolved}`);
  }
  return null;
}

function resolveSiteDir(siteSlug, options = {}) {
  if (typeof options.siteDir === 'string' && options.siteDir.trim()) {
    const direct = path.resolve(options.siteDir);
    if (fs.existsSync(direct)) return direct;
  }

  if (typeof siteSlug === 'string' && path.isAbsolute(siteSlug)) {
    const absSite = path.join(siteSlug, 'site');
    if (fs.existsSync(absSite) && fs.statSync(absSite).isDirectory()) return absSite;
    if (fs.existsSync(siteSlug) && fs.statSync(siteSlug).isDirectory()) return siteSlug;
  }

  const candidates = [
    path.resolve(__dirname, `../copias/${siteSlug}/site`),
    path.resolve(__dirname, `../clientes/${siteSlug}/site`),
    path.resolve(__dirname, `../${siteSlug}/site`),
    path.resolve(__dirname, `../${siteSlug}`)
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
      return candidate;
    }
  }

  return candidates[0];
}

function resolveSnapshotCheckpoints(interceptor, customCheckpoints) {
  if (Array.isArray(customCheckpoints) && customCheckpoints.length > 0) {
    return customCheckpoints;
  }

  const durations = [];
  if (interceptor && interceptor.capturedAnimations instanceof Map) {
    for (const anim of interceptor.capturedAnimations.values()) {
      if (anim && Number.isFinite(anim.durationMs) && anim.durationMs > 0) {
        durations.push(anim.durationMs);
      }
    }
  }
  const maxDurationMs = durations.length > 0 ? Math.max(...durations) : 1000;

  return [
    { label: 't0-initial', scrollRatio: 0.0, timeMs: 0 },
    { label: 't1-mid-inflection', scrollRatio: 0.5, timeMs: Math.round(maxDurationMs * 0.5) },
    { label: 't2-end-settle', scrollRatio: 1.0, timeMs: Math.round(maxDurationMs) }
  ];
}

/**
 * Captura snapshots efêmeros em buffer de memória via seek determinístico
 * da Time Machine (`KineticTimelineInterceptor`) — zero PNGs gravados em disco.
 */
async function captureEphemeralSnapshotsInMemory(page, interceptor, customCheckpoints) {
  const checkpoints = resolveSnapshotCheckpoints(interceptor, customCheckpoints);
  const animationIds =
    interceptor && interceptor.capturedAnimations instanceof Map
      ? Array.from(interceptor.capturedAnimations.keys())
      : [];

  // Pausa animações CDP e GSAP antes de executar os seeks determinísticos
  if (interceptor && interceptor.cdpSession && animationIds.length > 0) {
    try {
      await interceptor.cdpSession.send('Animation.setPaused', {
        animations: animationIds,
        paused: true
      });
    } catch (_) {}
  }

  try {
    await page.evaluate(() => {
      if (window.gsap && window.gsap.globalTimeline) {
        window.gsap.globalTimeline.pause();
      }
    });
  } catch (_) {}

  const maxScrollY = await page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    const totalH = Math.max(doc ? doc.scrollHeight : 0, body ? body.scrollHeight : 0);
    return Math.max(0, totalH - (window.innerHeight || 900));
  });

  const snapshots = [];

  try {
    for (const cp of checkpoints) {
      const scrollRatio = Math.max(0, Math.min(1, Number(cp.scrollRatio) || 0));
      const timeMs = Math.max(0, Number(cp.timeMs) || 0);
      const scrollY = Math.round(maxScrollY * scrollRatio);

      await page.evaluate(({ y, tSec }) => {
        window.scrollTo(0, y);
        if (window.gsap && window.gsap.globalTimeline) {
          window.gsap.globalTimeline.time(tSec);
        }
      }, { y: scrollY, tSec: timeMs / 1000 });

      if (interceptor && interceptor.cdpSession && animationIds.length > 0) {
        try {
          await interceptor.seekAnimations(animationIds, timeMs);
        } catch (_) {}
      }

      // Captura estritamente em memória (sem `path` -> nenhum PNG gravado em disco)
      const buffer = await page.screenshot({ type: 'png' });
      const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

      snapshots.push({
        label: String(cp.label || `t-${timeMs}ms`),
        timeMs,
        scrollRatio,
        scrollY,
        mimeType: 'image/png',
        byteLength: buffer.length,
        sha256,
        buffer
      });
    }
  } finally {
    await page.evaluate(() => {
      window.scrollTo(0, 0);
      if (window.gsap && window.gsap.globalTimeline) {
        window.gsap.globalTimeline.play();
      }
    }).catch(() => {});

    if (interceptor && interceptor.cdpSession && animationIds.length > 0) {
      try {
        await interceptor.cdpSession.send('Animation.setPaused', {
          animations: animationIds,
          paused: false
        });
      } catch (_) {}
    }
  }

  return snapshots;
}

/**
 * Headless Box-Diffing & Dual-Axis Quality-Gate Linter (Onda 3)
 *
 * Mede simultaneamente:
 * - Piso de Craft: zero erros JS, zero imagens quebradas, zero overflow horizontal,
 *   contraste perceptual APCA 0.0.98G-4g e telemetria de frame pacing.
 * - Teto de Similaridade: `structuralDistanceScore` anti-reskin em modo `mutate`.
 * - Time Machine Sob Demanda: snapshots efêmeros em buffer de memória (zero PNGs em disco).
 */
async function runBoxDiffLinter(
  siteSlug = 'negocia-bem-imobiliaria',
  portOrOptions = 4009,
  maybeOptions = {}
) {
  const options = isPlainObject(portOrOptions)
    ? portOrOptions
    : (isPlainObject(maybeOptions) ? maybeOptions : {});

  const viewport = isPlainObject(options.viewport) ? options.viewport : DEFAULT_VIEWPORT;
  const maxOverflowPx =
    typeof options.maxOverflowPx === 'number' && Number.isFinite(options.maxOverflowPx)
      ? options.maxOverflowPx
      : DEFAULT_MAX_OVERFLOW_PX;
  const enforceOverflow = options.enforceOverflow !== false;
  const enforceContrast = options.enforceContrast !== false;
  const minStructuralDistance =
    typeof options.minStructuralDistance === 'number' && Number.isFinite(options.minStructuralDistance)
      ? options.minStructuralDistance
      : DEFAULT_MIN_STRUCTURAL_DISTANCE;
  const captureEphemeralSnapshots = options.captureEphemeralSnapshots === true;
  const writeReport = options.writeReport !== false;
  const silent = options.silent === true;

  const modeResolution = resolveAuditMode({
    mode: options.mode,
    mutationBudget: options.mutationBudget || null,
    mutation: options.mutation || null,
    layoutMutationThreshold:
      typeof options.layoutMutationThreshold === 'number'
        ? options.layoutMutationThreshold
        : DEFAULT_LAYOUT_MUTATION_THRESHOLD
  });

  if (!modeResolution.valid) {
    return {
      isError: true,
      auditPassed: false,
      error: modeResolution.error
    };
  }
  const activeMode = modeResolution.mode;

  let baselineBoxes = null;
  try {
    baselineBoxes = resolveBaselineBoxes(options);
  } catch (err) {
    return {
      isError: true,
      auditPassed: false,
      error: err.message
    };
  }

  const siteDir = resolveSiteDir(siteSlug, options);
  if (!fs.existsSync(siteDir)) {
    if (!silent) console.error(`❌ Diretório não encontrado: ${siteDir}`);
    return { isError: true, auditPassed: false, error: `Diretório não encontrado: ${siteDir}` };
  }

  let server;
  let browser;
  let interceptor;

  try {
    server = http.createServer((req, res) => {
      let reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
      let filePath = path.join(siteDir, reqPath);

      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        const alt1 = path.join(siteDir, 'assets', reqPath);
        if (fs.existsSync(alt1) && fs.statSync(alt1).isFile()) {
          filePath = alt1;
        }
      }

      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
          'Access-Control-Allow-Origin': '*'
        });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(404, { 'Access-Control-Allow-Origin': '*' });
        res.end('Not Found: ' + reqPath);
      }
    });

    await new Promise((resolve, reject) => {
      server.listen(0, '127.0.0.1', () => {
        const actualPort = server.address().port;
        if (!silent) {
          console.log(`🚀 [Quality Gate] Servidor de auditoria iniciado em: http://127.0.0.1:${actualPort}`);
        }
        resolve();
      });
      server.on('error', reject);
    });

    const activePort = server.address().port;
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();

    if (captureEphemeralSnapshots) {
      interceptor = new KineticTimelineInterceptor();
      await interceptor.attach(page);
    }

    const pageErrors = [];
    const failedRequests = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('response', (response) => {
      const status = response.status();
      const reqUrl = response.url();
      if (status >= 400 && !reqUrl.endsWith('/favicon.ico')) {
        failedRequests.push({ url: reqUrl, status });
      }
    });

    try {
      await page.goto(`http://127.0.0.1:${activePort}/index.html`, {
        waitUntil: 'domcontentloaded',
        timeout: 15000
      });
    } catch (_) {
      await page.goto(`http://127.0.0.1:${activePort}/index.html`, { timeout: 15000 });
    }
    await page.waitForTimeout(options.settleMs !== undefined ? options.settleMs : 300);
    await page.waitForFunction(() => [...document.querySelectorAll('[data-scroll-blocker]')].every(element =>
      !element.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    ), undefined, { timeout: 15000 });

    // Scripted Scroll-Through com telemetria de frame pacing (rAF) e decodificação de imagens
    const framePacing = await page.evaluate(async () => {
      document.querySelectorAll('img').forEach((img) => {
        img.loading = 'eager';
      });
      await Promise.all(
        Array.from(document.querySelectorAll('img')).map((img) =>
          img.decode ? img.decode().catch(() => {}) : null
        )
      );

      const deltas = [];
      let rafRunning = true;
      let lastTs = performance.now();
      const tick = (now) => {
        const dt = now - lastTs;
        if (dt > 0 && dt < 1000) deltas.push(dt);
        lastTs = now;
        if (rafRunning) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);

      const distance = 400;
      const totalHeight = Math.max(
        document.documentElement ? document.documentElement.scrollHeight : 0,
        document.body ? document.body.scrollHeight : 0
      );
      let currentScroll = 0;
      while (currentScroll < totalHeight) {
        window.scrollBy(0, distance);
        currentScroll += distance;
        await new Promise((r) => setTimeout(r, 30));
      }
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 120));
      rafRunning = false;

      if (deltas.length === 0) {
        return { sampleCount: 0, avgFrameMs: 0, p95FrameMs: 0, maxFrameMs: 0 };
      }
      const sorted = [...deltas].sort((a, b) => a - b);
      const sum = deltas.reduce((acc, v) => acc + v, 0);
      const p95Idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
      return {
        sampleCount: deltas.length,
        avgFrameMs: Math.round((sum / deltas.length) * 100) / 100,
        p95FrameMs: Math.round(sorted[p95Idx] * 100) / 100,
        maxFrameMs: Math.round(sorted[sorted.length - 1] * 100) / 100
      };
    });

    // Mapear seções, overflow horizontal, imagens quebradas e amostras de contraste APCA
    const report = await page.evaluate(() => {
      const parseCssRgb = (raw) => {
        if (!raw || typeof raw !== 'string') return null;
        const m = raw.match(
          /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/i
        );
        if (!m) return null;
        let a = 1;
        if (m[4] !== undefined) {
          a = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
        }
        return {
          r: Math.round(Number(m[1])),
          g: Math.round(Number(m[2])),
          b: Math.round(Number(m[3])),
          a: Number.isFinite(a) ? Math.max(0, Math.min(1, a)) : 1
        };
      };

      const compositeOver = (fg, bg) => {
        const alpha = fg.a;
        return {
          r: Math.round(fg.r * alpha + bg.r * (1 - alpha)),
          g: Math.round(fg.g * alpha + bg.g * (1 - alpha)),
          b: Math.round(fg.b * alpha + bg.b * (1 - alpha)),
          a: 1
        };
      };

      const resolveEffectiveBg = (el) => {
        const layers = [];
        let cur = el;
        while (cur && cur.nodeType === 1) {
          const parsed = parseCssRgb(window.getComputedStyle(cur).backgroundColor);
          if (parsed && parsed.a > 0) {
            layers.push(parsed);
            if (parsed.a >= 0.999) break;
          }
          cur = cur.parentElement;
        }
        let base = { r: 255, g: 255, b: 255, a: 1 };
        for (let i = layers.length - 1; i >= 0; i -= 1) {
          base = layers[i].a >= 0.999 ? layers[i] : compositeOver(layers[i], base);
        }
        return { r: base.r, g: base.g, b: base.b };
      };

      const sections = Array.from(document.querySelectorAll('section, header, footer'));
      const boxes = sections.map((sec, idx) => {
        const rect = sec.getBoundingClientRect();
        return {
          index: idx,
          tag: sec.tagName.toLowerCase(),
          id: sec.id || null,
          classes: typeof sec.className === 'string' ? sec.className : '',
          top: Math.round(rect.top + window.scrollY),
          left: Math.round(rect.left + window.scrollX),
          width: Math.round(rect.width),
          height: Math.round(rect.height)
        };
      });

      const scrollWidth = Math.max(
        document.documentElement ? document.documentElement.scrollWidth : 0,
        document.body ? document.body.scrollWidth : 0
      );
      const innerWidth = window.innerWidth || 1440;
      const overflowPx = Math.max(0, Math.round(scrollWidth - innerWidth));

      // Validação de Imagens (Detecta imagens quebradas excluindo abas/slides inativos)
      const imgs = Array.from(document.querySelectorAll('img'));
      const brokenImages = imgs
        .filter((img) => {
          const isHidden = img.closest(
            '.w-tab-pane:not(.w--tab-active), .w-slide:not(:first-child), [aria-hidden="true"], .hidden, [style*="display: none"]'
          );
          if (isHidden) return false;
          return img.naturalWidth === 0 && !img.src.includes('data:image/svg');
        })
        .map((img) => ({
          src: img.src,
          alt: img.alt || '',
          naturalWidth: img.naturalWidth
        }));

      // Amostragem de texto visível para auditoria APCA
      const contrastSamples = [];
      const textEls = Array.from(
        document.querySelectorAll('h1, h2, h3, h4, p, a, button, li, span')
      );
      for (const el of textEls) {
        if (contrastSamples.length >= 60) break;
        const directText = Array.from(el.childNodes)
          .filter((n) => n.nodeType === 3)
          .map((n) => (n.textContent || '').trim())
          .join(' ')
          .trim();
        if (!directText) continue;

        const style = window.getComputedStyle(el);
        if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;

        const textRgba = parseCssRgb(style.color);
        if (!textRgba) continue;
        const bgRgb = resolveEffectiveBg(el);
        const textRgb =
          textRgba.a < 0.999
            ? compositeOver(textRgba, { ...bgRgb, a: 1 })
            : { r: textRgba.r, g: textRgba.g, b: textRgba.b };

        const tag = el.tagName.toLowerCase();
        const selector = el.id
          ? `${tag}#${el.id}`
          : (typeof el.className === 'string' && el.className.trim()
              ? `${tag}.${el.className.trim().split(/\s+/)[0]}`
              : tag);

        contrastSamples.push({
          tag,
          selector,
          textPreview: directText.slice(0, 48),
          fontSizePx: parseFloat(style.fontSize) || 16,
          fontWeight: parseInt(style.fontWeight, 10) || 400,
          textRgb,
          bgRgb
        });
      }

      return {
        boxes,
        sectionsCount: sections.length,
        totalImages: imgs.length,
        brokenImages,
        validImages: imgs.length - brokenImages.length,
        overflow: {
          scrollWidth,
          innerWidth,
          overflowPx
        },
        contrastSamples
      };
    });

    // Snapshots efêmeros via Time Machine (somente em memória, zero PNG no disco)
    let ephemeralSnapshots = [];
    if (captureEphemeralSnapshots) {
      ephemeralSnapshots = await captureEphemeralSnapshotsInMemory(
        page,
        interceptor,
        options.snapshotCheckpoints
      );
    }

    const overflowPassed = report.overflow.overflowPx <= maxOverflowPx;
    const contrastReport = evaluateContrastSamples(
      report.contrastSamples,
      options.apcaThresholds
    );
    const structuralDistanceReport = evaluateStructuralDistanceGate({
      mode: activeMode,
      candidateBoxes: report.boxes,
      baselineBoxes,
      minStructuralDistance,
      requireBaseline: options.requireBaseline === true,
      viewportWidth: viewport.width
    });

    const consolePassed = pageErrors.length === 0;
    const imagesPassed = report.brokenImages.length === 0;
    const networkPassed = failedRequests.length === 0;

    const auditPassed =
      consolePassed &&
      imagesPassed &&
      (!enforceOverflow || overflowPassed) &&
      (!enforceContrast || contrastReport.passed) &&
      structuralDistanceReport.passed;

    const ephemeralSnapshotsSummary = ephemeralSnapshots.map(
      ({ label, timeMs, scrollRatio, scrollY, mimeType, byteLength, sha256 }) => ({
        label,
        timeMs,
        scrollRatio,
        scrollY,
        mimeType,
        byteLength,
        sha256
      })
    );

    const persistedReport = {
      auditTimestamp: new Date().toISOString(),
      siteSlug,
      mode: activeMode,
      auditPassed,
      jsErrors: pageErrors,
      networkErrors: failedRequests,
      layoutBoxes: report.boxes,
      imagesSummary: {
        total: report.totalImages,
        valid: report.validImages,
        broken: report.brokenImages
      },
      overflow: {
        ...report.overflow,
        maxAllowedPx: maxOverflowPx,
        passed: overflowPassed
      },
      contrast: contrastReport,
      structuralDistance: structuralDistanceReport,
      telemetry: {
        viewport,
        framePacing
      },
      ephemeralSnapshotsSummary,
      gates: {
        console: { passed: consolePassed, errorsCount: pageErrors.length },
        network: { passed: networkPassed, failedRequestsCount: failedRequests.length },
        structural: { passed: imagesPassed, brokenImagesCount: report.brokenImages.length },
        overflow: { passed: overflowPassed, overflowPx: report.overflow.overflowPx },
        contrast: {
          passed: contrastReport.passed,
          violationsCount: contrastReport.violationsCount,
          minObservedAbsLc: contrastReport.minObservedAbsLc
        },
        structuralDistance: {
          passed: structuralDistanceReport.passed,
          evaluated: structuralDistanceReport.evaluated,
          score: structuralDistanceReport.score,
          minRequired: structuralDistanceReport.minRequired
        }
      }
    };

    if (writeReport) {
      const parentDir = siteDir.endsWith('site') ? path.dirname(siteDir) : siteDir;
      const outputPath = options.outputPath
        ? path.resolve(options.outputPath)
        : path.join(parentDir, 'linter-report.json');
      if (!fs.existsSync(path.dirname(outputPath))) {
        fs.mkdirSync(path.dirname(outputPath), { recursive: true });
      }
      fs.writeFileSync(outputPath, JSON.stringify(persistedReport, null, 2));

      if (!silent) {
        console.log('\n📊 ================= QUALITY GATE REPORT =================');
        console.log(`- Site Auditado: ${siteSlug} (modo: ${activeMode})`);
        console.log(`- Status Geral: ${auditPassed ? '✅ APROVADO (100% LIMPO)' : '❌ REPROVADO'}`);
        console.log(`- JS Runtime Errors: ${pageErrors.length}`);
        console.log(`- Imagens Quebradas (naturalWidth === 0): ${report.brokenImages.length}`);
        console.log(`- Horizontal Overflow: ${report.overflow.overflowPx}px (limite <= ${maxOverflowPx}px)`);
        console.log(`- Contraste APCA: ${contrastReport.violationsCount} violações (min |Lc| = ${contrastReport.minObservedAbsLc})`);
        if (structuralDistanceReport.evaluated) {
          console.log(`- Distância Estrutural: ${structuralDistanceReport.score} (mínimo modo ${activeMode}: ${structuralDistanceReport.minRequired})`);
        }
        console.log(`- Snapshots Efêmeros (memória): ${ephemeralSnapshots.length} (0 PNGs em disco)`);
        console.log(`- Relatório Salvo em: ${outputPath}`);
        console.log('=========================================================\n');
      }
    }

    // Buffers PNG são devolvidos exclusivamente em memória para consumo pelo Blind Visual Critic
    return {
      ...persistedReport,
      ephemeralSnapshots
    };
  } finally {
    if (interceptor && typeof interceptor.detach === 'function') {
      try {
        await interceptor.detach();
      } catch (_) {}
    }
    if (browser) await browser.close();
    if (server && server.listening) {
      if (typeof server.closeAllConnections === 'function') {
        server.closeAllConnections();
      }
      await new Promise((resolve) => server.close(resolve));
    }
  }
}

if (require.main === module) {
  const target = process.argv[2] || 'negociabem-imobiliaria';
  runBoxDiffLinter(target).catch(console.error);
}

module.exports = {
  DEFAULT_VIEWPORT,
  DEFAULT_MIN_STRUCTURAL_DISTANCE,
  DEFAULT_MAX_OVERFLOW_PX,
  DEFAULT_APCA_THRESHOLDS,
  DEFAULT_SNAPSHOT_CHECKPOINTS,
  normalizeLayoutBoxes,
  computeStructuralDistance,
  evaluateContrastSamples,
  evaluateStructuralDistanceGate,
  runBoxDiffLinter
};
