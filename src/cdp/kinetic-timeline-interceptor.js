/**
 * src/cdp/kinetic-timeline-interceptor.js
 * 
 * Kinetic Timeline Interceptor
 * Requirement R1 — CDP Semantic Decompiler & Sanitizer Pipeline
 * 
 * Interfaces directly with the Chrome DevTools Protocol (CDP) session:
 * 1. Coordinates Animation, DOM, CSS, Performance, and DOMDebugger domains.
 * 2. Captures CSS Animations, CSSTransitions, and WebAnimations with sub-pixel box models and easing.
 * 3. Supports deterministic time seeking via Animation.seekAnimations.
 * 4. Integrates RuntimeHookInjector for in-memory GSAP and WebGL camera extraction.
 * 5. Integrates TrackerSanitizer for 3-tier tracker elimination.
 * 6. Emits structured KineticTimelineIR conforming strictly to PROJECT.md contracts.
 */

'use strict';

const { createHash } = require('node:crypto');
const { TrackerSanitizer } = require('./tracker-sanitizer');
const { RuntimeHookInjector } = require('./runtime-hook-injector');
const { fitEasingToMultiSegmentBezier, fitCurve } = require('../kinetic/bezier-fitter');

function describeAnimationTarget(target) {
  if (!target?.tagName) return { selector: 'unknown', cdpSelector: 'unknown' };
  if (target.id && target.getRootNode().querySelectorAll('#' + CSS.escape(target.id)).length === 1) {
    return { selector: '#' + CSS.escape(target.id), cdpSelector: '#' + target.id };
  }

  const slot = target.getAttribute('data-kinetic-slot');
  const firstClass = target.classList[0];
  const cdpSelector = slot ? `[data-kinetic-slot="${slot}"]`
    : firstClass ? '.' + firstClass : target.tagName.toLowerCase();
  const shorthand = slot ? `[data-kinetic-slot="${CSS.escape(slot)}"]`
    : firstClass ? '.' + CSS.escape(firstClass) : target.tagName.toLowerCase();
  if (document.querySelectorAll(shorthand).length === 1) return { selector: shorthand, cdpSelector };
  const parts = [];
  for (let node = target; node; node = node.parentElement) {
    const index = node.parentElement ? Array.from(node.parentElement.children).indexOf(node) + 1 : 1;
    parts.unshift(`${node.tagName.toLowerCase()}:nth-child(${index})`);
  }
  return { selector: parts.join(' > '), cdpSelector };
}

// Serialized both in the page and against the exact animation resolved by CDP.
function readAnimationSnapshot(animation, describeTarget) {
  if (typeof document.getAnimations !== 'function') return null;
  const key = Symbol.for('studio-dna.animation-observation');
  const identity = window[key] ??= { ids: new WeakMap(), nextId: 0, nativeEffects: new Map(), gaps: [] };
  const animations = animation ? [animation] : document.getAnimations();
  // Keep completed native effects, keyed by the same identity as live effects.
  const samples = new Map(animation ? [] : identity.nativeEffects);
  for (const anim of animations) {
    const effect = anim.effect;
    const { selector, cdpSelector } = describeTarget(effect?.target);
    const timing = effect?.getTiming() || {};
    const { name: className } = anim.constructor;
    const type = ['CSSAnimation', 'CSSTransition'].includes(className) ? className : 'WebAnimation';
    const name = anim.animationName || anim.transitionProperty || anim.id || '';
    const pseudoElement = effect?.pseudoElement || undefined;
    const timeline = anim.timeline;
    let driver = 'unknown';
    if (timeline && timeline === document.timeline) driver = 'time';
    else if (timeline?.constructor.name === 'ViewTimeline') driver = 'view';
    else if (timeline?.constructor.name === 'ScrollTimeline') driver = 'scroll';
    if (!identity.ids.has(anim)) identity.ids.set(anim, identity.nextId++);
    const sample = {
      id: identity.ids.get(anim),
      targetSelector: selector, cdpSelector, name, type, driver,
      ...(Number.isFinite(timing.duration) ? { durationMs: timing.duration } : {}),
      delayMs: timing.delay ?? 0,
      endDelayMs: timing.endDelay ?? 0,
      iterationStart: timing.iterationStart ?? 0,
      iterations: timing.iterations === Infinity ? 'infinite' : timing.iterations,
      direction: timing.direction,
      fill: timing.fill,
      easing: timing.easing || 'linear',
      ...(pseudoElement ? { pseudoElement } : {}),
      keyframes: (effect?.getKeyframes() || []).map(({ offset, computedOffset, ...properties }) => ({
        offset: typeof offset === 'number' ? offset : computedOffset ?? null, properties
      }))
    };
    samples.set(sample.id, sample.keyframes.length ? sample : (identity.nativeEffects.get(sample.id) ?? sample));
  }
  return { timeOrigin: performance.timeOrigin, animations: [...samples.values()], gaps: identity.gaps };
}

function observeNativeAnimations(readSnapshot) {
  function retain(animation) {
    const sample = readSnapshot(animation)?.animations[0];
    const identity = window[Symbol.for('studio-dna.animation-observation')];
    if (sample?.keyframes.length && sample.targetSelector !== 'unknown') {
      if (identity.nativeEffects.size < 500 || identity.nativeEffects.has(sample.id)) identity.nativeEffects.set(sample.id, sample);
      else if (!identity.gaps.some(gap => gap.code === 'native-effect-budget-exhausted')) {
        identity.gaps.push({ code: 'native-effect-budget-exhausted', limit: 500 });
      }
    }
  }
  const readEvent = event => {
    for (const animation of event.target.getAnimations?.() ?? []) {
      if ((animation.effect?.pseudoElement ?? '') !== event.pseudoElement) continue;
      if (event.propertyName && animation.transitionProperty !== event.propertyName) continue;
      if (event.animationName && animation.animationName !== event.animationName) continue;
      retain(animation);
    }
  };
  document.addEventListener('transitionrun', readEvent, true);
  document.addEventListener('animationstart', readEvent, true);
  const animate = Element.prototype.animate;
  Element.prototype.animate = function (...args) {
    const animation = animate.apply(this, args);
    retain(animation);
    return animation;
  };
}

const readSnapshotSource = `animation => (${readAnimationSnapshot})(animation, ${describeAnimationTarget})`;

class KineticTimelineInterceptor {
  constructor(options = {}) {
    this.options = options;
    this.page = options.page || null;
    this.cdpSession = options.cdpSession || null;
    this.trackerSanitizer = options.trackerSanitizer || new TrackerSanitizer();
    this.capturedAnimations = new Map();
    this.documentAnimations = new Map();
    this.documentRevisions = new Map();
    this.linkedCdpAnimationIds = new Set();
    this.pendingAnimationSamples = new Set();
    this.captureGaps = [];
    this.animationResolution = Promise.resolve();
    this.performanceMetrics = {};
    this.activeDomains = new Set();
    this._animationCreatedHandler = null;
    this._animationStartedHandler = null;
    this._animationCanceledHandler = null;
  }

  /**
   * Attaches to a Playwright Page or CDP Session and enables required domains
   */
  async attach(pageOrSession) {
    if (!pageOrSession) {
      throw new Error('KineticTimelineInterceptor.attach requires a Playwright Page or CDPSession');
    }

    if (typeof pageOrSession.send === 'function') {
      // Direct CDPSession
      this.cdpSession = pageOrSession;
    } else if (pageOrSession.context && typeof pageOrSession.context().newCDPSession === 'function') {
      // Playwright Page
      this.page = pageOrSession;
      this.cdpSession = await pageOrSession.context().newCDPSession(pageOrSession);
    } else {
      this.page = pageOrSession;
    }

    // Initialize TrackerSanitizer with CDP
    if (this.cdpSession) {
      await this.trackerSanitizer.attachToCdp(this.cdpSession);
    }

    // Pre-inject runtime hooks for GSAP, RAF, and WebGL
    if (this.page || this.cdpSession) {
      await RuntimeHookInjector.inject(this.page, this.cdpSession);
      if (this.page) {
        await this.trackerSanitizer.injectStubs(this.page);
        if (typeof this.page.addInitScript === 'function') {
          await this.page.addInitScript(`(${observeNativeAnimations})(${readSnapshotSource})`);
        }
      }
    }

    // Enable coordinated CDP domains
    if (this.cdpSession && typeof this.cdpSession.send === 'function') {
      await this._enableCdpDomains();
      this._bindCdpAnimationListeners();
    }

    return this;
  }

  /**
   * Enables Animation, DOM, CSS, Performance, and DOMDebugger domains via CDP
   */
  async _enableCdpDomains() {
    const domains = ['Animation', 'DOM', 'CSS', 'Performance'];
    for (const domain of domains) {
      try {
        await this.cdpSession.send(`${domain}.enable`);
        this.activeDomains.add(domain);
      } catch (err) {
        this.captureGaps.push({ code: 'cdp-domain-unavailable', domain, reason: err.message });
      }
    }

    try {
      await this.cdpSession.send('DOMDebugger.enable');
      this.activeDomains.add('DOMDebugger');
    } catch (e) {
      // DOMDebugger is optional
    }
  }

  /**
   * Binds event handlers for CDP Animation domain events
   */
  _bindCdpAnimationListeners() {
    if (!this.cdpSession || typeof this.cdpSession.on !== 'function') return;

    this._animationCreatedHandler = (params) => {
      if (params && params.id) {
        if (!this.capturedAnimations.has(params.id)) {
          this.capturedAnimations.set(params.id, {
            id: params.id,
            targetSelector: 'unknown',
            type: 'WebAnimation',
            durationMs: 0,
            delayMs: 0,
            easing: 'linear',
            keyframes: []
          });
        }
      }
    };

    this._animationStartedHandler = ({ animation } = {}) => {
      if (!animation) return;
      const pending = this.recordStartedAnimation(animation);
      this.pendingAnimationSamples.add(pending);
      const settle = () => this.pendingAnimationSamples.delete(pending);
      pending.then(settle, settle);
    };

    this._animationCanceledHandler = (params) => {
      // Keep record in map for historical telemetry
    };

    this.cdpSession.on('Animation.animationCreated', this._animationCreatedHandler);
    this.cdpSession.on('Animation.animationStarted', this._animationStartedHandler);
    this.cdpSession.on('Animation.animationCanceled', this._animationCanceledHandler);
  }

  async readStartedAnimationSnapshot(animationId) {
    const session = this.cdpSession;
    let objectId;
    try {
      const { remoteObject } = await session.send('Animation.resolveAnimation', { animationId });
      objectId = remoteObject?.objectId;
      if (!objectId) return null;
      const { result } = await session.send('Runtime.callFunctionOn', {
        objectId,
        functionDeclaration: `function() { return (${readSnapshotSource})(this); }`,
        returnByValue: true,
        silent: true
      });
      return result?.value ?? null;
    } catch {
      // An effect can disappear before CDP resolves it. Keep the event metadata.
      return null;
    } finally {
      if (objectId) await session.send('Runtime.releaseObject', { objectId }).catch(() => {});
    }
  }

  async resolveAnimationTarget(backendNodeId) {
    const session = this.cdpSession;
    let objectId;
    try {
      const { object } = await session.send('DOM.resolveNode', { backendNodeId });
      objectId = object?.objectId;
      if (!objectId) return null;
      const { result } = await session.send('Runtime.callFunctionOn', {
        objectId,
        functionDeclaration: `function() { return (${describeAnimationTarget})(this).selector; }`,
        returnByValue: true,
        silent: true
      });
      return result?.value === 'unknown' ? null : result?.value;
    } catch {
      return null;
    } finally {
      if (objectId) await session.send('Runtime.releaseObject', { objectId }).catch(() => {});
    }
  }

  async recordStartedAnimation(anim) {
    if (anim.type === 'CSSAnimation' || anim.type === 'CSSTransition') {
      // Chromium can invalidate earlier remote handles on the next Animation.resolveAnimation.
      const read = this.animationResolution.then(() => this.readStartedAnimationSnapshot(anim.id));
      this.animationResolution = read.catch(() => null);
      const snapshot = await this.animationResolution;
      const sample = snapshot?.animations?.[0];
      if (sample?.keyframes?.length && sample.targetSelector !== 'unknown') {
        this.storeAnimationSnapshot(snapshot, anim.id);
        this.capturedAnimations.set(anim.id, { ...sample, id: anim.id });
        return;
      }
    }
    const source = anim.source || {};

    let targetSelector = 'unknown';
    let exactTargetSelector;
    if (source.backendNodeId && this.activeDomains.has('DOM')) {
      try {
        const desc = await this.cdpSession.send('DOM.describeNode', {
          backendNodeId: source.backendNodeId
        });
        if (desc && desc.node) {
          targetSelector = this._buildSelectorFromNode(desc.node);
          if (anim.type === 'CSSTransition' && !desc.node.pseudoType) {
            exactTargetSelector = await this.resolveAnimationTarget(source.backendNodeId);
          }
        }
      } catch (e) {}
    }

    // Format keyframes
    const keyframes = [];
    if (source.keyframesRule && Array.isArray(source.keyframesRule.keyframes)) {
      for (const kf of source.keyframesRule.keyframes) {
        const props = kf.easing ? { easing: kf.easing } : {};
        if (kf.style && Array.isArray(kf.style.cssProperties)) {
          for (const p of kf.style.cssProperties) {
            props[p.name] = p.value;
          }
        }
        const numericOffset = parseFloat(kf.offset);
        keyframes.push({
          offset: Number.isFinite(numericOffset) ? numericOffset / (String(kf.offset).endsWith('%') ? 100 : 1) : null,
          properties: props
        });
      }
    }

    // Map animation type
    let animType = 'WebAnimation';
    if (anim.type === 'CSSAnimation') animType = 'CSSAnimation';
    else if (anim.type === 'CSSTransition') animType = 'CSSTransition';

    this.capturedAnimations.set(anim.id, {
      id: anim.id,
      targetSelector,
      ...(exactTargetSelector ? { exactTargetSelector } : {}),
      name: anim.name || '',
      type: animType,
      durationMs: Math.round(source.duration || 0),
      delayMs: Math.round(source.delay || 0),
      easing: source.easing || 'linear',
      keyframes
    });
  }

  /**
   * Helper: Builds a CSS selector from a CDP DOM Node descriptor
   */
  _buildSelectorFromNode(node) {
    if (!node) return 'unknown';
    const attrs = {};
    if (Array.isArray(node.attributes)) {
      for (let i = 0; i < node.attributes.length; i += 2) {
        attrs[node.attributes[i]] = node.attributes[i + 1];
      }
    }

    if (attrs.id) return `#${attrs.id}`;
    if (attrs['data-kinetic-slot']) return `[data-kinetic-slot="${attrs['data-kinetic-slot']}"]`;
    if (attrs.class) {
      const firstClass = attrs.class.trim().split(/\s+/)[0];
      if (firstClass) return `.${firstClass}`;
    }
    return (node.nodeName || 'unknown').toLowerCase();
  }

  /**
   * Seeks active animations to a specific time offset via CDP Animation.seekAnimations
   */
  async seekAnimations(animationIds, currentTimeMs) {
    if (!this.cdpSession) {
      throw new Error('CDP session not connected');
    }
    const ids = Array.isArray(animationIds) ? animationIds : [animationIds];
    return await this.cdpSession.send('Animation.seekAnimations', {
      animations: ids,
      currentTime: currentTimeMs
    });
  }

  /**
   * Deterministically samples an animation timeline step-by-step via CDP & GSAP time warp
   * and fits the resulting time series into multi-segment cubic Bézier curves (Schneider 1990).
   */
  async sampleTimelineDeterministic(cdpSessionOrOptions = {}, maybeOptions = {}) {
    let session = this.cdpSession;
    let options = {};
    if (cdpSessionOrOptions && typeof cdpSessionOrOptions.send === 'function') {
      session = cdpSessionOrOptions;
      options = maybeOptions || {};
    } else if (cdpSessionOrOptions && typeof cdpSessionOrOptions === 'object') {
      options = cdpSessionOrOptions;
      if (options.cdpSession) session = options.cdpSession;
    }

    const dtMs = options.dtMs || 4;
    const durationMs = options.durationMs || 1000;
    const animationIds = options.animationIds || Array.from(this.capturedAnimations.keys());
    const targetSelector = options.targetSelector || null;
    const maxBezierError = options.maxBezierError !== undefined ? options.maxBezierError : 0.02;

    const samples = [];

    // Pause CDP animations
    if (session && animationIds.length > 0) {
      try {
        await session.send('Animation.setPaused', {
          animations: animationIds,
          paused: true
        });
      } catch (e) {}
    }

    // Pause GSAP if in page
    if (this.page) {
      try {
        await this.page.evaluate(() => {
          if (window.gsap && window.gsap.globalTimeline) {
            window.gsap.globalTimeline.pause();
          }
        });
      } catch (e) {}
    }

    // Step clock deterministically from t = 0 to durationMs in steps of dtMs
    for (let t = 0; t <= durationMs; t += dtMs) {
      if (session && animationIds.length > 0) {
        try {
          await session.send('Animation.seekAnimations', {
            animations: animationIds,
            currentTime: t
          });
        } catch (e) {}
      }

      if (this.page) {
        try {
          const sample = await this.page.evaluate(({ tSec, sel }) => {
            if (window.gsap && window.gsap.globalTimeline) {
              window.gsap.globalTimeline.time(tSec);
            }
            if (sel) {
              const el = document.querySelector(sel);
              if (el) {
                const style = window.getComputedStyle(el);
                return {
                  opacity: parseFloat(style.opacity) || 1,
                  transform: style.transform || 'none'
                };
              }
            }
            return null;
          }, { tSec: t / 1000, sel: targetSelector });

          samples.push({
            t,
            val: sample && sample.opacity !== undefined ? sample.opacity : (t / durationMs),
            meta: sample
          });
        } catch (e) {
          samples.push({ t, val: t / durationMs });
        }
      } else {
        samples.push({ t, val: t / durationMs });
      }
    }

    // Resume animations
    if (session && animationIds.length > 0) {
      try {
        await session.send('Animation.setPaused', {
          animations: animationIds,
          paused: false
        });
      } catch (e) {}
    }

    if (this.page) {
      try {
        await this.page.evaluate(() => {
          if (window.gsap && window.gsap.globalTimeline) {
            window.gsap.globalTimeline.play();
          }
        });
      } catch (e) {}
    }

    // Fit sampled points with Schneider Bézier fitter
    const bezierResult = fitEasingToMultiSegmentBezier(samples, maxBezierError);

    return {
      dtMs,
      durationMs,
      samplesCount: samples.length,
      samples,
      beziers: bezierResult.beziers,
      cssCubicBezier: bezierResult.cssCubicBezier
    };
  }

  /**
   * Reads performance metrics from the CDP Performance domain
   */
  async getPerformanceMetrics() {
    if (!this.cdpSession || !this.activeDomains.has('Performance')) {
      return {};
    }
    try {
      const res = await this.cdpSession.send('Performance.getMetrics');
      if (res && Array.isArray(res.metrics)) {
        const map = {};
        for (const m of res.metrics) {
          map[m.name] = m.value;
        }
        this.performanceMetrics = map;
        return map;
      }
    } catch (e) {}
    return {};
  }

  /**
   * Captures sub-pixel box model for a specific selector via DOM domain
   */
  async getBoxModel(selector) {
    if (!this.cdpSession || !this.activeDomains.has('DOM')) return null;
    try {
      const doc = await this.cdpSession.send('DOM.getDocument');
      const node = await this.cdpSession.send('DOM.querySelector', {
        nodeId: doc.root.nodeId,
        selector
      });
      if (node && node.nodeId) {
        const box = await this.cdpSession.send('DOM.getBoxModel', {
          nodeId: node.nodeId
        });
        return box.model;
      }
    } catch (e) {}
    return null;
  }

  /**
   * Extracts and compiles the complete KineticTimelineIR conforming to PROJECT.md
   */
  async sampleDocumentAnimations() {
    if (!this.page) return;
    this.storeAnimationSnapshot(await this.page.evaluate(`(${readSnapshotSource})()`));
  }

  storeAnimationSnapshot(snapshot, cdpId) {
    if (!snapshot?.animations) return;
    for (const gap of snapshot.gaps ?? []) {
      if (!this.captureGaps.some(item => JSON.stringify(item) === JSON.stringify(gap))) this.captureGaps.push(gap);
    }
    if (!this.documentRevisions.has(snapshot.timeOrigin)) {
      this.documentRevisions.set(snapshot.timeOrigin, this.documentRevisions.size);
    }
    const revision = this.documentRevisions.get(snapshot.timeOrigin);
    for (const animation of snapshot.animations) {
      const id = `${revision}:${animation.id}`;
      const prior = this.documentAnimations.get(id);
      const keyframes = animation.keyframes.length ? animation.keyframes : (prior?.keyframes || []);
      this.documentAnimations.set(id, { ...animation, id, cdpId: cdpId ?? prior?.cdpId, keyframes });
      if (cdpId !== undefined) this.linkedCdpAnimationIds.add(cdpId);
    }
  }

  mergeAnimationSamples() {
    const remaining = [...this.capturedAnimations.values()].filter(item => !this.linkedCdpAnimationIds.has(item.id));
    const result = [];
    for (const { cdpSelector, cdpId, ...sample } of this.documentAnimations.values()) {
      const index = cdpId !== undefined ? -1 : remaining.findIndex(item => {
        const sameTarget = item.exactTargetSelector
          ? item.exactTargetSelector === sample.targetSelector && !sample.pseudoElement
          : item.targetSelector === cdpSelector;
        if (!sameTarget || item.type !== sample.type) return false;
        if (sample.type !== 'WebAnimation' && item.name !== sample.name) return false;
        if (sample.type === 'WebAnimation' || sample.type === 'CSSTransition') {
          return item.delayMs === Math.round(sample.delayMs) && item.durationMs === Math.round(sample.durationMs);
        }
        return true;
      });
      const [matched] = index === -1 ? [] : remaining.splice(index, 1);
      const trackId = 'effect-' + createHash('sha256').update(sample.id).digest('hex').slice(0, 16);
      result.push({ ...sample, id: cdpId ?? matched?.id ?? trackId, trackId });
    }
    return [...result, ...remaining.filter(item => item.targetSelector !== 'unknown' || item.name)
      .map(({ exactTargetSelector, ...item }) => ({ ...item, targetSelector: exactTargetSelector ?? item.targetSelector }))];
  }

  async extractKineticTimelineIR(sourceUrl = '') {
    const url = sourceUrl || (this.page ? this.page.url() : 'about:blank');

    // 1. Resolve Viewport & DPR
    let viewport = { width: 1440, height: 900, dpr: 1 };
    if (this.page) {
      try {
        const vp = this.page.viewportSize();
        const dpr = await this.page.evaluate(() => window.devicePixelRatio || 1);
        if (vp) {
          viewport = { width: vp.width, height: vp.height, dpr: dpr || 1 };
        }
      } catch (e) {}
    }

    // WAAPI exposes actual property values. CDP retains tracks no longer active.
    try {
      await this.sampleDocumentAnimations();
    } catch (error) {
      this.captureGaps.push({ code: 'native-animation-snapshot-unavailable', reason: error.message });
    }
    await Promise.allSettled([...this.pendingAnimationSamples]);
    const cssAnimations = this.mergeAnimationSamples();
    for (const track of cssAnimations) {
      if (track.targetSelector === 'unknown') this.captureGaps.push({ code: 'native-animation-target-unresolved', trackId: track.id });
      if (!track.keyframes?.length || track.keyframes.some(frame =>
        !Object.keys(frame.properties ?? {}).some(name => !['easing', 'composite'].includes(name)))) {
        this.captureGaps.push({ code: 'native-animation-values-unresolved', trackId: track.id });
      }
    }

    // 3. Extract GSAP and WebGL telemetry from RuntimeHookInjector
    const runtimeData = this.page ? await RuntimeHookInjector.extractCapturedData(this.page) : {
      gsap: { timelines: [], scrollTriggers: [], tweens: [] },
      webgl: { rendersCount: 0, canvasSelector: 'canvas', cameraFov: 45, cameraSamples: [] }
    };

    // Construct gsapTimelines format per contract
    const gsapTimelines = [];
    if (runtimeData.gsap.scrollTriggers && runtimeData.gsap.scrollTriggers.length > 0) {
      for (const st of runtimeData.gsap.scrollTriggers) {
        gsapTimelines.push({
          triggerSelector: st.triggerSelector,
          startBound: st.startBound,
          endBound: st.endBound,
          scrub: st.scrub,
          pin: st.pin,
          tweens: st.tweens ?? runtimeData.gsap.tweens ?? [],
          scrollerSelector: st.scrollerSelector,
          axis: st.axis,
          animationId: st.animationId,
          vars: st.vars
        });
      }
    } else if (runtimeData.gsap.tweens && runtimeData.gsap.tweens.length > 0) {
      gsapTimelines.push({
        scrub: false,
        pin: false,
        tweens: runtimeData.gsap.tweens
      });
    }

    // Construct webglRenders format per contract
    const webglRenders = [];
    if (runtimeData.webgl && (runtimeData.webgl.cameraSamples.length > 0 || runtimeData.webgl.rendersCount > 0)) {
      webglRenders.push({
        canvasSelector: runtimeData.webgl.canvasSelector || 'canvas',
        cameraFov: runtimeData.webgl.cameraFov || 45,
        cameraTrajectorySamples: runtimeData.webgl.cameraSamples || []
      });
    }

    // 4. Collect Sanitization Report
    const sanitizationReport = this.trackerSanitizer.getSanitizationReport();

    // 5. Emit complete KineticTimelineIR
    const ir = {
      sourceUrl: url,
      viewport,
      cssAnimations,
      gsapTimelines,
      webglRenders,
      runtimeObservations: runtimeData,
      captureGaps: [...this.captureGaps, ...(runtimeData.gsap.gaps ?? [])],
      sanitizationReport: {
        blockedRequestsCount: sanitizationReport.blockedRequestsCount,
        strippedScriptsCount: sanitizationReport.strippedScriptsCount,
        isClean: sanitizationReport.isClean
      }
    };

    return ir;
  }

  /**
   * Detaches CDP session and unbinds listeners
   */
  async detach() {
    if (this.cdpSession && typeof this.cdpSession.off === 'function') {
      try {
        if (this._animationCreatedHandler) this.cdpSession.off('Animation.animationCreated', this._animationCreatedHandler);
        if (this._animationStartedHandler) this.cdpSession.off('Animation.animationStarted', this._animationStartedHandler);
        if (this._animationCanceledHandler) this.cdpSession.off('Animation.animationCanceled', this._animationCanceledHandler);
      } catch (e) {}
    }

    await this.trackerSanitizer.detachFromCdp();

    if (this.cdpSession && typeof this.cdpSession.detach === 'function') {
      try {
        await this.cdpSession.detach();
      } catch (e) {}
    }

    this.cdpSession = null;
    this.page = null;
  }
}

module.exports = {
  KineticTimelineInterceptor
};
