'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');
const { hashCanonical, canonicalize } = require('./canonical-json');
const { resolveCompilerInput, verifyDnaIrReference } = require('../pipeline/compiler-context');
const { MechanismArtDirectionSchema, HumanDirectionApprovalSchema, MechanismVariantProposalSchema, MechanismDirectionRefSchema } = require('../../icm/_core/art-direction-contract');

function sourceContext(compilerContext) {
  const input = resolveCompilerInput(undefined, compilerContext);
  if (!input.compilerContext) throw new Error('DIRECTION_L1_CONTEXT_REQUIRED');
  return input.compilerContext;
}

function pointerValue(document, pointer) {
  if (pointer === '') return document;
  if (typeof pointer !== 'string' || !pointer.startsWith('/')) throw new Error('DIRECTION_ORIGIN_POINTER_REQUIRED');
  let value = document;
  for (const part of pointer.slice(1).split('/').map(part => part.replace(/~1/g, '/').replace(/~0/g, '~'))) {
    if (value === null || typeof value !== 'object' || !Object.hasOwn(value, part)) throw new Error(`DIRECTION_ORIGIN_POINTER_MISSING:${pointer}`);
    value = value[part];
  }
  return value;
}

function references(context) {
  return (context.mechanismContracts?.mechanisms ?? []).filter(mechanism => mechanism.kind === 'reference');
}

function unique(items, label) {
  const values = items.map(item => item.id ?? item.mechanismId);
  if (new Set(values).size !== values.length) throw new Error(`DIRECTION_DUPLICATE_${label}`);
}

function validateMechanismDirection(direction, compilerContext) {
  const context = sourceContext(compilerContext);
  const checked = MechanismArtDirectionSchema.parse(direction);
  const { revision, ...payload } = checked;
  if (hashCanonical(payload) !== revision) throw new Error('DIRECTION_REVISION_HASH_MISMATCH');
  verifyDnaIrReference(context.dnaIr, checked.source);
  if (typeof checked.brief.objective !== 'string' || !checked.brief.objective.trim()) throw new Error('DIRECTION_BRIEF_OBJECTIVE_REQUIRED');
  unique(checked.mechanisms, 'MECHANISM'); unique(checked.contentMap, 'CONTENT_ROLE');
  const known = new Map(references(context).map(item => [item.id, item]));
  const ruleKeys = new Set(checked.mechanisms.flatMap(item => [...item.p0, ...item.p1].map(rule => `${item.mechanismId}/${rule.id}`)));
  const bindings = new Set();
  for (const decision of checked.mechanisms) {
    const mechanism = known.get(decision.mechanismId);
    if (!mechanism) throw new Error(`DIRECTION_UNKNOWN_MECHANISM:${decision.mechanismId}`);
    unique([...decision.p0, ...decision.p1], 'RULE');
    for (const rule of [...decision.p0, ...decision.p1]) {
      const parameter = mechanism.parameters.find(item => item.id === rule.parameterId);
      const check = mechanism.checks.find(item => item.id === rule.checkId);
      if (!parameter && rule.parameterId !== null) throw new Error(`DIRECTION_UNKNOWN_PARAMETER:${rule.parameterId}`);
      if (!check || (parameter ? !check.parameterIds.includes(parameter.id) : check.parameterIds.length !== 0)) throw new Error(`DIRECTION_CHECK_PARAMETER_MISMATCH:${rule.checkId}`);
      if (parameter && (parameter.unit === null || rule.unit !== parameter.unit)) throw new Error(`DIRECTION_UNIT_MISMATCH:${rule.id}`);
      if (rule.origin.kind !== 'direction') {
        const value = pointerValue(rule.origin.kind === 'l1' ? context.dnaIr : checked.brief, rule.origin.pointer);
        if (rule.origin.kind === 'l1') {
          const prefix = `/mechanismContracts/mechanisms/${context.mechanismContracts.mechanisms.indexOf(mechanism)}` +
            (parameter ? `/parameters/${mechanism.parameters.indexOf(parameter)}/value` : '');
          if (!(rule.origin.pointer === prefix || rule.origin.pointer.startsWith(`${prefix}/`))) throw new Error('DIRECTION_ORIGIN_PARAMETER_MISMATCH');
        }
        if ('value' in rule && !isDeepStrictEqual(rule.value, value)) throw new Error('DIRECTION_ORIGIN_VALUE_MISMATCH');
        if ('min' in rule && !isDeepStrictEqual(value, [rule.min, rule.max]) &&
          !(value?.min === rule.min && value?.max === rule.max)) throw new Error('DIRECTION_ORIGIN_RANGE_MISMATCH');
        if (rule.allowedValues && !isDeepStrictEqual(value, rule.allowedValues)) throw new Error('DIRECTION_ORIGIN_CHOICES_MISMATCH');
      }
      if (rule.allowedValues && new Set(rule.allowedValues.map(value => hashCanonical(value))).size !== rule.allowedValues.length) throw new Error('DIRECTION_DUPLICATE_P1_CHOICES');
      for (const dependency of rule.dependencies ?? []) if (!ruleKeys.has(dependency)) throw new Error(`DIRECTION_UNKNOWN_RULE_DEPENDENCY:${dependency}`);
      if (rule.compilerBinding) {
        const id = rule.compilerBinding.paramId;
        if (!context.dnaIr.parameters.some(item => item.id === id)) throw new Error(`DIRECTION_COMPILER_PARAMETER_MISSING:${id}`);
        if (bindings.has(id)) throw new Error(`DIRECTION_DUPLICATE_COMPILER_BINDING:${id}`);
        bindings.add(id);
      }
    }
  }
  const slots = new Set();
  for (const role of checked.contentMap) {
    if (!role.mechanismIds.length || slots.has(role.targetSlot)) throw new Error('DIRECTION_CONTENT_SLOT_AMBIGUOUS');
    slots.add(role.targetSlot);
    const targets = new Set();
    for (const id of role.mechanismIds) {
      const mechanism = known.get(id);
      if (!mechanism) throw new Error(`DIRECTION_CONTENT_MECHANISM_MISSING:${id}`);
      for (const target of mechanism.targets) targets.add(target.id);
    }
    if (!role.sourceTargetIds.length || role.sourceTargetIds.some(id => !targets.has(id))) throw new Error('DIRECTION_CONTENT_TARGET_MISSING');
  }
  require('./mechanism-variation').validateVariationPolicy(checked, context);
  return { direction: checked, context };
}

function createMechanismDirection({ compilerContext, clientScope, brief, thesis, mechanisms = [], contentMap = [], exclusions = [] }) {
  const context = sourceContext(compilerContext);
  const decisions = [...mechanisms];
  for (const mechanism of references(context)) {
    if (!decisions.some(item => item.mechanismId === mechanism.id)) decisions.push({ mechanismId: mechanism.id,
      disposition: 'unresolved', targetRole: null, intent: null, expectedGain: null, risk: null, acceptance: null, p0: [], p1: [] });
  }
  const payload = { schemaVersion: '1.0.0', kind: 'mechanism-art-direction', status: 'pending',
    clientScope, source: context.l1Ref, brief, thesis, mechanisms: decisions, contentMap, exclusions };
  return validateMechanismDirection({ ...payload, revision: hashCanonical(payload) }, context).direction;
}

function inspectMechanismDirection({ direction, compilerContext }) {
  const checked = validateMechanismDirection(direction, compilerContext);
  const { context } = checked; direction = checked.direction;
  const pending = [];
  const add = (code, detail = {}) => pending.push({ code, ...detail });
  const mechanisms = references(context);
  if (!mechanisms.length) add('MECHANISM_CONTRACTS_REQUIRED');
  for (const mechanism of mechanisms) {
    const decision = direction.mechanisms.find(item => item.mechanismId === mechanism.id);
    if (!decision || decision.disposition === 'unresolved') { add('MECHANISM_DECISION_UNRESOLVED', { mechanismId: mechanism.id }); continue; }
    if (!decision.intent || !decision.expectedGain || !decision.risk || !decision.acceptance) add('MECHANISM_INTENT_INCOMPLETE', { mechanismId: mechanism.id });
    if (decision.disposition === 'omit') {
      if (decision.targetRole !== null || decision.p0.length || decision.p1.length) add('OMIT_MUST_NOT_DECLARE_TARGET_RULES', { mechanismId: mechanism.id });
      continue;
    }
    if (!decision.targetRole || !decision.p0.length && !decision.p1.length) add('MECHANISM_TARGET_RULES_REQUIRED', { mechanismId: mechanism.id });
    if (mechanism.qualification.status !== 'observed') add('MECHANISM_EVIDENCE_UNQUALIFIED', { mechanismId: mechanism.id });
    for (const parameter of mechanism.parameters) {
      if (![...decision.p0, ...decision.p1].some(rule => rule.parameterId === parameter.id)) add('MECHANISM_PARAMETER_UNADDRESSED', { mechanismId: mechanism.id, parameterId: parameter.id });
    }
    for (const check of mechanism.checks.filter(item => item.required)) {
      if (![...decision.p0, ...decision.p1].some(rule => rule.checkId === check.id)) add('MECHANISM_CHECK_UNADDRESSED', { mechanismId: mechanism.id, checkId: check.id });
    }
    for (const dependency of mechanism.dependencies) {
      if (direction.mechanisms.find(item => item.mechanismId === dependency)?.disposition === 'omit') add('MECHANISM_DEPENDENCY_OMITTED', { mechanismId: mechanism.id, dependency });
    }
    if (mechanism.facets.some(facet => ['typography', 'media', 'audio'].includes(facet)) &&
      !direction.contentMap.some(role => role.mechanismIds.includes(mechanism.id))) add('MECHANISM_CONTENT_ROLE_REQUIRED', { mechanismId: mechanism.id });
  }
  const inventory = (context.mechanismCapture?.captures ?? []).flatMap(capture => (capture.report?.inventory ?? []).map(target => ({ captureId: capture.id, target })));
  for (const { captureId, target } of inventory) {
    const covered = mechanisms.some(mechanism => mechanism.targets.some(item => item.locator === target.selector &&
      isDeepStrictEqual(item.rootPath ?? [], target.rootPath ?? [])));
    const excluded = direction.exclusions.some(item => item.captureId === captureId && item.targetKey === target.key);
    if (!covered && !excluded) add('CAPTURE_TARGET_UNCLASSIFIED', { captureId, targetKey: target.key });
  }
  for (const exclusion of direction.exclusions) if (!inventory.some(item => item.captureId === exclusion.captureId && item.target.key === exclusion.targetKey)) {
    throw new Error('DIRECTION_EXCLUSION_TARGET_MISSING');
  }
  const assets = new Map();
  for (const role of direction.contentMap) {
    if (role.items.length < role.cardinality.min || role.items.length > role.cardinality.max) add('CONTENT_CARDINALITY', { roleId: role.id });
    for (const item of role.items) {
      if (item.clientScope !== direction.clientScope) add('CONTENT_SCOPE_MISMATCH', { roleId: role.id });
      if (item.kind !== role.kind || item.availability !== 'available') add('CONTENT_UNAVAILABLE_OR_WRONG_KIND', { roleId: role.id });
      if (item.kind === 'text' && (typeof item.value !== 'string' || !item.value.trim())) add('CONTENT_TEXT_REQUIRED', { roleId: role.id });
      if (['image', 'video', 'audio'].includes(item.kind)) {
        const id = item.value?.assetId;
        if (typeof id !== 'string' || !id.trim() || typeof item.value.src !== 'string' || !item.value.src.trim()) add('CONTENT_MEDIA_IDENTITY_REQUIRED', { roleId: role.id });
        if (assets.has(id) && (role.reusePolicy !== 'allow' || assets.get(id) !== 'allow')) add('CONTENT_ASSET_REUSE', { roleId: role.id, assetId: id });
        assets.set(id, role.reusePolicy);
      }
    }
  }
  return { status: pending.length ? 'pending' : 'reviewable', pending,
    captureGaps: (context.mechanismCapture?.captures ?? []).flatMap(source => [...(source.report?.gaps ?? []), ...(source.captureGaps ?? [])]) };
}

function approvalFilename(dataDir, direction) {
  return path.join(dataDir, 'mechanism-art-direction-approvals', direction.clientScope, `${direction.revision.slice(7)}.json`);
}

function readMechanismApproval({ dataDir, direction, compilerContext }) {
  const { direction: checked } = validateMechanismDirection(direction, compilerContext);
  try {
    const receipt = HumanDirectionApprovalSchema.parse(JSON.parse(fs.readFileSync(approvalFilename(dataDir, checked), 'utf8')));
    const { receiptHash, ...payload } = receipt;
    return receiptHash === hashCanonical(payload) && receipt.revision === checked.revision && receipt.clientScope === checked.clientScope &&
      receipt.l1Digest === checked.source.digest && receipt.briefHash === hashCanonical(checked.brief) &&
      receipt.contentHash === hashCanonical(checked.contentMap) ? receipt : null;
  } catch (error) { if (error.code === 'ENOENT' || error instanceof SyntaxError || error.name === 'ZodError') return null; throw error; }
}

// Privileged local writer. Only the interactive CLI and isolated test fixtures invoke this entry point.
function recordMechanismApproval({ dataDir, direction, compilerContext, reviewer, confirmedRevision }) {
  const checked = validateMechanismDirection(direction, compilerContext).direction;
  if (confirmedRevision !== checked.revision) throw new Error('DIRECTION_HUMAN_CONFIRMATION_REQUIRED');
  if (inspectMechanismDirection({ direction: checked, compilerContext }).status !== 'reviewable') throw new Error('DIRECTION_PENDING_UNRESOLVED_DECISIONS');
  const payload = { schemaVersion: '1.0.0', kind: 'human-art-direction-approval', clientScope: checked.clientScope,
    revision: checked.revision, l1Digest: checked.source.digest, briefHash: hashCanonical(checked.brief), contentHash: hashCanonical(checked.contentMap),
    reviewer, approvedAt: new Date().toISOString(), method: 'local-human-confirmation' };
  const receipt = HumanDirectionApprovalSchema.parse({ ...payload, receiptHash: hashCanonical(payload) });
  const filename = approvalFilename(dataDir, checked);
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  try { fs.writeFileSync(filename, `${JSON.stringify(receipt, null, 2)}\n`, { flag: 'wx' }); }
  catch (error) {
    if (error.code !== 'EEXIST') throw error;
    const existing = readMechanismApproval({ dataDir, direction: checked, compilerContext });
    if (!existing) throw new Error('DIRECTION_APPROVAL_RECORD_INVALID');
    require('../quality/g9-store').activateApproval({ dataDir, direction: checked, receipt: existing });
    return existing;
  }
  require('../quality/g9-store').activateApproval({ dataDir, direction: checked, receipt });
  return receipt;
}

function compileDirectionContent(direction) {
  return { roles: structuredClone(direction.contentMap),
    slots: Object.fromEntries(direction.contentMap.map(role => [role.targetSlot, structuredClone(role.items)])),
    legacySlots: Object.fromEntries(direction.contentMap.filter(role => role.kind === 'text' && role.items.length === 1)
      .map(role => [role.targetSlot, role.items[0].value])) };
}

function resolveMechanismProposal({ dataDir, direction, compilerContext, clientScope = direction?.clientScope, proposal, brief, contentMap }) {
  const checked = validateMechanismDirection(direction, compilerContext); direction = checked.direction;
  if (clientScope !== direction.clientScope) throw new Error('DIRECTION_CLIENT_SCOPE_MISMATCH');
  if (brief !== undefined && !isDeepStrictEqual(brief, direction.brief)) throw new Error('DIRECTION_BRIEF_REVISION_MISMATCH');
  if (contentMap !== undefined && !isDeepStrictEqual(contentMap, direction.contentMap)) throw new Error('DIRECTION_CONTENT_REVISION_MISMATCH');
  if (inspectMechanismDirection({ direction, compilerContext }).status !== 'reviewable') throw new Error('DIRECTION_PENDING_UNRESOLVED_DECISIONS');
  const receipt = readMechanismApproval({ dataDir, direction, compilerContext });
  if (!receipt) throw new Error('ART_DIRECTION_HUMAN_APPROVAL_REQUIRED');
  const candidate = MechanismVariantProposalSchema.parse(proposal);
  const allowed = new Set(), parameterPatch = {};
  for (const mechanism of direction.mechanisms.filter(item => item.disposition !== 'omit')) {
    for (const rule of [...mechanism.p0, ...mechanism.p1]) {
      const key = `${mechanism.mechanismId}/${rule.id}`;
      allowed.add(key);
      const selected = candidate.values[key];
      const p0 = Object.hasOwn(rule, 'value');
      if (!selected && !p0) throw new Error(`DIRECTION_P1_VALUE_MISSING:${key}`);
      if (selected && selected.unit !== rule.unit) throw new Error(`DIRECTION_RULE_UNIT_MISMATCH:${key}`);
      const value = selected !== undefined ? selected.value : (p0 ? rule.value : undefined);
      if (p0 && !isDeepStrictEqual(value, rule.value)) throw new Error(`DIRECTION_P0_CHANGED:${key}`);
      if (!p0 && ('min' in rule ? typeof value !== 'number' || value < rule.min || value > rule.max
        : !rule.allowedValues.some(allowed => isDeepStrictEqual(allowed, value)))) throw new Error(`DIRECTION_P1_OUT_OF_RANGE_OR_CHOICES:${key}`);
      if (rule.compilerBinding) {
        const { paramId, encoding } = rule.compilerBinding;
        if (encoding === 'number' && typeof value !== 'number') throw new Error('DIRECTION_BINDING_NUMBER_REQUIRED');
        if (encoding === 'css-value' && typeof value !== 'number') throw new Error('DIRECTION_CSS_VALUE_NUMBER_REQUIRED');
        parameterPatch[paramId] = encoding === 'css-value' ? `${value}${rule.unit}` : structuredClone(value);
      }
    }
  }
  for (const key of Object.keys(candidate.values)) if (!allowed.has(key)) throw new Error(`DIRECTION_UNKNOWN_PROPOSAL_RULE:${key}`);
  return { schemaVersion: '1.0.0', protocol: 'mechanism-direction-v1', variantId: candidate.id,
    hypothesis: candidate.hypothesis, clientScope, revision: direction.revision, directionRevision: direction.revision,
    source: direction.source, receiptHash: receipt.receiptHash, proposalHash: hashCanonical(candidate),
    values: candidate.values, parameterPatch, content: compileDirectionContent(direction), artDirectionContract: structuredClone(direction),
    brandSpec: direction.brief.brandSpec ?? {}, renderingStatus: 'not-evaluated' };
}

function authorizeMechanismVariant(input) {
  return require('../quality/mechanism-readiness').authorizeVariant(input).spec;
}

function buildMechanismVariantSpecs({ proposals, ...input }) {
  if (!Array.isArray(proposals) || !proposals.length) throw new Error('DIRECTION_EXPLICIT_PROPOSALS_REQUIRED');
  unique(proposals, 'PROPOSAL');
  return proposals.map(proposal => authorizeMechanismVariant({ ...input, proposal }));
}

function renderMechanismDirectionReview({ direction, compilerContext }) {
  const readiness = inspectMechanismDirection({ direction, compilerContext });
  return ['# Direção artística por mecanismo', '', `Revisão: ${direction.revision}`, `Escopo: ${direction.clientScope}`,
    `L1: ${direction.source.path}`, `Digest: ${direction.source.digest}`, '', direction.thesis, '',
    '## Briefing e conteúdo para revisão humana', '', '```json', JSON.stringify({ brief: direction.brief, contentMap: direction.contentMap }, null, 2), '```', '',
    '## Destinações e regras P0/P1', '', '```json', JSON.stringify(direction.mechanisms, null, 2), '```', '',
    '## Exclusões declaradas', '', '```json', JSON.stringify(direction.exclusions, null, 2), '```', '',
    '## Lacunas e pendências', '', '```json', JSON.stringify(readiness, null, 2), '```', '',
    'A aprovação confirma esta direção e este conteúdo para o escopo indicado. A conformidade visual permanece não avaliada.', ''].join('\n');
}

function verifyMechanismDirectionRef(ref, l1Ref) {
  const checked = MechanismDirectionRefSchema.parse(ref);
  if (checked.sourceDigest !== l1Ref?.digest || checked.path !== `directions/art-direction.v1.${checked.revision.slice(7)}.json`) {
    throw new Error('DIRECTION_REFERENCE_SOURCE_OR_REVISION_MISMATCH');
  }
  return checked;
}

function writeMechanismDirection({ rootDir, ...input }) {
  const direction = createMechanismDirection(input);
  const ref = { schemaVersion: '1.0.0', kind: 'mechanism-art-direction', clientScope: direction.clientScope,
    revision: direction.revision, sourceDigest: direction.source.digest, digest: hashCanonical(direction),
    path: `directions/art-direction.v1.${direction.revision.slice(7)}.json` };
  fs.mkdirSync(path.join(rootDir, 'directions'), { recursive: true });
  const filename = directionPath(rootDir, ref);
  const bytes = canonicalize(direction);
  try { fs.writeFileSync(filename, bytes, { encoding: 'utf8', flag: 'wx' }); }
  catch (error) { if (error.code !== 'EEXIST') throw error;
    if (fs.readFileSync(filename, 'utf8') !== bytes) throw new Error('DIRECTION_EXISTING_REVISION_INTEGRITY_FAILURE'); }
  const reviewPath = `${filename}.review.md`;
  try { fs.writeFileSync(reviewPath, renderMechanismDirectionReview({ direction, compilerContext: input.compilerContext }), { flag: 'wx' }); }
  catch (error) { if (error.code !== 'EEXIST') throw error; }
  return { direction, ref, filename, reviewPath, status: 'pending' };
}

function directionPath(rootDir, ref) {
  const root = fs.realpathSync(rootDir);
  const filename = path.resolve(root, ref.path);
  const parent = fs.realpathSync(path.dirname(filename));
  const relative = path.relative(root, parent);
  if (relative.startsWith('..') || path.isAbsolute(relative) || (fs.existsSync(filename) && fs.lstatSync(filename).isSymbolicLink())) {
    throw new Error('DIRECTION_REFERENCE_PATH_OUTSIDE_ROOT');
  }
  return filename;
}

function loadMechanismDirection({ rootDir, ref, compilerContext }) {
  const context = sourceContext(compilerContext);
  const checked = verifyMechanismDirectionRef(ref, context.l1Ref);
  const direction = JSON.parse(fs.readFileSync(directionPath(rootDir, checked), 'utf8'));
  if (hashCanonical(direction) !== checked.digest || direction.revision !== checked.revision || direction.clientScope !== checked.clientScope) {
    throw new Error('DIRECTION_REFERENCE_DIGEST_MISMATCH');
  }
  return validateMechanismDirection(direction, context).direction;
}

module.exports = { createMechanismDirection, validateMechanismDirection, inspectMechanismDirection,
  readMechanismApproval, recordMechanismApproval, compileDirectionContent, resolveMechanismProposal, authorizeMechanismVariant,
  buildMechanismVariantSpecs, renderMechanismDirectionReview, verifyMechanismDirectionRef,
  writeMechanismDirection, loadMechanismDirection };
