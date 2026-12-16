# Continuação exclusiva — Elyse Residence

Decisão humana atual: trabalhar somente com Elyse Residence para preservar a continuidade da direção artística. Esta decisão fixa o escopo; não aprova uma nova revisão artística nem autoriza gerar variantes.

Cliente de destino: `piloto-elyse-luxe`. Fonte única: `https://elyse-residence-dev.webflow.io/`. Evidência local de trabalho em `qa-reports/`; manter `copias/` imutável. Não usar briefing, composições ou variantes de outro cliente como entrada.

## Evidência de origem

- Observação verificada: `qa-reports/elyse-observation/run-jPHkwo/reference-report.json`; digest `sha256:4d6d046b210cbd76ab9a6918a384a742ac23208bfdca3bce39ecfe4b65afcf1e`. São 33 amostras declaradas, com retenção no L1, em desktop/mobile/reduced-motion. Não certifica replay.
- Resposta HTML observada: `sha256:c1fc4f3c895cfb890ee9485899191ed85ede5922c4cc0508c5db64a5c3111c46`. O digest não congela scripts, fontes ou mídia remota.
- Coleta suplementar: `qa-reports/elyse-recovery-2026-12-11-a/browser-probes.json`, mesma revisão HTML, duas viewports. Ler resultados internos dos probes; arrays externos de erros vazios não significam sucesso funcional.
- Preparação contratual: `qa-reports/elyse-preparation-2026-12-11/scope.json` e `linked-observation-plan.json`. Quinze registros representam cinco grupos de probes em três cenários; não equivalem a quinze mecanismos completos recuperados. Valores de checkpoints são observações de origem, sem consumidor ou trajetória contínua certificados.

## Lacunas que permanecem abertas

1. Hover do FAQ desktop expirou no probe suplementar. Enter/Space não provaram mudança de estado nesse cenário.
2. A galeria ainda estava em movimento em amostras de retorno. Espera fixa não demonstra repouso nem erro de replay.
3. Na segunda miniatura mobile, o índice permaneceu 0 após o clique. Confirmar visibilidade, alvo, propriedade de estado e conclusão da transição antes de atribuir a causa ao site.
4. A seção de cards do print corresponde, por ordem/semântica da coleta suplementar, à seção `beliefs`. No primeiro snapshot desktop, a quinta seção contém 53 nós, cinco superfícies com `backdrop-filter: blur(6px) opacity(0)`, títulos Fragment Glare italic e corpo Inter 28 Pt. A associação entre coletas é inferida; não usar esse estado fora da viewport como aparência final dos cards.
5. Topologia das máscaras, agrupamento do texto, crop/mídia, blur ativo, revelações, drivers/callbacks, easing e comportamento responsivo da seção exigem contratos próprios. A descoberta existente ainda registra centenas de lacunas por cenário.
6. A pasta local `clientes/piloto-elyse-luxe` tem ativos e preview histórico; na inspeção atual faltam `DNA.md`, `brand-spec.json` e `site/index.html`. Nenhuma certificação histórica é evidência de uma base executável atual.
7. `inspect_reference` do MCP relata um `index.html` que a inspeção direta deste workspace não encontrou. Não presumir equivalência entre o acervo do servidor MCP e o checkout local.

## Correção global desta etapa

O plano de referência agora admite a faceta `surface`. O verificador consulta os campos de superfície já capturados, incluindo `backdropFilter` e `backgroundColor`; antes eles eram ignorados ao comparar probes CSS. A matriz só acrescenta `surface` quando declarada, preservando a leitura de relatórios anteriores. Regressão local: `test/e2e/reference-surface.test.js`, com blur/fundo na ida e volta, desktop e mobile, captura e L1.

## Ordem até a autorização de variantes

1. Qualificar os contratos da seção, incluindo estrutura, tipografia, superfícies, mídia e movimento, com amostras de entrada, intermediárias, pausa, retorno e reduced-motion. Reter medições em L1 versionado; não converter estados finitos em promessa de replay contínuo.
2. Preparar direção por mecanismo da própria Elyse: P0 preserva os mecanismos necessários; P1 só recebe intervalos/alternativas com justificativa e checks. As prioridades `optional` dos registros de amostras não autorizam omitir mecanismos da seção.
3. Resolver consumidores e compilar/verificar a base imutável em G4–G8. Consumidor ausente continua bloqueando; não reescrever HTML para contornar.
4. Apresentar a revisão artística exata e a base para aprovação humana; não reutilizar aprovação antiga para novos dados.
5. Revalidar G9 e preparar hipótese/plano de operadores. Gerar somente após autorização do usuário; seleção humana e G10 seguem separados.

Situação: origem parcialmente classificada; P0/P1 ainda não formalizados para a nova evidência, base/replay não verificados e G9 bloqueado. Nenhuma variante gerada nesta preparação.

## Resultados desta continuação

- `npm run lint`: 560/560 arquivos, nenhuma falha de sintaxe.
- `node --test test/mechanism-generalization.test.js`: 12/12.
- `node --test test/e2e/mechanism-generalization.test.js`: 1/1 na execução isolada (44,1 s). Duas execuções anteriores atingiram o timeout de 60 s; não foram apagadas nem consideradas positivas.
- `test/e2e/reference-surface.test.js`: passou em duas execuções headless, demonstrando captura/L1 de blur e fundo na ida/volta; nenhum replay foi avaliado por esse fixture.
- `qa-reports/elyse-linked-observation/run-JomDnT/reference-report.json`: **fail**. Desktop/mobile 11/11 cada; reduced-motion 10/11, interrompido pelo fechamento do navegador. As 33 amostras declaradas têm vínculo/proveniência contratual, e o pacote contratual foi retido sem perdas nos três L1. Consumidor, qualificação e replay seguem `not-evaluated`.
- `qa-reports/elyse-beliefs-observation/run-YPfym7/reference-report.json`: **fail**. Desktop 16/41, reduced-motion 14/41. O primeiro card, em `forward`, apresentou `blur(6px) opacity(1)` na leitura independente e `blur(6px) opacity(0)` no snapshot. Isso demonstra divergência entre leituras em momentos diferentes; a causa temporal ainda requer investigação. Ambos os cenários excederam o orçamento e fecharam o navegador, impedindo a sequência completa.

Próxima correção técnica prioritária: reduzir o custo das leituras por probe, medir a separação temporal entre captura/observação e qualificar estabilização ou trajetória ativa com orçamento explícito. A amostragem atual faz chamadas sequenciais por alvo após coletar o snapshot; não certificar estado dinâmico usando apenas espera fixa nem relaxar tolerâncias para esconder diferenças. Criar regressão com revelação de superfície assíncrona antes de mudar esse comportamento. Revalidar o plano dos cards e reduced-motion após a correção, preservando os relatórios negativos.
