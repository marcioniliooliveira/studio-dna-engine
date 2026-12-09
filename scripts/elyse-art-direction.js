'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { createInterface } = require('node:readline/promises');
const { ELYSE_SLUG, compileReferenceArtDirection, loadContract,
  readApproval, recordApproval } = require('../src/design/reference-art-direction');

const root = path.resolve(__dirname, '..');
const vault = path.join(root, 'design-vault', ELYSE_SLUG);
const dataDir = path.join(root, 'data');
const artifact = path.join(vault, 'art-direction.json');

const thesis = 'Narrativa editorial de arquitetura. Alternar enquadramentos de escala ampla, pausas de leitura e provas ' +
  'do projeto em escala humana. A revelação dá tempo à leitura e deixa a visita sempre alcançável.';

const p0 = [
  { id: 'editorial-rhythm', basis: 'art-direction', rule: 'Preservar o arco imersão → pausa editorial → prova do projeto → convite à visita. Manter um foco dominante por bloco e a ordem de leitura quando a composição se reorganizar no mobile.' },
  { id: 'legibility', basis: 'dna-ir', rule: 'Manter APCA de pelo menos 60 em valor absoluto para os pares texto/superfície e zero overflow horizontal. Medir o texto sobre mídia nos estados em que aparece.' },
  { id: 'motion-intent', basis: 'brief-l0', rule: 'Preservar a ordem das revelações e a desaceleração. Com movimento reduzido, disponibilizar o conteúdo e os controles sem depender de scrub, pinning ou deslocamentos amplos.' },
  { id: 'project-detail', basis: 'dna-ir', rule: 'Expor os detalhes ao abrir o painel. Permitir ir ao fim e voltar ao início com a rolagem interna, mantendo fixa a posição da página. Ao fechar, restaurar o estado semântico fechado. Dimensionar a faixa interna conforme o conteúdo e a viewport.' },
  { id: 'accessible-dialog', basis: 'art-direction', rule: 'Permitir abrir, navegar e fechar o painel por teclado. Manter o foco dentro do modal enquanto aberto e devolvê-lo ao acionador ao fechar.' },
  { id: 'original-material', basis: 'brief-l0', rule: 'Usar identidade, mídia, textos e seletores próprios do projeto destinatário. A referência fornece princípios de composição e interação.' },
  { id: 'runtime-budget', basis: 'brief-l0', rule: 'Usar 16,7 ms por frame como orçamento de movimento. Na revisão do artefato, exigir execução sem erros de runtime e carregamento dos scripts e da mídia com os recursos do projeto ativos.' }
];

const p1 = {
  typeScaleRatio: { min: 2.7, max: 4.5, unit: '×', intent: 'Razão entre os tamanhos computados do título principal e do texto corrido no mesmo viewport desktop.' },
  whitespaceRatio: { min: 0.34, max: 0.56, unit: 'fração', intent: 'Parcela da área editorial desktop livre dos blocos de texto, mídia e controles.' },
  gridPrimaryShare: { min: 0.50, max: 0.68, unit: 'fração', intent: 'Fração da largura das duas colunas destinada ao foco dominante, excluindo o vão entre elas. No mobile, a ordem de leitura rege o empilhamento.' },
  bodyMeasureCh: { min: 58, max: 72, unit: 'ch', intent: 'Medida máxima do bloco de leitura no desktop.' },
  mobileGutterPx: { min: 18, max: 28, unit: 'px', intent: 'Margem lateral do conteúdo em viewport móvel.' },
  mobileSectionGapPx: { min: 48, max: 88, unit: 'px', intent: 'Separação entre blocos editoriais móveis.' },
  motionDurationScale: { min: 0.85, max: 1.10, unit: '×', intent: 'Multiplicador da duração-base das transições temporizadas. O movimento acionado por scroll segue o progresso do seu contêiner. O movimento reduzido é regido por P0.' }
};

function reviewText(contract) {
  const e = contract.evidence;
  const basis = { 'dna-ir': 'DNA-IR', 'brief-l0': 'Brief L0', 'art-direction': 'Proposta de direção' };
  return [
    '# Contrato de direção artística · Elyse Residence', '',
    'Revisão `' + contract.contractHash + '`', '', contract.thesis, '',
    '## P0 · Invariantes', '',
    ...contract.p0.map(item => `- ${item.rule} **Base** ${basis[item.basis]}.`), '',
    '## P1 · Faixas de variação propostas', '',
    '| Eixo | Faixa | Como aplicar |', '| --- | --- | --- |',
    ...Object.entries(contract.p1).map(([axis, rule]) => '| `' + axis + '` | ' +
      `${rule.min}–${rule.max} ${rule.unit} | ${rule.intent} |`), '',
    '## Evidência e lacunas', '',
    ...(e.sourceUrl ? ['Origem registrada no DNA-IR `' + e.sourceUrl + '`', ''] : []),
    `A captura do cenário ${e.scenarioId} registrou ${e.capturedSteps}/${e.plannedSteps} etapas a ${e.viewport.width} × ${e.viewport.height}. ` +
      `Checkpoints internos medidos em px · ${e.scrollCheckpointsPx.join(' → ')}. ` +
      `Há ${e.unexercisedTargets} de ${e.totalTargets} alvos detectados sem exercício.`, '',
    'Os checkpoints em pixels documentam a faixa observada nesse viewport. O ritmo editorial e as faixas P1 são decisões propostas para revisão. ' +
      'APCA, movimento reduzido, teclado, foco, mídia e orçamento de frame exigem verificação no artefato gerado.', '',
    '- DNA-IR `' + e.dnaIrHash + '`', '- Brief L0 `' + e.briefHash + '`', '',
    '## Aprovação por escopo', '',
    'A revisão fica pendente até uma pessoa confirmar seu hash para o escopo que vai gerar variantes. ' +
      'Alterações no contrato exigem nova aprovação.', '',
    '```powershell', 'node scripts/elyse-art-direction.js status elyse-pilot',
    'node scripts/elyse-art-direction.js approve elyse-pilot', '```', ''
  ].join('\n');
}

async function main([command, ...args]) {
  if (command === 'draft' && args.length === 2) {
    const [dnaPath, briefPath] = args;
    const dnaIr = JSON.parse(fs.readFileSync(dnaPath, 'utf8'));
    const ingestionBrief = fs.readFileSync(briefPath, 'utf8');
    const contract = compileReferenceArtDirection({ dnaIr, ingestionBrief, referenceSlug: ELYSE_SLUG, thesis, p0, p1 });
    fs.writeFileSync(artifact, `${JSON.stringify(contract, null, 2)}\n`, 'utf8');
    fs.writeFileSync(path.join(vault, 'ART_DIRECTION.md'), reviewText(contract), 'utf8');
    console.log(JSON.stringify({ contractHash: contract.contractHash, artifact }, null, 2));
    return;
  }
  if (['status', 'approve'].includes(command) && args.length === 1 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(args[0])) {
    const [clientScope] = args;
    const contract = loadContract(artifact);
    if (command === 'status') {
      const approval = readApproval({ dataDir, contract, clientScope });
      console.log(JSON.stringify({ clientScope, contractHash: contract.contractHash,
        status: approval ? 'approved' : 'pending', approval }, null, 2));
      return;
    }
    if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error('A aprovação requer um terminal interativo.');
    console.log(reviewText(contract));
    const terminal = createInterface({ input: process.stdin, output: process.stdout });
    try {
      const reviewer = (await terminal.question('Nome de quem aprova: ')).trim();
      const confirmation = (await terminal.question(`Para aprovar para ${clientScope}, digite APROVAR seguido do hash da revisão: `)).trim();
      const confirmedHash = /^APROVAR ([a-f0-9]{64})$/.exec(confirmation)?.[1];
      const receipt = recordApproval({ dataDir, contract, clientScope, reviewer, confirmedHash });
      console.log(JSON.stringify(receipt, null, 2));
      return;
    } finally {
      terminal.close();
    }
  }
  console.log('Uso: node scripts/elyse-art-direction.js draft <dna-ir.json> <INGESTION_BRIEF.md> | status <escopo> | approve <escopo>');
  if (command && command !== '--help') process.exitCode = 1;
}

if (require.main === module) main(process.argv.slice(2)).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
