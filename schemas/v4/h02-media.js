'use strict';

const { z } = require('zod');

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_BUILD_MEDIA_BYTES = 8 * 1024 * 1024;
const sha256 = z.string().regex(/^[a-f0-9]{64}$/);
const metadata = z.strictObject({
  sha256,
  mimeType: z.enum(['image/png', 'image/jpeg', 'image/webp']),
  byteLength: z.number().int().positive().max(MAX_IMAGE_BYTES)
});
const frozenMediaManifest = z.array(metadata.extend({ recordSha256: sha256 })).max(50);
const frozenMediaRecord = metadata.extend({ base64: z.base64().max(4 * Math.ceil(MAX_IMAGE_BYTES / 3)) });

module.exports = { MAX_IMAGE_BYTES, MAX_BUILD_MEDIA_BYTES, frozenMediaManifest, frozenMediaRecord };
