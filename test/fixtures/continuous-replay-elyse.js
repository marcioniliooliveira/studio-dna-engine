'use strict';

const source = 'https://elyse-residence-dev.webflow.io/';
const desktop = { id: 'desktop-1200', viewport: { width: 1200, height: 800 }, reducedMotion: false };
const firstProject = 'main > section:nth-child(6) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(2)';
const titleLines = Array.from({ length: 3 }, (_, index) => ({
  id: `first-project-title-line-${index + 1}`,
  selector: `${firstProject} > h2:nth-child(1) > div:nth-child(${index + 1}) > div:nth-child(1)`
}));
const paragraphLines = Array.from({ length: 5 }, (_, index) => ({
  id: `first-project-copy-line-${index + 1}`,
  selector: `${firstProject} > div:nth-child(2) > p:nth-child(1) > div:nth-child(${index + 1}) > div:nth-child(1)`
}));

module.exports = {
  id: 'elyse', url: source, settleMs: 2200, scenarios: [desktop], mechanisms: [
    { id: 'hero-scroll-callback', producer: { kind: 'scroll-trigger', selector: '.hero', callback: 'onUpdate',
      sourceIncludes: 'const progress = self.progress', input: 'progress', expectedCount: 1, index: 0 }, outputs: [
      { id: 'hero-image-transform', selector: '[data-hero="img"]', property: 'transform', unit: 'matrix', tolerance: 1 },
      { id: 'hero-title-transform', selector: '[data-hero="title"]', property: 'transform', unit: 'matrix', tolerance: 1 },
      { id: 'hero-title-opacity', selector: '[data-hero="title"]', property: 'opacity', unit: 'ratio', tolerance: 0.001 },
      { id: 'hero-content-transform', selector: '[data-hero="content"]', property: 'transform', unit: 'matrix', tolerance: 1 },
      { id: 'hero-content-opacity', selector: '[data-hero="content"]', property: 'opacity', unit: 'ratio', tolerance: 0.001 }
    ] },
    { id: 'project-title-text-reveal', producer: { kind: 'triggered-timeline', selector: '.project-titles', callback: 'onEnter',
      sourceIncludes: 'animateIn(0)', expectedCount: 1, index: 0 },
      outputs: [...titleLines, ...paragraphLines].map(line => ({ ...line, property: 'transform', unit: 'matrix', tolerance: 1 })) },
    { id: 'project-image-mask-callback-0', producer: { kind: 'timeline', callback: 'onUpdate',
      sourceIncludes: 'generateMaskGradient(showProgressArray)', expectedCount: 2, index: 0 }, outputs: [
      { id: 'image-mask-gradient-0', selector: 'img', property: '--mask-gradient', unit: 'alpha-gradient', tolerance: 0.01 }
    ] },
    { id: 'project-image-mask-callback-1', producer: { kind: 'timeline', callback: 'onUpdate',
      sourceIncludes: 'generateMaskGradient(showProgressArray)', expectedCount: 2, index: 1 }, outputs: [
      { id: 'image-mask-gradient-1', selector: 'img', property: '--mask-gradient', unit: 'alpha-gradient', tolerance: 0.01 }
    ] }
  ]
};
