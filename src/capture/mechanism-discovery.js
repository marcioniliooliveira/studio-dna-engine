'use strict';

const { waitForScenePaint } = require('./scene-observation');

// Browser entry point shared by UI extraction and kinetic capture. No library names are needed.
async function collectMechanismSnapshot(options) {
  const { maxNodes, maxRules, maxTextRects, fontWaitMs } = options;
  const gaps = [];
  const gap = (code, detail = {}) => gaps.push({ code, ...detail });
  if (document.fonts?.status === 'loading') {
    let timer;
    await Promise.race([document.fonts.ready, new Promise(resolve => { timer = setTimeout(resolve, fontWaitMs); })]);
    clearTimeout(timer);
    if (document.fonts.status !== 'loaded') gap('fonts-unsettled');
  }
  const snapshot = { schemaVersion: '1.0.0', sourceUrl: location.href, observedAt: new Date().toISOString(),
    viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
    environment: { reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      hover: matchMedia('(hover: hover)').matches, touch: navigator.maxTouchPoints > 0 },
    nodes: [], typography: [], textGroups: [], candidates: [], surfaces: [], conditions: [],
    stylesheets: { keyframes: [], customProperties: [], fontFaces: [] },
    fonts: [...(document.fonts ?? [])].map(font => ({ family: font.family, weight: font.weight,
      style: font.style, stretch: font.stretch, status: font.status })), gaps };
  const customProperties = new Set();
  const processedSheets = new Set();
  let ruleCount = 0, rectCount = 0;
  const box = rect => ({ x: rect.x, y: rect.y, width: rect.width, height: rect.height });
  const alphaOf = color => {
    if (color === 'transparent') return 0;
    const body = /^rgba?\((.*)\)$/i.exec(color)?.[1];
    if (!body) return null;
    const slash = /\/\s*([\d.]+)(%)?\s*$/.exec(body);
    if (slash) return Number(slash[1]) / (slash[2] ? 100 : 1);
    const parts = body.split(',');
    return parts.length === 4 ? Number(parts[3]) : 1;
  };
  function selectorFor(element) {
    const root = element.getRootNode();
    if (element.id && root.querySelectorAll(`#${CSS.escape(element.id)}`).length === 1) return `#${CSS.escape(element.id)}`;
    const parts = [];
    for (let node = element; node; node = node.parentElement) {
      const index = node.parentElement ? [...node.parentElement.children].indexOf(node) + 1 : 1;
      parts.unshift(`${node.localName}:nth-child(${index})`);
    }
    return parts.join(' > ');
  }
  const keyFor = (element, rootPath) => `${JSON.stringify(rootPath)}:${selectorFor(element)}`;
  function readRules(sheet, rootPath, view) {
    if (processedSheets.has(sheet)) return;
    processedSheets.add(sheet);
    const source = sheet.href ?? 'inline';
    function walk(rules) {
      for (const rule of rules) {
        if (ruleCount++ >= maxRules) { gap('rule-budget-exhausted', { limit: maxRules, source, rootPath }); return; }
        for (const name of rule.style?.cssText.match(/--[\w-]+/g) ?? []) customProperties.add(name);
        if (rule.type === CSSRule.KEYFRAMES_RULE) {
          snapshot.stylesheets.keyframes.push({ name: rule.name, cssText: rule.cssText, source, rootPath });
        } else if (rule.type === CSSRule.FONT_FACE_RULE) {
          snapshot.stylesheets.fontFaces.push({ cssText: rule.cssText, source, rootPath });
        }
        if (rule.conditionText) {
          const kind = rule.type === CSSRule.MEDIA_RULE ? 'media'
            : rule.constructor.name === 'CSSContainerRule' ? 'container' : 'supports';
          const boundaries = [];
          const pattern = /(?:(?:min-|max-)?(width|height)\s*:\s*([\d.]+)px|(width|height)\s*[<>]=?\s*([\d.]+)px|([\d.]+)px\s*[<>]=?\s*(width|height))/g;
          for (const match of rule.conditionText.matchAll(pattern)) {
            boundaries.push({ axis: match[1] ?? match[3] ?? match[6], value: Number(match[2] ?? match[4] ?? match[5]), unit: 'px' });
          }
          snapshot.conditions.push({ kind, query: rule.conditionText, source, rootPath, boundaries,
            matches: kind === 'media' ? view.matchMedia(rule.conditionText).matches : null });
          if (rootPath.some(root => root.kind === 'frame')) gap('frame-responsive-scenarios-unobserved', { query: rule.conditionText, rootPath });
          else if (kind === 'media' && boundaries.length) gap('responsive-scenarios-unobserved', { query: rule.conditionText, boundaries });
          else gap(kind !== 'media' ? 'conditional-rule-unmeasured' : /\b(width|height)\b/.test(rule.conditionText)
            ? 'responsive-boundary-unresolved' : 'responsive-preference-unobserved', { query: rule.conditionText, kind });
        }
        if (rule.styleSheet) readRules(rule.styleSheet, rootPath, view);
        if (rule.cssRules && rule.type !== CSSRule.KEYFRAMES_RULE) walk(rule.cssRules);
      }
    }
    try { walk(sheet.cssRules); }
    catch (error) { gap('stylesheet-inaccessible', { source, rootPath, reason: error.name }); }
  }
  const elements = [];
  function visit(root, rootPath = [], hostKey = null) {
    const view = root.defaultView ?? root.ownerDocument.defaultView;
    for (const sheet of [...(root.styleSheets ?? []), ...(root.adoptedStyleSheets ?? [])]) readRules(sheet, rootPath, view);
    // ShadowRoot exposes style/link sheets on their owner nodes in some engines.
    for (const owner of root.querySelectorAll('style,link[rel="stylesheet"]')) if (owner.sheet) readRules(owner.sheet, rootPath, view);
    const walk = element => {
      if (['script', 'style', 'link', 'meta', 'head', 'title', 'noscript'].includes(element.localName)) return;
      if (elements.length >= maxNodes) return;
      const key = keyFor(element, rootPath);
      elements.push({ element, rootPath, key, parentKey: element.parentElement ? keyFor(element.parentElement, rootPath) : hostKey });
      if (element.shadowRoot) visit(element.shadowRoot, [...rootPath, { kind: 'shadow', locator: selectorFor(element) }], key);
      if (element.localName === 'iframe') {
        try {
          if (!element.contentDocument) gap('frame-inaccessible', { targetKey: key, source: element.src });
          else visit(element.contentDocument, [...rootPath, { kind: 'frame', locator: selectorFor(element) }], key);
        } catch (error) { gap('frame-inaccessible', { targetKey: key, source: element.src, reason: error.name }); }
      }
      for (const child of element.children) walk(child);
    };
    for (const element of root.children) walk(element);
    if (elements.length >= maxNodes) gap('node-budget-exhausted', { limit: maxNodes, rootPath });
  }
  visit(document);
  const records = new Map();
  for (const { element, key, parentKey, rootPath } of elements) {
    const style = element.ownerDocument.defaultView.getComputedStyle(element);
    const inlineNames = element.getAttribute('style')?.match(/--[\w-]+/g) ?? [];
    const names = new Set([...customProperties, ...inlineNames, ...[...style].filter(name => name.startsWith('--'))]);
    const record = { key, selector: selectorFor(element), rootPath, parentKey, tag: element.localName,
      role: element.getAttribute('role') ?? (/^h[1-6]$/.test(element.localName) ? 'heading' : element.localName),
      order: snapshot.nodes.length, childCount: element.children.length, box: box(element.getBoundingClientRect()),
      layout: { display: style.display, position: style.position, zIndex: style.zIndex, overflowX: style.overflowX,
        overflowY: style.overflowY, gridTemplateColumns: style.gridTemplateColumns, gridTemplateRows: style.gridTemplateRows,
        flexDirection: style.flexDirection, gap: style.gap, top: style.top, left: style.left },
      styles: { opacity: style.opacity, transform: style.transform, translate: style.translate, rotate: style.rotate,
        scale: style.scale, clipPath: style.clipPath, maskImage: style.maskImage, filter: style.filter,
        visibility: style.visibility, width: style.width, height: style.height },
      surface: { backgroundColor: style.backgroundColor, backgroundImage: style.backgroundImage,
        backdropFilter: style.backdropFilter || style.getPropertyValue('backdrop-filter') || 'none',
        webkitBackdropFilter: style.getPropertyValue('-webkit-backdrop-filter') || 'none',
        borderColor: style.borderColor, borderWidth: style.borderWidth, borderRadius: style.borderRadius,
        boxShadow: style.boxShadow, mixBlendMode: style.mixBlendMode, isolation: style.isolation },
      motion: { animationName: style.animationName, animationDuration: style.animationDuration,
        animationDelay: style.animationDelay, animationTimingFunction: style.animationTimingFunction,
        transitionProperty: style.transitionProperty, transitionDuration: style.transitionDuration,
        transitionDelay: style.transitionDelay, transitionTimingFunction: style.transitionTimingFunction },
      customProperties: Object.fromEntries([...names].map(name => [name, style.getPropertyValue(name).trim()])),
      state: Object.fromEntries([...element.attributes].filter(attr => /^(aria-|data-state$|hidden$|open$)/.test(attr.name)).map(attr => [attr.name, attr.value])),
      scroll: { x: element.scrollLeft, y: element.scrollTop, maxX: Math.max(0, element.scrollWidth - element.clientWidth),
        maxY: Math.max(0, element.scrollHeight - element.clientHeight), isRoot: element === element.ownerDocument.scrollingElement },
      focus: { tabIndex: element.tabIndex, disabled: Boolean(element.disabled) } };
    if (element.matches('img,video,canvas,svg')) record.media = { source: element.currentSrc || element.getAttribute('src'),
      objectFit: style.objectFit, objectPosition: style.objectPosition, aspectRatio: style.aspectRatio,
      ready: element.localName === 'img' ? element.complete && element.naturalWidth > 0 : null };
    if (element.localName === 'canvas') gap('non-dom-rendering-unmeasured', { targetKey: key });
    record.pseudoElements = ['::before', '::after'].flatMap(pseudoElement => {
      const pseudo = element.ownerDocument.defaultView.getComputedStyle(element, pseudoElement);
      if (['none', 'normal'].includes(pseudo.content)) return [];
      return [{ pseudoElement, content: pseudo.content, display: pseudo.display, opacity: pseudo.opacity,
        transform: pseudo.transform, width: pseudo.width, height: pseudo.height, clipPath: pseudo.clipPath,
        surface: { backgroundColor: pseudo.backgroundColor, backgroundImage: pseudo.backgroundImage,
          backdropFilter: pseudo.backdropFilter || pseudo.getPropertyValue('backdrop-filter') || 'none',
          webkitBackdropFilter: pseudo.getPropertyValue('-webkit-backdrop-filter') || 'none',
          borderColor: pseudo.borderColor, borderWidth: pseudo.borderWidth, borderRadius: pseudo.borderRadius,
          boxShadow: pseudo.boxShadow, mixBlendMode: pseudo.mixBlendMode, isolation: pseudo.isolation },
        animationName: pseudo.animationName, transitionProperty: pseudo.transitionProperty }];
    });
    snapshot.nodes.push(record);
    const surfaceSignals = [];
    if (record.surface.backdropFilter !== 'none' || record.surface.webkitBackdropFilter !== 'none') surfaceSignals.push('backdrop-filter');
    if (alphaOf(record.surface.backgroundColor) !== null && alphaOf(record.surface.backgroundColor) < 0.999) surfaceSignals.push('translucent-background');
    if (record.surface.backgroundImage !== 'none') surfaceSignals.push('background-image');
    if (record.surface.borderRadius.split(/\s+/).some(value => Number.parseFloat(value) > 0)) surfaceSignals.push('rounded-boundary');
    if (record.surface.boxShadow !== 'none') surfaceSignals.push('box-shadow');
    if (record.surface.mixBlendMode !== 'normal') surfaceSignals.push('blend-mode');
    if (surfaceSignals.length) snapshot.surfaces.push({ targetKey: key, selector: record.selector, rootPath,
      signals: surfaceSignals, qualification: 'observed' });
    const signals = [];
    if (Number(style.opacity) < 1) signals.push('opacity');
    if (style.transform !== 'none' || style.translate !== 'none') signals.push('transform');
    if (style.clipPath !== 'none' || style.maskImage !== 'none') signals.push('mask');
    if (style.animationName !== 'none' || style.transitionDuration.split(',').some(value => parseFloat(value) > 0)) signals.push('native-motion');
    if (signals.length) snapshot.candidates.push({ targetKey: key, facets: ['motion'], signals,
      qualification: 'inferred', driver: 'unknown' });
    records.set(element, record);
    const directText = [...element.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
    if (directText || record.role === 'heading') {
      const range = element.ownerDocument.createRange();
      range.selectNodeContents(element);
      const rects = [...range.getClientRects()];
      const retained = rects.slice(0, Math.max(0, maxTextRects - rectCount));
      rectCount += retained.length;
      if (retained.length !== rects.length) gap('text-rect-budget-exhausted', { targetKey: key, limit: maxTextRects });
      const axis = style.writingMode.startsWith('vertical') ? 'x' : 'y';
      snapshot.typography.push({ targetKey: key, selector: record.selector, rootPath, role: record.role,
        fontFamily: style.fontFamily, fontWeight: style.fontWeight, fontStyle: style.fontStyle, fontSize: style.fontSize,
        lineHeight: style.lineHeight, letterSpacing: style.letterSpacing, fontVariationSettings: style.fontVariationSettings,
        fontFeatureSettings: style.fontFeatureSettings, writingMode: style.writingMode, textTransform: style.textTransform,
        textLength: element.textContent.length, width: record.box.width,
        lineCount: new Set(retained.filter(rect => rect.height > 0 && rect.width > 0).map(rect => Math.round(rect[axis]))).size,
        rects: retained.map(box), qualification: 'observed' });
    }
  }
  for (const { element } of elements) {
    const record = records.get(element);
    if (element.children.length < 2) continue;
    const leaves = [...element.querySelectorAll('span,div')].filter(node => !node.children.length && node.textContent.trim() && records.has(node));
    if (record.role !== 'heading' && ![...element.children].every(child =>
      leaves.filter(leaf => child === leaf || child.contains(leaf)).length === 1)) continue;
    if (leaves.length < 2 || (record.role !== 'heading' && !leaves.some(node => {
      const child = records.get(node);
      return child.styles.transform !== 'none' || Number(child.styles.opacity) < 1;
    }))) continue;
    const masks = new Set();
    for (const leaf of leaves) for (let parent = leaf.parentElement; parent && element.contains(parent); parent = parent.parentElement) {
      const candidate = records.get(parent);
      if (candidate && (['hidden', 'clip'].includes(candidate.layout.overflowY) || candidate.styles.clipPath !== 'none' || candidate.styles.maskImage !== 'none')) masks.add(candidate.key);
    }
    const segments = leaves.map(leaf => ({ targetKey: records.get(leaf).key, selector: records.get(leaf).selector, text: leaf.textContent }));
    snapshot.textGroups.push({ targetKey: record.key, selector: record.selector, rootPath: record.rootPath,
      segments, maskKeys: [...masks], segmentation: segments.every(item => [...item.text].length === 1) ? 'characters'
        : segments.every(item => !/\s/.test(item.text.trim())) ? 'words' : 'unknown',
      qualification: 'inferred', reason: 'Text wrappers and computed masks are observed; segmentation intent and recomposition policy are unverified.' });
  }
  snapshot.stylesheets.customProperties = [...customProperties];
  try {
    window.__HARVEST_GSAP_DATA__?.();
    snapshot.runtime = { gsap: window.__KINETIC_HOOK_DATA__?.gsap ?? { status: 'unobserved', tweens: [], gaps: [] } };
    if (window.gsap && snapshot.runtime.gsap.status === 'unobserved') gap('gsap-hooks-unavailable');
    for (const item of snapshot.runtime.gsap.gaps ?? []) gap(item.code, item);
  } catch (error) { gap('runtime-checkpoint-unavailable', { reason: error.message }); }
  snapshot.budget = { maxNodes, maxRules, maxTextRects, nodes: snapshot.nodes.length, rules: ruleCount, textRects: rectCount };
  return snapshot;
}

class MechanismCapture {
  constructor(options = {}) {
    this.options = { maxNodes: 1500, maxRules: 2000, maxTextRects: 4000, maxSnapshots: 32,
      maxResponsiveProbes: 6, fontWaitMs: 250, ...options };
    for (const [key, value] of Object.entries(this.options)) {
      if (!Number.isSafeInteger(value) || value < (['maxResponsiveProbes', 'fontWaitMs'].includes(key) ? 0 : 1)) {
        throw new TypeError(`Invalid discovery budget: ${key}`);
      }
    }
    this.snapshots = [];
    this.inventory = new Map();
    this.changes = [];
    this.gaps = [];
  }

  async sample(page, label) {
    if (this.snapshots.length >= this.options.maxSnapshots) {
      this.gaps.push({ code: 'snapshot-budget-exhausted', label, limit: this.options.maxSnapshots });
      return null;
    }
    try {
      await page.evaluate(waitForScenePaint);
      const snapshot = await page.evaluate(collectMechanismSnapshot, this.options);
      if (!snapshot?.nodes) throw new Error('The browser did not return a mechanism snapshot');
      snapshot.id = `sample-${this.snapshots.length}`;
      snapshot.label = label;
      this.compare(snapshot);
      this.snapshots.push(snapshot);
      for (const node of snapshot.nodes) this.inventory.set(node.key, node);
      return snapshot;
    } catch (error) {
      this.gaps.push({ code: 'snapshot-unavailable', label, reason: error.message });
      return null;
    }
  }

  compare(snapshot) {
    const previous = this.snapshots.at(-1);
    if (!previous) return;
    const before = new Map(previous.nodes.map(node => [node.key, node]));
    const typography = new Map(previous.typography.map(node => [node.targetKey, node]));
    const changes = [];
    for (const node of snapshot.nodes) {
      const prior = before.get(node.key);
      before.delete(node.key);
      if (!prior) { changes.push({ targetKey: node.key, property: 'presence', from: false, to: true }); continue; }
      for (const group of ['styles', 'surface', 'motion', 'layout', 'customProperties', 'state', 'scroll', 'box']) {
        for (const name of new Set([...Object.keys(prior[group]), ...Object.keys(node[group])])) {
          const from = prior[group][name] ?? null, to = node[group][name] ?? null;
          if (from !== to) changes.push({ targetKey: node.key, property: `${group}.${name}`, from, to });
        }
      }
    }
    for (const key of before.keys()) changes.push({ targetKey: key, property: 'presence', from: true, to: false });
    for (const type of snapshot.typography) {
      const prior = typography.get(type.targetKey);
      if (!prior) continue;
      for (const name of ['fontSize', 'fontFamily', 'fontWeight', 'lineHeight', 'letterSpacing', 'lineCount', 'width']) {
        if (prior[name] !== type[name]) changes.push({ targetKey: type.targetKey, property: `typography.${name}`, from: prior[name], to: type[name] });
      }
    }
    this.changes.push({ fromSampleId: previous.id, toSampleId: snapshot.id, changes });
  }

  responsiveProbes() {
    const base = this.snapshots[0]?.viewport;
    if (!base) return [];
    const probes = new Map();
    for (const snapshot of this.snapshots) for (const condition of snapshot.conditions) {
      if (condition.kind !== 'media' || condition.rootPath.some(root => root.kind === 'frame')) continue;
      for (const { axis, value } of condition.boundaries) for (const delta of [-1, 0, 1]) {
        const viewport = { width: base.width, height: base.height, [axis]: Math.round(value + delta) };
        if (viewport.width > 0 && viewport.height > 0) probes.set(`${viewport.width}x${viewport.height}`, viewport);
      }
    }
    return [...probes.values()];
  }

  async probeResponsive(page) {
    const probes = this.responsiveProbes();
    if (!probes.length) return;
    const original = page.viewportSize();
    if (!original || typeof page.setViewportSize !== 'function') {
      this.gaps.push({ code: 'responsive-probes-unavailable' }); return;
    }
    try {
      for (const viewport of probes.slice(0, this.options.maxResponsiveProbes)) {
        await page.setViewportSize(viewport);
        await this.sample(page, `responsive:${viewport.width}x${viewport.height}`);
      }
    } catch (error) {
      this.gaps.push({ code: 'responsive-probe-failed', reason: error.message });
    } finally {
      await page.setViewportSize(original);
      this.gaps.push({ code: 'responsive-js-state-restoration-unverified', reason: 'Viewport is restored; application side effects of resize are not reversible by this observer.' });
    }
  }

  report() {
    const gaps = [...this.gaps, ...this.snapshots.flatMap(snapshot => snapshot.gaps
      .filter(gap => gap.code !== 'responsive-scenarios-unobserved').map(gap => ({ ...gap, sampleId: snapshot.id })))];
    const measured = new Set(this.snapshots.map(snapshot => `${snapshot.viewport.width}x${snapshot.viewport.height}`));
    const pending = this.responsiveProbes().filter(viewport => !measured.has(`${viewport.width}x${viewport.height}`));
    if (pending.length) gaps.push({ code: 'responsive-scenarios-unobserved', viewports: pending });
    if (!this.snapshots.length) gaps.push({ code: 'discovery-unobserved' });
    const candidates = [...new Set(this.snapshots.flatMap(snapshot => snapshot.candidates.map(item => item.targetKey)))];
    if (candidates.length) gaps.push({ code: 'candidate-mechanisms-unqualified', targetKeys: candidates,
      reason: 'Visual signals identify candidates. Their drivers, intent and required states still need qualification.' });
    if (this.snapshots.some(snapshot => snapshot.textGroups.length) || this.changes.some(change => change.changes.length)) {
      gaps.push({ code: 'temporal-trajectory-unmeasured', reason: 'Checkpoint differences do not establish timing, causal callback bindings or an interpolation error bound.' });
    }
    return { schemaVersion: '1.0.0', status: gaps.length ? 'partial' : 'observed',
      capabilities: { dom: 'open-shadow-and-accessible-frames', typography: 'computed-styles-and-range-rects',
        dynamics: 'checkpoint-differences', surface: 'computed-background-backdrop-border-blend-shadow',
        closedShadow: 'unsupported', canvasPixels: 'unsupported',
        resolvedFontFace: 'unverified', textRecomposition: 'unverified' },
      snapshots: this.snapshots, inventory: [...this.inventory.values()], changes: this.changes, gaps };
  }
}

module.exports = { collectMechanismSnapshot, MechanismCapture };
