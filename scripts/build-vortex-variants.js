#!/usr/bin/env node
/**
 * Compilador determinístico de variantes WebGL (v1..v5) + refresh do DNA-IR da referência.
 * Uso: node scripts/build-vortex-variants.js [--workspace <dir>]
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');

const { resolveWorkspacePaths } = require('../src/config/workspace');
const { compileAndWriteDnaIr } = require('../src/extractors/dna-ir-compiler');
const { compileAndWriteIngestionBrief } = require('../src/extractors/ingestion-brief');
const { materializeAllVariants } = require('../src/design/webgl-variant-genome');

const DEFAULT_WORKSPACE = 'C:\\Users\\wd\\Documents\\studio-dna-projects';

function refreshReferenceDnaIr(workspaceRoot, refSlug) {
  const refDir = path.join(workspaceRoot, 'copias', refSlug);
  const tokensPath = path.join(refDir, 'design-system', 'tokens.json');
  const uiUxPath = path.join(refDir, 'ui-ux', 'ui_ux_features.json');
  if (!fs.existsSync(uiUxPath)) return null;

  const tokens = fs.existsSync(tokensPath) ? JSON.parse(fs.readFileSync(tokensPath, 'utf8')) : {};
  const uiUxData = JSON.parse(fs.readFileSync(uiUxPath, 'utf8'));

  const out = compileAndWriteDnaIr(
    {
      specimen: refSlug,
      tokens,
      uiUxData,
      motionContract: uiUxData.motionContract || null,
      provenance: { sourceUrl: 'https://jesperlandberg.com/', refreshedBy: 'build-vortex-variants' }
    },
    path.join(refDir, 'dna-ir.json')
  );
  compileAndWriteIngestionBrief({ dnaIr: out.dnaIr }, path.join(refDir, 'INGESTION_BRIEF.md'));
  return out;
}

function main(argv = process.argv.slice(2)) {
  require('../src/quality/mechanism-readiness').denyLegacy('main');
  const wsIdx = argv.indexOf('--workspace');
  const workspaceDir = wsIdx >= 0 && argv[wsIdx + 1] ? argv[wsIdx + 1] : DEFAULT_WORKSPACE;
  const paths = resolveWorkspacePaths({ workspaceDir });
  const clientDir = path.join(paths.clientesDir, 'marcionilio-portfolio');
  const brandSpecPath = path.join(clientDir, 'brand-spec.json');
  const brandSpec = fs.existsSync(brandSpecPath)
    ? JSON.parse(fs.readFileSync(brandSpecPath, 'utf8').replace(/^\uFEFF/, ''))
    : {};

  const refreshed = refreshReferenceDnaIr(paths.workspaceRoot, 'jesperlandberg-com');
  const results = materializeAllVariants({
    variantsRootDir: path.join(clientDir, 'variants'),
    siteDir: path.join(clientDir, 'site'),
    assetPrefixFromVariantSite: './',
    brandSpec
  });

  console.log(JSON.stringify({
    status: 'ok',
    jesperWebglActive: refreshed ? refreshed.dnaIr.capabilities.webgl.active : null,
    jesperParams: refreshed ? refreshed.dnaIr.parameters.length : 0,
    variants: results.map((r) => ({ key: r.variantKey, id: r.variantId, specHash: r.specHash.slice(0, 12) }))
  }, null, 2));
}

if (require.main === module) main();

module.exports = { refreshReferenceDnaIr, main };
