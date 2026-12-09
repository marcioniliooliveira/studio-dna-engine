'use strict';

const { z } = require('zod');
const { DnaIrReferenceSchema } = require('./mechanism-capture');

const text = z.string().regex(/\S/);
const scope = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);
const hash = z.string().regex(/^sha256:[a-f0-9]{64}$/);
const strings = z.array(text).refine(values => new Set(values).size === values.length, 'Duplicate references');
const origin = z.strictObject({ kind: z.enum(['l1', 'brief', 'direction']), pointer: z.string().nullable() });
const binding = z.strictObject({ paramId: text, encoding: z.enum(['json', 'number', 'css-value']) }).nullable();
const rule = { id: text, parameterId: text.nullable(), unit: text, origin, checkId: text, intent: text, compilerBinding: binding };
const P0Schema = z.strictObject({ ...rule, value: z.json() });
const variation = { ...rule, expectedGain: text, risk: text, dependencies: strings };
const P1Schema = z.union([
  z.strictObject({ ...variation, min: z.number(), max: z.number() }).refine(value => value.min < value.max, 'P1 range must increase'),
  z.strictObject({ ...variation, allowedValues: z.array(z.json()).min(1) })
]).refine(value => value.parameterId !== null, 'P1 source parameter is required');

const MechanismDecisionSchema = z.strictObject({
  mechanismId: text, disposition: z.enum(['unresolved', 'preserve', 'adapt', 'replace', 'omit', 'repair']),
  targetRole: text.nullable(), intent: text.nullable(), expectedGain: text.nullable(), risk: text.nullable(), acceptance: text.nullable(),
  p0: z.array(P0Schema), p1: z.array(P1Schema)
});

const ContentRoleSchema = z.strictObject({
  id: text, mechanismIds: strings, sourceTargetIds: strings, targetSlot: text,
  kind: z.enum(['text', 'image', 'video', 'audio', 'data']), intent: text,
  cardinality: z.strictObject({ min: z.number().int().nonnegative(), max: z.number().int().nonnegative() })
    .refine(value => value.min <= value.max, 'Invalid content cardinality'),
  reusePolicy: z.enum(['forbid', 'allow']),
  items: z.array(z.strictObject({ kind: z.enum(['text', 'image', 'video', 'audio', 'data']),
    clientScope: scope, availability: z.enum(['available', 'missing', 'unknown']), value: z.json() }))
});

const MechanismArtDirectionSchema = z.strictObject({
  schemaVersion: z.literal('1.0.0'), kind: z.literal('mechanism-art-direction'), status: z.literal('pending'),
  clientScope: scope, source: DnaIrReferenceSchema, brief: z.record(z.string(), z.json()), thesis: text,
  mechanisms: z.array(MechanismDecisionSchema), contentMap: z.array(ContentRoleSchema),
  exclusions: z.array(z.strictObject({ captureId: text, targetKey: text, reason: text })), revision: hash
});

const HumanDirectionApprovalSchema = z.strictObject({
  schemaVersion: z.literal('1.0.0'), kind: z.literal('human-art-direction-approval'), clientScope: scope,
  revision: hash, l1Digest: hash, briefHash: hash, contentHash: hash,
  reviewer: text.max(120), approvedAt: z.iso.datetime(), method: z.literal('local-human-confirmation'), receiptHash: hash
});

const MechanismVariantProposalSchema = z.strictObject({ id: scope, hypothesis: text,
  values: z.record(z.string(), z.strictObject({ value: z.json(), unit: text })) });

const MechanismDirectionRefSchema = z.strictObject({
  schemaVersion: z.literal('1.0.0'), kind: z.literal('mechanism-art-direction'), clientScope: scope,
  revision: hash, sourceDigest: hash, digest: hash,
  path: z.string().regex(/^directions\/art-direction\.v1\.[a-f0-9]{64}\.json$/)
});

module.exports = { MechanismArtDirectionSchema, HumanDirectionApprovalSchema, MechanismVariantProposalSchema, MechanismDirectionRefSchema };
