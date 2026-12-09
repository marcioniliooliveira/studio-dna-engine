# Incremento 2 — descoberta e captura

Escopo: observar estrutura, tipografia e dinâmica em fixtures locais e nos dois caminhos de captura existentes. A preservação no compilador e a autorização de variantes pertencem aos próximos incrementos.

- [x] Reproduzir perdas de segmentação, alvos, propriedades e condições responsivas em Chromium headless.
- [x] Compartilhar o inventário DOM/estilos, contêineres, máscaras, métricas de texto e fronteiras de acesso.
- [x] Preservar os alvos e valores serializáveis dos tweens dentro do orçamento, identificar callbacks e declarar limites de observação.
- [x] Observar antes/depois de scroll e ações, redescobrir elementos e sondar fronteiras responsivas com orçamento explícito.
- [x] Executar regressões leves, o gate cinético local e lint, sem acessar a OP-XY.

Risco principal: uma biblioteca presente, um estilo final ou um callback serializado não comprovam uma trajetória nem a sua causa. A captura deverá registrar esse limite e os cenários ainda não observados.

Evidência observada nesta execução: `npm run test:discovery` passou em 9/9 regressões locais (Chromium headless, incluindo GSAP real). As suítes direcionadas de contratos, compilador, pipeline, cobertura e CDP passaram em 39/39 testes. `node scripts/run-kinetic-gate.js` passou nos 8 cenários e 26 checagens locais. `npm run lint` verificou 503 arquivos, com `failed: 0`; os dois arquivos ajustados ao final também passaram em `node --check`.

Limites registrados na captura: intenção e driver dos candidatos, trajetória entre checkpoints, causalidade de callbacks, resolução efetiva da face tipográfica, preferências responsivas e condições não sondadas. A extensão ao DNA-IR e ao contexto de compilação permanece no incremento 3.
