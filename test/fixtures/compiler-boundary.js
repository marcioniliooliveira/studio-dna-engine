'use strict';

const assert = require('node:assert/strict');
const edge = require('../../src/compiler/edge-static-compiler');
const next = require('../../src/compiler/nextjs-rsc-compiler');

function assertBlockedCompiler(Compiler, spec, options = {}) {
  const before = structuredClone(spec);
  assert.throws(() => new Compiler().compile(spec, options), { message: 'G9_MECHANISM_MIGRATION_REQUIRED:compile' });
  const [render, operation] = Compiler === edge.EdgeStaticCompiler
    ? [edge.generateIndexHtml, 'generateIndexHtml'] : [next.generatePageTsx, 'generatePageTsx'];
  assert.throws(() => render(spec), { message: 'G9_MECHANISM_MIGRATION_REQUIRED:' + operation });
  assert.deepEqual(spec, before);
}

module.exports = { assertBlockedCompiler };
