'use strict';

const { z } = require('zod');

const text = z.string().regex(/\S/);
const record = z.record(z.string(), z.json());

// The wire payload is preserved, including adapter-specific fields not yet consumed by a renderer.
const MechanismReportSchema = z.object({
  schemaVersion: z.literal('1.0.0'),
  status: z.enum(['observed', 'partial']),
  capabilities: record,
  snapshots: z.array(record),
  inventory: z.array(record),
  changes: z.array(record),
  gaps: z.array(record)
}).catchall(z.json());

const CaptureSourceSchema = z.strictObject({
  id: z.enum(['ui-ux', 'kinetic']),
  report: MechanismReportSchema.optional(),
  runtimeObservations: record.optional(),
  captureGaps: z.array(record).optional()
}).refine(value => value.report !== undefined || value.runtimeObservations !== undefined || value.captureGaps !== undefined,
  'A capture source must retain its report or runtime evidence');

const MechanismCaptureSchema = z.strictObject({
  schemaVersion: z.literal('1.0.0'),
  captures: z.array(CaptureSourceSchema).min(1)
    .refine(values => new Set(values.map(value => value.id)).size === values.length, 'Duplicate capture source')
});

const DnaIrReferenceSchema = z.strictObject({
  schemaVersion: z.literal('1.0.0'),
  kind: z.literal('dna-ir'),
  dnaIrSchemaVersion: text,
  path: z.string().regex(/^l1\/dna-ir\.v[0-9]+\.[0-9]+\.[0-9]+(?:[-+][0-9A-Za-z.+-]+)?\.[a-f0-9]{64}\.json$/),
  digest: z.string().regex(/^sha256:[a-f0-9]{64}$/),
  byteLength: z.number().int().positive()
});

module.exports = { MechanismReportSchema, MechanismCaptureSchema, DnaIrReferenceSchema };
