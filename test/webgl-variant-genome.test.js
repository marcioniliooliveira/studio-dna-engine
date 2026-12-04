'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const { validateDnaIr, validateReferenceGenome } = require('../icm/_core/contracts');
const { MAX_BRIEF_BYTES, utf8ByteLength } = require('../src/extractors/ingestion-brief');
const {
  INGESTED_PARAM_BOUNDS,
  LOCKED_CLIENT_P0,
  VARIANT_PRESETS,
  validateVariantConfig,
  compileVariantGenomeBundle,
  materializeAllVariants
} = require('../src/design/webgl-variant-genome');

test('webgl-variant-genome: defines exactly 5 reference-grounded variants within ingested bounds', () => {
  const keys = Object.keys(VARIANT_PRESETS);
  assert.deepStrictEqual(keys, ['v1', 'v2', 'v3', 'v4', 'v5']);

  for (const key of keys) {
    const preset = VARIANT_PRESETS[key];
    const genomeCheck = validateReferenceGenome(preset.referenceGenome);
    assert.deepStrictEqual(genomeCheck, { valid: true }, `Invalid referenceGenome on ${key}`);

    const cfgCheck = validateVariantConfig(preset.config);
    assert.equal(cfgCheck.valid, true, `Preset ${key} failed schema validation: ${cfgCheck.error}`);

    // Every tunable numeric dial must stay inside empirically ingested bounds
    for (const [param, bounds] of Object.entries(INGESTED_PARAM_BOUNDS)) {
      if (typeof preset.config[param] === 'number') {
        assert.ok(
          preset.config[param] >= bounds.min && preset.config[param] <= bounds.max,
          `${key}.${param}=${preset.config[param]} outside ingested [${bounds.min}, ${bounds.max}]`
        );
      }
    }
  }
});

test('webgl-variant-genome: fail-closed rejects freehand out-of-bounds params and P0 overrides', () => {
  const base = { ...VARIANT_PRESETS.v2.config };

  // Hallucinated excessive bend/gloss outside ingested Jesper/Vortex bounds
  const badRange = validateVariantConfig({ ...base, restBend: 1.95 });
  assert.equal(badRange.valid, false);

  const badGloss = validateVariantConfig({ ...base, gloss: 180 });
  assert.equal(badGloss.valid, false);

  // Silent P0 font override forbidden
  const badFont = validateVariantConfig({
    ...base,
    lockedDisplayFont: 'Inter, sans-serif'
  });
  assert.equal(badFont.valid, false);

  // Unknown architecture outside reference genomes forbidden
  const badArch = validateVariantConfig({
    ...base,
    stageGeometry: 'particle-explosion'
  });
  assert.equal(badArch.valid, false);
});

test('webgl-variant-genome: compiles deterministic DNA-IR, <=2KB INGESTION_BRIEF, genome.json and isolated site/v1..v5', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vortex-variants-test-'));
  try {
    const siteTemplateHtml = `<!DOCTYPE html><html lang="pt-BR"><head><title>Test</title><script>window.__VORTEX_CONFIG__ = {"paletteId":"editorial"};</script></head><body><div id="vortex-root"></div></body></html>`;
    const written = materializeAllVariants({
      variantsRootDir: path.join(tmpRoot, 'variants'),
      siteDir: null,
      templateHtmlContent: siteTemplateHtml,
      assetPrefixFromVariantSite: '../../../site/',
      brandSpec: {
        clientSlug: 'marcionilio-portfolio',
        brandName: 'Marcionilio F.S.J de Oliveira',
        theme: { bgSurface: '#FAF9F6', bgDark: '#1F1D1B' },
        typography: {
          vortexDisplay: LOCKED_CLIENT_P0.displayFont,
          vortexBody: LOCKED_CLIENT_P0.bodyFont,
          vortexAccent: LOCKED_CLIENT_P0.accentFont
        }
      }
    });

    assert.equal(written.length, 5);
    for (const item of written) {
      assert.ok(fs.existsSync(item.genomePath));
      assert.ok(fs.existsSync(item.dnaIrPath));
      assert.ok(fs.existsSync(item.briefPath));
      assert.ok(fs.existsSync(item.variantConfigPath));
      assert.ok(fs.existsSync(item.siteHtmlPath));

      const ir = JSON.parse(fs.readFileSync(item.dnaIrPath, 'utf8'));
      assert.deepStrictEqual(validateDnaIr(ir), { valid: true });
      assert.equal(ir.capabilities.webgl.active, true);

      const brief = fs.readFileSync(item.briefPath, 'utf8');
      assert.ok(utf8ByteLength(brief) <= MAX_BRIEF_BYTES);

      const html = fs.readFileSync(item.siteHtmlPath, 'utf8');
      assert.match(html, /window\.__VORTEX_CONFIG__/);
      assert.ok(html.includes(item.specHash));
    }

    // Determinism check: compiling again yields identical specHash for each variant
    const b1 = compileVariantGenomeBundle('v3');
    const b2 = compileVariantGenomeBundle('v3');
    assert.equal(b1.specHash, b2.specHash);
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('build-vortex-variants: accepts a UTF-8 BOM in the client brand spec', (t) => {
  const workspaceDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vortex-cli-test-'));
  t.after(() => fs.rmSync(workspaceDir, { recursive: true, force: true }));
  const clientDir = path.join(workspaceDir, 'clientes', 'marcionilio-portfolio');
  const siteDir = path.join(clientDir, 'site');
  fs.mkdirSync(siteDir, { recursive: true });
  fs.writeFileSync(path.join(clientDir, 'brand-spec.json'), '\uFEFF{}', 'utf8');
  fs.writeFileSync(path.join(siteDir, 'index.html'), '<!doctype html><script>window.__VORTEX_CONFIG__ = {};</script>');

  const cliPath = path.join(__dirname, '..', 'scripts', 'build-vortex-variants.js');
  const output = execFileSync(process.execPath, [cliPath, '--workspace', workspaceDir], { encoding: 'utf8' });
  assert.equal(JSON.parse(output).variants.length, 5);
});
