'use strict';
const { z } = require('zod');
const { MechanismContractsSchema } = require('./mechanism-contracts');
const id = z.string().regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/), text = z.string().trim().min(1);
const action = z.union([
  z.strictObject({ type: z.literal('scroll'), fraction: z.number().min(0).max(1), target: text.default('document') }),
  z.strictObject({ type: z.enum(['click', 'hover', 'into-view']), target: text }),
  z.strictObject({ type: z.literal('key'), key: z.enum(['Escape', 'Enter', 'Space', 'Tab']) })
]);
const probe = z.strictObject({ id, target: text, facet: z.enum(['structure', 'typography', 'motion', 'interaction', 'media', 'surface']),
  kind: z.enum(['structure', 'typography', 'style', 'attribute', 'media']), property: text.optional(),
  mechanismId: id.optional(), checkId: id.optional(),
  steps: z.array(id).min(1), tolerance: z.number().nonnegative().max(1).default(0),
  change: z.strictObject({ from: id, to: id }).optional() });
const scenario = z.strictObject({ id, viewport: z.strictObject({ width: z.number().int().min(240).max(2400), height: z.number().int().min(240).max(1400) }),
  reducedMotion: z.boolean(), touch: z.boolean(),
  steps: z.array(z.strictObject({ id, actions: z.array(action).max(4), settleMs: z.number().int().min(0).max(6000) })).min(2).max(12),
  probes: z.array(probe).min(3).max(24) });
const ReferenceValidationPlanSchema = z.strictObject({ schemaVersion: z.literal('1.0.0'), id,
  mode: z.literal('single-reference-observation').optional(),
  budgets: z.strictObject({ navigationMs: z.number().int().min(1000).max(30000), actionMs: z.number().int().min(100).max(5000),
    maxNodes: z.number().int().min(20).max(2500), maxRules: z.number().int().min(20).max(10000),
    maxTextRects: z.number().int().min(20).max(8000), maxSnapshots: z.number().int().min(2).max(12),
    blockMedia: z.boolean(), scenarioMs: z.number().int().min(1000).max(90000) }),
  references: z.array(z.strictObject({ slug: id, family: id, sourceUrl: z.url().refine(url => ['http:', 'https:'].includes(new URL(url).protocol)),
    mechanismContracts: MechanismContractsSchema.optional(),
    scenarios: z.array(scenario).min(2).max(3) })).min(1).max(4)
}).superRefine((plan, ctx) => {
  const issue = message => ctx.addIssue({ code: 'custom', message });
  if (plan.references.length === 1 && plan.mode !== 'single-reference-observation') issue('Single-reference plans must declare single-reference-observation mode');
  if (plan.references.length > 1 && plan.mode) issue('Single-reference mode requires exactly one reference');
  if (new Set(plan.references.map(ref => ref.slug)).size !== plan.references.length) issue('Duplicate reference');
  if (plan.references.length > 1 && new Set(plan.references.map(ref => ref.family)).size < 2) issue('At least two declared reference families are required');
  for (const reference of plan.references) {
    if (new Set(reference.scenarios.map(s => s.id)).size !== reference.scenarios.length) issue('Duplicate scenario');
    if (!reference.scenarios.some(s => s.touch) || !reference.scenarios.some(s => !s.touch)) issue('Touch and pointer scenarios are required');
    for (const scenario of reference.scenarios) {
      const steps = new Set(scenario.steps.map(s => s.id));
      if (steps.size !== scenario.steps.length || scenario.steps.length > plan.budgets.maxSnapshots) issue('Duplicate steps or snapshot budget below planned steps');
      if (new Set(scenario.probes.map(p => p.id)).size !== scenario.probes.length) issue('Duplicate probe');
      for (const facet of ['structure', 'typography', 'motion', 'interaction']) if (!scenario.probes.some(p => p.facet === facet)) issue(`Missing facet: ${facet}`);
      for (const probe of scenario.probes) {
        if (probe.steps.some(step => !steps.has(step)) || new Set(probe.steps).size !== probe.steps.length) issue('Probe has missing or duplicate sample');
        if (['style', 'attribute'].includes(probe.kind) && !probe.property) issue('Property required');
        if (probe.change && (!probe.steps.includes(probe.change.from) || !probe.steps.includes(probe.change.to) || probe.change.from === probe.change.to)) issue('Change requires two measured steps');
        if (Boolean(probe.mechanismId) !== Boolean(probe.checkId)) issue(`Probe ${probe.id} must identify both mechanismId and checkId`);
        if (probe.mechanismId && probe.checkId) {
          const contracts = reference.mechanismContracts;
          const mechanism = contracts?.mechanisms.find(item => item.id === probe.mechanismId);
          const check = mechanism?.checks.find(item => item.id === probe.checkId);
          const targets = mechanism?.targets.filter(item => item.locator === probe.target) ?? [];
          if (!contracts) issue(`Probe ${probe.id} links a mechanism without reference mechanismContracts`);
          if (mechanism?.kind !== 'reference') issue(`Probe ${probe.id} must link a reference mechanism`);
          if (!mechanism?.facets.includes(probe.facet)) issue(`Probe ${probe.id} facet is outside its mechanism`);
          if (!mechanism?.scenarioIds.includes(scenario.id) || !check?.scenarioIds.includes(scenario.id)) issue(`Probe ${probe.id} scenario is outside its mechanism check`);
          if (!check || targets.length !== 1 || !check.targetIds.includes(targets[0].id)) issue(`Probe ${probe.id} target/check linkage is invalid`);
        }
      }
    }
  }
});
module.exports = { ReferenceValidationPlanSchema };
