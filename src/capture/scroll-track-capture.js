'use strict';

// Serialized by Playwright in both capture paths.
function readRootScrollLimit() {
  const root = document.scrollingElement;
  if (root) return Math.max(0, root.scrollHeight - root.clientHeight);

  // In quirks mode a scrollable body can leave scrollingElement null.
  const height = Math.max(document.documentElement.scrollHeight, document.body?.scrollHeight ?? 0);
  return Math.max(0, height - window.innerHeight);
}

// Browser-side bounds expressed in the coordinate space of the scroll source.
function readScrollTrackBounds(range, scrollContainerSelector) {
  const view = range.ownerDocument.defaultView;
  const scroller = scrollContainerSelector ? range.ownerDocument.querySelector(scrollContainerSelector) : null;
  if (scroller && scroller === range.ownerDocument.scrollingElement) {
    throw new Error('Omit scrollContainerSelector for the document scroll root');
  }
  if (scrollContainerSelector && !scroller?.contains(range)) {
    throw new Error(`Scroll track range must be inside ${scrollContainerSelector}`);
  }
  if (range === scroller) return { startY: 0, endY: scroller.scrollHeight - scroller.clientHeight };

  const rect = range.getBoundingClientRect();
  const scrollportTop = scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0;
  const viewportHeight = scroller?.clientHeight ?? view.innerHeight;
  const start = rect.top - scrollportTop + (scroller?.scrollTop ?? view.scrollY);
  return { startY: Math.round(start), endY: Math.round(start + rect.height - viewportHeight) };
}

async function sampleAdaptiveTrack(anchors, readPosition, { tolerancePx, maxProbes }) {
  const measured = new Map();
  const retained = new Set(anchors);
  async function probe(y) {
    if (!measured.has(y)) {
      if (measured.size >= maxProbes) {
        throw new Error(`Adaptive scroll track exceeded its ${maxProbes}-position probe budget for ${tolerancePx}px tolerance`);
      }
      measured.set(y, await readPosition(y));
    }
    return measured.get(y);
  }

  for (const y of anchors) await probe(y);
  const pending = anchors.slice(1).map((end, index) => [anchors[index], end]).reverse();
  let maxResidualPx = 0;
  while (pending.length) {
    const [start, end] = pending.pop();
    const span = end - start;
    const first = measured.get(start);
    const last = measured.get(end);
    let split;
    let maxError = 0;

    // A centered pause can agree with the midpoint of its end-to-end chord.
    const probes = new Set([0.25, 0.5, 0.75].map(fraction => start + Math.round(span * fraction)));
    for (const y of probes) {
      if (y <= start || y >= end) continue;
      const expected = first + (last - first) * ((y - start) / span);
      const error = Math.abs(await probe(y) - expected);
      if (error > maxError) {
        maxError = error;
        split = y;
      }
    }
    if (maxError > tolerancePx) {
      retained.add(split);
      pending.push([split, end], [start, split]);
    } else {
      maxResidualPx = Math.max(maxResidualPx, maxError);
    }
  }

  return { points: [...retained].sort((a, b) => a - b).map(y => ({ y, translateXPx: measured.get(y) })),
    sampling: { strategy: 'adaptive', tolerancePx, probes: measured.size, maxResidualPx } };
}

async function captureScrollTracks(page, tracks, settleMs, onCheckpoint) {
  if (!tracks.length) return [];
  const hasRootTrack = tracks.some(track => !track.scrollContainerSelector);
  const startScrollY = hasRootTrack ? await page.evaluate(() => window.scrollY) : null;
  const result = [];
  try {
    for (const { targetSelector, rangeSelector, scrollContainerSelector, steps = 4, adaptive } of tracks) {
      const target = page.locator(`css=${targetSelector}`);
      const range = page.locator(`css=${rangeSelector}`);
      const scroller = scrollContainerSelector ? page.locator(`css=${scrollContainerSelector}`) : null;
      if (await target.count() !== 1 || await range.count() !== 1 || (scroller && await scroller.count() !== 1)) {
        throw new Error(`Scroll track requires a unique target, range and optional scroll container: ${targetSelector}, ${rangeSelector}`);
      }
      const { startY, endY } = await range.evaluate(readScrollTrackBounds, scrollContainerSelector);
      const maxY = scroller ? await scroller.evaluate(element => element.scrollHeight - element.clientHeight)
        : await page.evaluate(readRootScrollLimit);
      if (startY < 0 || endY - startY < steps || endY > maxY) {
        throw new Error(`Scroll track range is not fully reachable: ${rangeSelector}`);
      }

      const initialContainerY = scroller ? await scroller.evaluate(element => element.scrollTop) : null;
      const scrollTo = scroller
        ? y => scroller.evaluate((element, top) => element.scrollTo({ top, behavior: 'instant' }), y)
        : y => page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), y);
      const readPosition = async y => {
        await scrollTo(y);
        if (settleMs > 0) await page.waitForTimeout(settleMs);
        const sample = await target.evaluate(async (element, containerSelector) => {
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const transform = getComputedStyle(element).transform;
          const matrix = transform === 'none' ? new DOMMatrixReadOnly() : new DOMMatrixReadOnly(transform);
          const isTranslation = matrix.is2D && matrix.a === 1 && matrix.b === 0 &&
            matrix.c === 0 && matrix.d === 1 && matrix.f === 0;
          const y = containerSelector ? element.ownerDocument.querySelector(containerSelector).scrollTop : window.scrollY;
          return { y, translateXPx: isTranslation ? matrix.e : null };
        }, scrollContainerSelector);
        if (Math.abs(sample.y - y) > 0.5 || !Number.isFinite(sample.translateXPx)) {
          throw new Error(`Scroll track did not reach a pure horizontal translation at ${y}px: ${targetSelector}`);
        }
        if (onCheckpoint) await onCheckpoint({ targetSelector, scrollContainerSelector, y });
        return sample.translateXPx;
      };
      const anchors = Array.from({ length: steps + 1 }, (_, step) => Math.round(startY + (endY - startY) * step / steps));
      try {
        let points;
        let sampling;
        if (adaptive) {
          ({ points, sampling } = await sampleAdaptiveTrack(anchors, readPosition, adaptive));
        } else {
          points = [];
          for (const y of anchors) {
            points.push({ y, translateXPx: await readPosition(y) });
          }
        }
        const samples = points.map(({ y, translateXPx }) => ({ progress: (y - startY) / (endY - startY), translateXPx }));
        result.push({ targetSelector, rangeSelector, ...(scrollContainerSelector ? { scrollContainerSelector } : {}),
          startY, endY, samples, ...(sampling ? { sampling } : {}) });
      } finally {
        if (scroller) await scrollTo(initialContainerY);
      }
    }
    return result;
  } finally {
    if (hasRootTrack) await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), startScrollY);
  }
}

module.exports = { captureScrollTracks, readRootScrollLimit, readScrollTrackBounds };
