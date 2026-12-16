'use strict';
const { z } = require('zod');
const readiness = require('./mechanism-readiness');
const scope = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const hash = z.string().regex(/^sha256:[a-f0-9]{64}$/);
const StatusRequest = z.object({ clientScope: scope }).strict();
const ArtifactRequest = z.object({ clientScope: scope, readinessId: hash, proposalHash: hash }).strict();
const VariantRequest = z.object({ clientScope: scope, readinessId: hash, variationPlanId: hash.optional(),
  proposal: z.object({ id: z.string().min(1), hypothesis: z.string().min(1),
    values: z.record(z.string(), z.unknown()) }).strict() }).strict();

// Only trusted host configuration chooses the store. Network payloads carry identities, never paths or approvals.
function createG9Service({ dataDir }) {
  function parse(schema, request) {
    const result = schema.safeParse(request);
    if (!result.success) throw new Error('G9_INVALID_REQUEST');
    return { ...result.data, dataDir };
  }
  return {
    status: request => readiness.status(parse(StatusRequest, request)),
    generate: request => {
      try { return readiness.generateVariant(parse(VariantRequest, request)); }
      catch (error) { if (error.message.startsWith('G9_')) throw error; throw new Error(`G9_DEPENDENCY_OR_PROPOSAL_INVALID:${error.message}`); }
    },
    artifact: request => readiness.readVariant(parse(ArtifactRequest, request)).artifact
  };
}
module.exports = { createG9Service, StatusRequest, VariantRequest };
