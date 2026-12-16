'use strict';
const { z } = require('zod');
const text = z.string().trim().min(1), id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const hash = z.string().regex(/^sha256:[a-f0-9]{64}$/);
const sample = z.strictObject({ scenarioId: text, stepId: text });
const criterion = { id, probeId: text, samples: z.array(sample).min(1) };
const ValueCriterionSchema = z.union([
  z.strictObject({ ...criterion, comparison: z.enum(['increase', 'decrease']), threshold: z.number().positive() }),
  z.strictObject({ ...criterion, comparison: z.literal('target'), target: z.json() })
]);
const VariationPolicySchema = z.strictObject({ schemaVersion: z.literal('1.0.0'),
  operators: z.array(z.strictObject({ id, kind: z.enum(['style-value', 'style-scale', 'behavior-profile', 'structure-profile']), rule: text })).min(1).max(64),
  constraints: z.array(z.strictObject({ id, kind: z.literal('ratio'), numerator: text, denominator: text,
    min: z.number().finite(), max: z.number().finite() }).refine(value => value.min <= value.max)).max(64),
  reviewFrames: z.array(z.strictObject({ id, scenarioId: text, stepId: text })).min(1).max(24),
  hypotheses: z.array(z.strictObject({ id, intent: text, expectedGain: text, risk: text, operatorIds: z.array(id).min(1),
    criteria: z.array(ValueCriterionSchema).min(1).max(32),
    perceptualCriteria: z.array(z.strictObject({ id, question: text, frameIds: z.array(id).min(1) })).min(1).max(16)
  })).min(1).max(32)
});
const VariationIntentSchema = z.strictObject({ id, hypothesisId: id,
  operations: z.array(z.union([
    z.strictObject({ operatorId: id, value: z.json() }), z.strictObject({ operatorId: id, factor: z.number().finite().positive() }),
    z.strictObject({ operatorId: id, choiceIndex: z.number().int().nonnegative() })
  ])).min(1).max(32),
  dependencies: z.array(z.strictObject({ rule: text, decision: z.literal('preserve'), reason: text })).max(128)
});
const ScopeSchema = z.strictObject({ clientScope: id, readinessId: hash });
const PlanRequestSchema = ScopeSchema.extend(VariationIntentSchema.shape);
const PlanRefSchema = ScopeSchema.extend({ planId: hash });
const EvaluationRefSchema = ScopeSchema.extend({ evaluationId: hash });
const PerceptualReviewSchema = EvaluationRefSchema.extend({ confirmedEvaluationId: hash, reviewer: text.max(120),
  answers: z.array(z.strictObject({ criterionId: id, verdict: z.enum(['accept', 'reject']), rationale: text, frameIds: z.array(id).min(1) })).min(1) });
module.exports = { VariationPolicySchema, VariationIntentSchema, PlanRequestSchema, PlanRefSchema, EvaluationRefSchema, PerceptualReviewSchema };
