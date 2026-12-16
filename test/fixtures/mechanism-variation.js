'use strict';
const { fidelityFixture } = require('./mechanism-fidelity');
const { writeDnaIrL1, loadCompilerContext } = require('../../src/pipeline/compiler-context');
const { createMechanismDirection, recordMechanismApproval } = require('../../src/design/mechanism-art-direction');

function variationFixture(root, { approve = true } = {}) {
  const { review: original } = fidelityFixture(root, { approve: false });
  const dna = structuredClone(original.compilerContext.dnaIr), mechanism = dna.mechanismContracts.mechanisms[0];
  const baselineOrder = ['mask', 'widths', 'scroller', 'sequence', 'mediaMask'];
  const flowChoices = [{ children: baselineOrder, mediaFirst: false },
    { children: ['mediaMask', 'mask', 'widths', 'scroller', 'sequence'], mediaFirst: true }];
  mechanism.parameters.push({ id: 'flow', targetId: 'flow', driverId: 'static', property: 'children', unit: 'order',
    coordinateSpace: 'element', value: flowChoices[0], qualification: mechanism.qualification });
  mechanism.targets.push({ id: 'flow', kind: 'dom', locator: '#main', role: 'Reading order' });
  mechanism.checks.push({ id: 'flow-check', dimension: 'structure', comparator: 'exact', scenarioIds: mechanism.scenarioIds,
    targetIds: ['flow'], parameterIds: ['flow'], required: true });
  const stored = writeDnaIrL1(dna, root), compilerContext = loadCompilerContext({ rootDir: root, l1Ref: stored.l1Ref });
  const input = structuredClone(original.direction), decision = input.mechanisms[0], brief = input.brief;
  const reveal = decision.p0.find(rule => rule.id === 'reveal').value;
  const restrained = { ...structuredClone(reveal), frames: [
    { offset: 0, properties: { transform: 'translateY(20px)', opacity: '0' } },
    { offset: 1, properties: { transform: 'translateY(0px)', opacity: '1' } }],
    expected: { start: 20, early: 16, middle: 12, late: 6, end: 0, reduced: 0 } };
  brief.leadingRange = [38, 48]; brief.revealProfiles = [reveal, restrained]; brief.flowChoices = flowChoices;
  for (const [id, config] of [['leading', { min: 38, max: 48, pointer: '/leadingRange' }],
    ['reveal', { allowedValues: brief.revealProfiles, pointer: '/revealProfiles' }]]) {
    const index = decision.p0.findIndex(rule => rule.id === id), { value, ...rule } = decision.p0.splice(index, 1)[0];
    const { pointer, ...range } = config;
    decision.p1.push({ ...rule, ...range, origin: { kind: 'brief', pointer }, expectedGain: `Deliberate ${id} adjustment.`,
      risk: 'Wrapping or lost temporal hierarchy.', dependencies: id === 'reveal' ? ['scene/access'] : [] });
  }
  decision.p1.find(rule => rule.id === 'size').dependencies = ['scene/leading', 'scene/reveal'];
  decision.p1.push({ id: 'flow', parameterId: 'flow', unit: 'order', origin: { kind: 'brief', pointer: '/flowChoices' },
    checkId: 'flow-check', intent: 'Change the reading sequence without dropping content.', compilerBinding: null,
    allowedValues: flowChoices, expectedGain: 'Introduce visual evidence before the heading.', risk: 'Weakening textual orientation.', dependencies: ['scene/graph'] });
  brief.baseProgram.bindings.push({ rule: 'scene/flow', target: '#main', consumer: 'order', valuePointer: '/children' });
  const all = pointer => mechanism.scenarioIds.map(scenarioId => ({ scenarioId, stepId: 'initial', expectedPointer: pointer }));
  brief.baseVerification.probes.push({ id: 'reading-order', rule: 'scene/flow', target: '#main', kind: 'children', unit: 'ids', samples: all('/children') },
    { id: 'media-first', rule: 'scene/flow', target: '#mediaMask', related: '#mask', kind: 'relation', property: 'visually-precedes', unit: 'boolean', samples: all('/mediaFirst') });
  const frames = [
    { id: 'desktop-end', scenarioId: 'desktop', stepId: 'end' },
    { id: 'mobile-end', scenarioId: 'mobile', stepId: 'end' },
    { id: 'reduced-end', scenarioId: 'reduced', stepId: 'end' },
    { id: 'mobile-two', scenarioId: 'mobile', stepId: 'two' }
  ];
  const samples = mechanism.scenarioIds.map(scenarioId => ({ scenarioId, stepId: 'initial' }));
  const perceptual = [{ id: 'hierarchy', question: 'Does the declared reading priority improve while type, masks, motion and state access remain coherent?', frameIds: frames.map(frame => frame.id) }];
  brief.variationPolicy = { schemaVersion: '1.0.0', operators: [
    { id: 'type-scale', kind: 'style-scale', rule: 'scene/size' }, { id: 'type-value', kind: 'style-value', rule: 'scene/size' },
    { id: 'leading', kind: 'style-value', rule: 'scene/leading' }, { id: 'entrance', kind: 'behavior-profile', rule: 'scene/reveal' },
    { id: 'flow', kind: 'structure-profile', rule: 'scene/flow' }
  ], constraints: [{ id: 'leading-ratio', kind: 'ratio', numerator: 'scene/leading', denominator: 'scene/size', min: 1.1, max: 1.5 }],
  reviewFrames: frames, hypotheses: [
    { id: 'reading', intent: 'Strengthen the heading hierarchy with a quieter entrance.', expectedGain: 'More typographic prominence and less entrance displacement.',
      risk: 'Wrapping, clipping or loss of temporal hierarchy.', operatorIds: ['type-scale', 'leading', 'entrance'],
      criteria: [{ id: 'larger-heading', probeId: 'font-size', samples, comparison: 'increase', threshold: 2 },
        { id: 'restrained-entrance', probeId: 'reveal-phase', samples: ['desktop', 'mobile'].map(scenarioId => ({ scenarioId, stepId: 'early' })), comparison: 'decrease', threshold: 10 }],
      perceptualCriteria: perceptual },
    { id: 'evidence-first', intent: 'Present visual evidence before its explanation.', expectedGain: 'Earlier visual orientation without removing textual context.',
      risk: 'Image-first order may weaken the heading.', operatorIds: ['flow', 'type-value'],
      criteria: [{ id: 'image-before-heading', probeId: 'media-first', samples, comparison: 'target', target: true },
        { id: 'larger-heading', probeId: 'font-size', samples, comparison: 'increase', threshold: 2 }], perceptualCriteria: perceptual }
  ] };
  const direction = createMechanismDirection({ ...input, compilerContext });
  const review = { ...original, compilerContext, direction, proposal: { ...original.proposal, values: {
    ...original.proposal.values, 'scene/leading': { value: 40, unit: 'px' }, 'scene/reveal': { value: reveal, unit: 'px' },
    'scene/flow': { value: flowChoices[0], unit: 'order' }
  } } };
  if (approve) recordMechanismApproval({ ...review, reviewer: 'Simulated human approval of isolated variation policy', confirmedRevision: direction.revision });
  const requests = {
    reading: { id: 'reading-variant', hypothesisId: 'reading', operations: [
      { operatorId: 'type-scale', factor: 1.125 }, { operatorId: 'leading', value: 44 }, { operatorId: 'entrance', choiceIndex: 1 }
    ], dependencies: [{ rule: 'scene/access', decision: 'preserve', reason: 'Keep focus, resource availability and line count; remeasure all scenarios.' }] },
    evidence: { id: 'evidence-variant', hypothesisId: 'evidence-first', operations: [{ operatorId: 'flow', choiceIndex: 1 }, { operatorId: 'type-value', value: 34 }],
      dependencies: ['scene/leading', 'scene/reveal', 'scene/access', 'scene/graph'].map(rule => ({ rule, decision: 'preserve', reason: 'Preserve the approved value and remeasure its complete contract.' })) }
  };
  return { review, requests };
}
module.exports = { variationFixture };
