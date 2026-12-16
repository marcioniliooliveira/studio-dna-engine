'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { sourceIdentity, summarizeSourceRevisions } = require('../scripts/capture-elyse-recovery');

test('Elyse recovery capture identifies the exact source response bytes', () => {
  const source = sourceIdentity('https://example.test/', Buffer.from('<main>fixture</main>'));
  assert.equal(source.url, 'https://example.test/');
  assert.match(source.revision, /^sha256:[a-f0-9]{64}$/);
});

test('Elyse recovery capture reports consistent and changing source revisions', () => {
  const a = { source: { revision: `sha256:${'a'.repeat(64)}` } };
  const b = { source: { revision: `sha256:${'a'.repeat(64)}` } };
  const changed = { source: { revision: `sha256:${'b'.repeat(64)}` } };
  assert.deepEqual(summarizeSourceRevisions([a, b]), { status: 'consistent', revision: a.source.revision });
  assert.deepEqual(summarizeSourceRevisions([a, changed]), {
    status: 'mismatch', revisions: [a.source.revision, changed.source.revision]
  });
});
