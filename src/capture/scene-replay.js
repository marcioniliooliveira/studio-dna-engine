'use strict';

// Browser entry point for an authored DOM controlled by the replay.
function installSceneReplay(root, { scrollTracks = [], interactionStates = [], scenarioSteps }) {
  const view = root.ownerDocument.defaultView;

  function resolve(selector) {
    const matches = root.querySelectorAll(selector);
    if (matches.length !== 1) throw new Error(`Replay requires one element for ${selector}`);
    return matches[0];
  }

  const tracks = scrollTracks.map(({ targetSelector, rangeSelector, scrollContainerSelector, samples }) => {
    if (samples.length < 2 || samples[0].progress !== 0 || samples.at(-1).progress !== 1 ||
        samples.some((point, i) => !Number.isFinite(point.translateXPx) ||
          (i > 0 && !(point.progress > samples[i - 1].progress)))) {
      throw new Error(`Invalid scroll samples for ${targetSelector}`);
    }
    const range = resolve(rangeSelector);
    const scroller = scrollContainerSelector ? resolve(scrollContainerSelector) : null;
    if (scroller && scroller === root.ownerDocument.scrollingElement) {
      throw new Error('Omit scrollContainerSelector for the document scroll root');
    }
    if (scroller && !scroller.contains(range)) {
      throw new Error(`Replay scroll range must be inside ${scrollContainerSelector}`);
    }
    return { target: resolve(targetSelector), range, scroller, samples };
  });

  function renderScroll({ target, range, scroller, samples }) {
    const viewportHeight = scroller?.clientHeight ?? view.innerHeight;
    const rect = range.getBoundingClientRect();
    const scrollportTop = scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0;
    const distance = (range === scroller ? scroller.scrollHeight : rect.height) - viewportHeight;
    if (distance <= 0) throw new Error('Replay scroll range must be taller than the scrollport');
    const offset = range === scroller ? scroller.scrollTop : scrollportTop - rect.top;
    const progress = Math.max(0, Math.min(1, offset / distance));
    const index = Math.max(1, samples.findIndex(point => point.progress >= progress));
    const from = samples[index - 1];
    const to = samples[index];
    const mix = (progress - from.progress) / (to.progress - from.progress);
    const x = from.translateXPx + (to.translateXPx - from.translateXPx) * mix;
    target.style.transform = `translateX(${x}px)`;
  }

  const steps = (scenarioSteps ?? interactionStates.filter(step => step.type === 'click' && step.changes?.length))
    .map(step => ({
      type: step.type,
      top: step.top,
      target: resolve(step.selector),
      changes: (step.changes ?? []).map(change => {
        if (change.attributes.some(attribute => !/^(aria-[a-z]+|data-state|hidden|open)$/.test(attribute.name)) ||
            change.classes.some(item => !item.name || /\s/.test(item.name))) {
          throw new Error('Replay only accepts semantic attributes and class tokens');
        }
        return { ...change, element: resolve(change.selector) };
      })
    }));

  let cursor = 0;
  function advance(step) {
    const matches = step.changes.every(({ element, attributes, classes }) =>
      attributes.every(({ name, before }) => element.getAttribute(name) === before) &&
      classes.every(({ name, before }) => element.classList.contains(name) === before)
    );
    if (!matches) return false;

    for (const { element, attributes, classes } of step.changes) {
      for (const { name, after } of attributes) {
        if (after === null) element.removeAttribute(name);
        else element.setAttribute(name, after);
      }
      for (const { name, after } of classes) element.classList.toggle(name, after);
    }
    cursor++;
    return true;
  }

  function replayClick(event) {
    const step = steps[cursor];
    if (step?.type === 'click' && step.target.contains(event.target) && advance(step)) event.preventDefault();
  }

  function replayScroll(event) {
    const step = steps[cursor];
    if (step?.type === 'scroll' && step.target === event.currentTarget &&
        Math.abs(step.target.scrollTop - step.top) <= 0.5) advance(step);
  }

  const tracksBySource = new Map();
  for (const track of tracks) {
    const source = track.scroller ?? view;
    if (!tracksBySource.has(source)) tracksBySource.set(source, []);
    tracksBySource.get(source).push(track);
  }
  tracks.forEach(renderScroll);
  for (const [source, sourceTracks] of tracksBySource) {
    source.addEventListener('scroll', () => sourceTracks.forEach(renderScroll), { passive: true });
  }
  const actionScrollers = new Set(steps.filter(step => step.type === 'scroll').map(step => step.target));
  for (const scroller of actionScrollers) scroller.addEventListener('scroll', replayScroll, { passive: true });
  if (steps.length) root.addEventListener('click', replayClick);
  return { get completedSteps() { return cursor; } };
}

module.exports = { installSceneReplay };
