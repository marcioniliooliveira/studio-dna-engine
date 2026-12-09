# Plano de correção global do workflow

Atualizado em 9 de dezembro de 2026. Os incrementos 1–4 estão implementados e exercitados por fixtures locais; 5–8 permanecem planejados. O snapshot é experimental. Aprovação de direção, integridade do DNA-IR e fidelidade do HTML são verificações distintas.

## Estado desta versão

| Incremento | Estado e evidência disponível |
| --- | --- |
| 1 — Contratos | Implementado: mecanismos, evidência, derivação, unidades e comparadores tipados. `test/mechanism-contracts.test.js`. |
| 2 — Descoberta | Implementado com cobertura parcial explícita; tecnologias e alvos não observados conservam lacunas. [Plano de descoberta](mechanism-discovery-plan.md). |
| 3 — Contexto | Implementado: `mechanismCapture`/contratos preservados no DNA-IR, L1 imutável e contexto do compilador verificado por digest. [Plano de contexto](mechanism-context-plan.md). |
| 4 — Direção e conteúdo | Implementado: destinação por mecanismo, P0/P1, conteúdo por escopo e recibo humano vinculado à revisão. [Uso, limites e evidências](mechanism-direction-plan.md). |
| 5–8 | Planejados na sequência abaixo. Nenhum resultado deste snapshot comprova fidelidade visual integral ou autorização unificada em todos os acessos. |

Validação observada em 09/12/2026: 19 testes de direção (com Chromium headless), 47 de contratos/contexto/pipeline, 10 de compatibilidade, gate cinético local com 8 cenários e 26 verificações; lint de 514 arquivos. Nenhuma execução na OP-XY. As demais frentes de código presentes no snapshot não recebem certificação global por esses resultados.

## Próxima implementação: incremento 5

1. Gerar um artefato-base imutável usando o L1 e a direção revisada; registrar digest do HTML, ambiente, breakpoints e estados.
2. Mapear cada requisito P0/P1 aos consumidores reais do compilador. Consumidor ausente, conteúdo descartado e requisito `not-evaluated` produzem bloqueio localizado.
3. Comparar estrutura (contenção, camadas, cardinalidade e ordem), tipografia (fonte carregada, métricas, segmentação e quebra de linha) e dinâmica (driver, unidades, curva, fases, ida/volta, pausa/retomada e estado).
4. Criar fixtures leves que falhem quando reveal vira elemento estático, unidade muda, camada desaparece, curva diverge ou o eixo mobile fica incorreto. Usar tolerâncias do mecanismo, sem um único limiar global.
5. Emitir relatório por mecanismo/cenário com referência, destino, diferença, tolerância e etapa responsável. Só declarar conformidade nos domínios medidos.

Critério de saída: as mutações negativas são detectadas; a base preservada passa nos mesmos comparadores; nenhuma lacuna obrigatória é promovida a aprovação. Referências reais só entram em validação posterior e com escopo de captura controlado.

## Objetivo

Exigir evidência e contratos executáveis de estrutura, tipografia e dinâmica antes de gerar novas variantes. Aplicar o mesmo protocolo a qualquer referência, com adaptadores que declarem quais mecanismos conseguem observar e reproduzir.

O principal risco é transformar presença de elementos em uma declaração de fidelidade. Cada aprovação deverá identificar mecanismos, cenários, propriedades e relações efetivamente comprovados. A cobertura automática dependerá da capacidade dos adaptadores e do acesso à referência.

## Ordem de implementação

| Incremento | Correção global e pontos de integração | Critério de aceite |
| --- | --- | --- |
| 1 | Definir contratos de mecanismo, evidência, derivação e verificação em `icm/_core/`, mantendo os leitores legados. | Unidade, alvo, driver, cenários, incerteza, criticidade e critérios de comparação são verificáveis. Artefatos antigos continuam legíveis e mostram a qualificação disponível. |
| 2 | Corrigir descoberta e captura em `src/core/ui-ux-extractor.js`, `src/cdp/` e `src/capture/`. | Detectar estruturas e revelações por observação, registrar contêineres, pseudo-elementos, callbacks, custom properties e fronteiras responsivas. Cortes e mecanismos desconhecidos aparecem como lacunas. |
| 3 | Preservar os contratos no DNA-IR e no contexto de compilação em `src/extractors/` e `src/pipeline/pipeline-runner.js`. | A ida e volta captura → IR → entrada do compilador conserva os campos e amostras requeridos. O L0 aponta para o L1 versionado consumido pelo build. |
| 4 | Generalizar a direção artística e o mapeamento de conteúdo em `src/design/`. | Cada mecanismo tem uma destinação explícita. P0 e P1 possuem origem, intenção e comparadores. As decisões criativas relevantes recebem aprovação vinculada ao pacote de evidência. |
| 5 | Verificar um artefato-base produzido pelos compiladores existentes, com os gates de estrutura, tipografia, dinâmica e integração. | As regressões rejeitam elemento estático no lugar de reveal, troca de unidade, perda de camadas, curva alterada e eixo mobile errado. A base usa o contexto real do projeto. |
| 6 | Unificar a autorização de geração e promoção em CLI, MCP, pipeline e bancada. | Uma chamada direta ao builder também exige os recibos atuais. Falha, ausência de evidência ou `not-evaluated` em um requisito bloqueia novas variantes. |
| 7 | Generalizar os operadores de variação a partir dos mecanismos já comprovados. | Cada proposta declara hipótese de valor, eixos, limites, dependências e comparação. A avaliação final exige conformidade técnica e julgamento perceptual independente. |
| 8 | Validar a generalização e atualizar os estágios ICM, as diretivas e as skills conflitantes. | Fixtures heterogêneos, o caso Elyse e outra referência de família distinta passam pelos mesmos portões. Dados e patches de cliente permanecem isolados. |

## Bloqueio de novas variantes

Evidência qualificada → DNA-IR íntegro → derivação definida → artefato-base conforme → prontidão para variar → candidato avaliado.

Os gates iniciais bloqueiam a passagem antes da geração. Os gates de conformidade comprovam o artefato-base. Cada candidato posterior recebe sua própria avaliação no mesmo artefato que será mostrado na bancada.

## Entrega esperada

Um mecanismo perdido produz um achado localizado com evidência, diferença e etapa responsável. Uma transformação deliberada fica documentada no contrato do cliente. Os gates aprovam apenas o escopo que mediram.

[Contratos, gates, tolerâncias, decisões arquiteturais e regressões propostas](docs/workflow/ESPECIFICACAO_GLOBAL_WORKFLOW.md)

[Auditoria histórica que fundamenta o plano](docs/workflow/AUDITORIA_ELYSE.md)
