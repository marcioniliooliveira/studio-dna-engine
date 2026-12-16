'use strict';

// Serialized into the immutable artifact. No fixture hooks or verifier expectations.
function installMechanismBase(program) {
  const cleanup = [], animations = [], scrolls = [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => {
    const nodes = document.querySelectorAll(selector);
    if (nodes.length !== 1) throw new Error(`BASE_TARGET_CARDINALITY:${selector}:${nodes.length}`);
    return nodes[0];
  };
  const listen = (target, event, listener) => {
    target.addEventListener(event, listener, { passive: event === 'scroll' });
    cleanup.push(() => target.removeEventListener(event, listener));
  };
  for (const binding of program) {
    const target = one(binding.target), value = binding.value;
    if (binding.consumer === 'time') {
      const animation = target.animate(value.frames.map(frame => ({ ...frame.properties, offset: frame.offset })), {
        duration: value.durationMs, delay: value.delayMs ?? 0, easing: value.easing, fill: 'both',
        ...(binding.pseudo ? { pseudoElement: binding.pseudo } : {})
      });
      animations.push(animation);
      if (reduced.matches) animation.finish();
    } else if (binding.consumer === 'scroll') {
      const scroller = binding.scroller === 'document' ? document.scrollingElement : one(binding.scroller);
      const render = () => {
        const horizontal = value.axis === 'x';
        const extent = horizontal ? scroller.scrollWidth - scroller.clientWidth : scroller.scrollHeight - scroller.clientHeight;
        if (extent <= 0) throw new Error(`BASE_SCROLL_RANGE_EMPTY:${binding.scroller}`);
        const position = horizontal ? scroller.scrollLeft : scroller.scrollTop;
        const progress = Math.max(0, Math.min(1, position / extent));
        const index = Math.max(1, value.points.findIndex(point => point.progress >= progress));
        const a = value.points[index - 1], b = value.points[index];
        const mix = (progress - a.progress) / (b.progress - a.progress);
        target.style.transform = `translate(${a.x + (b.x - a.x) * mix}px, ${(a.y ?? 0) + ((b.y ?? 0) - (a.y ?? 0)) * mix}px)`;
      };
      render(); scrolls.push(render);
      listen(scroller === document.scrollingElement ? window : scroller, 'scroll', render);
    } else if (binding.consumer === 'states') {
      let index = value.initial;
      const apply = shouldFocus => {
        const state = value.states[index];
        for (const [selector, attributes] of Object.entries(state.attributes ?? {})) {
          const element = one(selector);
          for (const [name, after] of Object.entries(attributes)) {
            if (after === null) element.removeAttribute(name); else element.setAttribute(name, after);
          }
        }
        for (const [selector, style] of Object.entries(state.styles ?? {})) {
          const element = one(selector);
          for (const [property, after] of Object.entries(style)) element.style.setProperty(property, after);
        }
        if (shouldFocus && state.focus) one(state.focus).focus({ preventScroll: true });
      };
      apply(false);
      // Native buttons provide Enter/Space activation without a duplicate keyboard handler.
      listen(target, 'click', () => { index = (index + 1) % value.states.length; apply(true); });
    }
  }
  listen(window, 'resize', () => scrolls.forEach(render => render()));
  listen(reduced, 'change', () => { if (reduced.matches) animations.forEach(animation => animation.finish()); });
  listen(window, 'pagehide', () => {
    cleanup.forEach(remove => remove());
    animations.forEach(animation => animation.cancel());
  });
}

module.exports = { installMechanismBase };
