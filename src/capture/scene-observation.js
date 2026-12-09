'use strict';

const STATE_ATTRIBUTES = ['aria-pressed', 'aria-selected', 'aria-checked', 'aria-expanded', 'aria-hidden',
  'data-state', 'hidden', 'open'];

// Browser entry point. Only named elements and opted-in class tokens are measured.
function readSceneObservations({ selectors, attributes, stateClasses, measureTranslateX }) {
  return selectors.map(selector => {
    const matches = document.querySelectorAll(selector);
    if (matches.length !== 1) return { selector, found: false };
    const element = matches[0];
    const style = getComputedStyle(element);
    const visible = element.getClientRects().length > 0 && style.visibility === 'visible';
    const observation = {
      selector, found: true, visible, scrollTop: element.scrollTop,
      text: visible ? (element.innerText ?? element.textContent ?? '').trim() : '',
      attributes: Object.fromEntries(attributes.map(name => [name, element.getAttribute(name)])),
      classes: Object.fromEntries(stateClasses.map(name => [name, element.classList.contains(name)]))
    };
    if (measureTranslateX.includes(selector)) {
      const matrix = style.transform === 'none' ? new DOMMatrixReadOnly() : new DOMMatrixReadOnly(style.transform);
      observation.translateXPx = matrix.is2D && matrix.a === 1 && matrix.b === 0 && matrix.c === 0 &&
        matrix.d === 1 && matrix.f === 0 ? matrix.e : null;
    }
    return observation;
  });
}

function waitForScenePaint() {
  return new Promise(resolve => {
    const timer = setTimeout(resolve, 100);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      clearTimeout(timer);
      resolve();
    }));
  });
}

function discoverSceneCandidates(scope, { actions, limit }) {
  function selectorFor(element) {
    if (element === document.documentElement) return 'html';
    if (element.id && document.querySelectorAll(`#${CSS.escape(element.id)}`).length === 1) {
      return `#${CSS.escape(element.id)}`;
    }
    const index = Array.prototype.indexOf.call(element.parentElement.children, element) + 1;
    return `${selectorFor(element.parentElement)} > :nth-child(${index})`;
  }

  const elements = scope.querySelectorAll('*');
  const candidates = [];
  for (const element of [scope, ...Array.prototype.slice.call(elements, 0, limit)]) {
    if (!element.getClientRects().length) continue;
    const style = getComputedStyle(element);
    if (style.visibility !== 'visible') continue;
    const types = [];
    if (element.matches('button, summary, [role="button"], [aria-expanded], [aria-pressed], [aria-controls]')) types.push('click');
    if (element !== document.scrollingElement && /^(auto|scroll)$/.test(style.overflowY) &&
        element.scrollHeight > element.clientHeight) types.push('scroll');
    for (const type of types) {
      const action = actions.find(action => action.type === type && element.matches(action.selector) &&
        document.querySelectorAll(action.selector).length === 1);
      candidates.push({ selector: action?.selector ?? selectorFor(element), type });
    }
  }
  return { candidates, truncated: elements.length > limit };
}

module.exports = { STATE_ATTRIBUTES, readSceneObservations, waitForScenePaint, discoverSceneCandidates };
