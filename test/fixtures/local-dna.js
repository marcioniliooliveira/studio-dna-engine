'use strict';
const { compileDnaIr } = require('../../src/extractors/dna-ir-compiler');

function localDna() {
  return compileDnaIr({ specimen: 'local-test', tokens: {
    typography: { fonts: { body: 'system-ui, sans-serif' } },
    colors: { palette: { bg: '#131415', text: '#fefefe' } }
  } });
}
module.exports = { localDna };
