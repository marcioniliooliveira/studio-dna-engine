#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { loadCompilerContext } = require('../src/pipeline/compiler-context');
const { verifyMechanismBase } = require('../src/quality/mechanism-fidelity');
const { compileIngestionBrief } = require('../src/extractors/ingestion-brief');
const { immutableWrite } = require('../src/quality/mechanism-artifact');
const { canonicalize } = require('../src/shared/canonical-json');

async function main(argv) {
  const fixture = argv.includes('--fixture');
  const get = flag => { const index = argv.indexOf(flag); return index < 0 ? undefined : argv[index + 1]; };
  if (argv.includes('--help')) {
    process.stdout.write('Usage: node scripts/verify-mechanism-base.js --request request.json [--build]\n       node scripts/verify-mechanism-base.js --fixture [--out qa-reports/mechanism-fidelity]\nNo approval is created for a real request. --fixture uses only isolated synthetic inputs.\n'); return;
  }
  let review, artifactDir, reportDir, root;
  if (fixture) {
    if (get('--request')) throw new Error('Choose a request OR the local synthetic fixture.');
    const parent = path.resolve(get('--out') ?? 'qa-reports/mechanism-fidelity');
    fs.mkdirSync(parent, { recursive: true }); root = fs.mkdtempSync(path.join(parent, 'run-'));
    ({ review } = require('../test/fixtures/mechanism-fidelity').fidelityFixture(root));
    artifactDir = path.join(root, 'artifact'); reportDir = path.join(root, 'evaluations');
    const directionPath = path.join(root, 'fixture-direction.json');
    immutableWrite(directionPath, canonicalize(review.direction));
    immutableWrite(path.join(root, 'verification-request.json'), canonicalize({ contextRoot: root, l1Ref: review.compilerContext.l1Ref,
      directionPath, dataDir: review.dataDir, proposal: review.proposal, artifactDir, reportDir }));
  } else {
    if (!get('--request')) throw new Error('Provide --request or --fixture; no Vault reference is selected implicitly.');
    const request = JSON.parse(fs.readFileSync(path.resolve(get('--request')), 'utf8'));
    if (Object.hasOwn(request, 'approved') || Object.hasOwn(request, 'receipt')) throw new Error('Use the existing trusted human approval store.');
    root = path.resolve(request.contextRoot);
    const compilerContext = loadCompilerContext({ rootDir: root, l1Ref: request.l1Ref });
    review = { compilerContext, direction: JSON.parse(fs.readFileSync(path.resolve(request.directionPath), 'utf8')),
      dataDir: path.resolve(request.dataDir), proposal: request.proposal, ...(request.clientScope ? { clientScope: request.clientScope } : {}) };
    artifactDir = path.resolve(request.artifactDir); reportDir = path.resolve(request.reportDir);
  }
  if (fixture || argv.includes('--build')) require('../src/quality/mechanism-readiness').buildRecoveryBase({ review, outputPath: path.join(artifactDir, 'index.html') });
  const { report, reportPath } = await verifyMechanismBase({ review, artifactDir, reportDir });
  process.stdout.write(`${JSON.stringify({ status: report.status, gates: report.gates, coverage: report.coverage, artifactDir, reportPath }, null, 2)}\n`);
  if (report.status !== 'pass') process.exitCode = 1;
  // Reuse the canonical L0 compiler; it rechecks stored evaluation provenance before linking it.
  const brief = compileIngestionBrief({ dnaIr: review.compilerContext.dnaIr, l1Ref: review.compilerContext.l1Ref,
    mechanismFidelity: { review, artifactDir, reportPath }, objective: 'Recover and verify the approved base before proposing variants.' });
  const briefText = typeof brief === 'string' ? brief : brief.markdown;
  immutableWrite(path.join(path.dirname(reportPath), 'ingestion-brief.md'), briefText);
}

if (require.main === module) main(process.argv.slice(2)).catch(error => {
  process.stderr.write(`${error.stack ?? error.message}\n`); process.exitCode = 1;
});
module.exports = { main };
