#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createInterface } = require('node:readline/promises');
const { resolveWorkspacePaths } = require('../src/config/workspace');
const { loadCompilerContext } = require('../src/pipeline/compiler-context');
const readiness = require('../src/quality/mechanism-readiness');
const { createG9Service } = require('../src/quality/g9-service');

async function main([command, requestFile, ...args]) {
  if (!command || command === '--help') {
    console.log('Usage: node scripts/mechanism-readiness.js issue|status|generate|select|revoke request.json [--data-dir trusted-store]\nissue reads a local verification request with reportPath. select and revoke require an interactive human confirmation.'); return;
  }
  const at = args.indexOf('--data-dir');
  const dataDir = resolveWorkspacePaths(at < 0 ? {} : { dataDir: args[at + 1] }).dataDir;
  const request = JSON.parse(fs.readFileSync(path.resolve(requestFile), 'utf8'));
  const service = createG9Service({ dataDir });
  let result;
  if (command === 'status' || command === 'generate') result = service[command](request);
  else if (command === 'issue') {
    const direction = JSON.parse(fs.readFileSync(path.resolve(request.directionPath), 'utf8'));
    const compilerContext = loadCompilerContext({ rootDir: path.resolve(request.contextRoot), l1Ref: request.l1Ref });
    result = readiness.issueReadiness({ review: { direction, compilerContext, dataDir, proposal: request.proposal },
      artifactDir: path.resolve(request.artifactDir), reportPath: path.resolve(request.reportPath) });
  } else if (command === 'select' || command === 'revoke') {
    if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error('G9_HUMAN_INTERACTIVE_TERMINAL_REQUIRED');
    const terminal = createInterface({ input: process.stdin, output: process.stdout });
    try {
      console.log(JSON.stringify(request, null, 2));
      const reviewer = (await terminal.question('Nome de quem revisou: ')).trim();
      const expected = command === 'select' ? request.confirmedArtifactDigest : request.confirmedRevision;
      const answer = (await terminal.question(`Digite ${command.toUpperCase()} ${expected}: `)).trim();
      if (answer !== `${command.toUpperCase()} ${expected}` || !reviewer) throw new Error('G9_HUMAN_CONFIRMATION_REQUIRED');
      if (command === 'select') result = readiness.selectVariant({ ...request, dataDir, reviewer });
      else { require('../src/quality/g9-store').revokeApproval({ ...request, dataDir }); result = { status: 'revoked', clientScope: request.clientScope }; }
    } finally { terminal.close(); }
  } else throw new Error('G9_UNKNOWN_COMMAND');
  console.log(JSON.stringify(result, null, 2));
  return result;
}
if (require.main === module) main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { main };
