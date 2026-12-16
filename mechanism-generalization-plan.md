# Incremento 8 — transferência entre referências e alinhamento operacional

Escopo: engine experimental; Elyse publicada e Khanh Nguyen selecionado no Vault, em Chromium headless. Não executar OP-XY nem alterar `copias/`, contratos/recibos de clientes ou arquivos de fontes de referência.

Falha que invalida a abordagem: confundir captura íntegra ou replay parcial com conformidade visual integral/G9. A validação precisa separar esses resultados, registrar cenários não medidos e manter a aprovação humana fora do executor.

## Entrega e ordem

1. Regressões RED para limites ICM sem escopo, contrato de matriz incompleta e perda entre captura → DNA-IR → L1 → contexto.
2. Contrato versionado de plano de validação por referência/cenário: URLs explícitas, ações limitadas, observações, orçamento e cobertura. Executor reutiliza descoberta, interceptor, compilador DNA-IR e L1 existentes; resultados imutáveis com proveniência e falhas localizadas.
3. Matriz de capacidades por mecanismo/faceta, preservação por hash e domínio de replay/compilador declarado. G9/G10 e aprovação humana revalidados separadamente, sem emitir recibo de prontidão por sucesso na coleta. Regras candidatas precisam demonstrar transferência em mais de uma família e conservar origem/limites.
4. ICM: isolamento fechado quando falta escopo, contenção real de paths, projeção de entradas atuais L0/L1/direção/G9/plano/avaliação com compatibilidade de leitura legada. Atualizar os cinco estágios, diretivas e skills locais que contradizem o fluxo.
5. Fixture local heterogêneo e testes negativos; depois executar planos explícitos da Elyse e Khanh Nguyen publicados. Relatório L0 aponta para evidência/L1, mede retenção e lista limitações de dinâmica/estrutura/tipografia, inclusive quando não há capacidade de replay ou autorização.
6. Gate local, MCP quando alterado, lint e compatibilidade focal; publicar guia, matriz real e pendências com os resultados efetivamente observados.

## Decisões

- Não inferir um novo contrato artístico aprovado a partir de captura. Observações novas geram revisão pendente, preservando revisões anteriores.
- Uma referência real indisponível ou um probe falho não vira fixture positivo. Evidência incompleta aparece no relatório e falha os critérios afetados.
- Metadados do Vault são hipótese de investigação, não prova atual. Cada execução identifica URL final, ambiente e revisão de conteúdo observada.
- Não normalizar curvas, tipografia, densidade ou propriedades animadas por regras de skill. Contrato aprovado e medição prevalecem; mudanças artísticas precisam de revisão específica.
- Atualizar orientações existentes de forma focada; não carregar ou editar clientes nem promover tokens das duas referências a defaults globais.

## Progresso

- [x] Contratos/runner/matriz e regressões.
- [x] ICM, diretivas e skills alinhados e verificados.
- [x] Elyse e Khanh Nguyen executados em headless; resultados e limites registrados.
- [x] Gates pertinentes e documentação final.

## Execução observada — 11/12/2026

`npm run verify:references -- --profile elyse-khanh` passou os seis cenários em Chromium headless. [Relatório imutável local](qa-reports/reference-generalization/run-O4Omfg/reference-report.json), digest `sha256:79c8009c553ca240460675ea06474d5f67973e029dc031268707451195d1b372`; releitura de integridade executada pelo mesmo `readReferenceValidation` usado no CLI. [Resumo versionável](docs/workflow/evidence/incremento-8-reference-summary.json) e [índice L0/L1](qa-reports/reference-generalization/run-O4Omfg/REFERENCE_BRIEF.md).

| Referência / cenário | Probes fonte → captura | Maior erro de translação | Perdas captura → L1/contexto | Registros de lacuna |
| --- | --- | --- | --- | --- |
| Elyse desktop | 11/11 | 0,010 px | 0 | 940 |
| Elyse mobile | 11/11 | 0,004 px | 0 | 928 |
| Elyse reduced-motion | 11/11 | 0 px | 0 | 929 |
| Khanh desktop | 15/15 | 0 px | 0 | 95 |
| Khanh mobile | 15/15 | 0 px | 0 | 95 |
| Khanh reduced-motion | 15/15 | 0 px | 0 | 94 |

Os 78 probes verificam alvos/checkpoints declarados; não representam 78 mecanismos completos. A tolerância de translação é 1 px, e rotação/escala permanecem exatas. São leituras consecutivas da fonte e da captura, não medições de replay. Os registros de lacuna repetem-se entre checkpoints; não são contagem de fatores únicos.

Estrutura, tipografia, movimento e interação demonstraram transferência **no domínio amostrado**. Mídia não foi avaliada nas duas famílias; sua transferência permanece `unverified`. Os vídeos foram bloqueados pelo orçamento. Em todos os cenários, a nova direção permanece pendente e o relatório não emite G9: zero aprovações e zero variantes.

### Falhas reais convertidas em regressões

- ScrollTrigger global sem elemento emitia `undefined`, inviabilizando retenção JSON estrita. Agora preserva escopo de documento, alvo nulo explícito e identidade.
- Animações GSAP usadas como targets expandiam recursivamente o grafo interno: uma captura parcial antiga chegou a 63.639 registros de lacuna em um snapshot. Referências a animações agora retêm identidade, com replay ainda qualificado como não verificado.
- Animações CSS comuns incluíam `pseudoElement: undefined`; ausência do pseudo agora conserva a semântica opcional sem valor não serializável.
- O primeiro relatório real completo (`run-ko7BUe`) falhou corretamente em duas leituras consecutivas do carrossel desktop: diferenças de 0,02 e 0,006 px. O comparador agora mede translação em pixels; o perfil declara 1 px, e regressões rejeitam 2 px ou alteração de escala. A rodada final foi recapturada.
- ICM aceitava ausência de escopo, a pasta literal errada no estágio 04 e variantes de caixa/unidade inexistente no Windows. Regressões também cobrem junções e evidência adulterada.
- L0 com mecanismos versionados herdava prescrições genéricas de paleta, mutação estrutural e overflow. O padrão moderno agora remete aos contratos/decisões aprovadas; o modo legado permanece compatível.

### Verificação local

- `gate:generalization`: **10/10**; [gate](qa-reports/reference-generalization-fixtures/run-fliztj/gate-report.json). Inclui campanha positiva de duas famílias e campanha negativa com alvo ausente; artefatos adulterados, matriz/amostra incompletas e autoridade ausente são rejeitados.
- `gate:variation`: **15/15**, incluindo 10 cenários de integração; [gate](qa-reports/mechanism-variation/run-WvrunY/gate-report.json). G4–G10, P0/P1, aprovação, revogação e seleção permanecem exercitados no fluxo de variantes local.
- `gate:kinetic`: **8 cenários / 26 verificações**; [relatório](qa-reports/increment-8-kinetic.json). Width, pseudos, trilhos, estados, sequenciador e varredura mobile permaneceram passando.
- Descoberta em Chromium headless: **9/9**. Contratos/ICM/contexto/direção: **65/65**; após a última correção de L0, contexto/direção **28/28**. ICM/novas regressões foram reexecutados após os ajustes de paths.
- `test:mcp`: **18/18**. `npm run lint`: **550/550**; checagens de sintaxe dos arquivos alterados após a primeira passagem também passaram. Três skills locais passaram `quick_validate.py`.

### Capacidades ainda não comprovadas e refinamentos prioritários

1. **Elyse:** qualificar saída de callbacks/easing por função, alvos GSAP ainda desconhecidos e vínculos entre animações. A retenção dos descritores é observada; execução equivalente das closures permanece não verificada.
2. **Khanh:** resolver condições CSS e limites responsivos desconhecidos; os três cenários fixos não provam todos os pontos de mudança.
3. **Ambas:** converter candidatos em contratos tipados, medir trajetórias contínuas e construir consumidores qualificados antes de alegar replay. Resolver fonte efetivamente usada, mídia em movimento e dependências remotas antes de declarar fidelidade visual integral.
4. **Direção e variantes:** definir destino e conteúdo, aprovar a revisão correspondente e passar base/G9/G10. Captura nova não herda a antiga aprovação da Elyse.

Esses itens são limitações explícitas da matriz entregue, não uma certificação pendente que o executor tenha aprovado. Nenhuma execução de navegador acessou OP-XY; `copias/` e contratos/recibos reais de clientes permaneceram intocados. O snapshot segue `experimental`.
