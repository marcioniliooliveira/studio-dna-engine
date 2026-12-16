# Incremento 5 — consumo e conformidade do artefato-base

Data: 10/12/2026. Estado: **implementado no caminho experimental HTML/CSS 2D, com verificação local**. Dependências: incrementos 1–4. Referências: [roadmap](plano-correcao-workflow.md), [RFC-002 revisado](docs/workflow/RFC-002-REVISADO.md), [gates globais G1–G10](docs/workflow/ESPECIFICACAO_GLOBAL_WORKFLOW.md) e [uso, formatos e limites](docs/workflow/INCREMENTO-5-USO.md).

## 1. Resultado e risco principal

Demonstrar, em um artefato imutável compilado pelo pipeline, quais mecanismos da direção aprovada foram consumidos e reproduzidos. Uma base só será declarada tecnicamente conforme no escopo explicitamente medido. A aprovação artística continua humana e os operadores de novas variantes continuam dependentes da prontidão de G9.

Risco principal: builder e verificador compartilharem a mesma simplificação e concordarem sobre um HTML incompleto. Toda família terá esperado independente, observação no navegador e mutações negativas que mantenham seletores/manifests plausíveis enquanto quebram o comportamento real.

**Observação de partida em 10/12/2026:** o compositor registrava `received` e `renderingStatus: not-evaluated`, com consumidor limitado aos slots anteriores. A implementação preserva essa semântica e acrescenta consumidores explícitos por mecanismo, compilação da base e observação independente em Chromium. O relatório externo comprova somente requisitos e amostras medidos; não reclassifica retrospectivamente builds legados.

## 2. Escopo inicial e compatibilidade

- Primeiro domínio comprovável: HTML/CSS 2D, fonte local de fixture, fluxo estático, máscaras de texto/componentes/mídia local, pseudo-elementos, transições de width, trilho com scroll interno/raiz e componente com estado discreto.
- Exercitar o conteúdo real do fixture, fontes prontas, condições responsivas descobertas e movimento reduzido quando contratado. O gate é dirigido por contratos, sem nomes de cliente ou hostname no núcleo.
- Adaptadores sem observáveis necessários, inclusive canvas/WebGL/shadow fechado, retornam limite localizado. Suporte geral, novas stacks, catálogo espacial, crítica VLM automática e operadores multi-referência não são pré-requisitos deste incremento.
- Reutilizar o compositor e os módulos de captura/replay existentes. Quando faltar um consumidor 2D, implementar o mínimo mapeado para o contrato e testá-lo no artefato compilado. Não substituir a compilação por HTML final escrito manualmente ou por uma correção exclusiva do preview.
- Preservar os schemas atuais, formatos de L1, leitura legada e recibos humanos. Artefatos novos de avaliação serão separados e versionados. Não acrescentar campos ad hoc a objetos Zod estritos.
- Permanecem imutáveis `copias/`, L1s anteriores, contratos aprovados e evidências antigas. Nenhuma execução na OP-XY. Nesta etapa de planejamento não há captura, teste, geração de HTML ou aprovação de cliente.

## 3. Entradas e pré-condições

| Entrada | Fonte atual | Condição exigida |
| --- | --- | --- |
| Contexto verificado | `loadCompilerContext`/`resolveCompilerInput`, `src/pipeline/compiler-context.js` | Ler os bytes do L1, conferir digest e correspondência dos aliases em memória. |
| Mecanismos e cenários | `mechanismContracts` e `mechanismCapture` | Identificar cenários, dependências e lacunas que afetam cada requisito. Evidência insuficiente não vira esperado numérico. |
| Direção e conteúdo | `MechanismArtDirectionSchema` | P0/P1, origem, check, intenção, destinação e exclusões resolvidos. A direção referencia o mesmo L1. |
| Autorização | `readMechanismApproval` e `authorizeMechanismVariant` | Recibo do armazenamento confiável para revisão/escopo atuais; não aceitar booleano ou recibo fornecido pelo caller como autoridade. |
| Escolha de base | Proposta explícita compatível com `MechanismVariantProposalSchema` | Um valor para cada P1 aplicável, com unidade. Nada de média, sorteio ou preset para preencher ausências. |
| Recursos de build | Conteúdo, assets, fontes, compilador e dependências relevantes | Manifesto de identidades/digests e disponibilidade; recurso obrigatório ausente bloqueia a base. |

A base é uma realização específica da direção aprovada, destinada à recuperação e à prova, não uma rodada de variantes. No novo fluxo, usar o protocolo existente de autorização para essa realização. A finalidade de base fica no registro de execução proposto, sem alterar o schema de direção. G9 é posterior à comprovação da base e não pode criar uma dependência circular para construí-la.

Resultados legados continuam inspecionáveis. Para entrar neste gate, precisam de evidência/decisões suficientes; `legacy` não equivale a `pass`. Um diagnóstico de pacote incompleto pode ser emitido sem compilar, preservando a proibição de geração com aprovação ausente.

## 4. Artefatos propostos de avaliação

Nomes e campos desta seção são interfaces **a implementar**, não novos formatos já disponíveis. Devem receber schemas próprios e testes de compatibilidade.

| Artefato | Conteúdo mínimo | Regra |
| --- | --- | --- |
| `verification-plan.json` | Versão, escopo, L1/direção/recibo, proposta-base, requisitos, cenários, ações, reset, observadores, comparadores e tolerâncias. | Selado antes da medição do destino; o builder não recalcula o esperado a partir do resultado. |
| `artifact-manifest.json` | Digest do HTML e de cada CSS/JS/font/asset consumido, revisão/identidade do compilador e configuração de build. | O pacote inclui dependências efetivas, não só `index.html`. Recursos externos mutáveis exigem versão resolvida ou geram lacuna de reprodutibilidade. |
| `mechanism-consumption.json` | `mechanismId`, regra/check, JSON Pointer de origem, parâmetros transformados, consumidor e versão, alvo/raiz/pseudo no destino, cenários e motivo quando omitido/sem suporte. | Campo obrigatório sem consumidor ou binding ambíguo reprova G4. Declarar consumidor não prova sua aplicação. |
| `mechanism-observations.json` | Ambiente, execução, artefato, cenário, sequência, driver, coordenadas, tempo e valores/geometria/estados efetivamente observados. | Sem substituir observações por valores lidos do manifest do próprio builder. |
| `mechanism-fidelity.json` | Resultados G4–G8, critérios esperados, observados, diferenças, cobertura, bloqueios e identidade de todos os insumos. | Cada requisito e cenário tem resultado explícito; ausência nunca conta como pass. |
| `mechanism-fidelity.md` | Resumo por cenário/mecanismo, primeiro erro, maior erro, causa provável e próximo diagnóstico. | Aponta para JSON completo; compressão não elimina bloqueios. |

O `inputManifest` atual permanece como prova de recebimento. A nova avaliação é imutável, associada ao digest do pacote e aos recibos; não sobrescreve retrospectivamente `not-evaluated` em um build antigo. O L0 pode apontar para o relatório completo com status resumido, mantendo o link obrigatório para o L1.

Ambiente inclui versão de browser/observador/comparador, viewport, altura, DPR, zoom, fontes, idioma, hover, modalidade, preferências e método de relógio. Parâmetros não suportados pelo schema de cenário atual ficam na configuração versionada de avaliação, sem adulterar o L1. Se alterarem a experiência pretendida, precisam de revisão do contrato antes da execução.

## 5. Construção dos esperados e dos cenários

Para `preserve`, usar os requisitos escolhidos da fonte e as tolerâncias aprovadas. Para `adapt`, `replace` e `repair`, usar os valores e relações definidos para o destino, mantendo a derivação. Não exigir igualdade indiscriminada de pixels entre marcas/conteúdos diferentes. Se um critério como “preservar ritmo” não possui comparador ou decisão manual executável, registrar evidência insuficiente em vez de inventar um limiar.

P0 é um requisito obrigatório; tolerância descreve precisão de observação e não transforma o requisito em P1. Para P1, verificar tanto a escolha dentro da faixa/conjunto aprovado quanto sua aplicação no artefato. Permanecer dentro de uma faixa larga não prova que o valor escolhido foi implementado.

Gerar cenários a partir dos `scenarioIds`, condições e dependências. Cobrir fronteiras relevantes e vizinhanças, alturas que alterem pinning, teclado/toque/hover e movimento reduzido quando aplicáveis. Não tratar largura como proxy de todas as modalidades.

Cada cenário declara precondição, reset, estado inicial, entradas ordenadas, marcos de observação e condição de estabilização. Registrar timeout, carregamento parcial e relógio não determinístico. Em animações controladas por progresso, sondar também sentidos, limiares e interrupções; em animações de tempo, observar fase/delay/stagger com relógio apropriado ao mecanismo. Se o relógio não permite precisão contratada, reportar a limitação.

Reutilizar amostragem adaptativa para selecionar pontos, mas verificar a trajetória em pontos adicionais que não serviram para ajustá-la. Os fixtures adversariais terão fórmulas/marcos conhecidos independentemente do interpolador de produção, incluindo uma pausa entre âncoras uniformes. Informar domínio amostrado e orçamento: erro em pontos medidos não prova todo o contínuo.

## 6. Comparadores G4–G8

| Gate/família | Observação independente no artefato | Aceite e diagnóstico |
| --- | --- | --- |
| G4 Consumo | Cruzar mapa do compilador com requisitos e localizar alvos reais, incluindo raízes e pseudos; conferir cardinalidade e valores usados. | Nenhum campo obrigatório ignorado, trilha duplicada ou consumidor fictício. `compilerBinding: null` não dispensa prova de grafos/estados por observador. |
| G5 Estrutura | Grafo de papéis: contenção, camadas/oclusão, ordem, máscaras, controles e cardinalidade lógica por estado. | Relações P0 e transformações aprovadas atendidas. Igualdade de caixas ou contagem de seletores isoladamente não aprova o grafo. |
| G5 Conteúdo/mídia | Texto renderizado completo, entidade/asset, recorte, papel, disponibilidade e associação controle–painel. Distinguir clones e itens lógicos. | Nenhuma perda, alias que esconda outro papel, duplicação não autorizada ou fallback que apague conteúdo. |
| G6 Tipografia | Face efetivamente usada por nó quando observável, recursos/estado da fonte, tamanho, line-height, tracking, eixos variáveis, linhas, segmentação e recorte. | Comparar contrato de destino, não nome de família por si só. Face desconhecida ou métrica ausente de requisito obrigatório bloqueia. |
| G6 Papéis editoriais | Relações display/body/label aprovadas, ocupação, estilo, quebra de linha e sincronização com máscaras/reveals após conteúdo e resize. | Sem razão estética global. Fonte substituta e composição alternativa só recebem critérios próprios quando aprovados. |
| G7 Revelações | Opacidade, transformações, máscara/clipping, grupos, fase, ordem, delay/stagger e estados intermediários visíveis. | Reveal por linha/caractere não passa como fade único. Marcar alvo/propriedade e primeiro estado divergente. |
| G7 Width e pseudos | Identidade host/pseudo, quantidade de trilhas, valores intermediários e base percentual resolvida por cenário. | Preservar 35%→80% e marcos do fixture, inclusive resize. Mesma posição final não compensa keyframe perdido ou unidade trocada. |
| G7 Trilhos | Driver/contêiner, eixo, alcance, deslocamento, ida/volta, pausa/retomada e isolamento de scroll. | Fixtures 2D adotam até 1 CSS px no domínio medido, incluindo checkpoints adicionais. Scroll da página não move trilho cujo driver é interno. Esse limite não é universal. |
| G7 Estados | Ações e transições observadas, atributos semânticos, conteúdo ativo, geometria e movimento contratado. | Comparar os três cliques individualmente e o retorno; índice/booleano preservado no IR não basta. |
| G8 Integração/acesso | Resize durante interação, foco/teclado, abertura/fechamento, interrupção/limpeza, fonte/mídia tardia, scroll do fundo e preferências. | Conteúdo e controles utilizáveis; regressões de estado final, foco e scroll lock são localizadas. |
| G8 Superfície/runtime | Contraste pelos critérios existentes e do projeto, overflow, recursos, console/rede e ambiente. | Preservar os gates pertinentes. Uma cor de token aprovada não prova contraste na composição real. |

Para métricas numéricas, conservar unidade e base. Mostrar erro máximo, primeiro ponto divergente e métricas acumuladas quando pertinentes; médias não escondem picos. Tempo, porcentagem, pixels CSS e pixels de imagem não são intercambiáveis. Transformações declaradas de unidade devem ser reversíveis no domínio e recalculadas onde necessário.

`document.fonts.ready` é precondição de estabilização, não identificação de face usada. Validar por observador adequado, como métricas e informação de fonte por nó disponível no browser; não substituir esse requisito pela largura de uma string de calibração.

Em texto sobre mídia, qualquer estimativa de contraste deve isolar o fundo sem alterar layout, identificar composição/alpha e registrar frames/áreas observados. Um screenshot contendo os próprios glifos ou o quartil agregado não garante o pior contraste. Se o método não alcança a precisão necessária, reportar limite e bloquear o requisito obrigatório. Persistência de screenshots não é requisito: obedecer ao stage 05 e usar buffers efêmeros.

## 7. Resultados, cobertura e autoridade

Cada linha do relatório identifica: escopo; `mechanismId`; regra P0/P1; `checkId`; cenário; alvo/raiz/pseudo; driver; ponto/ação; esperado; observado; unidade/base; tolerância; comparador/versão; evidência; resultado e etapa provável da perda (`capture`, `ir`, `compiler`, `runtime` ou `verification`). A etapa causal deve ser marcada como inferida quando não demonstrada.

Os resultados propostos de avaliação são `pass`, `fail`, `insufficient-evidence`, `unsupported`, `not-evaluated` e `not-applicable` fundamentado. Eles não alteram o enum de qualificação da referência. Falha, exceção, timeout ou cenário obrigatório ausente não podem cair em `not-applicable`.

O conjunto obrigatório é derivado dos checks requeridos, P0/P1 e dependências da direção aprovada. Qualquer divergência entre essas listas bloqueia até resolução. `omit`/exclusão precisam estar aprovados antes da execução, com dependências revistas. Uma omissão não elimina silenciosamente requisitos de outro mecanismo.

Agregação: todos os requisitos aplicáveis do escopo devem ter pass; `not-applicable` exige prova da condição ou destinação aprovada. Um mecanismo aprovado não compensa outro bloqueado. Mostrar contagens de requisitos/cenários observados, falhos, pendentes e excluídos; não apresentar percentuais sem denominador e limites.

O incremento 5 entrega evidência de conformidade da base para G9. Não emite por si só uma autorização universal para variar, escolher candidato ou promover a produção. No incremento 6, G9 consumirá G1–G8 e a aprovação humana atual por todos os acessos. Até lá, os caminhos legados permanecem uma lacuna de integração documentada.

Checks `manual`/`perceptual` obrigatórios permanecem pendentes até sua avaliação identificada. O gate automático não rebaixa esses checks a opcionais. Para os primeiros fixtures, preferir critérios determinísticos; julgamento artístico de um projeto real terá revisão independente.

## 8. Aprovação, invalidação e recomposição

| Mudança | Aprovação humana | Evidência técnica |
| --- | --- | --- |
| L1, briefing, conteúdo, P0/P1, exclusão ou escopo da direção | Nova revisão/recibo nos termos do protocolo atual. | Reavaliar dependências; recibos anteriores continuam históricos. |
| Valor escolhido dentro do P1 já autorizado | Não exige novo recibo por si só; relações e dependências devem permanecer autorizadas. | Novo artefato e nova avaliação. Se exigir mudança fora do contrato, voltar à revisão. |
| Correção de implementação preservando intenção e insumos | Conservar recibo válido da direção. | Novo hash de pacote; verificar novamente. |
| Mudança de fonte/asset efetivamente consumido | Conferir se altera identidade/conteúdo aprovados; nesse caso, nova revisão humana. | Nunca reutilizar evidência com digest de recurso divergente. |
| Comparador, tolerância, cenário ou versão do verificador | Mudança de critério de aceite do destino exige revisão; alteração só do instrumento mantém justificativa técnica versionada. | Invalidar a avaliação afetada; não afrouxar tolerância para ocultar falha. |

Na primeira implementação, invalidar conservadoramente toda a avaliação quando o pacote mudar. Cache por subgrafo só será considerado após provar a completude das dependências. Antes e depois da execução, conferir digests do pacote; alteração durante a medição invalida a execução.

Fixtures podem simular aprovação em diretórios temporários explicitamente identificados. A simulação não produz recibo reutilizável por um cliente. Testes adversariais de copy geram casos derivados de teste, sem modificar o conteúdo aprovado e sem autorizar publicação desses textos.

## 9. Matriz mínima de regressões

Cada teste de conformidade precisa de positivo compilado e negativo danificado; os negativos não podem ser somente remoções de metadata.

| ID | Positivo | Mutação que obrigatoriamente bloqueia |
| --- | --- | --- |
| F01 Proveniência | L1, direção, recibo e pacote correspondentes. | Trocar L1/cliente/recibo, adulterar CSS externo ou alterar fonte depois da avaliação. |
| F02 Consumo | Campo obrigatório chega a consumidor e alvo renderizado. | Manter manifest `received`, mas ignorar parâmetro ou produzir alvo inexistente/ambíguo. |
| F03 Estrutura | Ordem, camada e relação de máscara preservadas. | Colapsar wrapper que recorta/camada ou reordenar conteúdo conservando seletores. |
| F04 Tipografia | Fonte local e papéis aprovados, texto real nos estados. | Usar fallback, apagar estilo obrigatório, reduzir contraste entre papéis ou cortar texto para caber. |
| F05 Reveals | Máscaras, segmentação, stagger e estados intermediários. | Trocar reveal por fade global ou conteúdo sempre visível, mantendo final idêntico. |
| F06 Width/pseudos | Transição 35%→80%, host/pseudos distintos e trilhas únicas. | Perder keyframe, converter % em px sem base, duplicar `::before`/`::after`. |
| F07 Trilho | Scroll interno, pausa curta e retomada, ida/volta dentro do erro. | Usar driver raiz, interpolação que pula a pausa ou erro apenas no retorno. |
| F08 Estado | Três cliques com painel, seleção e movimento correspondentes. | Atualizar só índice/atributo, mostrar painel errado ou inverter a ordem. |
| F09 Responsivo | Cenários dos dois lados da fronteira e atualização de limites. | Preservar eixo desktop no mobile, usar dimensões anteriores ao resize ou perder checkpoint. |
| F10 Integração | Foco, encerramento, fundo e movimento reduzido contratados. | Conteúdo inacessível no fallback, foco perdido ou scroll do fundo travado. |
| F11 Conteúdo | Cardinalidade/identidade completas e consumidores suportados. | Duplicar asset proibido, ocultar texto, alias concorrente ou mídia substituída silenciosamente. |
| F12 Cobertura | Limites/ausências reportados como bloqueios localizados. | Engolir exceção, omitir cenário, promover ausência de medição a `static` ou fabricar `not-applicable`. |

O mesmo conjunto deve identificar em qual passagem ocorre a perda: captura→IR usa os gates existentes; IR→consumo usa G4; consumo→renderização usa G5–G8. Um teste de replay isolado não substitui um positivo pelo compositor.

Testes baseados em propriedades entram inicialmente em um fixture de texto/estado, com gerador delimitado, seed fixa/reproduzível, redução do contraexemplo e orçamento de casos. Incluir palavra indivisível, limites aprovados, idioma/acentos e sequências reversíveis onde aplicáveis. Não depender de instalar uma biblioteca antes de existir o primeiro teste positivo/negativo; oito casos fixos continuam exemplos, não garantia universal.

## 10. Entregas ordenadas

A tabela conserva a sequência de implementação planejada. Os caminhos efetivos são `icm/_core/mechanism-fidelity.js`, `src/quality/mechanism-*.js`, `src/pipeline/mechanism-base-*.js` e a CLI dedicada. O runner de ingestão não ganha uma aprovação automática; a construção/evaluação é explícita no compositor/CLI.

| Etapa | Entrega verificável | Pontos de integração previstos |
| --- | --- | --- |
| 5.1 | RED de proveniência e falso pass por `received`; contrato externo de plano/relatório com faltantes bloqueantes. | `icm/_core/`, `src/pipeline/compiler-context.js`, futuros `test/mechanism-fidelity.test.js` e schema de avaliação. |
| 5.2 | Resolver requisitos, esperados, cenários e escolhas da base sem defaults; validar recibo existente. | `src/design/mechanism-art-direction.js`, futuro `src/qa/mechanism-fidelity-gate.js`. |
| 5.3 | Mapa de consumo e primeiro positivo estático/textual pelo compositor; consumidor 2D mínimo onde faltar. | `src/pipeline/dna-composer.js`, `src/pipeline/adapters/`; manifesto externo do pacote. |
| 5.4 | G5/G6 medidos no navegador, incluindo metadata plausível com estrutura/fonte/reveal incorretos. | Futuro `src/qa/mechanism-observers.js`, `test/e2e/mechanism-fidelity.test.js`. |
| 5.5 | G7/G8 e consumidores necessários para width/pseudos, trilho e estados; valores intermediários/reversos. | Reutilizar `src/capture/scene-observation.js`, `scene-replay.js`, `scroll-track-capture.js` e verificadores em `scripts/`, sem usar o replay como seu próprio esperado. |
| 5.6 | Matriz F01–F12, caso gerado com seed e contraexemplo reduzido; relatório por mecanismo/cenário. | Fixtures locais em `test/fixtures/` e regressões de contrato/browser. |
| 5.7 | Runner focado de verificação da base e índice L0; erro não zero em requisito bloqueado, falha ou interrupção. | Futuro `scripts/verify-mechanism-base.js`, `src/extractors/ingestion-brief.js`, `src/pipeline/pipeline-runner.js`. Novo comando só após implementação. |
| 5.8 | Regressões legadas/modernas, gate cinético e execução independente sobre o mesmo pacote; limites e relatório final registrados. | Schemas antigos, `test:direction`, `test:context`, `test:discovery`, `gate:kinetic` e suites novas conforme impacto. |

Checklist de implementação no escopo local:

- [x] 5.1 — Contratos externos e falhas reproduzidas.
- [x] 5.2 — Esperados/cenários e autorização preservada.
- [x] 5.3 — Consumo e base compilada positiva.
- [x] 5.4 — Estrutura e tipografia observadas.
- [x] 5.5 — Dinâmica e integração observadas.
- [x] 5.6 — Mutações negativas e geração adversarial.
- [x] 5.7 — Runner/relatórios e contexto L0/L1.
- [x] 5.8 — Compatibilidade, verificação em outro processo sobre o mesmo pacote e evidências finais. A separação do observador não substitui revisão humana independente de release.

### Execução observada — 10/12/2026

| Verificação | Resultado desta execução |
| --- | --- |
| `npm run test:fidelity` | 34 testes passaram; matriz F01–F12 com 20 defeitos deliberados, proveniência, limites de consumidor e positivos compilados. Aproximadamente 128 s com lint concorrente. |
| `npm run gate:fidelity` | G4–G8 passaram; 48 obrigações e 240 amostras em desktop, mobile e movimento reduzido; erro máximo do trilho 0 px no domínio medido; conteúdo e semântica dos três cliques coincidem. |
| `verify:base -- --request .../verification-request.json` | Nova execução sem build: mesmos G4–G8 e 240 amostras, preservando o digest do pacote `sha256:039efb2ff082a6b57fed50b51e4f9d4c3ac5a53c63178e3655708a57412c7a2d`. |
| Compatibilidade de contratos/contexto/direção/descoberta/compiler/pipeline | 66 testes passaram. Sem mudança nos schemas legados ou no protocolo de recibo humano. |
| `gate:kinetic` | 8 cenários, 26 verificações passaram em fixtures locais; aproximadamente 35 s. |
| `npm run lint` e `git diff --check` | 525 arquivos JavaScript passaram na auditoria de sintaxe; sem erros de whitespace no diff. |

Artefatos locais desta execução: `qa-reports/mechanism-fidelity/run-lEOQ4e/`. Os relatórios `9ff8480a…` e `8286b3a8…` identificam o mesmo pacote; durações observadas de 5.884 ms e 6.013 ms em Chromium 149.0.7827.55. O diretório não é versionado: reproduzir com os comandos acima, sem depender desse caminho em outro checkout.

O fixture parte de contratos analíticos explícitos; não apresenta uma captura real como fonte. Por isso o relatório preserva `sourceCaptureStatus: legacy` para a ausência de `mechanismCapture` bruto. As regressões anteriores de descoberta, captura e preservação do L1 foram executadas separadamente. Esta evidência não promove G1–G3 de uma referência real, não declara fidelidade perceptual integral e não libera G9. Nenhuma execução na OP-XY ou em outra referência do Vault; nenhum recibo de cliente alterado.

## 11. Verificação final planejada e condição de encerramento

Executar primeiro suites focadas de contratos, depois fixtures locais em Chromium headless com concorrência 1 e, ao final, o gate cinético existente e lint. Rodar `test:mcp` somente se a implementação tocar MCP. Evitar a suíte global que possa carregar referências reais; OP-XY permanece excluída. Não disparar capturas da Elyse, Khanh ou outra referência como efeito colateral dos fixtures.

Registrar duração, memória observada e ambiente como medidas. Orçamentos iniciais terão timeout/limites explícitos, sem prometer 3–8 s ou 1,2 GB. Ao exceder orçamento, o resultado é parcial/bloqueado e explica o que não foi executado.

O papel verificador avalia o pacote imutável sem usar afirmações do builder como evidência. Pode executar os probes e inspecionar contratos; o crítico perceptual, quando necessário, permanece isolado de código e histórico do builder. A execução final não corrige HTML nem injeta reparos de preview.

Encerrar o incremento somente quando:

1. Houver positivos produzidos pelo compilador para todas as famílias declaradas no escopo inicial e negativos F01–F12 que falham pelo motivo esperado.
2. Todos os requisitos obrigatórios tiverem consumidor e medição independente ou bloqueio explícito; os positivos não dependerem de ignorar checks manuais obrigatórios.
3. Fonte/L1/direção/recibo/conteúdo/pacote/ambiente estiverem ligados à avaliação e mudanças invalidarem sua reutilização.
4. O relatório distinguir referência observada, intenção aprovada, conformidade medida, cobertura e julgamento perceptual.
5. Os leitores legados e os gates existentes pertinentes continuarem exercitados, sem ampliar silenciosamente seu escopo de certificação.

Pendências que permanecem após o incremento: autoridade G9 unificada (6), operadores/valor de variantes (7), matriz heterogênea e referências reais (8). Pass dos fixtures não aprova automaticamente a Elyse, outro cliente ou toda a Web.
