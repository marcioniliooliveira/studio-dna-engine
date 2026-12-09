const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { loadConfig } = require('../config');
const { autoScroll } = require('../utils/auto-scroll');
const { waitForHydrationSettled } = require('../utils/hydration-barrier');
const { classifyKineticContract } = require('../motion/jev-classifier');
const { MechanismCapture } = require('../capture/mechanism-discovery');
const { RuntimeHookInjector } = require('../cdp/runtime-hook-injector');

// Módulos PRO carregados de forma segura
let AdvancedAssetInterceptor = null;
let WEBGL_INTERCEPTOR_SCRIPT = '/* Community Edition: Shaders Interceptor is a Pro feature */';

try {
  const proAdv = require('../pro/advanced-asset-interceptor');
  AdvancedAssetInterceptor = proAdv.AdvancedAssetInterceptor;
  WEBGL_INTERCEPTOR_SCRIPT = proAdv.ADVANCED_PRELOAD_SNIFFER_SCRIPT || WEBGL_INTERCEPTOR_SCRIPT;
} catch (e) {
  try {
    const proShaders = require('../pro/shaders-interceptor');
    WEBGL_INTERCEPTOR_SCRIPT = proShaders.WEBGL_INTERCEPTOR_SCRIPT || WEBGL_INTERCEPTOR_SCRIPT;
  } catch (err) {}
}

let mapEventListenersWithCDP = async () => null;
try {
  const proCdp = require('../pro/cdp-listener-mapper');
  mapEventListenersWithCDP = proCdp.mapEventListenersWithCDP || mapEventListenersWithCDP;
} catch (e) {}

/**
 * Enriches extracted UI/UX feature telemetry with a formal JEV 2.0 motionContract.
 *
 * @param {object} uiFeatures Extracted DOM/GSAP/CSS telemetry
 * @param {object} [options] Optional context (`capsuleSlug`)
 * @returns {object} Enriched uiFeatures object containing `motionContract`
 */
function enrichUiFeaturesWithMotionContract(uiFeatures = {}, options = {}) {
  const capsuleSlug = options.capsuleSlug || 'extracted-ui';
  const timelines = Array.isArray(uiFeatures.gsap?.timelines) ? uiFeatures.gsap.timelines : [];
  const keyframes = Array.isArray(uiFeatures.cssEffects?.keyframes) ? uiFeatures.cssEffects.keyframes : [];

  const styleParts = [];
  for (const tl of timelines.slice(0, 5)) {
    if (tl && tl.ease) styleParts.push(String(tl.ease));
    if (tl && typeof tl.duration === 'number' && Number.isFinite(tl.duration)) {
      styleParts.push(`${tl.duration}s`);
    }
  }
  for (const kf of keyframes.slice(0, 5)) {
    if (kf && kf.rule) styleParts.push(String(kf.rule));
    else if (kf && kf.name) styleParts.push(String(kf.name));
  }

  const domTokens = [];
  if (uiFeatures.gsap?.hasScrollTrigger) domTokens.push('data-scroll-trigger');
  if (uiFeatures.lenis?.detected) domTokens.push('lenis');
  if ((uiFeatures.webglCanvas?.canvasCount || 0) > 0) domTokens.push('<canvas>');
  if ((uiFeatures.microInteractions?.magneticButtons?.length || 0) > 0) domTokens.push('data-magnetic');

  const classification = classifyKineticContract({
    styles: styleParts.join(' '),
    domHtml: domTokens.join(' '),
    capsuleSlug
  });

  return {
    ...uiFeatures,
    motionContract: classification.motionContract
  };
}

/**
 * Extrai particularidades de UI/UX, animações GSAP, Shaders, Canvas Sequences e micro-interações
 */
function applyMechanismCapture(uiFeatures, capture, runtime) {
  uiFeatures.mechanismCapture = capture;
  const latest = capture.snapshots.findLast(snapshot => snapshot.label === 'final') ?? capture.snapshots[0];
  const gsap = runtime.gsap;
  uiFeatures.gsap.timelines = gsap.tweens.map(tween => ({ ...tween, props: tween.vars }));
  uiFeatures.gsap.tweensCount = gsap.tweens.length;
  uiFeatures.gsap.observations = gsap;
  capture.gaps.push(...(gsap.gaps ?? []));
  capture.gaps.push({ code: 'generic-snippets-unverified',
    reason: 'The legacy snippets are generic examples. They are not extracted source mechanisms or replay evidence.' });
  if (capture.gaps.length) capture.status = 'partial';
  if (!latest) return uiFeatures;
  uiFeatures.structure = capture.inventory;
  uiFeatures.typography.observations = latest.typography;
  uiFeatures.typography.textGroups = latest.textGroups;
  uiFeatures.typography.splitTextDetected = latest.textGroups.length > 0;
  uiFeatures.typography.segmentationQualification = 'inferred';
  uiFeatures.typography.variableFonts = latest.fonts.filter(font => /\d+\s+\d+/.test(font.weight));
  uiFeatures.typography.fontFaces = latest.stylesheets.fontFaces;
  uiFeatures.cssEffects.keyframes = latest.stylesheets.keyframes;
  return uiFeatures;
}

async function extractUiUx(targetUrl, targetDir = null, customConfig = {}) {
  const config = loadConfig(customConfig);
  console.log(`\n✨ [UI/UX Extractor PRO] Inspecionando Shaders, GSAP e micro-interações para: ${targetUrl}`);

  const outputDir = targetDir || path.join(config.outputDir, 'temp-ui-ux');
  const snippetsDir = path.join(outputDir, 'snippets');
  const shadersDir = path.join(outputDir, 'shaders');
  fs.mkdirSync(snippetsDir, { recursive: true });
  fs.mkdirSync(shadersDir, { recursive: true });

  const launchOptions = {
    headless: config.headless,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-web-security',
      '--use-gl=angle',
      '--enable-webgl',
      '--ignore-gpu-blocklist'
    ]
  };
  if (config.proxy) launchOptions.proxy = config.proxy;

  const browser = await chromium.launch(launchOptions);
  const context = await browser.newContext({
    viewport: config.viewport,
    userAgent: config.userAgent
  });

  const page = await context.newPage();
  const discovery = new MechanismCapture(customConfig.discovery);
  await RuntimeHookInjector.inject(page);

  let assetInterceptor = null;
  if (AdvancedAssetInterceptor) {
    assetInterceptor = new AdvancedAssetInterceptor({
      outputDir,
      captureShaders: true,
      captureBinaries: true
    });
    await assetInterceptor.attachPreloadSniffers(page);
    assetInterceptor.attachNetworkListener(page);
  } else {
    await context.addInitScript(WEBGL_INTERCEPTOR_SCRIPT);
  }

  try {
    await page.goto(targetUrl, { waitUntil: 'commit', timeout: config.timeout }).catch(error => {
      discovery.gaps.push({ code: 'navigation-failed', reason: error.message });
    });

    // Barreira Determinística de Hidratação
    await waitForHydrationSettled(page, {
      domSilenceThresholdMs: 400,
      timeoutMs: config.timeout || 30000
    });
    await discovery.sample(page, 'initial');

    // Simula movimentos de mouse
    for (let x = 100; x <= 800; x += 200) {
      await page.mouse.move(x, x * 0.75);
      await page.waitForTimeout(50);
    }

    // Auto-scroll progressivo
    const rootScroll = await autoScroll(page, { onCheckpoint: top => discovery.sample(page, `root-scroll:${top}`) });
    if (rootScroll.status !== 'captured') discovery.gaps.push({ code: 'root-scroll-incomplete', ...rootScroll });
    await page.waitForTimeout(600);

    // Amostragem de sequência de frames em Canvas (se houver canvas presente)
    if (assetInterceptor) {
      const hasCanvas = await page.$('canvas');
      if (hasCanvas) {
        await assetInterceptor.captureCanvasScrollSequence(page, 'canvas', 30);
      }
      await assetInterceptor.finalize(page);
    }

    // Detecta iframe de conteúdo full-page
    let evaluationTarget = page;
    const allIframes = await page.$$('iframe');
    for (const iframeEl of allIframes) {
      const box = await iframeEl.boundingBox();
      const src = await iframeEl.getAttribute('src') || '';
      const isVideo = src.includes('vimeo.com') || src.includes('youtube') || src.includes('wistia') || src.includes('doubleclick');
      if (box && box.width > 500 && box.height > 300 && !isVideo) {
        const contentFrame = await iframeEl.contentFrame();
        if (contentFrame) {
          evaluationTarget = contentFrame;
          console.log(`ℹ️ [UI/UX Extractor] Iframe de conteúdo detectado (${Math.round(box.width)}x${Math.round(box.height)}). Entrando no frame...`);
          await contentFrame.waitForLoadState('networkidle').catch(() => {});
          await page.waitForTimeout(1000);
          break;
        }
      }
    }

    const uiFeatures = await evaluationTarget.evaluate(() => {
      const results = {
        gsap: { detected: false, version: null, hasScrollTrigger: false, scrollTriggerInstances: 0, tweensCount: 0, plugins: [], timelines: [] },
        lenis: { detected: false, config: null },
        microInteractions: { magneticButtons: [], tiltCards: [], spotlightElements: [], textScramble: false },
        webglCanvas: { canvasCount: 0, hasThreeJs: false, shadersCount: 0, shaders: [] },
        typography: { splitTextDetected: false, variableFonts: [], marqueesCount: 0 },
        cssEffects: { keyframes: [], glassmorphism: false, clipPaths: [], svgFilters: [] }
      };

      // 1. GSAP e Timelines
      if (window.gsap) {
        results.gsap.detected = true;
        results.gsap.version = window.gsap.version || '3.x';
        if (window.ScrollTrigger) {
          results.gsap.hasScrollTrigger = true;
          try { results.gsap.scrollTriggerInstances = window.ScrollTrigger.getAll().length; } catch (e) {}
        }
        if (window.gsap.plugins) results.gsap.plugins = Object.keys(window.gsap.plugins);
      }

      // 2. Lenis Smooth Scroll
      if (window.lenis || window.__lenis || document.querySelector('.lenis')) {
        results.lenis.detected = true;
      }

      // 3. Micro-interações
      document.querySelectorAll('button, a, .btn, [data-magnetic], [data-spotlight]').forEach((el) => {
        const style = window.getComputedStyle(el);
        if (el.getAttribute('data-magnetic') || style.transform.includes('matrix') || el.classList.value.includes('magnetic')) {
          results.microInteractions.magneticButtons.push({
            tag: el.tagName.toLowerCase(),
            text: el.innerText.slice(0, 30).trim(),
            selector: el.id ? `#${el.id}` : `.${Array.from(el.classList).join('.')}`
          });
        }
        if (el.getAttribute('data-spotlight') || el.classList.value.includes('spotlight')) {
          results.microInteractions.spotlightElements.push({
            tag: el.tagName.toLowerCase(),
            selector: el.id ? `#${el.id}` : `.${Array.from(el.classList).join('.')}`
          });
        }
      });

      // 4. WebGL, Canvas e Shaders Interceptados
      const canvases = document.querySelectorAll('canvas');
      results.webglCanvas.canvasCount = canvases.length;
      results.webglCanvas.webglContextCount = window.__ICM_REGISTRY__?.webglContexts?.size || 0;
      if (window.THREE || document.querySelector('[data-three]')) {
        results.webglCanvas.hasThreeJs = true;
      }
      if (window.__ICM_REGISTRY__ && window.__ICM_REGISTRY__.shaders && window.__ICM_REGISTRY__.shaders.length > 0) {
        results.webglCanvas.shadersCount = window.__ICM_REGISTRY__.shaders.length;
        results.webglCanvas.shaders = window.__ICM_REGISTRY__.shaders;
      } else if (window.__EXTRACTED_SHADERS__ && window.__EXTRACTED_SHADERS__.length > 0) {
        results.webglCanvas.shadersCount = window.__EXTRACTED_SHADERS__.length;
        results.webglCanvas.shaders = window.__EXTRACTED_SHADERS__;
      }

      // 5. Filtros SVG (Noise/Grain) e Glassmorphism
      document.querySelectorAll('svg filter, filter').forEach(f => {
        results.cssEffects.svgFilters.push({
          id: f.id,
          hasTurbulence: !!f.querySelector('feTurbulence'),
          hasDisplacement: !!f.querySelector('feDisplacementMap')
        });
      });

      const styleSheets = Array.from(document.styleSheets);
      styleSheets.forEach((sheet) => {
        try {
          const rules = Array.from(sheet.cssRules || []);
          rules.forEach((rule) => {
            if (rule.type === CSSRule.KEYFRAMES_RULE) {
              results.cssEffects.keyframes.push({
                name: rule.name,
                cssText: rule.cssText
              });
            }
            if (rule.style && (rule.style.backdropFilter || rule.style.webkitBackdropFilter)) {
              results.cssEffects.glassmorphism = true;
            }
          });
        } catch (e) {}
      });

      return results;
    });

    const runtime = await RuntimeHookInjector.extractCapturedData(evaluationTarget);
    await discovery.sample(page, 'final');
    await discovery.probeResponsive(page);
    applyMechanismCapture(uiFeatures, discovery.report(), runtime);

    // Mapeamento avançado com CDP
    try {
      const cdpData = await mapEventListenersWithCDP(page);
      if (cdpData && cdpData.mouseMoveElements.length > 0) {
        uiFeatures.cdpListeners = cdpData;
      }
    } catch (error) {
      uiFeatures.mechanismCapture.gaps.push({ code: 'listener-mapping-unavailable', reason: error.message });
      uiFeatures.mechanismCapture.status = 'partial';
    }

    const baseSlug = path.basename(outputDir) === 'ui-ux-analysis'
      ? path.basename(path.dirname(outputDir))
      : path.basename(outputDir);
    const enriched = enrichUiFeaturesWithMotionContract(uiFeatures, {
      capsuleSlug: baseSlug || 'extracted-ui'
    });
    uiFeatures.motionContract = enriched.motionContract;

    // Salva JSON com particularidades
    fs.writeFileSync(path.join(outputDir, 'ui_ux_features.json'), JSON.stringify(uiFeatures, null, 2));

    // Salva shaders extraídos individualmente (fallback legado)
    if (uiFeatures.webglCanvas.shaders && uiFeatures.webglCanvas.shaders.length > 0) {
      uiFeatures.webglCanvas.shaders.forEach((sh, idx) => {
        const ext = sh.type === 'vertex' ? 'vert' : 'frag';
        const shaderPath = path.join(shadersDir, `shader_${idx + 1}.${ext}`);
        if (!fs.existsSync(shaderPath)) {
          fs.writeFileSync(shaderPath, sh.source);
        }
      });
    }

    // Gera snippets limpos
    const gsapSnippet = `// -------------------------------------------------------------
// GENERIC EXAMPLE: GSAP & SCROLLTRIGGER — NOT EXTRACTED SOURCE MOTION
// Origem: ${targetUrl}
// -------------------------------------------------------------
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initScrollAnimations() {
  gsap.utils.toArray('[data-animate="fade-up"]').forEach((el) => {
    gsap.from(el, {
      y: 50,
      opacity: 0,
      duration: 1.2,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none reverse'
      }
    });
  });
}
`;
    fs.writeFileSync(path.join(snippetsDir, 'gsap-scrolltrigger.js'), gsapSnippet);

    const microInteractionsSnippet = `// -------------------------------------------------------------
// GENERIC EXAMPLE: MICRO-INTERACTIONS — NOT EXTRACTED SOURCE MOTION
// Origem: ${targetUrl}
// -------------------------------------------------------------
export function initMagneticEffect(selector = '.magnetic-btn') {
  const elements = document.querySelectorAll(selector);
  elements.forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = \`translate(\${x * 0.3}px, \${y * 0.3}px)\`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate(0px, 0px)';
      el.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
    });
    el.addEventListener('mouseenter', () => {
      el.style.transition = 'none';
    });
  });
}
`;
    fs.writeFileSync(path.join(snippetsDir, 'micro-interactions.js'), microInteractionsSnippet);

    console.log(`✅ [UI/UX Extractor PRO] Particularidades, Shaders, Modelos e Snippets salvos em: ${outputDir}`);
    return uiFeatures;

  } finally {
    await browser.close();
  }
}

module.exports = {
  extractUiUx,
  enrichUiFeaturesWithMotionContract,
  applyMechanismCapture
};
