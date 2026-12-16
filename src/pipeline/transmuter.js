'use strict';

// Preserve the projection API for reading legacy composition metadata only.
const crypto = require('node:crypto');
const { denyLegacy } = require('../quality/mechanism-readiness');

function computeHash(content) {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

/**
 * Monta a especificação intermediária de composição.
 */
function createCompositionSpec({
  refSlug,
  brandSpec = {},
  contentSlots = {},
  options = {}
}) {
  return {
    version: '2.0.0',
    createdAt: new Date().toISOString(),
    refSlug,
    brandName: brandSpec.brandName || 'Client Brand',
    theme: brandSpec.theme || {},
    meta: brandSpec.meta || {},
    seo: brandSpec.seo || {},
    client: brandSpec.client || {},
    colors: brandSpec.colors || {},
    copyOverrides: brandSpec.copyOverrides || {},
    slots: contentSlots.slots || contentSlots,
    options: {
      enforceBudget: options.enforceBudget ?? true,
      enforceAntiSlop: options.enforceAntiSlop ?? true,
      tolerance: options.tolerance ?? 0.15,
      injectSeo: options.injectSeo === true
    }
  };
}

function runDeterministicTransmutation() { denyLegacy('runDeterministicTransmutation'); }
async function transmuteClient() { denyLegacy('transmuteClient'); }

if (require.main === module) {
  console.error('G9_MECHANISM_MIGRATION_REQUIRED:transmuteClient');
  process.exitCode = 1;
}

module.exports = { createCompositionSpec, runDeterministicTransmutation, transmuteClient, computeHash };
