'use strict';

function buildMechanismReport(label = 'initial', width = 900) {
  const key = '[]:#title';
  return { schemaVersion: '1.0.0', status: 'partial', capabilities: { dynamics: 'checkpoint-differences', textRecomposition: 'unverified' },
    snapshots: [{ schemaVersion: '1.0.0', id: 'sample-0', label, sourceUrl: 'https://fixture.example/',
      observedAt: '2026-12-08T12:00:00.000Z', viewport: { width, height: 600, dpr: 1 },
      nodes: [{ key, selector: '#title', parentKey: '[]:#mask', customProperties: { '--progress': '0' },
        styles: { opacity: '0', clipPath: 'inset(100%)' }, scroll: { x: 0, y: 0 },
        pseudoElements: [{ pseudoElement: '::before', content: '""' }] }],
      typography: [{ targetKey: key, fontSize: '32px', lineHeight: '38.4px', letterSpacing: '-1px', fontFamily: 'serif', lineCount: 2 }],
      textGroups: [{ targetKey: key, segments: [{ text: 'Text', targetKey: key }], maskKeys: ['[]:#mask'], qualification: 'inferred' }],
      conditions: [{ kind: 'media', query: '(max-width: 640px)', matches: false }],
      runtime: { gsap: { tweens: [{ targets: [{ kind: 'data', values: { points: [0, 0.5, 1], active: false, note: '' } }],
        vars: { yPercent: 100, stagger: -0.05, onUpdate: { kind: 'function', source: 'function update() {}', closure: 'unverified' } } }] } },
      curves: [{ unit: '%', basis: { targetKey: key, dimension: 'height' }, values: [100, 60, 0] }],
      gaps: [{ code: 'temporal-trajectory-unmeasured' }] }],
    inventory: [{ key, selector: '#title' }], changes: [],
    gaps: [{ code: 'temporal-trajectory-unmeasured' }] };
}

module.exports = { buildMechanismReport };
