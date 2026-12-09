'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { compileDnaIr } = require('../src/extractors/dna-ir-compiler');
const { compileIngestionBrief, MAX_BRIEF_BYTES } = require('../src/extractors/ingestion-brief');

test('the coverage summary keeps unbriefed factors and incomplete browser probes visible in L0', () => {
  const { addReferenceCoverage } = require('../src/extractors/reference-coverage');
  const original = compileDnaIr({ specimen: 'fixture-coverage' });
  const factors = [
    { id: 'hero-scrub', label: 'Hero linked to scroll', input: 'absent', output: 'omitted', firstLoss: 'parameterization',
      reason: 'A driver name did not preserve a scroll range.', recovery: 'motion' },
    { id: 'chapter-bounds', label: 'Responsive bounds', input: 'generic', output: 'simplified', firstLoss: 'handoff',
      reason: 'A ratio was used across both breakpoints.' },
    { id: 'dialog', label: 'Dialog state', input: 'specific', output: 'preserved', firstLoss: 'none', reason: 'Exercised in the build.' },
    { id: 'brand-copy', label: 'Donor copy', input: 'excluded', output: 'excluded', firstLoss: 'intentional', reason: 'Original identity.' }
  ];
  const coverage = { factors, focus: ['hero-scrub'],
    recovery: { motion: { status: 'partial', measurement: { viewports: 1 } } } };
  const dnaIr = addReferenceCoverage(original, coverage);
  const markdown = compileIngestionBrief({ dnaIr });
  assert.match(markdown, /Coverage: 3 relevant; 1 absent and 1 generic in the variant brief/);
  assert.match(markdown, /0 runtime recovered; 1 partial/);
  assert.match(markdown, /Recovery focus: hero-scrub/);
  assert.ok(Buffer.byteLength(markdown) <= MAX_BRIEF_BYTES);
  assert.equal(original.provenance.referenceCoverage, undefined);
  assert.throws(() => addReferenceCoverage(original, { ...coverage, factors: [...factors, factors[0]] }), /duplicate/i);
  assert.throws(() => addReferenceCoverage(original, { ...coverage, recovery: {} }), /missing recovery/i);
  assert.throws(() => addReferenceCoverage(original, { ...coverage, focus: ['dialog'] }), /focus.*lost/i);
});
