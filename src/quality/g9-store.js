'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { canonicalize, hashCanonical } = require('../shared/canonical-json');
const { writeJsonAtomicSync } = require('../persistence/hybrid-repository');

function scopePath(dataDir, scope, ...parts) {
  if (!dataDir || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(scope ?? '')) throw new Error('G9_INVALID_SCOPE_OR_STORE');
  return path.join(path.resolve(dataDir), 'mechanism-readiness', scope, ...parts);
}
function readJson(filename) { return JSON.parse(fs.readFileSync(filename, 'utf8')); }
function key(dataDir) {
  const filename = path.join(path.resolve(dataDir), 'mechanism-readiness', '.authority-key');
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  try { fs.writeFileSync(filename, crypto.randomBytes(32), { flag: 'wx', mode: 0o600 }); }
  catch (error) { if (error.code !== 'EEXIST') throw error; }
  return fs.readFileSync(filename);
}
function seal(dataDir, value) {
  return { value, signature: crypto.createHmac('sha256', key(dataDir)).update(canonicalize(value)).digest('hex') };
}
function unseal(dataDir, record) {
  const expected = seal(dataDir, record.value).signature;
  if (typeof record.signature !== 'string' || record.signature.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(record.signature), Buffer.from(expected))) throw new Error('G9_TRUSTED_RECORD_INVALID');
  return record.value;
}
function writeSigned(dataDir, filename, value, immutable = true) {
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  const record = seal(dataDir, value);
  if (!immutable) return writeJsonAtomicSync(filename, record);
  try { fs.writeFileSync(filename, canonicalize(record), { flag: 'wx' }); }
  catch (error) { if (error.code !== 'EEXIST') throw error;
    if (hashCanonical(unseal(dataDir, readJson(filename))) !== hashCanonical(value)) throw new Error('G9_IMMUTABLE_RECORD_CHANGED'); }
}
function readSigned(dataDir, filename) { return unseal(dataDir, readJson(filename)); }
function activateApproval({ dataDir, direction, receipt }) {
  const filename = scopePath(dataDir, direction.clientScope, 'human-current.json');
  let previous;
  try { previous = readSigned(dataDir, filename); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (previous?.status === 'approved' && previous.receiptHash === receipt.receiptHash) return previous;
  const active = { schemaVersion: '1.0.0', status: 'approved', revision: direction.revision, receiptHash: receipt.receiptHash,
    epoch: crypto.randomUUID(), clientScope: direction.clientScope };
  writeSigned(dataDir, filename, active, false); return active;
}
function currentApproval({ dataDir, direction, receipt }) {
  let active;
  try { active = readSigned(dataDir, scopePath(dataDir, direction.clientScope, 'human-current.json')); }
  catch (error) { if (error.code === 'ENOENT') throw new Error('G9_CURRENT_HUMAN_APPROVAL_REQUIRED'); throw error; }
  if (active.schemaVersion !== '1.0.0' || active.status !== 'approved' || active.revision !== direction.revision || active.receiptHash !== receipt?.receiptHash) throw new Error('G9_HUMAN_APPROVAL_NOT_CURRENT');
  return active;
}
function revokeApproval({ dataDir, clientScope, confirmedRevision }) {
  const filename = scopePath(dataDir, clientScope, 'human-current.json');
  const current = readSigned(dataDir, filename);
  if (current.revision !== confirmedRevision) throw new Error('G9_EXACT_REVISION_REQUIRED');
  writeSigned(dataDir, filename, { ...current, status: 'revoked', epoch: crypto.randomUUID() }, false);
}
module.exports = { scopePath, readSigned, writeSigned, activateApproval, currentApproval, revokeApproval };
