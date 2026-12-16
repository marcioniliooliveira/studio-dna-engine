'use strict';
const { readGsapSnapshot } = require('../cdp/gsap-observation');
const { qualifyEase } = require('./continuous-model');

async function prepareContinuousSource(page) {
  await page.evaluate(`(${readGsapSnapshot})(window.gsap)`);
  return page.evaluate(() => {
    const gsap = window.gsap;
    if (!gsap?.globalTimeline || !window.ScrollTrigger) throw new Error('CONTINUOUS_GSAP_UNAVAILABLE');
    const animations = gsap.globalTimeline.getChildren(true, true, true);
    window.__STUDIO_CONTINUOUS_SOURCE__ = { animations, triggers: window.ScrollTrigger.getAll(),
      identities: window[Symbol.for('studio-dna.gsap-observation')].get(gsap).ids };
    gsap.globalTimeline.pause(); gsap.ticker.sleep();
    return { timelines: animations.filter(a => a.getChildren).length, triggers: window.ScrollTrigger.getAll().length };
  });
}

// Controlled seeks execute the original runtime only inside the disposable source browser.
async function captureGsapContinuous(page, mechanism) {
  await page.evaluate(`window.__STUDIO_QUALIFY_EASE__ = (${qualifyEase})`);
  return page.evaluate(async mechanism => {
    const state = window.__STUDIO_CONTINUOUS_SOURCE__, gsap = window.gsap;
    const request = mechanism.producer;
    const triggerDriven = request.kind !== 'timeline';
    const producers = (triggerDriven ? state.triggers : state.animations.filter(a => a.getChildren)).filter(producer => {
      if (request.selector) {
        const targets = [...document.querySelectorAll(request.selector)];
        if (triggerDriven) { if (!targets.includes(producer.trigger)) return false; }
        else if (!producer.getChildren(true, true, false).some(t => t.targets?.().some(node => targets.some(target => target === node || target.contains(node))))) return false;
      }
      if (request.callback && typeof producer.vars?.[request.callback] !== 'function') return false;
      if (request.sourceIncludes && !Function.prototype.toString.call(producer.vars[request.callback]).includes(request.sourceIncludes)) return false;
      return true;
    });
    if (producers.length !== request.expectedCount || !producers[request.index]) throw new Error(`CONTINUOUS_PRODUCER_CARDINALITY:${mechanism.id}:${producers.length}`);
    const callbackOwner = producers[request.index];
    let producer = callbackOwner;
    const producerId = state.identities.get(callbackOwner) ?? `scoped-${mechanism.id}`;
    const outputCandidates = mechanism.outputs.map(output => {
      const nodes = document.querySelectorAll(output.selector);
      if (!nodes.length || nodes.length > 300) throw new Error(`CONTINUOUS_OUTPUT_CANDIDATES:${output.id}:${nodes.length}`);
      return [...nodes];
    });
    const read = (element, property) => {
      const value = getComputedStyle(element).getPropertyValue(property).trim();
      if (property !== 'transform') return value;
      return `matrix3d(${[...new DOMMatrixReadOnly(value === 'none' ? undefined : value).toFloat64Array()].join(',')})`;
    };
    const originalCallback = request.callback ? callbackOwner.vars[request.callback] : null;
    let callbackInvocations = 0; const callbackInputs = new Set();
    if (originalCallback && request.kind === 'timeline') producer.eventCallback(request.callback, function(...args) {
      callbackInvocations++; return originalCallback.apply(this, args);
    });
    if (request.kind === 'triggered-timeline') {
      if (!originalCallback || request.callback !== 'onEnter') throw new Error('CONTINUOUS_TRIGGERED_CALLBACK_UNSUPPORTED');
      const before = new Set(gsap.globalTimeline.getChildren(true, true, true));
      originalCallback.call(callbackOwner); callbackInvocations++;
      await new Promise(resolve => setTimeout(resolve, 80));
      const current = gsap.globalTimeline.getChildren(true, true, true).filter(candidate => typeof candidate.getChildren === 'function' && candidate.duration() > 0);
      const created = current.filter(candidate => !before.has(candidate));
      const candidates = [...new Set([...created, ...state.animations.filter(candidate => typeof candidate.getChildren === 'function')])]
        .filter(candidate => candidate.getChildren(true, true, false).some(tween =>
        tween.targets?.().some(node => node instanceof Node && outputCandidates.some(nodes => nodes.some(target => target === node || target.contains(node))))));
      if (candidates.length !== 1) throw new Error(`CONTINUOUS_TRIGGERED_TIMELINE_CARDINALITY:${candidates.length};created=${created.length};scrollY=${window.scrollY};callback=${callbackInvocations};initial=${state.animations.length}`);
      producer = candidates[0];
    }
    const timeDriven = request.kind !== 'scroll-trigger';
    const durationMs = timeDriven ? producer.duration() * 1000 : 1000;
    if (!(durationMs > 0) || durationMs > 60000) throw new Error('CONTINUOUS_DURATION_UNSUPPORTED');
    const driver = timeDriven ? { kind: 'time', durationMs,
      ...(request.kind === 'triggered-timeline' ? { seededBy: { trigger: request.selector, callback: request.callback } } : {}) }
      : { kind: 'scroll', durationMs, start: producer.start, end: producer.end, axis: 'y', scroller: 'document' };
    if (request.kind === 'scroll-trigger' && (!(producer.end > producer.start) || producer.vars.horizontal ||
      producer.scroller && ![window, document, document.documentElement, document.body].includes(producer.scroller))) throw new Error('CONTINUOUS_SCROLL_DRIVER_UNSUPPORTED');
    function advance(progress) {
      if (timeDriven) producer.totalTime(progress * durationMs / 1000, false);
      else {
        if (!request.callback || request.input !== 'progress' || !originalCallback) throw new Error('CONTINUOUS_SCROLL_CALLBACK_INPUT_UNDECLARED');
        const before = new Set(gsap.globalTimeline.getChildren(true, true, true));
        const input = new Proxy({ progress }, { get(target, key) { callbackInputs.add(String(key)); return target[key]; } });
        originalCallback.call(producer, input); callbackInvocations++;
        const generated = gsap.globalTimeline.getChildren(true, true, true).filter(tween => !before.has(tween) &&
          typeof tween.render === 'function' && tween.duration() === 0);
        for (const tween of generated) tween.render(0, true, true);
        for (const tween of generated) tween.kill();
      }
      return progress;
    }
    const sample = (progress, phase, targets) => ({ progress: advance(progress), requestedProgress: progress, phase,
      values: mechanism.outputs.map((output, i) => read(targets[i], output.property)) });
    const originalTime = timeDriven ? producer.totalTime() : null;
    let knots, validation, easings, projections;
    try {
      if (timeDriven) producer.pause();
      advance(1); const atOne = outputCandidates.map((nodes, i) => nodes.map(node => read(node, mechanism.outputs[i].property)));
      advance(0); const atZero = outputCandidates.map((nodes, i) => nodes.map(node => read(node, mechanism.outputs[i].property)));
      const targets = mechanism.outputs.map((output, i) => {
        const changed = outputCandidates[i].filter((_, n) => atOne[i][n] !== atZero[i][n]);
        if (changed.length !== output.expectedCount || !changed[output.index]) throw new Error(`CONTINUOUS_OUTPUT_CARDINALITY:${output.id}:${changed.length};progress=${producer.progress};start=${producer.start};end=${producer.end};scrollY=${window.scrollY};height=${document.scrollingElement.scrollHeight};at1=${JSON.stringify(atOne[i].slice(0, 3))};at0=${JSON.stringify(atZero[i].slice(0, 3))}`);
        return changed[output.index];
      });
      projections = mechanism.outputs.map((output, i) => {
        const style = getComputedStyle(targets[i]);
        return { id: output.id, selector: output.selector, matchedCount: output.expectedCount, tag: targets[i].localName,
          text: targets[i].textContent.slice(0, 500), styles: Object.fromEntries(['width', 'height', 'display', 'font-size',
            'line-height', 'opacity', 'transform', 'transform-origin', output.property].map(property => [property, style.getPropertyValue(property)])) };
      });
      knots = Array.from({ length: 129 }, (_, i) => sample(i / 128, 'capture', targets));
      const held = Array.from({ length: 128 }, (_, i) => (i + 0.37) / 128);
      validation = [...held.map(p => sample(p, 'forward', targets)), ...[...held].reverse().map(p => sample(p, 'reverse', targets)),
        ...Array.from({ length: 3 }, () => sample(0.4137, 'hold', targets))];
      const tweens = producer.getChildren?.(true, true, false) ?? [], curves = new Map();
      for (const tween of tweens.slice(0, 64)) {
        const fn = tween._ease ?? (typeof tween.vars.ease === 'function' ? tween.vars.ease : gsap.parseEase(tween.vars.ease));
        if (typeof fn !== 'function') continue;
        if (!curves.has(fn)) curves.set(fn, { ...window.__STUDIO_QUALIFY_EASE__(fn),
          source: Function.prototype.toString.call(fn).slice(0, 8000), bindings: [] });
        curves.get(fn).bindings.push({ producerId: state.identities.get(tween) ?? 'scoped-tween', declared: typeof tween.vars.ease === 'string' ? tween.vars.ease : 'function-or-default' });
      }
      easings = [...curves.values()];
    } finally {
      if (originalCallback && request.kind === 'timeline') producer.eventCallback(request.callback, originalCallback);
      if (originalTime !== null) producer.totalTime(originalTime, true);
    }
    return { schemaVersion: '1.0.0', id: mechanism.id, driver, outputs: mechanism.outputs, projections,
      grid: knots.map(point => point.progress), knots, validation, easings,
      producer: { id: producerId, request, callback: originalCallback ? {
        name: request.callback, source: Function.prototype.toString.call(originalCallback).slice(0, 8000),
        invocations: callbackInvocations, accessedInputs: [...callbackInputs],
        attribution: request.kind === 'timeline' ? 'original-timeline-controlled-time' : request.kind === 'triggered-timeline'
          ? 'original-onEnter-callback-seeded-timeline-controlled-time' : 'original-trigger-callback-with-declared-progress-input',
        closure: 'unverified-outside-measured-outputs' } : null },
      gaps: [{ code: 'finite-domain-only', detail: 'Controlled timeline time or callback progress input; browser scroll inertia, other callback arguments and states are unverified.' },
        ...(request.kind === 'scroll-trigger' && [...callbackInputs].some(key => key !== 'progress') ? [{ code: 'undeclared-callback-input-accessed', inputs: [...callbackInputs].filter(key => key !== 'progress') }] : [])] };
  }, mechanism);
}
module.exports = { prepareContinuousSource, captureGsapContinuous };
