'use strict';

// Serialized into the source page. Function descriptors are evidence, never executable replay code.
function readGsapSnapshot(gsap) {
  const result = { timelines: [], scrollTriggers: [], tweens: [], gaps: [], status: gsap ? 'observed' : 'not-detected' };
  if (!gsap) return result;
  const stateKey = Symbol.for('studio-dna.gsap-observation');
  const states = window[stateKey] ??= new WeakMap();
  if (!states.has(gsap)) states.set(gsap, { ids: new WeakMap(), nextId: 0, history: new Map() });
  const state = states.get(gsap);
  const identity = object => {
    if (!state.ids.has(object)) state.ids.set(object, `runtime-${state.nextId++}`);
    return state.ids.get(object);
  };
  const gap = (code, path, detail = {}) => result.gaps.push({ code, path, ...detail });
  const isAnimation = value => value && typeof value === 'object' && typeof value.duration === 'function' &&
    (typeof value.getChildren === 'function' || typeof value.targets === 'function') && value.vars;
  function animationReference(value) {
    return { kind: 'animation-reference', id: identity(value), type: typeof value.getChildren === 'function' ? 'timeline' : 'tween' };
  }
  function describeTarget(target) {
    if (isAnimation(target)) {
      gap('animation-target-replay-unverified', 'targets', { animationId: identity(target) });
      return animationReference(target);
    }
    if (target?.nodeType === 1) {
      const root = target.getRootNode();
      let selector;
      if (target.id && root.querySelectorAll(`#${CSS.escape(target.id)}`).length === 1) selector = `#${CSS.escape(target.id)}`;
      else {
        const parts = [];
        for (let node = target; node; node = node.parentElement) {
          const index = node.parentElement ? [...node.parentElement.children].indexOf(node) + 1 : 1;
          parts.unshift(`${node.localName}:nth-child(${index})`);
        }
        selector = parts.join(' > ');
      }
      const host = root.host ? describeTarget(root.host) : null;
      return { kind: 'dom', selector, rootPath: host ? [...host.rootPath, { kind: 'shadow', locator: host.selector }] : [] };
    }
    if (target && typeof target === 'object') return { kind: 'data', id: identity(target),
      type: target.constructor?.name ?? 'Object', values: serialize(target, 'target', new WeakSet()) };
    gap('target-unresolved', 'targets');
    return { kind: 'unknown', value: typeof target === 'string' ? target : null };
  }
  function serialize(value, path, active = new WeakSet(), depth = 0) {
    if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'function') {
      const source = Function.prototype.toString.call(value);
      if (source.length > 8000) gap('function-source-budget-exhausted', path, { length: source.length, limit: 8000 });
      return { kind: 'function', name: value.name, source: source.slice(0, 8000), closure: 'unverified' };
    }
    if (!value || typeof value !== 'object') { gap('value-unserializable', path); return { kind: 'unserializable', type: typeof value }; }
    if (value.nodeType === 1) return describeTarget(value);
    if (isAnimation(value)) return animationReference(value);
    if (active.has(value)) { gap('value-cycle-unresolved', path); return { kind: 'circular' }; }
    if (depth >= 6) { gap('value-depth-budget-exhausted', path); return { kind: 'unmeasured', reason: 'depth-budget' }; }
    active.add(value);
    const entries = Object.entries(value).filter(([key]) => key !== '_gsap' &&
      !(path.endsWith('.vars') || path.endsWith('.fromVars') ? ['parent', 'scrollTrigger'].includes(key) : false));
    if (entries.length > 200) gap('value-entry-budget-exhausted', path, { total: entries.length, limit: 200 });
    const retained = entries.slice(0, 200).map(([key, item]) => [key, serialize(item, `${path}.${key}`, active, depth + 1)]);
    active.delete(value);
    return Array.isArray(value) ? retained.map(([, item]) => item) : Object.fromEntries(retained);
  }
  function readTween(tween) {
    const id = identity(tween);
    try {
      const targets = (typeof tween.targets === 'function' ? tween.targets() : tween.target ? [tween.target] : []).map(describeTarget);
      const vars = serialize(tween.vars ?? {}, `${id}.vars`);
      for (const [name, value] of Object.entries(tween.vars ?? {})) {
        if (/^on[A-Z]/.test(name) && typeof value === 'function') gap('callback-output-unmeasured', `${id}.vars.${name}`);
      }
      const ease = typeof tween.vars?.ease === 'string' ? tween.vars.ease
        : typeof tween.vars?.ease === 'function' ? null : tween._ease?.name || null;
      if (ease === null) gap(typeof tween.vars?.ease === 'function' ? 'function-ease-unmeasured' : 'ease-unresolved', id);
      const record = { id, targets, targetSelector: targets[0]?.selector ?? targets[0]?.id ?? 'unknown',
        duration: tween.duration(), ease, vars,
        ...(typeof tween.delay === 'function' ? { delay: tween.delay() } : {}),
        ...(typeof tween.startTime === 'function' ? { startTime: tween.startTime() } : {}),
        ...(tween._startAt?.vars ? { fromVars: serialize(tween._startAt.vars, `${id}.fromVars`) } : {}) };
      if (state.history.size < 500 || state.history.has(id)) state.history.set(id, record);
      else gap('tween-budget-exhausted', id, { limit: 500 });
      return record;
    } catch (error) { gap('tween-unavailable', id, { reason: error.message }); return null; }
  }
  try {
    const children = gsap.globalTimeline?.getChildren(true, true, true) ?? [];
    if (children.length > 500) gap('tween-budget-exhausted', 'globalTimeline', { total: children.length, limit: 500 });
    for (const tween of children.slice(0, 500)) {
      if (typeof tween.duration !== 'function') continue;
      if (typeof tween.getChildren === 'function') {
        result.timelines.push({ id: identity(tween), duration: tween.duration(), vars: serialize(tween.vars ?? {}, 'timeline.vars'),
          childIds: tween.getChildren(true, true, true).slice(0, 500).map(identity) });
      } else readTween(tween);
    }
    const plugin = window.ScrollTrigger || gsap.plugins?.scrollTrigger;
    const triggers = plugin?.getAll?.() ?? [];
    if (triggers.length > 500) gap('trigger-budget-exhausted', 'ScrollTrigger', { total: triggers.length, limit: 500 });
    for (const trigger of triggers.slice(0, 500)) {
      const animation = trigger.animation;
      const animationTweens = animation ? (animation.getChildren?.(true, true, true) ?? [animation]) : [];
      const tweens = animationTweens.filter(item => typeof item.targets === 'function').slice(0, 500).map(readTween).filter(Boolean);
      const vars = serialize(trigger.vars ?? {}, 'ScrollTrigger.vars');
      for (const [name, value] of Object.entries(trigger.vars ?? {})) {
        if (/^on[A-Z]/.test(name) && typeof value === 'function') gap('callback-output-unmeasured', `ScrollTrigger.vars.${name}`);
      }
      const triggerTarget = trigger.trigger ? describeTarget(trigger.trigger) : null;
      if (triggerTarget && triggerTarget.kind !== 'dom') gap('trigger-target-unresolved', 'ScrollTrigger.trigger', { target: triggerTarget });
      result.scrollTriggers.push({ id: identity(trigger), triggerSelector: triggerTarget?.selector ?? null,
        triggerScope: triggerTarget ? (triggerTarget.kind === 'dom' ? 'element' : 'unresolved') : 'document',
        triggerTarget,
        scrollerSelector: trigger.scroller?.nodeType === 1 ? describeTarget(trigger.scroller).selector : 'html',
        axis: trigger.vars?.horizontal ? 'x' : 'y', startBound: String(trigger.start ?? 'top top'),
        endBound: String(trigger.end ?? 'bottom bottom'), scrub: trigger.vars?.scrub ?? false,
        pin: trigger.vars?.pin?.nodeType === 1 ? describeTarget(trigger.vars.pin).selector : trigger.vars?.pin ?? false,
        vars, animationId: animation ? identity(animation) : null, tweens });
    }
  } catch (error) { gap('gsap-harvest-failed', 'gsap', { reason: error.message }); }
  result.tweens = [...state.history.values()];
  // Historical records retain their unresolved callback/easing qualifications between ticks.
  for (const tween of result.tweens) {
    for (const [name, value] of Object.entries(tween.vars)) {
      if (/^on[A-Z]/.test(name) && value?.kind === 'function') gap('callback-output-unmeasured', `${tween.id}.vars.${name}`);
    }
  }
  if (result.gaps.length) result.status = 'partial';
  return result;
}

module.exports = { readGsapSnapshot };
