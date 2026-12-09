'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { isDeepStrictEqual } = require('node:util');
const { validateDnaIr } = require('../../icm/_core/contracts');
const { DnaIrReferenceSchema } = require('../../icm/_core/mechanism-capture');

const digest = bytes => `sha256:${crypto.createHash('sha256').update(bytes).digest('hex')}`;
const hasVersionedEvidence = dnaIr => dnaIr.mechanismCapture !== undefined || dnaIr.mechanismContracts !== undefined;

function describeDnaIrL1(dnaIr) {
  const validation = validateDnaIr(dnaIr);
  if (!validation.valid) throw new Error(`Invalid L1 DNA-IR: ${validation.error}`);
  const bytes = JSON.stringify(dnaIr);
  if (!isDeepStrictEqual(dnaIr, JSON.parse(bytes))) throw new Error('L1 source is not losslessly JSON-serializable');
  const hash = digest(bytes);
  return DnaIrReferenceSchema.parse({ schemaVersion: '1.0.0', kind: 'dna-ir',
    dnaIrSchemaVersion: dnaIr.schemaVersion,
    path: `l1/dna-ir.v${dnaIr.schemaVersion}.${hash.slice(7)}.json`, digest: hash,
    byteLength: Buffer.byteLength(bytes) });
}

function verifyDnaIrReference(dnaIr, l1Ref) {
  const parsed = DnaIrReferenceSchema.safeParse(l1Ref);
  if (!parsed.success) throw new Error(`Invalid L1 reference: ${parsed.error.message}`);
  if (!isDeepStrictEqual(describeDnaIrL1(dnaIr), parsed.data)) throw new Error('L1 reference digest does not match the DNA-IR source');
  return parsed.data;
}

function l1PathFor(rootDir, l1Ref) {
  const root = path.resolve(rootDir);
  const target = path.resolve(root, l1Ref.path);
  const relative = path.relative(root, target);
  if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('L1 path is outside its context root');
  const realRoot = fs.realpathSync(root);
  const realParent = fs.realpathSync(path.dirname(target));
  const parentRelative = path.relative(realRoot, realParent);
  if (parentRelative.startsWith('..') || path.isAbsolute(parentRelative) ||
      (fs.existsSync(target) && fs.lstatSync(target).isSymbolicLink())) throw new Error('L1 path escapes the context root through a link');
  return target;
}

function writeDnaIrL1(dnaIr, rootDir) {
  const l1Ref = describeDnaIrL1(dnaIr);
  fs.mkdirSync(path.join(rootDir, 'l1'), { recursive: true });
  const l1Path = l1PathFor(rootDir, l1Ref);
  const bytes = JSON.stringify(dnaIr);
  try { fs.writeFileSync(l1Path, bytes, { encoding: 'utf8', flag: 'wx' }); }
  catch (error) {
    if (error.code !== 'EEXIST') throw error;
    if (!fs.readFileSync(l1Path).equals(Buffer.from(bytes))) throw new Error('Existing L1 revision fails hash integrity verification');
  }
  return { l1Ref, l1Path };
}

function summarizeCapture(dnaIr) {
  if (!dnaIr.mechanismCapture) return { status: 'legacy', sources: 0, snapshots: 0, gaps: 0 };
  const captures = dnaIr.mechanismCapture.captures;
  return { status: captures.every(source => source.report?.status === 'observed' && source.report.snapshots.length > 0 &&
      !source.report.gaps.length && !source.captureGaps?.length)
    ? 'observed' : 'partial', sources: captures.length,
    snapshots: captures.reduce((sum, source) => sum + (source.report?.snapshots.length ?? 0), 0),
    gaps: captures.reduce((sum, source) => sum + (source.report?.gaps.length ?? 0) + (source.captureGaps?.length ?? 0), 0) };
}

function loadCompilerContext({ rootDir, l1Ref }) {
  const check = DnaIrReferenceSchema.safeParse(l1Ref);
  if (!check.success) throw new Error(`Invalid L1 reference: ${check.error.message}`);
  const bytes = fs.readFileSync(l1PathFor(rootDir, check.data));
  if (bytes.length !== check.data.byteLength || digest(bytes) !== check.data.digest) throw new Error('L1 digest integrity verification failed');
  const dnaIr = JSON.parse(bytes.toString('utf8'));
  verifyDnaIrReference(dnaIr, check.data);
  return { schemaVersion: '1.0.0', rootDir: path.resolve(rootDir), l1Ref: check.data, dnaIr,
    mechanismCapture: dnaIr.mechanismCapture ?? null, mechanismContracts: dnaIr.mechanismContracts ?? null,
    captureStatus: summarizeCapture(dnaIr).status };
}

function resolveCompilerInput(dnaIr, compilerContext) {
  if (!compilerContext) {
    if (dnaIr && hasVersionedEvidence(dnaIr)) throw new Error('Versioned compiler context is required for mechanism evidence');
    return { dnaIr, compilerContext: null };
  }
  const verified = loadCompilerContext(compilerContext);
  if (compilerContext.schemaVersion !== '1.0.0' || !isDeepStrictEqual(compilerContext.dnaIr, verified.dnaIr) ||
      !isDeepStrictEqual(compilerContext.mechanismCapture, verified.mechanismCapture) ||
      !isDeepStrictEqual(compilerContext.mechanismContracts, verified.mechanismContracts) ||
      (dnaIr !== undefined && !isDeepStrictEqual(dnaIr, verified.dnaIr))) throw new Error('Compiler context differs from its immutable source');
  return { dnaIr: verified.dnaIr, compilerContext: verified };
}

module.exports = { hasVersionedEvidence, describeDnaIrL1, verifyDnaIrReference, writeDnaIrL1,
  summarizeCapture, loadCompilerContext, resolveCompilerInput };
