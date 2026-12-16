'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createInterface } = require('node:readline/promises');
const { loadCompilerContext } = require('../src/pipeline/compiler-context');
const { inspectMechanismDirection, renderMechanismDirectionReview,
  readMechanismApproval, recordMechanismApproval, writeMechanismDirection } = require('../src/design/mechanism-art-direction');

async function main([command, ...args]) {
  if (command === 'draft' && args.length === 2) {
    const [requestPath, outputDir] = args;
    const request = JSON.parse(fs.readFileSync(requestPath, 'utf8'));
    const compilerContext = loadCompilerContext(request.context);
    const { direction, filename: output, ref } = writeMechanismDirection({ ...request, compilerContext, rootDir: path.resolve(outputDir) });
    console.log(JSON.stringify({ revision: direction.revision, status: 'pending', output, ref,
      readiness: inspectMechanismDirection({ direction, compilerContext }) }, null, 2));
    return;
  }
  if (['status', 'approve'].includes(command) && args.length === 3) {
    const [directionPath, l1Root, dataDir] = args;
    const direction = JSON.parse(fs.readFileSync(directionPath, 'utf8'));
    const compilerContext = loadCompilerContext({ rootDir: path.resolve(l1Root), l1Ref: direction.source });
    const input = { direction, compilerContext, dataDir: path.resolve(dataDir) };
    if (command === 'status') {
      const readiness = inspectMechanismDirection(input);
      const receipt = readMechanismApproval(input);
      let status = 'pending';
      if (receipt) {
        try { require('../src/quality/g9-store').currentApproval({ ...input, receipt }); status = 'approved'; }
        catch { status = 'not-current'; }
      }
      console.log(JSON.stringify({ revision: direction.revision, status, readiness }, null, 2));
      return;
    }
    if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error('DIRECTION_HUMAN_INTERACTIVE_TERMINAL_REQUIRED');
    console.log(renderMechanismDirectionReview(input));
    if (inspectMechanismDirection(input).status !== 'reviewable') throw new Error('DIRECTION_PENDING_UNRESOLVED_DECISIONS');
    const terminal = createInterface({ input: process.stdin, output: process.stdout });
    try {
      const reviewer = (await terminal.question('Nome de quem revisou a direção e o conteúdo: ')).trim();
      const answer = (await terminal.question(`Para aprovar para ${direction.clientScope}, digite APROVAR ${direction.revision}: `)).trim();
      const confirmedRevision = /^APROVAR (sha256:[a-f0-9]{64})$/.exec(answer)?.[1];
      console.log(JSON.stringify(recordMechanismApproval({ ...input, reviewer, confirmedRevision }), null, 2));
    } finally { terminal.close(); }
    return;
  }
  console.log('Uso: node scripts/art-direction.js draft <request.json> <output-dir> | status <direction.json> <l1-root> <data-dir> | approve <direction.json> <l1-root> <data-dir>');
  if (command && command !== '--help') process.exitCode = 1;
}

if (require.main === module) main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { main };
