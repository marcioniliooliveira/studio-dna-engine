'use strict';

const { randomUUID } = require('node:crypto');
const { h02Input, h02Selection, h02Authorization, h02Revocation } = require('../../schemas/v4/h02-contract');
const { compileAndValidateIntakeContract, sha256Canonical, spotlightRawBriefing } = require('../intake/intake-shield');

const MAX_WORKSPACES = 128;
const SESSION_TTL_MS = 30 * 60 * 1000;
const PLACEHOLDER_DOMAINS = new Set(['example.com', 'example.net', 'example.org', 'localhost']);

function proposeDirections(input) {
  const parts = input.media.length ? ['message', 'proof', 'media'] : ['message', 'proof'];
  const directions = [{
    id: `brief-${input.priority}`,
    lead: input.priority,
    order: [input.priority, ...parts.filter((part) => part !== input.priority)],
    evidence: { kind: 'brief', observation: input.objective }
  }];

  if (input.reference.lead !== input.priority) {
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

  function propose(raw) {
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

    const revision = sha256Canonical(input);
    const directions = proposeDirections(input);
    const previous = workspaces.get(input.workspaceId);
    if (previous?.executing) return reject(409, 'H02_EXECUTION_IN_PROGRESS');
    workspaces.delete(input.workspaceId);
    if (workspaces.size >= MAX_WORKSPACES) {
      const evictable = Array.from(workspaces).find(([, workspace]) => !workspace.executing);
      if (!evictable) return reject(503, 'H02_CAPACITY_REACHED');
      workspaces.delete(evictable[0]);
    }
    workspaces.set(input.workspaceId, {
      input, revision, directions, intake: intake.contract, expiresAt: Date.now() + SESSION_TTL_MS,
      authorization: null,
      executing: false
    });
    return { status: 200, payload: { revision, directions } };
  }

  function lookup(raw, schema) {
    const parsed = schema.safeParse(raw);
    if (!parsed.success) return null;
    const request = parsed.data;
    const workspace = workspaces.get(request.input.workspaceId);
    if (!workspace || workspace.expiresAt <= Date.now() || workspace.revision !== request.revision ||
      request.revision !== sha256Canonical(request.input) || workspace.executing) return null;
    const direction = workspace.directions.find((entry) => entry.id === request.directionId);
    return direction ? { workspace, direction, request } : null;
  }

  function authorize(raw) {
    const match = lookup(raw, h02Selection);
    if (!match) return reject(409, 'H02_REVIEW_REQUIRED');
    const { workspace, direction } = match;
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

  function claim(body) {
    const match = lookup(body.h02, h02Authorization);
    if (!match) return null;
    const { workspace, direction, request } = match;
    const { clientScope, sectionId } = workspace.input;
    if (body.clientScope !== clientScope || body.sectionId !== sectionId ||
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
      intake: workspace.intake
    };
    return {
      spec: structuredClone({ ...spec, specHash: sha256Canonical(spec) }),
      release: () => { workspace.executing = false; }
    };
  }

  return { propose, authorize, revoke, claim };
}

module.exports = { createH02SectionGate };
