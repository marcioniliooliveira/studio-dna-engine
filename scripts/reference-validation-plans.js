'use strict';
// Explicit specimens for this validation campaign; never renderer or artistic defaults.
const all = ['initial', 'forward', 'reverse', 'open', 'closed'];
const viewports = [{ id: 'desktop', viewport: { width: 1200, height: 800 }, touch: false, reducedMotion: false },
  { id: 'mobile', viewport: { width: 390, height: 680 }, touch: true, reducedMotion: false },
  { id: 'reduced', viewport: { width: 390, height: 680 }, touch: true, reducedMotion: true }];
function elyseKhanhPlan() {
  const elyse = viewports.map(view => ({ ...view, steps: [
    { id: 'initial', actions: [], settleMs: 2200 },
    { id: 'forward', actions: [{ type: 'into-view', target: '.projects-slider' }], settleMs: 800 },
    { id: 'open', actions: [{ type: 'click', target: '.projects-slider .splide__pagination li:nth-child(2) button' }], settleMs: 900 },
    { id: 'closed', actions: [{ type: 'click', target: '.projects-slider .splide__pagination li:nth-child(1) button' }], settleMs: 900 },
    { id: 'reverse', actions: [{ type: 'scroll', target: 'document', fraction: 0 }], settleMs: 900 }],
    probes: [
      { id: 'structure', target: 'main', kind: 'structure', facet: 'structure', steps: ['initial', 'closed'] },
      { id: 'heading', target: 'h1', kind: 'typography', facet: 'typography', steps: ['initial', 'reverse'] },
      { id: 'gallery-motion', target: '.projects-slider .splide__list', kind: 'style', property: 'transform', facet: 'motion',
        tolerance: 1, steps: ['forward', 'open', 'closed'], change: { from: 'forward', to: 'open' } },
      { id: 'gallery-state', target: '.projects-slider .splide__pagination li:nth-child(2) button', kind: 'attribute', property: 'aria-selected', facet: 'interaction',
        steps: ['forward', 'open', 'closed'], change: { from: 'forward', to: 'open' } },
      { id: 'hero-media', target: '.hero video', kind: 'media', facet: 'media', steps: ['initial'] }
    ] }));
  const khanh = viewports.map(view => ({ ...view, steps: [
    { id: 'initial', actions: [], settleMs: 4800 },
    { id: 'forward', actions: [{ type: 'scroll', target: 'document', fraction: 0.55 }], settleMs: 1000 },
    { id: 'reverse', actions: [{ type: 'scroll', target: 'document', fraction: 0 }], settleMs: 1000 },
    { id: 'open', actions: [{ type: 'click', target: '#menu-toggle' }], settleMs: 1200 },
    { id: 'closed', actions: [{ type: 'key', key: 'Escape' }], settleMs: 1200 }],
    probes: [
      { id: 'structure', target: '[data-horizontal-track]', kind: 'structure', facet: 'structure', steps: ['initial', 'closed'] },
      { id: 'heading', target: 'h1', kind: 'typography', facet: 'typography', steps: ['initial', 'reverse'] },
      { id: 'rail-motion', target: '[data-horizontal-track]', kind: 'style', property: 'transform', facet: 'motion', tolerance: 1, steps: ['initial', 'forward', 'reverse'],
        ...(!view.touch ? { change: { from: 'initial', to: 'forward' } } : {}) },
      { id: 'menu-mask', target: '[data-menu-reveal]', kind: 'style', property: 'clip-path', facet: 'motion', steps: ['initial', 'open', 'closed'] },
      { id: 'menu-state', target: '#fullscreen-menu', kind: 'attribute', property: 'open', facet: 'interaction', steps: all,
        change: { from: 'initial', to: 'open' } }
    ] }));
  return { schemaVersion: '1.0.0', id: 'elyse-khanh-transfer', budgets: { navigationMs: 25000, actionMs: 4000,
    maxNodes: 1500, maxRules: 8000, maxTextRects: 6000, maxSnapshots: 5, blockMedia: true, scenarioMs: 60000 },
    references: [{ slug: 'elyse-residence-dev-webflow-io', family: 'webflow-residential', sourceUrl: 'https://elyse-residence-dev.webflow.io/', scenarios: elyse },
      { slug: 'khanhnguyen-design', family: 'horizontal-portfolio', sourceUrl: 'https://khanhnguyen.design/', scenarios: khanh }] };
}
function elyseObservationPlan() {
  const plan = elyseKhanhPlan();
  return { ...plan, id: 'elyse-single-reference-observation', mode: 'single-reference-observation', references: [plan.references[0]] };
}
module.exports = { elyseKhanhPlan, elyseObservationPlan };
