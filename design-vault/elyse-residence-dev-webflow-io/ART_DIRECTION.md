# Contrato de direção artística · Elyse Residence

Revisão `0458a4cd85670aa39235c192f1d49ab6551de0de0790a7b5e376a53a7b17dbc9`

Narrativa editorial de arquitetura. Alternar enquadramentos de escala ampla, pausas de leitura e provas do projeto em escala humana. A revelação dá tempo à leitura e deixa a visita sempre alcançável.

## P0 · Invariantes

- Preservar o arco imersão → pausa editorial → prova do projeto → convite à visita. Manter um foco dominante por bloco e a ordem de leitura quando a composição se reorganizar no mobile. **Base** Proposta de direção.
- Manter APCA de pelo menos 60 em valor absoluto para os pares texto/superfície e zero overflow horizontal. Medir o texto sobre mídia nos estados em que aparece. **Base** DNA-IR.
- Preservar a ordem das revelações e a desaceleração. Com movimento reduzido, disponibilizar o conteúdo e os controles sem depender de scrub, pinning ou deslocamentos amplos. **Base** Brief L0.
- Expor os detalhes ao abrir o painel. Permitir ir ao fim e voltar ao início com a rolagem interna, mantendo fixa a posição da página. Ao fechar, restaurar o estado semântico fechado. Dimensionar a faixa interna conforme o conteúdo e a viewport. **Base** DNA-IR.
- Permitir abrir, navegar e fechar o painel por teclado. Manter o foco dentro do modal enquanto aberto e devolvê-lo ao acionador ao fechar. **Base** Proposta de direção.
- Usar identidade, mídia, textos e seletores próprios do projeto destinatário. A referência fornece princípios de composição e interação. **Base** Brief L0.
- Usar 16,7 ms por frame como orçamento de movimento. Na revisão do artefato, exigir execução sem erros de runtime e carregamento dos scripts e da mídia com os recursos do projeto ativos. **Base** Brief L0.

## P1 · Faixas de variação propostas

| Eixo | Faixa | Como aplicar |
| --- | --- | --- |
| `typeScaleRatio` | 2.7–4.5 × | Razão entre os tamanhos computados do título principal e do texto corrido no mesmo viewport desktop. |
| `whitespaceRatio` | 0.34–0.56 fração | Parcela da área editorial desktop livre dos blocos de texto, mídia e controles. |
| `gridPrimaryShare` | 0.5–0.68 fração | Fração da largura das duas colunas destinada ao foco dominante, excluindo o vão entre elas. No mobile, a ordem de leitura rege o empilhamento. |
| `bodyMeasureCh` | 58–72 ch | Medida máxima do bloco de leitura no desktop. |
| `mobileGutterPx` | 18–28 px | Margem lateral do conteúdo em viewport móvel. |
| `mobileSectionGapPx` | 48–88 px | Separação entre blocos editoriais móveis. |
| `motionDurationScale` | 0.85–1.1 × | Multiplicador da duração-base das transições temporizadas. O movimento acionado por scroll segue o progresso do seu contêiner. O movimento reduzido é regido por P0. |

## Evidência e lacunas

Origem registrada no DNA-IR `https://elyse-residence-dev.webflow.io/`

A captura do cenário elyse-project-modal registrou 7/7 etapas a 390 × 680. Checkpoints internos medidos em px · 89 → 247 → 466 → 117 → 0. Há 6 de 8 alvos detectados sem exercício.

Os checkpoints em pixels documentam a faixa observada nesse viewport. O ritmo editorial e as faixas P1 são decisões propostas para revisão. APCA, movimento reduzido, teclado, foco, mídia e orçamento de frame exigem verificação no artefato gerado.

- DNA-IR `dd84db5f096bf62d6cca2ab0093d361a83633bc2dddea1131f962635b86faab3`
- Brief L0 `9ce32752e9f2c6fa86bbeacc06a7aebc002eaa2ebed866dca246fee44d219242`

## Aprovação por escopo

A revisão fica pendente até uma pessoa confirmar seu hash para o escopo que vai gerar variantes. Alterações no contrato exigem nova aprovação.

```powershell
node scripts/elyse-art-direction.js status elyse-pilot
node scripts/elyse-art-direction.js approve elyse-pilot
```
