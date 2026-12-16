'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { loadContract, readApproval, ELYSE_SLUG } = require('../src/design/reference-art-direction');
const { buildOrthogonalVariantSpecs } = require('../src/design/variant-operators');
const { compileEditorialVariant } = require('../src/compiler/editorial-composition');
const { createEditorialRecovery } = require('../src/compiler/editorial-recovery');
const { sha256Canonical } = require('../src/intake/intake-shield');

const root = path.resolve(__dirname, '..');
const clientScope = 'elyse-pilot';
const selectedLayouts = new Set(['TEXT_FIRST_SPLIT', 'MEDIA_FIRST_SPLIT']);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

function buildElyseCompositions(workspaceRoot = root, {
  mobileGutters = {}, clientesDir = path.join(workspaceRoot, 'clientes'),
  vaultDir = path.join(workspaceRoot, 'design-vault'), dataDir = path.join(workspaceRoot, 'data'), recoveryDna
} = {}) {
  require('../src/quality/mechanism-readiness').denyLegacy('buildElyseCompositions');
  const clientDir = path.join(clientesDir, clientScope);
  const contract = loadContract(path.join(vaultDir, ELYSE_SLUG, 'art-direction.json'));
  const receipt = readApproval({ dataDir, contract, clientScope });
  if (!receipt) throw new Error('ART_DIRECTION_APPROVAL_REQUIRED');

  const brief = JSON.parse(fs.readFileSync(path.join(clientDir, 'briefing.json'), 'utf8'));
  const briefHash = sha256Canonical(brief);
  const specs = buildOrthogonalVariantSpecs({ clientScope, sectionId: 'page', review: { contract, receipt } })
    .filter(spec => selectedLayouts.has(spec.operator.layoutDirective));
  if (specs.length !== selectedLayouts.size) throw new Error('EDITORIAL_VARIANTS_MISSING');
  for (const [id, value] of Object.entries(mobileGutters)) {
    const index = specs.findIndex(spec => spec.operator.id === id);
    if (index === -1 || !Number.isInteger(value)) throw new Error('EDITORIAL_P1_INVALID_OVERRIDE');
    const { specHash, ...spec } = specs[index];
    spec.variation = { ...spec.variation, mobileGutterPx: value };
    specs[index] = { ...spec, specHash: sha256Canonical(spec) };
  }
  const script = fs.readFileSync(path.join(root, 'src/compiler/editorial-dialog.js'));
  const recoveryContent = recoveryDna && JSON.parse(fs.readFileSync(path.join(clientDir, 'inputs', 'composition-recovery.json'), 'utf8'));
  const recovery = recoveryDna && createEditorialRecovery(recoveryDna, contract, recoveryContent);
  const recoveryScript = recovery && fs.readFileSync(path.join(root, 'src/compiler/editorial-recovery-browser.js'));
  const output = new Map();
  const variants = specs.map(spec => {
    const page = compileEditorialVariant({ brief, spec, recovery, recoveryContent });
    const files = {
      'index.html': Buffer.from(page.html), 'style.css': Buffer.from(page.css), 'dialog.js': script
    };
    if (recoveryScript) files['recovery.js'] = recoveryScript;
    for (const name of [...new Set([...page.mediaFiles, 'bricolage.woff2', 'bricolage-OFL.txt'])]) {
      files[`assets/${name}`] = fs.readFileSync(path.join(clientDir, 'inputs', 'assets', name));
    }
    for (const [file, content] of Object.entries(files)) output.set(`${page.layout}/${file}`, content);
    return { id: page.layout, entry: `${page.layout}/index.html`, directive: spec.operator.layoutDirective,
      variation: spec.variation, specHash: spec.specHash,
      files: Object.fromEntries(Object.entries(files).map(([file, content]) => [file, hash(content)])) };
  });
  const manifest = { schemaVersion: 1, clientScope, artDirectionHash: contract.contractHash, briefHash, variants,
    ...(recovery ? { recovery } : {}) };
  const buildId = sha256Canonical(manifest);
  const outputDir = path.join(clientDir, 'variants', buildId.slice(0, 16));
  output.set('build-manifest.json', Buffer.from(`${JSON.stringify({ buildId, ...manifest }, null, 2)}\n`));

  for (const [file, bytes] of output) {
    const destination = path.join(outputDir, file);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    try {
      fs.writeFileSync(destination, bytes, { flag: 'wx' });
    } catch (error) {
      if (error.code !== 'EEXIST' || !fs.readFileSync(destination).equals(bytes)) throw error;
    }
  }
  return { outputDir, buildId, ...manifest };
}

if (require.main === module) {
  try {
    const [flag, evidence, ...extra] = process.argv.slice(2);
    if (flag && (flag !== '--recovery-dna' || !evidence || extra.length)) {
      throw new Error('Use: node scripts/build-elyse-compositions.js [--recovery-dna <recovery-dna-ir.json>]');
    }
    const recoveryDna = evidence && JSON.parse(fs.readFileSync(evidence, 'utf8'));
    const result = buildElyseCompositions(root, { recoveryDna });
    console.log(JSON.stringify({ outputDir: result.outputDir, buildId: result.buildId,
      variants: result.variants.map(variant => variant.entry) }, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { buildElyseCompositions };
