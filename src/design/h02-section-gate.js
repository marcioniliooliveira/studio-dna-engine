'use strict';

const { h02Input, h02Revocation, h02Proposal } = require('../../schemas/v4/h02-contract');
const { compileAndValidateIntakeContract, sha256Canonical, spotlightRawBriefing } = require('../intake/intake-shield');
const { resolveProseIntent } = require('./h02-prose-intent');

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

// Analysis is stateless. The result cannot be exchanged for a generation grant.
function analyzeH02Input(raw, artDirectionHash = null) {
  const reject = (status, error) => ({ status, payload: { error } });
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
  return { status: 200, payload: proposal };
}

function createH02SectionGate() {
  const { denyLegacy } = require('../quality/mechanism-readiness');
  return {
    propose: () => denyLegacy('h02-direction-presets'),
    authorize: () => denyLegacy('authorize'),
    claim: () => denyLegacy('claim'),
    revoke(raw) {
      if (!h02Revocation.safeParse(raw).success) return { status: 422, payload: { error: 'H02_INVALID_INPUT' } };
      // No legacy sessions can be issued. This never revokes a mechanism approval.
      return { status: 200, payload: { revoked: true } };
    }
  };
}

module.exports = { createH02SectionGate, analyzeH02Input };
