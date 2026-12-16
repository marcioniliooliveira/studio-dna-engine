'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { buildElyseCompositions } = require('../../scripts/build-elyse-compositions');
const { writeJsonAtomicSync } = require('../persistence/hybrid-repository');
const { loadContract, readApproval, ELYSE_SLUG } = require('../design/reference-art-direction');
const { sha256Canonical } = require('../intake/intake-shield');

const BASELINE_BUILD = '642d2ddfda9ca092d9007277ff79f678e430b883033707bf51bca903b0ab95da';
const CLIENT = 'elyse-pilot';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

class ComparisonError extends Error {
  constructor(message, statusCode = 409) {
    super(message);
    this.statusCode = statusCode;
  }
}

function createElyseComparison({ workspaceRoot, baselineBuildId = BASELINE_BUILD,
  clientesDir = path.join(workspaceRoot, 'clientes'), vaultDir = path.join(workspaceRoot, 'design-vault'),
  dataDir = path.join(workspaceRoot, 'data') }) {
  const clientDir = path.join(clientesDir, CLIENT);
  const variantsDir = path.join(clientDir, 'variants');
  const journal = path.join(dataDir, 'workbench', `${CLIENT}.json`);
  const initial = () => ({ version: 0, activeRevision: 0, revisions: [
    { id: 0, parent: null, buildId: baselineBuildId, mobileGutters: {}, edit: null }
  ], selection: null, lastAction: null });

  function read() {
    try { return JSON.parse(fs.readFileSync(journal, 'utf8')); } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      return initial();
    }
  }

  function manifest(buildId) {
    if (!/^[a-f0-9]{64}$/.test(buildId)) throw new ComparisonError('COMPARISON_BUILD_INVALID', 404);
    const file = path.join(variantsDir, buildId.slice(0, 16), 'build-manifest.json');
    const { buildId: recorded, ...contents } = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (recorded !== buildId || sha256Canonical(contents) !== buildId || contents.clientScope !== CLIENT) {
      throw new ComparisonError('COMPARISON_MANIFEST_MISMATCH');
    }
    return { buildId, ...contents };
  }

  function describe(state) {
    const builds = {};
    for (const { buildId } of state.revisions) builds[buildId] ??= manifest(buildId);
    const revision = state.revisions[state.activeRevision];
    const contract = loadContract(path.join(vaultDir, ELYSE_SLUG, 'art-direction.json'));
    return { ...state, builds, activeBuild: builds[revision.buildId], adjustment: contract.p1.mobileGutterPx };
  }

  function transact(expectedVersion, update) {
    fs.mkdirSync(path.dirname(journal), { recursive: true });
    const lockPath = `${journal}.lock`;
    let lock;
    try { lock = fs.openSync(lockPath, 'wx'); } catch (error) {
      if (error.code === 'EEXIST') throw new ComparisonError('COMPARISON_BUSY');
      throw error;
    }
    try {
      const state = read();
      if (state.version !== expectedVersion) throw new ComparisonError('COMPARISON_STALE');
      const previous = describe(state);
      const contract = loadContract(path.join(vaultDir, ELYSE_SLUG, 'art-direction.json'));
      if (contract.contractHash !== previous.activeBuild.artDirectionHash ||
          !readApproval({ dataDir, contract, clientScope: CLIENT })) throw new ComparisonError('ART_DIRECTION_APPROVAL_REQUIRED');
      update(state, previous);
      state.version++;
      const result = describe(state);
      writeJsonAtomicSync(journal, state);
      return result;
    } finally {
      fs.closeSync(lock);
      fs.unlinkSync(lockPath);
    }
  }

  function change({ version, variantId, value }) {
  require('../quality/mechanism-readiness').denyLegacy('change');
    return transact(version, (state, previous) => {
      const variant = previous.activeBuild.variants.find(item => item.id === variantId);
      const { min, max } = previous.adjustment;
      if (!variant || !Number.isInteger(value) || value < min || value > max) {
        throw new ComparisonError('COMPARISON_P1_OUT_OF_RANGE', 422);
      }
      const from = variant.variation.mobileGutterPx;
      if (value === from) throw new ComparisonError('COMPARISON_VALUE_UNCHANGED', 422);
      const parent = state.revisions[state.activeRevision];
      const mobileGutters = { ...parent.mobileGutters, [variantId]: value };
      const build = buildElyseCompositions(workspaceRoot, { mobileGutters, clientesDir, vaultDir, dataDir });
      if (build.briefHash !== previous.activeBuild.briefHash || build.artDirectionHash !== previous.activeBuild.artDirectionHash) {
        throw new ComparisonError('COMPARISON_INPUTS_CHANGED');
      }
      for (const before of previous.activeBuild.variants) {
        const after = build.variants.find(item => item.id === before.id);
        if (!after || (before.id !== variantId && sha256Canonical(before) !== sha256Canonical(after)) ||
            (before.id === variantId && (after.variation.mobileGutterPx !== value ||
              Object.keys(before.files).some(file => file !== 'style.css' && before.files[file] !== after.files[file])))) {
          throw new ComparisonError('COMPARISON_UNEXPECTED_ARTIFACT_CHANGE');
        }
      }
      const id = state.revisions.length;
      const edit = { variantId, parameter: 'mobileGutterPx', from, to: value };
      state.revisions.push({ id, parent: parent.id, buildId: build.buildId, mobileGutters, edit });
      state.activeRevision = id;
      state.selection = null;
      state.lastAction = { type: 'recompile', from: parent.buildId, to: build.buildId };
    });
  }

  function rollback({ version }) {
  require('../quality/mechanism-readiness').denyLegacy('rollback');
    return transact(version, state => {
      const current = state.revisions[state.activeRevision];
      if (current.parent === null) throw new ComparisonError('COMPARISON_NO_ROLLBACK');
      state.activeRevision = current.parent;
      state.selection = null;
      state.lastAction = { type: 'rollback', from: current.buildId, to: state.revisions[current.parent].buildId };
    });
  }

  function choose({ version, variantId, reviewer }) {
  require('../quality/mechanism-readiness').denyLegacy('choose');
    return transact(version, (state, previous) => {
      if (!previous.activeBuild.variants.some(item => item.id === variantId) ||
          typeof reviewer !== 'string' || !reviewer.trim() || reviewer.trim().length > 120) {
        throw new ComparisonError('COMPARISON_HUMAN_REVIEW_REQUIRED', 422);
      }
      state.selection = { variantId, buildId: previous.activeBuild.buildId, reviewer: reviewer.trim(), approvedAt: new Date().toISOString() };
      state.lastAction = { type: 'selection', variantId, buildId: previous.activeBuild.buildId };
    });
  }

  function readFile(buildId, variantId, file) {
    if (!read().revisions.some(item => item.buildId === buildId)) throw new ComparisonError('COMPARISON_ARTIFACT_NOT_FOUND', 404);
    const variant = manifest(buildId).variants.find(item => item.id === variantId);
    if (!variant || !Object.hasOwn(variant.files, file) || !/^(?:assets\/)?[a-z0-9-]+\.[a-z0-9]+$/.test(file)) {
      throw new ComparisonError('COMPARISON_ARTIFACT_NOT_FOUND', 404);
    }
    const bytes = fs.readFileSync(path.join(variantsDir, buildId.slice(0, 16), variantId, file));
    if (sha256(bytes) !== variant.files[file]) throw new ComparisonError('COMPARISON_ARTIFACT_HASH_MISMATCH');
    return bytes;
  }

  return { view: () => describe(read()), change, rollback, choose, readFile };
}

module.exports = { createElyseComparison, ComparisonError };
