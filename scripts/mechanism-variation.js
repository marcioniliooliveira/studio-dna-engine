#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createInterface } = require('node:readline/promises');
const { resolveWorkspacePaths } = require('../src/config/workspace');
const { createVariationService } = require('../src/quality/mechanism-variation-service');
const { readEvaluation, recordPerceptualReview } = require('../src/quality/mechanism-variation-evaluation');

async function main([command, requestFile, ...args]) {
  if (!command || command === '--help') {
    console.log('Usage: node scripts/mechanism-variation.js plan|generate|evaluate|status|review request.json [--data-dir trusted-store]\nreview requires a local interactive human. Selection uses g9 select after accepted G10 review.'); return;
  }
  const at = args.indexOf('--data-dir');
  const dataDir = resolveWorkspacePaths(at < 0 ? {} : { dataDir: args[at + 1] }).dataDir;
  const request = JSON.parse(fs.readFileSync(path.resolve(requestFile), 'utf8'));
  let result;
  if (['plan', 'generate', 'evaluate', 'status'].includes(command)) result = await createVariationService({ dataDir })[command](request);
  else if (command === 'review') {
    if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error('G10_HUMAN_INTERACTIVE_TERMINAL_REQUIRED');
    const evaluation = readEvaluation({ ...request, dataDir });
    if (evaluation.technicalStatus !== 'pass') throw new Error('G10_TECHNICAL_CRITERIA_FAILED');
    const terminal = createInterface({ input: process.stdin, output: process.stdout });
    try {
      console.log(JSON.stringify({ evaluationId: evaluation.id, hypothesis: evaluation.hypothesis, frames: evaluation.frames, objectives: evaluation.objectives }, null, 2));
      const reviewer = (await terminal.question('Nome de quem revisou os quadros e a hipótese: ')).trim(), answers = [];
      for (const criterion of evaluation.hypothesis.perceptualCriteria) {
        console.log(`${criterion.id}: ${criterion.question}`);
        const reviewed = (await terminal.question(`Após inspecionar os pares base/candidato, digite QUADROS ${criterion.frameIds.join(',')}: `)).trim();
        if (reviewed !== `QUADROS ${criterion.frameIds.join(',')}`) throw new Error('G10_HUMAN_FRAMES_REQUIRED');
        const verdict = (await terminal.question('Resultado (accept/reject): ')).trim();
        const rationale = (await terminal.question('Justificativa perceptual: ')).trim();
        answers.push({ criterionId: criterion.id, verdict, rationale, frameIds: criterion.frameIds });
      }
      const confirmation = (await terminal.question(`Digite REVIEW ${evaluation.id}: `)).trim();
      if (confirmation !== `REVIEW ${evaluation.id}`) throw new Error('G10_HUMAN_CONFIRMATION_REQUIRED');
      result = recordPerceptualReview({ ...request, dataDir, confirmedEvaluationId: evaluation.id, reviewer, answers });
    } finally { terminal.close(); }
  } else throw new Error('VARIATION_UNKNOWN_COMMAND');
  console.log(JSON.stringify(result, null, 2)); return result;
}
if (require.main === module) main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { main };
