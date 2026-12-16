# Plano de correção global do workflow

Atualizado em 16 de dezembro de 2026. O snapshot é experimental. Os incrementos 1–8 continuam vigentes nos domínios documentados. A sequência abaixo incorpora a revisão do RFC-003 e a [auditoria de 16/12](docs/AUDIT_E2E_REPORT.md). Aprovação de direção, integridade do DNA-IR e fidelidade do HTML são verificações distintas.

O [RFC-002 revisado](docs/workflow/RFC-002-REVISADO.md) incorpora marca executável, admissão atômica, testes adversariais, propostas restritas e infraestrutura de evidência. Preserva os contratos/L1/recibos atuais e corrige podagem destrutiva, simplificação cinética, normalização estética e garantias universais. O [plano do incremento 5](mechanism-fidelity-plan.md) registra a implementação e seus limites; a autoridade G9 do incremento 6 está implementada no domínio HTML/CSS 2D; [uso, migração e limites](docs/workflow/INCREMENTO-6-USO.md).

## Sequência ativa após a auditoria

**Risco principal.** O sistema pode preservar perfeitamente um recorte errado e aprovar seu próprio erro. Cada etapa precisa de alvos esperados definidos independentemente, observações da fonte e controles negativos. A única referência real no escopo atual é a Elyse. Os fixtures sintéticos exercitam o motor sem introduzir outra direção estética.

| Etapa | Entrega e prova de saída |
| --- | --- |
| Pre-Wave 1A · BT-001/002/003 | Lint com saída não zero, alvo estático explícito e único, resultado MCP inferior a 6 KiB ou erro limitado. [Comandos e contrato](scripts/README.md) e [medições](docs/workflow/evidence/pre-wave-1a-benchmark.json). |
| Pre-Wave 1B · BT-007/008 | Tornar o fixture chat-orb offline e fechar browser e servidor também em falhas. Reproduzir e classificar as 84 falhas históricas por causa, migrar expectativas antigas de DAG e autorização, manter negativos G9/H02. Exigir término de `npm test` e gates de CI sem exclusões, encerramento forçado ou perda de cobertura. |
| Wave 1 · BT-004 | Começar pelo reveal assíncrono com erro reproduzível. Na seção de valores da Elyse, coletar probes independentes no mesmo frame da observação sempre que possível, por lote de IDs. Medir timestamps, desvio entre leituras, bytes retransmitidos, custo e erro por alvo na ida, pausa, retorno e movimento reduzido. Conservar L1, verificador independente e tolerâncias. Divergência temporal é hipótese até a medição. |
| Wave 2 · BT-005/006/009/010 | Vincular identidade estrutural, visual, temporal e função editorial por estado. Testar pin, sticky, texto dividido e elementos repetidos com recortes anotados e sequência de frames. Documentar precedência de regras e exceções de marca. Exercitar conflito por hash, journal e rollback. Isolar auxiliares por escopo e derivar o índice de estado dos artefatos. |
| Wave 3 · BT-011/012 | Descrever drivers, dependências, parâmetros tipados e interações num grafo por mecanismo. Separar inferência causal de observação, testar intervenções e manter desconhecidos explícitos. Admitir itens no Vault por perfil, com manifesto de dependências, hashes e prova em origem isolada. |
| Wave 4 · Direção | Relacionar hipótese artística, alternativas, confiança e evidência a briefing, conteúdo, P0 e faixas P1 por mecanismo. Aprovação humana vinculada à revisão do L1 e à direção antes de `buildRecoveryBase`. Alterações relevantes invalidam o recibo. |
| Wave 5 · Base | Qualificar cada consumidor por mecanismo. Medir replay G4–G8 por breakpoint e estado sobre o mesmo artefato imutável do preview. Ausência de consumidor ou de amostra obrigatória bloqueia. |
| Wave 6 · Variação | Revalidar G9, dependências e aprovação vigente em cada acesso. Cada operador precisa de hipótese explícita, parâmetros dentro de P1 e preservação de P0. |
| Wave 7 · Escolha | G10 por candidato, crítica perceptual cega e independente, seleção humana e registro isolado das decisões. Verificar se o efeito pretendido ocorreu sem perder os demais mecanismos. |
| Wave 8 · Generalização | Somente após autorização de novo escopo, repetir em famílias externas reservadas para avaliação. Publicar limites por família, mecanismo e consumidor. |

### Critérios do benchmark e das decisões de infraestrutura

- **Observado em 1A.** O benchmark anterior tentava gerar direções por uma entrada bloqueada por G9 e estimava paralelismo com espera artificial. A versão 2 conserva N0, cardinalidade e assinatura PNG. Acrescenta chamadas stdio reais em workspace temporário, com oráculo por cenário, bytes e p50/p95. A bateria local reutiliza os gates cinético e de generalização sem abrir referências reais.
- **Cobertura a ampliar.** Fixar o inventário esperado antes da execução. Por mecanismo, viewport e estado, registrar descoberta, identificação, localização, observação, explicação, parametrização, retenção, replay, verificação, possibilidade de variação e autorização. Medir precisão, revocação, perdas entre etapas, erro espacial e temporal. Publicar denominadores, ausentes, duplicados, timeouts e casos sem suporte. Conservar separadas proveniência, medição e decisão humana.
- **Infraestrutura sob medição.** Comparar CLI, MCP e reutilização de browser com contextos isolados no mesmo workload. Medir partida fria, chamadas aquecidas, memória da árvore de processos, vazamento, recuperação e isolamento antes de escolher daemon, novos pacotes ou armazenamento por hash. Exigir restauração e preview offline antes de migrar evidências. Limites sugeridos de ferramentas, linhas e RAM continuam hipóteses.
- **Autoridade.** A solicitação atual autoriza 1A e a consolidação do benchmark. O [ledger histórico](.agents/audit-e2e-ledger.json) conserva o diagnóstico original. A próxima etapa é 1B. A abertura da Wave 1 depende da revisão dos critérios pendentes da auditoria, inclusive fluxo executado, segmentação, preservação e aprovação do próximo corte. Nenhuma dessas medições libera variantes.

### Evidência local de 16/12/2026

| Execução | Resultado observado | Limite da prova |
| --- | --- | --- |
| `npm run lint` e `npm run test:prewave` | 570 arquivos, 32 testes passaram. `npm run test:mcp` também passou separadamente nos 19 testes incluídos. | Windows, Node 26.13.1. CI remota e suíte integral pendentes. |
| [Benchmark v2](docs/workflow/evidence/pre-wave-1a-benchmark.json) | 15 cenários × 20 chamadas. 80 acertos de seleção, 120 recusas por seletor e 100 por excesso. A maior resposta da série mediu 624 bytes. Teste separado aceitou 6.143 e bloqueou 6.144 bytes. | Resultado da ferramenta de recorte estático. Outras ferramentas MCP e custo de entrada não estão limitados por esse contrato. |
| `npm run benchmark:local` | Benchmark, 8 cenários cinéticos com 26 verificações e 13 testes de generalização passaram. | Chromium headless nos gates locais. Sem reexecução da referência publicada. |
| `node --test --test-concurrency=1 test/continuous-replay.test.js test/capture-elyse-recovery.test.js test/e2e/reference-surface.test.js` | 6 testes passaram, incluindo identidade da fonte, easing, máscara e retenção de blur e fundo na ida e na volta. | O fixture de superfície não prova replay do reveal assíncrono. [Divergência real preservada](docs/workflow/evidence/ELYSE-CONTINUATION.md). |

O alvo de 10 mil parágrafos teve mediana de 477,60 ms na primeira série exploratória e 63,64 ms após trocar a união de seletores por uma travessia ordenada de slots. A série final registrou p95 de 130,59 ms nesse alvo e 373,45 ms com o bloco grande vizinho ao alvo. São observações locais de execuções distintas. O orçamento restringe a resposta, mas o processo ainda lê e analisa o documento inteiro.

## Histórico dos incrementos 1–8

| Incremento | Estado e evidência disponível |
| --- | --- |
| 1 — Contratos | Implementado: mecanismos, evidência, derivação, unidades e comparadores tipados. `test/mechanism-contracts.test.js`. |
| 2 — Descoberta | Implementado com cobertura parcial explícita; tecnologias e alvos não observados conservam lacunas. [Plano de descoberta](mechanism-discovery-plan.md). |
| 3 — Contexto | Implementado: `mechanismCapture`/contratos preservados no DNA-IR, L1 imutável e contexto do compilador verificado por digest. [Plano de contexto](mechanism-context-plan.md). |
| 4 — Direção e conteúdo | Implementado: destinação por mecanismo, P0/P1, conteúdo por escopo e recibo humano vinculado à revisão. [Uso, limites e evidências](mechanism-direction-plan.md). |
| 5 — Conformidade da base | Caminho experimental HTML/CSS 2D implementado, com G4–G8, base compilada, relatórios imutáveis e matriz F01–F12. [Uso e limites](docs/workflow/INCREMENTO-5-USO.md). |
| 6 — Prontidão | G9 unificado no domínio contratado; consumidores não migrados bloqueiam. [Uso e limites](docs/workflow/INCREMENTO-6-USO.md). |
| 7 — Variantes | Operadores por mecanismo, hipóteses, G10 e revisão humana separada. [Uso e limites](docs/workflow/INCREMENTO-7-USO.md). |
| 8 — Transferência e ICM | Plano/runner versionado, matriz de capacidades, ICM/diretivas/skills alinhados; 78/78 probes em seis cenários reais. Isso não certifica replay completo. [Evidência e lacunas](mechanism-generalization-plan.md). |

Validação observada em 09/12/2026: 19 testes de direção (com Chromium headless), 47 de contratos/contexto/pipeline, 10 de compatibilidade, gate cinético local com 8 cenários e 26 verificações; lint de 514 arquivos. Nenhuma execução na OP-XY. As demais frentes de código presentes no snapshot não recebem certificação global por esses resultados.

Incremento 5, observado em 10/12/2026: 34 regressões novas, 66 testes de compatibilidade, 240 medições G4–G8 em três cenários e repetição sobre o mesmo pacote sem recompilar. Gate cinético 8/26 e lint 525 passaram. Os [limites e artefatos](mechanism-fidelity-plan.md#execução-observada--10122026) delimitam a prova local; a evidência G9 desta rodada está no [plano do incremento 6](mechanism-readiness-plan.md). Validação heterogênea permanece pendente.

Incremento 7, conferido em 11/12/2026: `gate:variation` passou 15 testes, incluindo 10 cenários de integração; base e candidatos medidos em desktop/mobile/reduced-motion com 246 amostras por artefato. Operadores de estilo, perfis cinéticos e ordem estrutural usam hipóteses explícitas da revisão aprovada. G10 técnico não substitui revisão perceptual ou escolha humana. [Plano/evidência](mechanism-variation-plan.md) e [uso/limites](docs/workflow/INCREMENTO-7-USO.md). Nenhuma referência real foi executada nesta rodada.

Incremento 8, observado em 11/12/2026: Elyse 33/33 e Khanh Nguyen 45/45 probes, sem perda na retenção captura/L1/contexto. Maior diferença entre leitura da fonte e captura: 0,01 px. Direções novas pendentes; zero aprovações/variantes. Gate de generalização 10/10, variação 15/15, cinético 8/26 e MCP 18/18. [Uso](docs/workflow/INCREMENTO-8-USO.md), [matriz versionável](docs/workflow/evidence/incremento-8-reference-summary.json) e [refinamentos prioritários](mechanism-generalization-plan.md#capacidades-ainda-não-comprovadas-e-refinamentos-prioritários). A validação heterogênea desta rodada é de observação/retenção; consumidores adicionais e trajetórias completas exigem trabalho posterior.

## Incremento 5: implementação e contrato de saída

O incremento entrega G4–G8 sobre uma base compilada de escopo HTML/CSS 2D. G9 é a autoridade comum do incremento 6 para o domínio contratado; G10 avalia os candidatos posteriores. A base exige a revisão humana vigente e uma escolha P1 explícita, sem criar uma dependência circular de prontidão para construí-la.

| Etapas | Entrega | Prova exigida |
| --- | --- | --- |
| 5.1–5.2 | Plano/relatórios externos versionados, esperados independentes, cenários e autorização. | Bloquear fonte/recibo divergentes, cenário ausente e falso pass por `received`. |
| 5.3 | Manifesto campo → consumidor → alvo → check e primeiro positivo pelo compositor. | Conteúdo/parametrização chegam ao artefato; falta de consumidor bloqueia. |
| 5.4–5.5 | Observadores de estrutura, tipografia, dinâmica e integração. | Revelações, width/pseudos, trilho interno, estados e condições responsivas medidos no browser. |
| 5.6 | Matriz F01–F12 e casos gerados com seed/redução de contraexemplo. | Negativos alteram o HTML/CSS/runtime, inclusive mantendo metadata e seletores plausíveis. |
| 5.7–5.8 | Runner, índice L0 e compatibilidade/verificação independente. | Mesmo pacote imutável no QA e no preview, relatórios localizados e gates pertinentes preservados. |

Critério de saída: positivos compilados e negativos detectados em todas as famílias declaradas; nenhum requisito obrigatório ignorado, sem medição ou com artefato divergente. Aprovação artística não substitui prova técnica, nem o inverso. O [plano detalhado](mechanism-fidelity-plan.md) define entradas, artefatos, comparadores, tolerâncias, invalidação, arquivos candidatos e ordem de verificação. Primeira implementação usa fixtures locais headless; nenhuma execução na OP-XY.

## Incorporação do RFC ao roadmap

| Proposta aproveitada | Destino | Condição |
| --- | --- | --- |
| Marca executável e drift por papel | 5: medir o contrato existente; 6: integrar CLI/projeções de marca | Reutilizar `DESIGN.md`/brand-spec/direção; nenhuma nova autoridade ou limiar estético global. |
| Admissão atômica e CAS | Endurecimento de ingestão por necessidade, sem bloquear 5 | Pacotes parciais íntegros têm lacunas explícitas; CAS respeita isolamento e política de evidência visual. |
| PBT e verificadores independentes | 5, ampliado em 8 | Seed, domínio, orçamento e contraexemplo; esperado não calculado pelo builder. |
| Solver e patches restritos | 7, após autoridade de 6 | Propostas com hipótese de valor, revisão-base e dependências; não uniformizar curvas/densidade automaticamente. |
| CLI/MCP e estado de execução | 6 | Reusar ledger/SQLite, referências L0/L1 e recibos; ICM/políticas permanecem normativos. |
| Crítica visual e aprendizado por falhas | 7–8 | Julgamento escopado, revisão humana e regras candidatas reversíveis; sem proibição global automática. |
| Pool, catálogo FTS/espacial e infraestrutura adicional | Conforme benchmark | Necessidade medida antes de novos pacotes, bancos ou migração para múltiplas stacks. |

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
| 5 | [Consumo e conformidade da base](mechanism-fidelity-plan.md), G4–G8, usando compiladores existentes e consumidores 2D mapeados quando necessários. | Positivos compilados e negativos F01–F12; preservar fonte, conteúdo, estrutura, tipografia, drivers e estados. Lacunas obrigatórias bloqueiam. |
| 6 | Unificar G9 e a autorização de geração/promoção em CLI, MCP, pipeline e bancada; integrar projeções de marca e contexto. | Chamada direta exige recibos atuais; pacote/decisão alterados invalidam prontidão. Nenhuma geração autorizada por booleano ou resumo L0. |
| 7 | Generalizar operadores, solver de propostas e patches restritos a partir de mecanismos comprovados. | Hipótese de valor, P0/P1, dependências e comparação por candidato; G10 técnico/perceptual e aprovação humana aplicável, sem receitas A/B/C obrigatórias. |
| 8 | Validar generalização e revisar ICM, diretivas, skills e regras aprendidas. | Matriz heterogênea, Elyse e outra família sob escopo controlado; capacidades/limites publicados. Regras novas demonstram transferência sem cruzar dados de clientes. |

## Bloqueio de novas variantes

Evidência qualificada → DNA-IR íntegro → derivação definida → artefato-base conforme → prontidão para variar → candidato avaliado.

Os gates iniciais bloqueiam a passagem antes da geração. Os gates de conformidade comprovam o artefato-base. Cada candidato posterior recebe sua própria avaliação no mesmo artefato que será mostrado na bancada.

## Entrega esperada

Um mecanismo perdido produz um achado localizado com evidência, diferença e etapa responsável. Uma transformação deliberada fica documentada no contrato do cliente. Os gates aprovam apenas o escopo que mediram.

[Contratos, gates, tolerâncias, decisões arquiteturais e regressões propostas](docs/workflow/ESPECIFICACAO_GLOBAL_WORKFLOW.md)

[Auditoria histórica que fundamenta o plano](docs/workflow/AUDITORIA_ELYSE.md)
