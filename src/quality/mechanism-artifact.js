'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { canonicalize, hashCanonical } = require('../shared/canonical-json');
const { safePath, hashBytes } = require('../pipeline/mechanism-base-compiler');
const { ArtifactManifestSchema, VerificationPlanSchema, ConsumptionSchema } = require('../../icm/_core/mechanism-fidelity');

function immutableWrite(filename, bytes) {
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  try { fs.writeFileSync(filename, bytes, { flag: 'wx' }); }
  catch (error) {
    if (error.code !== 'EEXIST') throw error;
    if (!fs.readFileSync(filename).equals(Buffer.from(bytes))) throw new Error(`FIDELITY_IMMUTABLE_ARTIFACT_EXISTS:${filename}`);
  }
}

function writeMechanismArtifact(result, outputPath) {
  require('./mechanism-readiness').assertArtifactWrite(result);
  const root = path.dirname(outputPath), entry = path.basename(outputPath);
  if (entry !== 'index.html') throw new Error('BASE_ENTRY_MUST_BE_INDEX_HTML');
  const files = { ...result.baseFiles, [entry]: Buffer.from(result.html),
    'index.html.inputs.json': Buffer.from(canonicalize(result.inputManifest)),
    'verification-plan.json': Buffer.from(canonicalize(result.verificationPlan)),
    'mechanism-consumption.json': Buffer.from(canonicalize(result.consumption)) };
  fs.mkdirSync(root, { recursive: true });
  // Preflight every path before writing any byte; a previous evaluated package is immutable.
  for (const [name, bytes] of [...Object.entries(files), ['artifact-manifest.json', null]]) {
    const filename = safePath(root, name);
    let parent = root;
    for (const part of name.split('/')) {
      parent = path.join(parent, part);
      if (fs.existsSync(parent) && fs.lstatSync(parent).isSymbolicLink()) throw new Error(`FIDELITY_ARTIFACT_SYMLINK:${name}`);
    }
    if (bytes && fs.existsSync(filename) && !fs.readFileSync(filename).equals(bytes)) throw new Error(`FIDELITY_IMMUTABLE_ARTIFACT_EXISTS:${name}`);
  }
  const payload = { schemaVersion: '1.0.0', kind: 'mechanism-artifact', authority: result.verificationPlan.authority,
    planDigest: result.verificationPlan.digest, entry, compiler: result.compilerIdentity.name, compilerDigest: result.compilerIdentity.digest,
    files: Object.entries(files).map(([name, bytes]) => ({ path: name, digest: hashBytes(bytes), bytes: bytes.length })).sort((a, b) => a.path.localeCompare(b.path)) };
  const manifest = ArtifactManifestSchema.parse({ ...payload, digest: hashCanonical(payload) });
  const artifactManifestPath = path.join(root, 'artifact-manifest.json');
  if (fs.existsSync(artifactManifestPath) && fs.readFileSync(artifactManifestPath, 'utf8') !== canonicalize(manifest)) throw new Error('FIDELITY_IMMUTABLE_MANIFEST_EXISTS');
  for (const [name, bytes] of Object.entries(files)) immutableWrite(safePath(root, name), bytes);
  immutableWrite(artifactManifestPath, canonicalize(manifest));
  return { ...result, outputPath, inputManifestPath: path.join(root, 'index.html.inputs.json'), artifactManifestPath, artifactManifest: manifest };
}

function loadMechanismArtifact(root) {
  const actualRoot = fs.realpathSync(root);
  const manifest = ArtifactManifestSchema.parse(JSON.parse(fs.readFileSync(path.join(actualRoot, 'artifact-manifest.json'), 'utf8')));
  const { digest, ...payload } = manifest;
  if (hashCanonical(payload) !== digest) throw new Error('FIDELITY_MANIFEST_DIGEST_MISMATCH');
  if (new Set(manifest.files.map(file => file.path)).size !== manifest.files.length) throw new Error('FIDELITY_DUPLICATE_ARTIFACT_FILE');
  for (const required of [manifest.entry, 'base.css', 'base.js', 'verification-plan.json', 'mechanism-consumption.json', 'index.html.inputs.json']) {
    if (!manifest.files.some(file => file.path === required)) throw new Error(`FIDELITY_REQUIRED_ARTIFACT_FILE:${required}`);
  }
  const files = new Map();
  for (const file of manifest.files) {
    const filename = safePath(actualRoot, file.path);
    const real = fs.realpathSync(filename), relative = path.relative(actualRoot, real);
    if (relative.startsWith('..') || path.isAbsolute(relative) || fs.lstatSync(filename).isSymbolicLink()) throw new Error('FIDELITY_ARTIFACT_PATH_OUTSIDE_ROOT');
    const bytes = fs.readFileSync(real);
    if (bytes.length !== file.bytes || hashBytes(bytes) !== file.digest) throw new Error(`FIDELITY_ARTIFACT_CHANGED:${file.path}`);
    files.set(file.path, bytes);
  }
  const plan = VerificationPlanSchema.parse(JSON.parse(files.get('verification-plan.json')));
  const consumption = ConsumptionSchema.parse(JSON.parse(files.get('mechanism-consumption.json')));
  const { digest: planDigest, ...planPayload } = plan;
  if (hashCanonical(planPayload) !== planDigest || manifest.planDigest !== planDigest || consumption.planDigest !== planDigest) throw new Error('FIDELITY_PLAN_DIGEST_MISMATCH');
  return { root: actualRoot, manifest, plan, consumption, files };
}

async function serveArtifact(artifact) {
  const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };
  const server = http.createServer((request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const filename = url.pathname.slice(1) || artifact.manifest.entry;
    const bytes = artifact.files.get(filename);
    if (!bytes || request.method !== 'GET') { response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'Content-Type': mime[path.extname(filename)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }); response.end(bytes);
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => new Promise(resolve => server.close(resolve)) };
}

module.exports = { writeMechanismArtifact, loadMechanismArtifact, serveArtifact, immutableWrite };
