'use strict';

const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { z } = require('zod');
const { validateDnaIr } = require('../../icm/_core/contracts');
const { computeDnaIrHash } = require('../extractors/dna-ir-compiler');
const { MAX_BRIEF_BYTES } = require('../extractors/ingestion-brief');
const { sha256Canonical } = require('../intake/intake-shield');

const ELYSE_SLUG = 'elyse-residence-dev-webflow-io';
const ELYSE_HOST = 'elyse-residence-dev.webflow.io';
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);
const hash = z.string().regex(/^[a-f0-9]{64}$/);
const range = z.strictObject({ min: z.number(), max: z.number(), unit: z.string().min(1),
  intent: z.string().min(1) }).refine(axis => axis.min < axis.max);
const contractSchema = z.strictObject({
  schemaVersion: z.literal('1.0.0'), referenceSlug: slug, thesis: z.string().min(1),
  evidence: z.strictObject({ dnaIrHash: hash, briefHash: hash, scenarioId: slug,
    sourceUrl: z.url({ protocol: /^https?$/ }).optional(),
    viewport: z.strictObject({ width: z.number().int().positive(), height: z.number().int().positive() }),
    capturedSteps: z.number().int().positive(), plannedSteps: z.number().int().positive(),
    unexercisedTargets: z.number().int().nonnegative(), totalTargets: z.number().int().nonnegative(),
    scrollCheckpointsPx: z.array(z.number()).min(2) }),
  p0: z.array(z.strictObject({ id: slug, rule: z.string().min(1), basis: z.enum(['dna-ir', 'brief-l0', 'art-direction']) })).min(1),
  p1: z.strictObject({ typeScaleRatio: range, whitespaceRatio: range, gridPrimaryShare: range,
    bodyMeasureCh: range, mobileGutterPx: range, mobileSectionGapPx: range, motionDurationScale: range }),
  contractHash: hash
});
const approvalSchema = z.strictObject({ referenceSlug: slug, clientScope: slug, contractHash: hash,
  reviewer: z.string().trim().min(1).max(120), approvedAt: z.iso.datetime() });

function validateContract(value) {
  const contract = contractSchema.parse(value);
  const { contractHash, ...content } = contract;
  if (sha256Canonical(content) !== contractHash) throw new Error('ART_DIRECTION_HASH_MISMATCH');
  if (new Set(contract.p0.map(rule => rule.id)).size !== contract.p0.length) throw new Error('ART_DIRECTION_DUPLICATE_P0');
  return contract;
}

function compileReferenceArtDirection({ dnaIr, ingestionBrief, referenceSlug, thesis, p0, p1 }) {
  if (!validateDnaIr(dnaIr).valid || dnaIr.specimen !== referenceSlug) throw new Error('ART_DIRECTION_DNA_REQUIRED');
  const heading = `# INGESTION BRIEF (L0) — ${referenceSlug}`;
  if (typeof ingestionBrief !== 'string' || ingestionBrief.split(/\r?\n/, 1)[0] !== heading ||
      Buffer.byteLength(ingestionBrief) > MAX_BRIEF_BYTES) throw new Error('ART_DIRECTION_L0_REQUIRED');
  const scene = dnaIr.kineticScenario;
  const steps = dnaIr.interactionStates ?? [];
  const first = steps[0];
  const last = steps.at(-1);
  const visibility = (step, before, after) => step?.type === 'click' && step.changes?.some(change =>
    change.selector === scene?.scopeSelector && change.attributes.some(field => field.name === 'aria-hidden' &&
      field.before === before && field.after === after));
  const scroll = steps.slice(1, -1);
  if (!scene || scene.truncated || scene.plannedSteps !== steps.length ||
      steps.some((step, index) => step.sequence !== index || step.gaps?.length !== 0) ||
      !visibility(first, 'true', 'false') || !visibility(last, 'false', 'true') ||
      !scroll.length || scroll.some(step => step.type !== 'scroll' || !Number.isFinite(step.top) ||
        step.selector !== scroll[0].selector || !step.observations.some(observation =>
          observation.selector === step.selector && observation.found && observation.scrollTop === step.top)) ||
      scroll.at(-1).top !== scroll[0].fromTop) throw new Error('ART_DIRECTION_MODAL_EVIDENCE_REQUIRED');
  const exercised = new Set(steps.map(step => `${step.type}:${step.selector}`));
  const unexercised = scene.candidates.filter(item => !exercised.has(`${item.type}:${item.selector}`)).length;
  if (!ingestionBrief.includes(`Scenario ${scene.id}: ${steps.length}/${scene.plannedSteps} steps captured. ` +
      `${unexercised}/${scene.candidates.length} detected targets unexercised`)) {
    throw new Error('ART_DIRECTION_L0_COVERAGE_MISMATCH');
  }
  const evidence = {
    dnaIrHash: computeDnaIrHash(dnaIr), briefHash: createHash('sha256').update(ingestionBrief).digest('hex'),
    ...(dnaIr.provenance?.sourceUrl ? { sourceUrl: dnaIr.provenance.sourceUrl } : {}),
    scenarioId: scene.id, viewport: scene.viewport, capturedSteps: steps.length, plannedSteps: scene.plannedSteps,
    unexercisedTargets: unexercised, totalTargets: scene.candidates.length, scrollCheckpointsPx: scroll.map(step => step.top)
  };
  const content = { schemaVersion: '1.0.0', referenceSlug, thesis, evidence, p0, p1 };
  return validateContract({ ...content, contractHash: sha256Canonical(content) });
}

function loadContract(filename) {
  return validateContract(JSON.parse(fs.readFileSync(filename, 'utf8')));
}

function approvalPath(dataDir, contract, clientScope) {
  return path.join(dataDir, 'art-direction-approvals', contract.referenceSlug,
    slug.parse(clientScope), `${contract.contractHash}.json`);
}

function readApproval({ dataDir, contract, clientScope }) {
  const checked = validateContract(contract);
  try {
    const receipt = approvalSchema.parse(JSON.parse(fs.readFileSync(approvalPath(dataDir, checked, clientScope), 'utf8')));
    return receipt.referenceSlug === checked.referenceSlug && receipt.contractHash === checked.contractHash &&
      receipt.clientScope === clientScope ? receipt : null;
  } catch (error) {
    if (error.code === 'ENOENT' || error instanceof SyntaxError || error instanceof z.ZodError) return null;
    throw error;
  }
}

function recordApproval({ dataDir, contract, clientScope, reviewer, confirmedHash }) {
  const checked = validateContract(contract);
  if (confirmedHash !== checked.contractHash) throw new Error('ART_DIRECTION_CONFIRMATION_REQUIRED');
  const receipt = approvalSchema.parse({ referenceSlug: checked.referenceSlug, clientScope,
    contractHash: checked.contractHash, reviewer, approvedAt: new Date().toISOString() });
  const filename = approvalPath(dataDir, checked, clientScope);
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  try {
    fs.writeFileSync(filename, `${JSON.stringify(receipt, null, 2)}\n`, { flag: 'wx' });
    return receipt;
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    const existing = readApproval({ dataDir, contract: checked, clientScope });
    if (!existing) throw new Error('ART_DIRECTION_APPROVAL_INVALID');
    return existing;
  }
}

function requiresElyseArtDirection(body) {
  const requested = body.h02?.input ?? body;
  if ([body.clientScope, requested.clientScope].some(scope => scope === ELYSE_SLUG || scope === 'elyse-pilot') ||
      [body.referenceSlug, body.artDirectionIR?.referenceSlug, body.dnaIrL1?.specimen,
        requested.referenceSlug].includes(ELYSE_SLUG)) return true;
  try {
    return new URL(requested.reference?.url ?? body.referenceUrl).hostname.toLowerCase().replace(/\.$/, '') === ELYSE_HOST;
  } catch {
    return false;
  }
}

module.exports = { ELYSE_SLUG, compileReferenceArtDirection, validateContract, loadContract,
  readApproval, recordApproval, requiresElyseArtDirection };
