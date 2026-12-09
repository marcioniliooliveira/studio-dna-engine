# Incremento 4 — direção artística e conteúdo por mecanismo

- [x] Reproduzir aprovação ausente/obsoleta, perda de mecanismos e mapeamento incompleto com fixtures isolados.
- [x] Modelar direção global vinculada ao L1, ao briefing e ao conteúdo, com P0/P1, origem, intenção, unidades, dependências e comparadores por mecanismo.
- [x] Registrar destinações explícitas e pendências para mecanismos e alvos capturados sem classificação; conservar todas as lacunas.
- [x] Persistir revisão para análise humana e recibo por escopo, com confirmação interativa antes de autorizar variantes.
- [x] Integrar o protocolo ao compositor e à construção de specs, preservando a leitura legada e sem adotar presets estéticos globais.
- [x] Executar regressões leves em Chromium headless, compatibilidade e lint, sem acessar a OP-XY.

Decisão arquitetural: a direção fica fora do L1 imutável e referencia seu digest. Seu hash inclui briefing, conteúdo e todas as decisões. O recibo é consultado no armazenamento local do operador, nunca aceito como um booleano enviado pelo builder. A CLI de aprovação exige terminal interativo e confirmação do hash completo. Não há aprovação de referência real autorizada nesta tarefa.

Escopo: mecanismos tipados do L1 fornecem parâmetros, unidades e checks. A captura bruta continua disponível e os alvos sem destinação ficam pendentes; sua ausência não produz uma direção genérica. Regras e valores P1 são fornecidos explicitamente, sem sorteio ou média automática. O compositor admite somente mudanças mapeadas; operadores opacos ficam bloqueados na nova trilha. A comprovação visual do artefato-base e a unificação dos demais acessos CLI/MCP/bancada permanecem nos incrementos 5 e 6.

## Uso do protocolo

1. Carregar o contexto com `loadCompilerContext({ rootDir, l1Ref })`. A leitura verifica o arquivo imutável e seu digest.
2. Fornecer `clientScope`, `brief` (com `objective`), `thesis`, `mechanisms`, `contentMap` e `exclusions` a `writeMechanismDirection`. O pipeline aceita os mesmos campos em `options.mechanismDirection`. Decisões ausentes ficam `unresolved`.
3. Revisar o JSON versionado em `directions/art-direction.v1.<revision>.json` e seu `.review.md`. L0 e MASTER_SPEC apontam para essa revisão. O estado do documento permanece `pending`; a aprovação é um recibo separado.
4. Em um terminal humano, executar `node scripts/art-direction.js approve <direction.json> <l1-root> <data-dir>`. A CLI exibe briefing, conteúdo, P0/P1, exclusões e lacunas; exige nome e `APROVAR sha256:<revisão completa>`. Não aceita execução sem TTY.
5. Passar `mechanismReview: { direction, compilerContext, dataDir, clientScope, proposal }` ao compositor. Para `buildOrthogonalVariantSpecs`, usar `proposals` em vez de `proposal`. Cada proposta contém `{ id, hypothesis, values }`, com chaves `mechanismId/ruleId` e valores `{ value, unit }`.

A CLI também oferece `draft <request.json> <output-dir>` e `status <direction.json> <l1-root> <data-dir>`. O request de draft contém os campos de direção e `context: { rootDir, l1Ref }`. O fixture `test/fixtures/mechanism-direction.js` é um exemplo executável completo, com dados sintéticos.

## Limites explícitos

- P1 admite intervalos numéricos e conjuntos de valores discretos; a proposta escolhe explicitamente o valor. P0 também aceita grafos e estados não numéricos.
- O contrato de conteúdo conserva texto, imagem, vídeo, áudio e dados, com escopo, disponibilidade, cardinalidade, identidade de mídia e política de reutilização. O compositor atual só consome texto unitário em seus destinos implementados. Outros tipos, destinos desconhecidos e aliases conflitantes bloqueiam a composição.
- O armazenamento de recibos é uma fronteira de confiança local do operador. O hash detecta alterações e vincula a aprovação à revisão; não autentica uma pessoa contra um escritor malicioso com acesso ao disco. O writer programático é reservado à CLI interativa e aos fixtures isolados.
- Aprovação de intenção não comprova fidelidade do HTML. Os manifests mantêm `renderingStatus: not-evaluated`. Os compiladores existentes ainda precisam do incremento 5 para provar estrutura, tipografia e dinâmica, e do incremento 6 para unificar todos os acessos legados.
- Nenhuma aprovação real de cliente foi registrada. Os recibos dos testes ficam em diretórios temporários removidos ao término. Nenhuma execução na OP-XY integra esta verificação.

## Evidências

As regressões foram escritas em RED antes dos ajustes de comportamento, incluindo a queda para presets sem aprovação, perda do vínculo L0, origem de faixa incoerente, exclusão invisível ao revisor e aliases que descartavam conteúdo. A verificação final usa `npm run test:direction`, compatibilidade focada, gate cinético local e `npm run lint`.

Observado em 09/12/2026:

- `npm run test:direction`: 19/19 passaram. Captura Chromium headless em 900, 639, 640 e 641 px; HTML bloqueado antes da aprovação simulada; conteúdo próprio e P0 preservados no fluxo; P1 inválido rejeitado. Log: `qa-reports/mechanism-direction/direction-tests.log`.
- `node --test --test-concurrency=1 test/mechanism-context.test.js test/mechanism-contracts.test.js test/pipeline-ingestion-wiring.test.js test/pipeline-runner.test.js test/dna-ir-compiler.test.js test/reference-coverage.test.js`: 47/47 passaram. Fixtures sintéticos e diretórios temporários.
- `node --test --test-concurrency=1 test/v4-wave2-design-qa.test.js test/v4-wave3-runtime.test.js`: 10/10 passaram. Log: `qa-reports/mechanism-direction/legacy-variant-tests.log`.
- `node scripts/run-kinetic-gate.js --report qa-reports/mechanism-direction/kinetic-gate.json`: 8 cenários / 26 verificações passaram em Chromium headless, apenas fixtures locais. Width, pseudo-elementos, trilho horizontal, trilho interno, estado com scroll interno, pausas adaptativas, sequenciador e varredura mobile. Duração observada: 88.998 ms.
- `npm run lint`: 514 arquivos passaram, nenhuma falha de sintaxe. Log: `qa-reports/mechanism-direction/lint.log`. Os três arquivos JS alterados durante a revisão final também passaram em `node --check` após a última edição.
- `git diff --check`: passou; apenas avisos de normalização CRLF em dois arquivos preexistentes fora do incremento.

Não verificado neste incremento: conformidade visual integral de um website real, consumidores de mídia no compositor e autorização unificada nos acessos legados. Esses resultados não promovem o repositório além de `experimental`.
