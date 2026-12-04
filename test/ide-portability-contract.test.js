'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT_DIR = path.resolve(__dirname, '..');

test('AGENTS.md exposes portable operational bootstrap and anti-mediana stack', () => {
  const agentsPath = path.join(ROOT_DIR, 'AGENTS.md');
  const content = fs.readFileSync(agentsPath, 'utf8');

  const requiredTokens = [
    '.agents/memory/MEMORY.md',
    '.agents/memory/project-conventions.md',
    'ICM.md',
    'dna-lock',
    'impeccable',
    'awwwards-motion-engine',
    'forensic-invariant-workflow',
    'studio-dna-engine',
    'audit:unified',
    'vault:promote'
  ];

  for (const token of requiredTokens) {
    assert.ok(
      content.includes(token),
      `AGENTS.md must reference "${token}" for cross-IDE portability`
    );
  }

  const bannedSkills = [
    'frontend-design',
    'design-taste-frontend-v1',
    'high-end-visual-design',
    'minimalist-ui',
    'web-design-guidelines'
  ];

  for (const banned of bannedSkills) {
    assert.ok(
      content.includes(banned),
      `AGENTS.md must explicitly list banned median skill "${banned}"`
    );
  }
});

test('.agents/rules/design-rules.md has no dead specialist agent pointers', () => {
  const designRulesPath = path.join(ROOT_DIR, '.agents', 'rules', 'design-rules.md');
  const content = fs.readFileSync(designRulesPath, 'utf8');

  assert.ok(
    !content.includes('.agents/agent/frontend-specialist.md'),
    'design-rules.md must not point to missing .agents/agent/frontend-specialist.md'
  );
  assert.ok(
    !content.includes('.agents/agent/mobile-developer.md'),
    'design-rules.md must not point to missing .agents/agent/mobile-developer.md'
  );

  for (const requiredSkill of ['dna-lock', 'impeccable', 'awwwards-motion-engine']) {
    assert.ok(
      content.includes(requiredSkill),
      `design-rules.md must reference active skill "${requiredSkill}"`
    );
  }
});

test('run-unified-gate formatUnifiedGateReport surfaces Impeccable and Scroll Dynamics failures', () => {
  const unifiedGateCli = require('../scripts/run-unified-gate.js');
  assert.equal(
    typeof unifiedGateCli.formatUnifiedGateReport,
    'function',
    'scripts/run-unified-gate.js must export formatUnifiedGateReport'
  );

  const mockReport = {
    status: 'failed',
    passed: false,
    gates: {
      console: { passed: true, errorsCount: 0, errors: [] },
      network: { passed: true, failedRequestsCount: 0, failures: [] },
      structural: { passed: true, brokenImagesCount: 0, totalImages: 4, brokenImages: [] },
      scrollDynamics: {
        passed: false,
        overlapsCount: 2,
        overlaps: [{ selector: '.hero', overlapPx: 18 }]
      },
      antiSlop: { passed: true, violations: [] },
      impeccable: {
        passed: false,
        violationsCount: 1,
        violations: [{ rule: 'overused-font', detail: 'Inter' }],
        summary: { zeroToleranceViolations: 1 }
      }
    }
  };

  const formatted = unifiedGateCli.formatUnifiedGateReport(mockReport);
  assert.ok(formatted.includes('Impeccable Gate'), 'Formatted report must include Impeccable Gate');
  assert.ok(formatted.includes('overused-font'), 'Formatted report must include impeccable violation rule');
  assert.ok(formatted.includes('Scroll Dynamics Gate'), 'Formatted report must include Scroll Dynamics Gate');
});
