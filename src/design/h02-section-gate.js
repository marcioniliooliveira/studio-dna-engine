'use strict';

const { randomUUID } = require('node:crypto');
const { h02Input, h02Selection, h02Authorization, h02Revocation, h02Proposal } = require('../../schemas/v4/h02-contract');
const { compileAndValidateIntakeContract, sha256Canonical, spotlightRawBriefing } = require('../intake/intake-shield');
const { resolveProseIntent } = require('./h02-prose-intent');

const MAX_WORKSPACES = 128;
const SESSION_TTL_MS = 30 * 60 * 1000;
const PLACEHOLDER_DOMAINS = new Set(['example.com', 'example.net', 'example.org', 'localhost']);

function proposeDirections(input, lead, evidence) {
  const parts = input.media.length ? ['message', 'proof', 'media'] : ['message', 'proof'];
  const directions = [{
    id: `brief-${lead}`,
    lead,
    order: [lead, ...parts.filter((part) => part !== lead)],
    evidence: { kind: 'brief', observation: evidence }
  }];

  if (input.reference.lead !== lead) {
    const { lead, url, locator, observation } = input.reference;
    directions.push({
      id: `reference-${lead}`,
      lead,
      order: [lead, ...parts.filter((part) => part !== lead)],
      evidence: { kind: 'reference-observation', url, locator, observation }
    });
  }
  return directions;
}

function createH02SectionGate() {
  const workspaces = new Map();
  const reject = (status, error) => ({ status, payload: { error } });

  function propose(raw, artDirectionHash = null) {
    const parsed = h02Input.safeParse(raw);
    if (!parsed.success) return reject(422, 'H02_INVALID_INPUT');
    const input = parsed.data;
    const host = new URL(input.reference.url).hostname.toLowerCase().replace(/\.$/, '');
    if (PLACEHOLDER_DOMAINS.has(host) || /\.(?:localhost|invalid|test|example)$/.test(host)) {
      return reject(422, 'H02_REFERENCE_REQUIRED');
    }
    if (!input.media.length && [input.priority, input.reference.lead].includes('media')) {
      return reject(422, 'H02_MEDIA_REQUIRED');
    }
    const spotlight = spotlightRawBriefing(input.objective);
    const intake = compileAndValidateIntakeContract({
      runId: input.workspaceId,
      clientScope: input.clientScope,
      globalBaseHost: { source: input.reference.url },
      negativeConstraints: spotlight.negativeConstraints,
      readOnlyRequested: spotlight.readOnlyRequested
    });
    if (!intake.valid) return reject(422, 'H02_INTAKE_REJECTED');
    if (!intake.contract.executionControl.mutatesClientWorkspace) {
      return reject(422, 'H02_READ_ONLY');
    }

    const revision = artDirectionHash ? sha256Canonical({ input, artDirectionHash }) : sha256Canonical(input);
    const intent = input.priority ? undefined : resolveProseIntent(input, spotlight.untrustedSnippets);
    const directions = intent?.status === 'confirmation-required'
      ? []
      : proposeDirections(input, input.priority ?? intent.lead, intent?.evidence ?? input.objective);
    const proposal = h02Proposal.parse({ revision, directions, ...(intent ? { intent } : {}) });
    const previous = workspaces.get(input.workspaceId);
    if (previous?.executing) return reject(409, 'H02_EXECUTION_IN_PROGRESS');
    workspaces.delete(input.workspaceId);
    if (workspaces.size >= MAX_WORKSPACES) {
      const evictable = Array.from(workspaces).find(([, workspace]) => !workspace.executing);
      if (!evictable) return reject(503, 'H02_CAPACITY_REACHED');
      workspaces.delete(evictable[0]);
    }
    workspaces.set(input.workspaceId, {
      input, revision, artDirectionHash, directions: proposal.directions, intake: intake.contract, expiresAt: Date.now() + SESSION_TTL_MS,
      authorization: null,
      executing: false
    });
    return { status: 200, payload: proposal };
  }

  function lookup(raw, schema) {
    const parsed = schema.safeParse(raw);
    if (!parsed.success) return null;
    const request = parsed.data;
    const workspace = workspaces.get(request.input.workspaceId);
    if (!workspace || workspace.expiresAt <= Date.now() || workspace.revision !== request.revision || workspace.executing) return null;
    const expected = workspace.artDirectionHash
      ? sha256Canonical({ input: request.input, artDirectionHash: workspace.artDirectionHash }) : sha256Canonical(request.input);
    if (request.revision !== expected) return null;
    return { workspace, request };
  }

  function authorize(raw, artDirectionHash = null) {
    const match = lookup(raw, h02Selection);
    if (!match || match.workspace.artDirectionHash !== artDirectionHash) return reject(409, 'H02_REVIEW_REQUIRED');
    const { workspace, request } = match;
    if (!workspace.directions.length) return reject(409, 'H02_INTENT_CONFIRMATION_REQUIRED');
    const direction = workspace.directions.find((entry) => entry.id === request.directionId);
    if (!direction) return reject(409, 'H02_REVIEW_REQUIRED');
    const authorizationId = randomUUID();
    workspace.authorization = { authorizationId, directionId: direction.id };
    return { status: 200, payload: {
      authorizationId, revision: workspace.revision,
      sectionId: workspace.input.sectionId, directionId: direction.id, expiresAt: workspace.expiresAt
    } };
  }

  function revoke(raw) {
    const parsed = h02Revocation.safeParse(raw);
    if (!parsed.success) return reject(422, 'H02_INVALID_INPUT');
    const { workspaceId, revision } = parsed.data;
    const workspace = workspaces.get(workspaceId);
    if (workspace?.revision === revision) {
      if (workspace.executing) return reject(409, 'H02_EXECUTION_IN_PROGRESS');
      workspaces.delete(workspaceId);
    }
    return { status: 200, payload: { revoked: true } };
  }

  function claim(body, artDirectionContract = null) {
    const match = lookup(body.h02, h02Authorization);
    if (!match || match.workspace.artDirectionHash !== (artDirectionContract?.contractHash ?? null)) return null;
    const { workspace, request } = match;
    const direction = workspace.directions.find((entry) => entry.id === request.directionId);
    const { clientScope, sectionId } = workspace.input;
    if (!direction || body.clientScope !== clientScope || body.sectionId !== sectionId ||
      workspace.authorization?.authorizationId !== request.authorizationId ||
      workspace.authorization.directionId !== direction.id) return null;

    workspace.authorization = null;
    workspace.executing = true;
    const spec = {
      variantId: `${sectionId}--${direction.id}`,
      clientScope,
      sectionId,
      writePath: `clientes/${clientScope}/variants/${sectionId}/${workspace.revision}/${direction.id}/`,
      revision: workspace.revision,
      direction,
      reference: workspace.input.reference,
      brandName: workspace.input.brandName,
      objective: workspace.input.objective,
      ...(workspace.input.copy ? { copy: workspace.input.copy } : {}),
      clientFactsP0: workspace.input.facts,
      clientMediaAssets: workspace.input.media,
      intake: workspace.intake,
      ...(artDirectionContract ? { artDirectionHash: artDirectionContract.contractHash, artDirectionContract } : {})
    };
    return {
      spec: structuredClone({ ...spec, specHash: sha256Canonical(spec) }),
      release: () => { workspace.executing = false; }
    };
  }

  return { propose, authorize, revoke, claim };
}

module.exports = { createH02SectionGate };
