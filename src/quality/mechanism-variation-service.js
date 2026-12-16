'use strict';
const { PlanRequestSchema, PlanRefSchema, EvaluationRefSchema } = require('../../icm/_core/mechanism-variation');
const variation = require('../design/mechanism-variation');
const evaluation = require('./mechanism-variation-evaluation');

function createVariationService({ dataDir }) {
  const parse = (schema, input) => {
    const parsed = schema.safeParse(input);
    if (!parsed.success) throw new Error('VARIATION_INVALID_REQUEST');
    return { ...parsed.data, dataDir };
  };
  return {
    plan: input => variation.planVariation(parse(PlanRequestSchema, input)),
    generate: input => variation.generatePlannedVariation(parse(PlanRefSchema, input)),
    evaluate: input => evaluation.evaluateVariation(parse(PlanRefSchema, input)),
    status: input => evaluation.evaluationStatus(parse(EvaluationRefSchema, input))
  };
}
module.exports = { createVariationService };
