'use strict';

// Evaluation sidecars only. DNA-IR, mechanism contracts and human receipts retain their schemas.
const { z } = require('zod');
const text = z.string().min(1);
const id = z.string().regex(/^[a-zA-Z][a-zA-Z0-9_-]*$/);
const hash = z.string().regex(/^sha256:[a-f0-9]{64}$/);
const json = z.json();
const record = z.record(text, json);
const styles = z.record(z.string().regex(/^(--)?[a-z][a-z0-9-]*$/), z.union([z.string(), z.number()]));
const pseudo = z.enum(['::before', '::after']);
const status = z.enum(['pass', 'fail', 'insufficient-evidence', 'unsupported', 'not-evaluated', 'not-applicable']);
const gate = z.enum(['G4', 'G5', 'G6', 'G7', 'G8']);
const FileSchema = z.strictObject({ path: text, digest: hash, bytes: z.number().int().nonnegative() });
const AuthoritySchema = z.strictObject({ clientScope: text, revision: hash, receiptHash: hash, proposalHash: hash, source: record });
const BindingSchema = z.strictObject({ rule: text, target: text,
  consumer: z.enum(['style', 'attribute', 'structure', 'order', 'time', 'scroll', 'states']),
  property: text.optional(), valuePointer: z.string().default(''), pseudo: pseudo.optional(),
  scroller: text.optional() });
const BaseProgramSchema = z.strictObject({ schemaVersion: z.literal('1.0.0'),
  nodes: z.array(z.strictObject({ id, tag: z.enum(['main', 'section', 'div', 'span', 'h1', 'h2', 'h3', 'p', 'button', 'a', 'img', 'figure', 'figcaption', 'nav', 'header', 'footer']),
    parent: id.nullable(), attributes: z.record(text, z.string()).default({}), style: styles.default({}),
    pseudos: z.partialRecord(pseudo, styles).default({}), slot: text.optional(),
    responsive: z.array(z.strictObject({ maxWidth: z.number().positive(), style: styles })).default([]) })).min(1),
  bindings: z.array(BindingSchema),
  resources: z.array(z.strictObject({ path: text, source: text, digest: hash, kind: z.enum(['font', 'image']) })).default([]),
  fonts: z.array(z.strictObject({ family: text, resource: text, weight: text.default('400'), style: text.default('normal') })).default([])
});
const ActionSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('scroll'), target: text, x: z.number().default(0), y: z.number().default(0) }),
  z.strictObject({ type: z.literal('click'), target: text }),
  z.strictObject({ type: z.literal('key'), key: text }),
  z.strictObject({ type: z.literal('focus'), target: text }),
  z.strictObject({ type: z.literal('seek'), timeMs: z.number().nonnegative() }),
  z.strictObject({ type: z.literal('resize'), width: z.number().int().positive(), height: z.number().int().positive() })
]);
const ProbeSchema = z.strictObject({ id, rule: text, target: text,
  kind: z.enum(['style', 'rect', 'attribute', 'text', 'count', 'children', 'relation', 'font', 'lines', 'animation-count', 'animation-frames', 'focus', 'scroll', 'visible', 'contrast', 'resource']),
  property: text.optional(), pseudo: pseudo.optional(), related: text.optional(), unit: text,
  basis: z.strictObject({ target: text, dimension: z.enum(['width', 'height']) }).optional(),
  samples: z.array(z.strictObject({ scenarioId: text, stepId: text, expectedPointer: z.string() })).min(1)
});
const VerificationDescriptorSchema = z.strictObject({ schemaVersion: z.literal('1.0.0'),
  scenarios: z.array(z.strictObject({ id: text, steps: z.array(z.strictObject({ id, actions: z.array(ActionSchema) })).min(1) })).min(1),
  probes: z.array(ProbeSchema).min(1)
});
const ObligationSchema = z.strictObject({ id: text, rule: text, mechanismId: text, checkId: text, parameterId: text.nullable(),
  sourcePointer: text, origin: record, gate, comparator: text, tolerance: z.number().nonnegative(), unit: text,
  scenarioId: text, expected: json, targetIds: z.array(text), driver: record.nullable(), status });
const GapSchema = z.strictObject({ gate, code: text, detail: text, status });
const VerificationPlanSchema = z.strictObject({ schemaVersion: z.literal('1.0.0'), kind: z.literal('mechanism-verification-plan'),
  purpose: z.literal('base-recovery'), authority: AuthoritySchema, scenarios: z.array(record),
  obligations: z.array(ObligationSchema), exclusions: z.array(record), descriptor: VerificationDescriptorSchema.nullable(),
  gaps: z.array(GapSchema), digest: hash });
const ConsumptionSchema = z.strictObject({ schemaVersion: z.literal('1.0.0'), kind: z.literal('mechanism-consumption'),
  planDigest: hash, entries: z.array(z.strictObject({ rule: text, sourcePointer: text, consumer: text, consumerVersion: text,
    target: text, pseudo: pseudo.nullable(), scenarioIds: z.array(text), valueDigest: hash })) });
const ArtifactManifestSchema = z.strictObject({ schemaVersion: z.literal('1.0.0'), kind: z.literal('mechanism-artifact'),
  authority: AuthoritySchema, planDigest: hash, entry: text, compiler: text, compilerDigest: hash, files: z.array(FileSchema).min(1), digest: hash });
const ResultSchema = z.strictObject({ gate, id: text, rule: text.nullable(), scenarioId: text.nullable(), stepId: text.nullable(),
  status, expected: json, actual: json, error: z.number().nullable(), tolerance: z.number().nonnegative(), unit: text,
  target: text.nullable(), pseudo: pseudo.nullable(), detail: text, evidence: text, likelyLossStage: text.nullable() });
const ObservationSchema = z.strictObject({ schemaVersion: z.literal('1.0.0'), kind: z.literal('mechanism-observations'),
  artifactDigest: hash.nullable(), planDigest: hash, environment: record, rows: z.array(record) });
const FidelityReportSchema = z.strictObject({ schemaVersion: z.literal('1.0.0'), kind: z.literal('mechanism-fidelity'),
  authority: AuthoritySchema, artifactDigest: hash.nullable(), planDigest: hash, observationsDigest: hash,
  status, environment: record, results: z.array(ResultSchema), gates: z.record(gate, status),
  coverage: record, limitations: z.array(text), digest: hash });

module.exports = { BaseProgramSchema, VerificationDescriptorSchema, VerificationPlanSchema, ConsumptionSchema,
  ArtifactManifestSchema, ObservationSchema, FidelityReportSchema };
