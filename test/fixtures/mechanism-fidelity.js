'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { compileAndWriteDnaIr } = require('../../src/extractors/dna-ir-compiler');
const { writeDnaIrL1, loadCompilerContext } = require('../../src/pipeline/compiler-context');
const { createMechanismDirection, recordMechanismApproval } = require('../../src/design/mechanism-art-direction');

// Analytic oracle authored separately from the compiler/runtime. No Vault/client input.
function fidelityFixture(root, { approve = true, seed = 37, rootRail = false } = {}) {
  const localFont = [
    { source: 'C:/Windows/Fonts/arial.ttf', family: 'Arial' },
    { source: '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', family: 'DejaVu Sans' },
    { source: '/System/Library/Fonts/Supplemental/Arial.ttf', family: 'Arial' }
  ].find(font => fs.existsSync(font.source));
  if (!localFont) throw new Error('Fixture needs the local Arial or DejaVu Sans font; no network font is used.');
  const scenarios = [
    { id: 'desktop', viewport: { width: 900, height: 600 }, inputs: ['pointer', 'keyboard'], reducedMotion: false, hover: true },
    { id: 'mobile', viewport: { width: 390, height: 600 }, inputs: ['touch', 'keyboard'], reducedMotion: false, hover: false },
    { id: 'reduced', viewport: { width: 390, height: 600 }, inputs: ['touch', 'keyboard'], reducedMotion: true, hover: false }
  ];
  const evidence = scenarios.map(s => ({ id: `e-${s.id}`, sourceUri: 'fixture://mechanism-fidelity/analytic-v1',
    sourceRevision: `sha256:${'c'.repeat(64)}`, scenarioId: s.id, method: 'independent-analytic-fixture',
    observedAt: '2026-12-10T12:00:00Z', measurements: { seed, scope: 'local CSS 2D' } }));
  const observed = { status: 'observed', evidenceIds: evidence.map(item => item.id) };
  const nodes = [];
  const node = (id, tag, parent, style = {}, extra = {}) => nodes.push({ id, tag, parent, style, ...extra });
  node('main', 'main', null, { margin: '0', color: '#111111', background: '#ffffff', height: '2100px' });
  node('mask', 'div', 'main', { overflow: 'hidden', height: '100px', width: '300px', position: 'relative' });
  node('title', 'h1', 'mask', { margin: '0', 'font-family': 'FidelityPixel', 'font-size': '32px', 'line-height': '40px', 'letter-spacing': '0px' }, { slot: 'TITLE' });
  node('line', 'span', 'mask', { display: 'block', 'font-size': '16px', 'line-height': '20px' }, { slot: 'LINE' });
  node('widths', 'div', 'main', { width: '400px', height: '80px', position: 'relative' }, { responsive: [{ maxWidth: 500, style: { width: '300px' } }] });
  node('bar', 'div', 'widths', { height: '20px', background: '#222222' });
  for (const id of ['before', 'after']) node(id, 'div', 'widths', { height: '20px', position: 'relative' }, {
    pseudos: { [`::${id}`]: { content: '""', display: 'block', height: '10px', background: '#222222' } } });
  node('layerBack', 'div', 'widths', { position: 'absolute', top: '60px', width: '40px', height: '20px', 'z-index': '1', background: '#999999' });
  node('layerFront', 'div', 'widths', { position: 'absolute', top: '60px', width: '40px', height: '20px', 'z-index': '2', background: '#111111' });
  node('scroller', 'div', 'main', { height: '200px', width: '300px', overflow: 'auto', position: 'relative' }, { attributes: { tabindex: '0', 'aria-label': 'Internal rail' } });
  node('range', 'div', 'scroller', { height: '1200px', position: 'relative' });
  node('rail', 'div', 'range', { position: 'sticky', top: '0px', height: '40px', width: '40px', background: '#111111' });
  node('sequence', 'section', 'main');
  node('next', 'button', 'sequence', {}, { slot: 'BUTTON', attributes: { type: 'button', 'aria-controls': 'panel0 panel1 panel2', 'aria-label': 'Next panel' } });
  for (let i = 0; i < 3; i++) node(`panel${i}`, 'p', 'sequence', {}, { slot: `PANEL${i}` });
  node('mediaMask', 'figure', 'main', { overflow: 'hidden', width: '40px', height: '40px', margin: '0' });
  node('picture', 'img', 'mediaMask', { width: '40px', height: '40px' }, { slot: 'IMAGE', attributes: { alt: 'Local square' } });

  const parameters = [], checks = [], rules = [], bindings = [], probes = [];
  function rule(id, value, unit, dimension, driver = 'static', tolerance = null) {
    parameters.push({ id, targetId: id, driverId: driver, property: id, unit, coordinateSpace: driver === 'scroll' ? 'scroll-container' : 'element', value, qualification: observed,
      ...(unit === '%' ? { basis: { targetId: 'widths', dimension: 'width' } } : {}) });
    checks.push({ id: `${id}-check`, dimension, comparator: tolerance === null ? 'exact' : driver === 'static' ? 'numeric' : 'trajectory',
      scenarioIds: scenarios.map(s => s.id), targetIds: [id], parameterIds: [id], required: true,
      ...(tolerance === null ? {} : { tolerance: { value: tolerance, unit } }) });
    rules.push({ id, parameterId: id, value, unit, origin: { kind: 'l1', pointer: `/mechanismContracts/mechanisms/0/parameters/${parameters.length - 1}/value` },
      checkId: `${id}-check`, intent: `Preserve ${id} with independent observations.`, compilerBinding: null });
    return `scene/${id}`;
  }
  function bind(id, target, consumer, extra = {}) { bindings.push({ rule: `scene/${id}`, target, consumer, ...extra }); }
  function probe(id, ruleId, target, kind, unit, samples, extra = {}) {
    const intrinsicUnit = { count: 'count', 'animation-count': 'count', 'animation-frames': 'keyframes', relation: 'boolean',
      focus: 'boolean', visible: 'boolean', resource: 'boolean', text: 'text', font: 'font', lines: 'lines', scroll: 'px' }[kind];
    probes.push({ id, rule: `scene/${ruleId}`, target, kind, unit: intrinsicUnit ?? unit, samples, ...extra });
  }
  const all = (stepId, expectedPointer) => scenarios.map(s => ({ scenarioId: s.id, stepId, expectedPointer }));
  rule('graph', { contains: true, masks: true, precedes: true, above: true, panels: 3 }, 'graph', 'structure');
  bind('graph', '#main', 'structure');
  probe('containment', 'graph', '#mask', 'relation', 'graph', all('initial', '/contains'), { related: '#title', property: 'contains' });
  probe('masking', 'graph', '#mask', 'relation', 'graph', all('initial', '/masks'), { related: '#title', property: 'masks' });
  probe('order', 'graph', '#title', 'relation', 'graph', all('initial', '/precedes'), { related: '#line', property: 'precedes' });
  probe('cardinality', 'graph', '#sequence p', 'count', 'graph', all('initial', '/panels'));
  probe('media-mask', 'graph', '#mediaMask', 'relation', 'graph', all('initial', '/masks'), { related: '#picture', property: 'masks' });
  probe('layers', 'graph', '#layerFront', 'relation', 'graph', all('initial', '/above'), { related: '#layerBack', property: 'above' });
  rule('face', localFont.family, 'font', 'typography'); bind('face', '#title', 'structure');
  probe('used-face', 'face', '#title', 'font', 'font', all('initial', ''));
  rule('size', 32, 'px', 'typography', 'static', 0.1); bind('size', '#title', 'style', { property: 'font-size' });
  probe('font-size', 'size', '#title', 'style', 'px', all('initial', ''), { property: 'font-size' });
  rule('leading', 40, 'px', 'typography', 'static', 0.1); bind('leading', '#title', 'style', { property: 'line-height' });
  probe('line-height', 'leading', '#title', 'style', 'px', all('initial', ''), { property: 'line-height' });
  rule('tracking', 0, 'px', 'typography', 'static', 0.1); bind('tracking', '#title', 'style', { property: 'letter-spacing' });
  probe('tracking', 'tracking', '#title', 'style', 'px', all('initial', ''), { property: 'letter-spacing' });
  rule('contrast', 105.36353357996198, 'Lc', 'accessibility', 'static', 0.1); bind('contrast', '#title', 'structure');
  probe('contrast', 'contrast', '#title', 'contrast', 'Lc', all('end', ''));
  const width = { durationMs: 1000, easing: 'linear', frames: [
    { offset: 0, properties: { width: '35%' } }, { offset: 0.4, properties: { width: '50%' } }, { offset: 1, properties: { width: '80%' } }
  ], expected: { start: 35, early: 42.5, middle: 50, late: 65, end: 80, tracks: 1 } };
  for (const id of ['bar', 'before', 'after']) {
    rule(id, width, '%', 'motion', 'time', 0.1);
    const pseudo = id === 'bar' ? {} : { pseudo: `::${id}` };
    bind(id, `#${id}`, 'time', pseudo);
    const samples = scenarios.flatMap(s => ['start', 'early', 'middle', 'late', 'end'].map(stepId => ({ scenarioId: s.id, stepId,
      expectedPointer: `/expected/${s.reducedMotion ? 'end' : stepId}` })));
    samples.push(...all('resize', '/expected/end'));
    probe(`${id}-width`, id, `#${id}`, 'style', '%', samples, { property: 'width', basis: { target: '#widths', dimension: 'width' }, ...pseudo });
    probe(`${id}-tracks`, id, `#${id}`, 'animation-count', '%', all('initial', '/expected/tracks'), pseudo);
    probe(`${id}-frames`, id, `#${id}`, 'animation-frames', '%', all('initial', '/frames'), pseudo);
  }
  for (const [id, target, delayMs] of [['reveal', '#title', 0], ['stagger', '#line', 200], ['component', '#sequence', 0], ['media-reveal', '#picture', 0]]) {
    rule(id, { durationMs: 1000, delayMs, easing: 'linear', frames: [
      { offset: 0, properties: { transform: 'translateY(40px)', opacity: '0' } },
      { offset: 1, properties: { transform: 'translateY(0px)', opacity: '1' } }],
    expected: { start: 40, early: delayMs ? 40 : 32, middle: delayMs ? 32 : 24, late: delayMs ? 20 : 12, end: delayMs ? 8 : 0, reduced: 0 }
    }, 'px', 'motion', 'time', 0.1);
    bind(id, target, 'time');
    probe(`${id}-phase`, id, target, 'rect', 'px', scenarios.flatMap(s => ['start', 'early', 'middle', 'late', 'end'].map(stepId => ({ scenarioId: s.id, stepId,
      expectedPointer: `/expected/${s.reducedMotion ? 'reduced' : stepId}` }))), { property: 'translateY' });
  }
  // Two held-out samples inside the short pause and a deterministic generated probe.
  const generatedOffset = 201 + (seed % 98);
  const generatedExpected = -200;
  const rail = { axis: 'y', points: [{ progress: 0, x: 0 }, { progress: 0.2, x: -200 }, { progress: 0.3, x: -200 }, { progress: 0.4, x: -400 }, { progress: 1, x: -1000 }],
    expected: { zero: 0, pauseA: -200, pauseB: -200, resume: -300, generated: generatedExpected, end: -1000, back: -300, pauseBack: -200, restored: 0 } };
  rule('rail', rail, 'px', 'motion', 'scroll', 1); bind('rail', '#rail', 'scroll', { scroller: '#scroller' });
  probe('rail-position', 'rail', '#rail', 'rect', 'px', scenarios.flatMap(s => Object.keys(rail.expected).map(stepId => ({ scenarioId: s.id, stepId, expectedPointer: `/expected/${stepId}` }))), { property: 'translateX' });
  probe('rail-isolated', 'rail', '#rail', 'rect', 'px', all('page-scroll', '/expected/pauseA'), { property: 'translateX' });
  const generatedContent = ['Alpha', 'Beta', 'Gamma'].map((word, index) => `${word} ${['ação', 'Café', 'W'.repeat(12 + seed % 5)][(seed + index) % 3]}`);
  const states = { initial: 0, states: [0, 1, 2].map(index => ({
    attributes: Object.fromEntries([['#next', { 'data-state': String(index), 'aria-expanded': index === 0 ? 'false' : 'true' }], ...[0, 1, 2].map(i => [`#panel${i}`, { hidden: i === index ? null : '', 'aria-hidden': i === index ? 'false' : 'true' }])]),
    focus: '#next'
  })), expected: { initial: generatedContent[0], one: generatedContent[1], two: generatedContent[2], three: generatedContent[0], keyboard: generatedContent[1] },
    semantic: { initial: '0', one: '1', two: '2', three: '0', keyboard: '1' } };
  rule('states', states, 'state', 'interaction', 'state'); bind('states', '#next', 'states');
  probe('sequence-content', 'states', '#sequence p:not([hidden])', 'text', 'state', scenarios.flatMap(s => ['initial', 'one', 'two', 'three', 'keyboard'].map(stepId => ({ scenarioId: s.id, stepId, expectedPointer: `/expected/${stepId}` }))));
  probe('sequence-semantics', 'states', '#next', 'attribute', 'state', scenarios.flatMap(s => ['initial', 'one', 'two', 'three', 'keyboard'].map(stepId => ({ scenarioId: s.id, stepId, expectedPointer: `/semantic/${stepId}` }))), { property: 'data-state' });
  rule('access', { focused: true, restored: 0, image: true, lines: 1 }, 'state', 'accessibility'); bind('access', '#main', 'structure');
  probe('focus', 'access', '#next', 'focus', 'state', all('keyboard', '/focused'));
  probe('background-restored', 'access', 'document', 'scroll', 'state', all('restored', '/restored'), { property: 'y' });
  probe('image-loaded', 'access', '#picture', 'resource', 'state', all('initial', '/image'));
  probe('heading-lines', 'access', '#title', 'lines', 'state', all('end', '/lines'));
  const steps = [ { id: 'initial', actions: [{ type: 'seek', timeMs: 0 }] },
    ...[['start', 0], ['early', 200], ['middle', 400], ['late', 700], ['end', 1000]].map(([id, timeMs]) => ({ id, actions: [{ type: 'seek', timeMs }] })),
    ...[['zero', 0], ['pauseA', 225], ['pauseB', 275], ['resume', 350], ['generated', generatedOffset], ['end-rail', 1000]].map(([id, y]) => ({ id: id === 'end-rail' ? 'railEnd' : id, actions: [{ type: 'scroll', target: '#scroller', y }] })),
    { id: 'page-scroll', actions: [{ type: 'scroll', target: '#scroller', y: 225 }, { type: 'scroll', target: 'document', y: 120 }] },
    { id: 'back', actions: [{ type: 'scroll', target: '#scroller', y: 350 }] },
    { id: 'pauseBack', actions: [{ type: 'scroll', target: '#scroller', y: 250 }] },
    { id: 'restored', actions: [{ type: 'scroll', target: '#scroller', y: 0 }, { type: 'scroll', target: 'document', y: 0 }] },
    ...['one', 'two', 'three'].map(id => ({ id, actions: [{ type: 'click', target: '#next' }] })),
    { id: 'keyboard', actions: [{ type: 'focus', target: '#next' }, { type: 'key', key: 'Enter' }] },
    { id: 'resize', actions: [{ type: 'resize', width: 480, height: 650 }, { type: 'scroll', target: '#scroller', y: 225 }] }
  ];
  const railProbe = probes.find(p => p.id === 'rail-position');
  railProbe.samples.forEach(sample => { if (sample.stepId === 'end') sample.stepId = 'railEnd'; });
  probe('rail-resize', 'rail', '#rail', 'rect', 'px', all('resize', '/expected/pauseA'), { property: 'translateX' });
  if (rootRail) {
    node('rootRail', 'div', 'main', { position: 'fixed', right: '0px', top: '0px', width: '10px', height: '10px', background: '#111111' });
    rule('root-rail', { axis: 'y', points: [{ progress: 0, x: 0 }, { progress: 1, x: -100 }],
      expected: { start: 0, middle: -50, end: -100, back: -50, restored: 0 } }, 'px', 'motion', 'root-scroll', 1);
    bind('root-rail', '#rootRail', 'scroll', { scroller: 'document' });
    const positions = [['start', 0], ['middle', 758], ['end', 1516], ['back', 758], ['restored', 0]];
    steps.splice(steps.length - 1, 0, ...positions.map(([id, y]) => ({ id: `root-${id}`, actions: [{ type: 'scroll', target: 'document', y }] })));
    probe('root-position', 'root-rail', '#rootRail', 'rect', 'px', scenarios.flatMap(s => positions.map(([id]) => ({ scenarioId: s.id, stepId: `root-${id}`, expectedPointer: `/expected/${id}` }))), { property: 'translateX' });
  }
  const resourceDir = path.join(root, 'resources'); fs.mkdirSync(resourceDir);
  fs.copyFileSync(localFont.source, path.join(resourceDir, 'fixture.ttf'));
  fs.writeFileSync(path.join(resourceDir, 'square.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect width="40" height="40" fill="#111"/></svg>');
  const resources = [['fixture.ttf', 'font'], ['square.svg', 'image']].map(([name, kind]) => ({ path: name, source: path.join(resourceDir, name), kind,
    digest: `sha256:${crypto.createHash('sha256').update(fs.readFileSync(path.join(resourceDir, name))).digest('hex')}` }));
  const contracts = { schemaVersion: '1.0.0', scenarios, evidence, mechanisms: [{ id: 'scene', kind: 'reference', role: 'Analytic mechanism specimen',
    facets: ['structure', 'typography', 'motion', 'interaction', 'media'], criticality: 'P0', scenarioIds: scenarios.map(s => s.id), dependencies: [], qualification: observed,
    targets: [...parameters.map(p => ({ id: p.id, kind: 'dom', locator: `#${p.id}`, role: p.id })),
      { id: 'widths', kind: 'dom', locator: '#widths', role: 'Percentage basis' }, { id: 'scroller', kind: 'dom', locator: '#scroller', role: 'Internal scroll root' },
      ...(rootRail ? [{ id: 'document', kind: 'dom', locator: 'html', role: 'Document scroll root' }] : [])],
    drivers: [{ id: 'static', kind: 'static' }, { id: 'time', kind: 'time' }, { id: 'scroll', kind: 'scroll', axis: 'y', sourceTargetId: 'scroller', range: { start: 0, end: 1000, unit: 'px' } }, { id: 'state', kind: 'state' },
      ...(rootRail ? [{ id: 'root-scroll', kind: 'scroll', axis: 'y', sourceTargetId: 'document', range: { start: 0, end: 1516, unit: 'px' } }] : [])],
    parameters, states: [0, 1, 2].map(i => ({ id: `s${i}`, values: { states: i } })),
    transitions: [0, 1, 2].map(i => ({ id: `t${i}`, from: `s${i}`, to: `s${(i + 1) % 3}`, driverId: 'state', input: 'click', parameterIds: ['states'], reversible: true, interruptible: true })),
    relations: [], checks }], derivations: [] };
  const { dnaIr } = compileAndWriteDnaIr({ specimen: 'local-fidelity-fixture', mechanismContracts: contracts }, path.join(root, 'source.json'));
  const stored = writeDnaIrL1(dnaIr, root);
  const compilerContext = loadCompilerContext({ rootDir: root, l1Ref: stored.l1Ref });
  const texts = { TITLE: 'TITLE', LINE: 'Separate segment', BUTTON: 'Next', PANEL0: generatedContent[0], PANEL1: generatedContent[1], PANEL2: generatedContent[2], IMAGE: 'square.svg' };
  const contentMap = Object.entries(texts).map(([targetSlot, value]) => ({ id: targetSlot.toLowerCase(), mechanismIds: ['scene'], sourceTargetIds: ['graph'], targetSlot,
    kind: targetSlot === 'IMAGE' ? 'image' : 'text', intent: 'Explicit local fixture content', cardinality: { min: 1, max: 1 }, reusePolicy: 'forbid',
    items: [{ kind: targetSlot === 'IMAGE' ? 'image' : 'text', clientScope: 'fidelity-fixture', availability: 'available', value: targetSlot === 'IMAGE' ? { assetId: 'local-square', src: value } : value }] }));
  const size = rules.find(r => r.id === 'size'); rules.splice(rules.indexOf(size), 1);
  const { value: _size, ...p1 } = size;
  const direction = createMechanismDirection({ compilerContext, clientScope: 'fidelity-fixture',
    brief: { objective: 'Recover approved 2D mechanisms without a generic template.', fontRange: [30, 36],
      baseProgram: { schemaVersion: '1.0.0', nodes, bindings, resources, fonts: [{ family: 'FidelityPixel', resource: 'fixture.ttf' }] },
      baseVerification: { schemaVersion: '1.0.0', scenarios: scenarios.map(s => ({ id: s.id, steps })), probes } },
    thesis: 'Independent contracts and observers preserve structure and motion.', contentMap,
    mechanisms: [{ mechanismId: 'scene', disposition: 'preserve', targetRole: 'scene', intent: 'Recover the scoped mechanisms.', expectedGain: 'Measurable fidelity.',
      risk: 'A matching final frame can conceal lost trajectories.', acceptance: 'All required scenarios and intermediate observations must match.', p0: rules,
      p1: [{ ...p1, origin: { kind: 'brief', pointer: '/fontRange' }, min: 30, max: 36, expectedGain: 'Explicit heading calibration.', risk: 'Line wrapping.', dependencies: [] }] }] });
  const review = { compilerContext, direction, dataDir: path.join(root, 'operator'), proposal: { id: 'base', hypothesis: 'Recover the approved base before any variants.', values: { 'scene/size': { value: 32, unit: 'px' } } } };
  if (approve) recordMechanismApproval({ ...review, reviewer: 'Simulated human in isolated fixture', confirmedRevision: direction.revision });
  return { review, seed, generatedOffset, generatedExpected };
}

module.exports = { fidelityFixture };
