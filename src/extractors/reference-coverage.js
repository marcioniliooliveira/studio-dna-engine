'use strict';

const { z } = require('zod');
const { validateDnaIr } = require('../../icm/_core/contracts');

const key = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80);
const factorSchema = z.strictObject({
  id: key,
  label: z.string().min(1).max(160),
  input: z.enum(['specific', 'generic', 'absent', 'excluded']),
  output: z.enum(['preserved', 'simplified', 'omitted', 'excluded']),
  firstLoss: z.enum(['observation', 'parameterization', 'handoff', 'composition', 'intentional', 'inactive-source', 'none']),
  reason: z.string().min(1).max(600),
  recovery: key.optional()
});
const auditSchema = z.strictObject({
  factors: z.array(factorSchema).min(1).max(120),
  focus: z.array(key).max(3).optional(),
  recovery: z.record(key, z.strictObject({ status: z.enum(['observed', 'partial', 'unverified', 'retained']), measurement: z.json() })),
  inputs: z.record(key, z.string().regex(/^[0-9a-f]{64}$/)).optional()
});

function validateReferenceCoverage(input) {
  const coverage = auditSchema.parse(input);
  const ids = new Set();
  const lost = new Set();
  for (const factor of coverage.factors) {
    if (ids.has(factor.id)) throw new Error(`Duplicate reference factor: ${factor.id}`);
    ids.add(factor.id);
    if (factor.recovery && !Object.hasOwn(coverage.recovery, factor.recovery)) {
      throw new Error(`Missing recovery evidence: ${factor.recovery}`);
    }
    const excluded = factor.output === 'excluded';
    if (excluded !== (factor.input === 'excluded') || excluded !== ['intentional', 'inactive-source'].includes(factor.firstLoss) ||
        (factor.output === 'preserved') !== (factor.firstLoss === 'none')) {
      throw new Error(`Inconsistent disposition for reference factor: ${factor.id}`);
    }
    if (factor.output === 'omitted' || factor.output === 'simplified') lost.add(factor.id);
  }
  const focus = coverage.focus ?? [];
  if (new Set(focus).size !== focus.length || focus.some(id => !lost.has(id))) {
    throw new Error('Recovery focus must contain distinct lost factors');
  }
  return coverage;
}

function summarizeReferenceCoverage(input) {
  const coverage = validateReferenceCoverage(input);
  const relevant = coverage.factors.filter(factor => factor.output !== 'excluded');
  const count = (field, values) => Object.fromEntries(values.map(value =>
    [value, relevant.filter(factor => factor[field] === value).length]));
  const recoveryFor = factor => factor.recovery ? coverage.recovery[factor.recovery].status : 'unverified';
  return {
    total: coverage.factors.length, relevant: relevant.length, excluded: coverage.factors.length - relevant.length,
    focus: coverage.focus ?? [],
    inputs: count('input', ['specific', 'generic', 'absent']),
    outputs: count('output', ['preserved', 'simplified', 'omitted']),
    firstLoss: count('firstLoss', ['observation', 'parameterization', 'handoff', 'composition']),
    recovery: Object.fromEntries(['observed', 'partial', 'unverified', 'retained'].map(status =>
      [status, relevant.filter(factor => recoveryFor(factor) === status).length]))
  };
}

function addReferenceCoverage(base, audit) {
  const existing = validateDnaIr(base);
  if (!existing.valid) throw new Error(`Invalid base DNA-IR: ${existing.error}`);
  return { ...base, provenance: { ...base.provenance, referenceCoverage: validateReferenceCoverage(audit) } };
}

module.exports = { addReferenceCoverage, summarizeReferenceCoverage };
