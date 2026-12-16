'use strict';

// Independent browser observations. Never consults compiler runtime data or its consumption map.
async function observe(page, probe, cdp) {
  if (probe.kind === 'font') {
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: probe.target });
    if (!nodeId || await page.locator(probe.target).count() !== 1) throw new Error('OBSERVER_FONT_TARGET_AMBIGUOUS');
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId });
    const used = fonts.filter(font => font.glyphCount > 0);
    if (used.length !== 1) throw new Error(`OBSERVER_FONT_FACE_UNRESOLVED:${JSON.stringify(used)}`);
    return { value: used[0].familyName, details: { fonts: used } };
  }
  const observation = await page.evaluate(p => {
    const all = p.target === 'document' ? [document.scrollingElement] : [...document.querySelectorAll(p.target)];
    if (p.kind === 'count') return { value: all.length, details: {} };
    if (all.length !== 1) throw new Error(`OBSERVER_TARGET_CARDINALITY:${p.target}:${all.length}`);
    const element = all[0], style = getComputedStyle(element, p.pseudo ?? null), rect = element.getBoundingClientRect();
    const related = selector => {
      const nodes = document.querySelectorAll(selector);
      if (nodes.length !== 1) throw new Error(`OBSERVER_RELATED_CARDINALITY:${selector}`);
      return nodes[0];
    };
    const animations = () => document.getAnimations().filter(animation => {
      const effect = animation.effect;
      const target = effect?.target?.element ?? effect?.target;
      const pseudo = effect?.pseudoElement ?? effect?.target?.type ?? null;
      return target === element && pseudo === (p.pseudo ?? null);
    });
    let value, details = { rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, pseudo: p.pseudo ?? null };
    switch (p.kind) {
      case 'style': {
        const raw = style.getPropertyValue(p.property).trim();
        details.raw = raw;
        if (p.unit === '%') {
          if (!p.basis || !raw.endsWith('px')) throw new Error('OBSERVER_PERCENT_BASIS_REQUIRED');
          const basisStyle = getComputedStyle(related(p.basis.target));
          let basis = Number.parseFloat(basisStyle[p.basis.dimension]);
          if (basisStyle.boxSizing === 'border-box') {
            const sides = p.basis.dimension === 'width' ? ['Left', 'Right'] : ['Top', 'Bottom'];
            for (const side of sides) basis -= Number.parseFloat(basisStyle[`padding${side}`]) + Number.parseFloat(basisStyle[`border${side}Width`]);
          }
          if (!(basis > 0)) throw new Error('OBSERVER_PERCENT_BASIS_EMPTY');
          value = Number.parseFloat(raw) / basis * 100; details.basis = { ...p.basis, value: basis, unit: 'px' };
        } else if (p.unit === 'px') {
          if (p.property === 'letter-spacing' && raw === 'normal') value = 0;
          else {
            if (!raw.endsWith('px')) throw new Error('OBSERVER_PIXEL_UNIT_MISMATCH');
            value = Number.parseFloat(raw);
          }
        } else if (['number', 'unitless'].includes(p.unit)) value = Number(raw);
        else value = raw;
        break;
      }
      case 'rect': {
        const matrix = new DOMMatrixReadOnly(style.transform === 'none' ? undefined : style.transform);
        value = p.property === 'translateX' ? matrix.m41 : p.property === 'translateY' ? matrix.m42 : rect[p.property];
        break;
      }
      case 'attribute': value = element.getAttribute(p.property); break;
      case 'children': value = [...element.children].map(child => child.id); break;
      case 'text': value = element.innerText; break;
      case 'focus': value = document.activeElement === element; break;
      case 'scroll': value = p.property === 'x' ? element.scrollLeft : element.scrollTop; break;
      case 'visible': value = rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0; break;
      case 'resource': value = element instanceof HTMLImageElement && element.complete && element.naturalWidth > 0; details.source = element.getAttribute('src'); break;
      case 'lines': {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT), boxes = [];
        while (walker.nextNode()) {
          const range = document.createRange(); range.selectNodeContents(walker.currentNode);
          boxes.push(...range.getClientRects());
        }
        value = new Set(boxes.filter(box => box.width > 0 && box.height > 0).map(box => Math.round(box.top * 10) / 10)).size;
        details.lines = boxes.map(box => ({ x: box.x, y: box.y, width: box.width, height: box.height })); break;
      }
      case 'animation-count': value = animations().length; break;
      case 'animation-frames': {
        const tracks = animations();
        if (tracks.length !== 1) throw new Error(`OBSERVER_ANIMATION_CARDINALITY:${tracks.length}`);
        value = tracks[0].effect.getKeyframes().map(frame => ({ offset: frame.computedOffset,
          properties: Object.fromEntries(Object.entries(frame).filter(([name]) => !['offset', 'computedOffset', 'easing', 'composite'].includes(name))) }));
        details.timing = tracks[0].effect.getTiming(); break;
      }
      case 'relation': {
        const other = related(p.related), otherRect = other.getBoundingClientRect();
        if (p.property === 'contains') value = element.contains(other);
        else if (p.property === 'precedes') value = Boolean(element.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING);
        else if (p.property === 'visually-precedes') value = rect.bottom <= otherRect.top;
        else if (p.property === 'masks') value = element.contains(other) && (['hidden', 'clip'].includes(style.overflowX) || ['hidden', 'clip'].includes(style.overflowY) || style.clipPath !== 'none' || style.maskImage !== 'none');
        else if (p.property === 'overlaps') value = rect.left < otherRect.right && rect.right > otherRect.left && rect.top < otherRect.bottom && rect.bottom > otherRect.top;
        else if (p.property === 'above') {
          const left = Math.max(0, rect.left, otherRect.left), right = Math.min(innerWidth, rect.right, otherRect.right);
          const top = Math.max(0, rect.top, otherRect.top), bottom = Math.min(innerHeight, rect.bottom, otherRect.bottom);
          if (left >= right || top >= bottom) throw new Error('OBSERVER_LAYER_INTERSECTION_NOT_VISIBLE');
          const stack = document.elementsFromPoint((left + right) / 2, (top + bottom) / 2);
          if (!stack.includes(element) || !stack.includes(other)) throw new Error('OBSERVER_LAYER_HIT_TEST_UNSUPPORTED');
          value = stack.indexOf(element) < stack.indexOf(other);
          details.paintStack = stack.map(node => node.id || node.tagName);
        }
        else if (p.property === 'controls') value = (element.getAttribute('aria-controls') ?? '').split(/\s+/).includes(other.id);
        else throw new Error(`OBSERVER_RELATION_UNSUPPORTED:${p.property}`);
        break;
      }
      case 'contrast': {
        const rgb = color => {
          const values = color.match(/^rgba?\(([^)]+)\)$/)?.[1].split(',').map(Number);
          if (!values || values.length < 3 || values.some(value => !Number.isFinite(value))) throw new Error('OBSERVER_COLOR_SPACE_UNSUPPORTED');
          return { rgb: values.slice(0, 3), alpha: values[3] ?? 1 };
        };
        const foreground = rgb(style.color);
        if (foreground.alpha !== 1) throw new Error('OBSERVER_TRANSLUCENT_TEXT_UNSUPPORTED');
        let background = null;
        for (let ancestor = element; ancestor; ancestor = ancestor.parentElement) {
          const surface = getComputedStyle(ancestor);
          if (surface.backgroundImage !== 'none' || Number(surface.opacity) !== 1 || surface.filter !== 'none' || surface.mixBlendMode !== 'normal') throw new Error('OBSERVER_COMPOSITED_CONTRAST_UNSUPPORTED');
          const color = rgb(surface.backgroundColor);
          if (color.alpha === 1) { background = color.rgb; break; }
          if (color.alpha !== 0) throw new Error('OBSERVER_TRANSLUCENT_SURFACE_UNSUPPORTED');
        }
        if (!background) throw new Error('OBSERVER_BACKDROP_UNRESOLVED');
        value = { color: foreground.rgb, background }; break;
      }
      default: throw new Error(`OBSERVER_UNSUPPORTED:${p.kind}`);
    }
    if (value === undefined || typeof value === 'number' && !Number.isFinite(value)) throw new Error('OBSERVER_VALUE_UNRESOLVED');
    return { value, details };
  }, probe);
  if (probe.kind === 'contrast') {
    observation.details.colors = observation.value;
    observation.details.algorithm = 'APCA 0.0.98G-4g (repository normative engine)';
    observation.value = require('../constraints/contrast').calcAPCA(observation.value.color, observation.value.background);
  }
  return observation;
}

async function settle(page) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function act(page, action, scenario) {
  if (action.type === 'scroll') await page.evaluate(({ target, x, y }) => {
    const nodes = target === 'document' ? [document.scrollingElement] : document.querySelectorAll(target);
    if (nodes.length !== 1) throw new Error('ACTION_SCROLL_TARGET_AMBIGUOUS');
    nodes[0].scrollTo({ left: x, top: y, behavior: 'instant' });
  }, action);
  else if (action.type === 'click') await page.locator(action.target).click({ timeout: 2000 });
  else if (action.type === 'focus') await page.locator(action.target).focus({ timeout: 2000 });
  else if (action.type === 'key') await page.keyboard.press(action.key);
  else if (action.type === 'resize') await page.setViewportSize({ width: action.width, height: action.height });
  else if (action.type === 'seek' && !scenario.reducedMotion) await page.evaluate(({ timeMs }) => {
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = timeMs;
    }
  }, { timeMs: action.timeMs });
  await settle(page);
}

module.exports = { observe, act, settle };
