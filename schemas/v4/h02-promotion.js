'use strict';

const { z } = require('zod');

const digest = z.string().regex(/^[a-f0-9]{64}$/);
const slug = z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const build = z.strictObject({
  clientScope: slug,
  workspaceId: z.uuid(),
  buildSha256: digest,
  buildRecordSha256: digest
});
const reviewDecision = z.strictObject({
  decision: z.enum(['approved', 'rejected']),
  reviewer: z.string().trim().min(1).max(120),
  notes: z.string().trim().min(1).max(2000)
});
const links = build.pick({ buildSha256: true, buildRecordSha256: true });
const captureLink = links.extend({ captureRecordSha256: digest });
const captureValue = links.extend({
  frames: z.array(z.strictObject({
    id: z.enum(['desktop', 'mobile']),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    visualOrder: z.array(z.string().max(100)).max(50).optional(),
    sha256: digest,
    pngBase64: z.base64().min(1).max(16 * 1024 * 1024)
  })).length(2)
});
const reviewValue = captureLink.extend(reviewDecision.shape);
const promotionValue = captureLink.extend({
  reviewRecordSha256: digest,
  sectionId: slug,
  status: z.literal('verified'),
  hierarchyGateSha256: digest
});

module.exports = {
  build,
  captureValue,
  reviewValue,
  promotionValue,
  review: build.extend({ captureRecordSha256: digest, ...reviewDecision.shape }),
  promote: build.extend({ captureRecordSha256: digest.optional(), reviewRecordSha256: digest.optional() })
};
