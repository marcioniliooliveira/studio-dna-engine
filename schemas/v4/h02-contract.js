'use strict';

const { z } = require('zod');

const sectionLead = z.enum(['message', 'proof', 'media']);
const boundedText = (max) => z.string().trim().min(1).max(max);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);
const sourceUrl = z.url({ protocol: /^https?$/ }).max(2048);
const revision = z.string().regex(/^[a-f0-9]{64}$/);

const h02Input = z.strictObject({
  workspaceId: z.uuid(),
  clientScope: slug,
  sectionId: slug,
  brandName: boundedText(200),
  objective: boundedText(8000),
  copy: z.strictObject({
    headline: boundedText(200), body: boundedText(2000),
    language: z.enum(['en', 'pt-BR']).optional()
  }).optional(),
  facts: z.array(boundedText(1000)).min(1).max(50),
  media: z.array(boundedText(2048)).max(50),
  priority: sectionLead.optional(),
  reference: z.strictObject({
    url: sourceUrl,
    locator: boundedText(300),
    observation: boundedText(1500),
    lead: sectionLead
  })
});

const h02Selection = z.strictObject({
  input: h02Input,
  revision,
  directionId: boundedText(40)
});
const h02Authorization = h02Selection.extend({ authorizationId: z.uuid() });
const h02Revocation = h02Selection.pick({ revision: true }).extend({ workspaceId: z.uuid() });

const h02Direction = z.object({
  id: boundedText(40),
  lead: sectionLead,
  order: z.array(sectionLead).min(2).max(3),
  evidence: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('brief'), observation: boundedText(8000) }),
    z.object({
      kind: z.literal('reference-observation'), url: sourceUrl,
      locator: boundedText(300), observation: boundedText(1500)
    })
  ])
});
const h02InferredIntent = z.object({
  status: z.literal('inferred'), lead: sectionLead, evidence: boundedText(8000)
});
const h02IntentConfirmation = z.object({
  status: z.literal('confirmation-required'),
  reason: z.enum(['insufficient-signal', 'conflicting-signals', 'media-unavailable'])
});
const h02Proposal = z.union([
  z.object({ revision, directions: z.array(h02Direction).min(1).max(2), intent: h02InferredIntent.optional() }),
  z.object({ revision, directions: z.tuple([]), intent: h02IntentConfirmation })
]);

module.exports = { h02Input, h02Selection, h02Authorization, h02Revocation, h02Proposal };
