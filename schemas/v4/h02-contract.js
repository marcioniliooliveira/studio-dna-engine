'use strict';

const { z } = require('zod');

const sectionLead = z.enum(['message', 'proof', 'media']);
const boundedText = (max) => z.string().trim().min(1).max(max);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);
const sourceUrl = z.url({ protocol: /^https?$/ }).max(2048);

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
  priority: sectionLead,
  reference: z.strictObject({
    url: sourceUrl,
    locator: boundedText(300),
    observation: boundedText(1500),
    lead: sectionLead
  })
});

const h02Selection = z.strictObject({
  input: h02Input,
  revision: z.string().regex(/^[a-f0-9]{64}$/),
  directionId: boundedText(40)
});
const h02Authorization = h02Selection.extend({ authorizationId: z.uuid() });
const h02Revocation = h02Selection.pick({ revision: true }).extend({ workspaceId: z.uuid() });

module.exports = { h02Input, h02Selection, h02Authorization, h02Revocation };
