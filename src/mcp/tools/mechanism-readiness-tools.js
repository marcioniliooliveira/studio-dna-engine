'use strict';
const { createG9Service, StatusRequest, VariantRequest } = require('../../quality/g9-service');
const { resolveWorkspacePaths } = require('../../config/workspace');
const { createVariationService } = require('../../quality/mechanism-variation-service');
const { PlanRequestSchema, PlanRefSchema, EvaluationRefSchema } = require('../../../icm/_core/mechanism-variation');
function registerMechanismReadinessTools(server, options = {}) {
  const service = createG9Service(resolveWorkspacePaths(options));
  const variations = createVariationService(resolveWorkspacePaths(options));
  const handler = (operation, api = service) => async request => {
    try { return { content: [{ type: 'text', text: JSON.stringify(await api[operation](request)) }] }; }
    catch (error) { return { isError: true, content: [{ type: 'text', text: error.message }] }; }
  };
  server.tool('get_mechanism_readiness', 'Rechecks current G9, approved direction, verified base and immutable dependencies.', StatusRequest.shape, handler('status'));
  server.tool('generate_mechanism_variant', 'Generates an explicit P1 proposal from a current G9 base. Selection remains pending human review.', VariantRequest.shape, handler('generate'));
  server.tool('plan_mechanism_variation', 'Admits explicit operators, dependencies and an approved hypothesis against current G9. No human approval is created.', PlanRequestSchema.shape, handler('plan', variations));
  server.tool('generate_planned_variation', 'Compiles an immutable operator plan with P0/P1 enforcement. Perceptual review and selection remain pending.', PlanRefSchema.shape, handler('generate', variations));
  server.tool('evaluate_mechanism_variation', 'Measures an existing planned variant in Chromium headless and compares approved hypothesis criteria and review frames with the verified base.', PlanRefSchema.shape, handler('evaluate', variations));
  server.tool('get_variation_evaluation', 'Revalidates G9, signed G10 evidence and the separate local human review status.', EvaluationRefSchema.shape, handler('status', variations));
}
module.exports = { registerMechanismReadinessTools };
