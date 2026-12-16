'use strict';

// Compatibility entry points. Only the versioned mechanism compiler may build.
const { denyLegacy } = require('../quality/mechanism-readiness');

function compileSection() { denyLegacy('compileSection'); }
function createH02SectionExecutor() {
  return async function executeH02Section() { denyLegacy('executeH02Section'); };
}

module.exports = { compileSection, createH02SectionExecutor };
