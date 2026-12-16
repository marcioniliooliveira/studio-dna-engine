# ⚙️ `scripts/` — Utilitários de Qualidade, Sintaxe e Build da Engine

> **Propósito:** Ferramentas genéricas de verificação, auditoria, sanitização e empacotamento do **Studio DNA Engine**. Scripts artesanais para clientes individuais não pertencem a este diretório e devem viver no workspace do respectivo cliente.

## Entrada por tarefa

Inventário de 16/12/2026 em `scripts/` com 63 arquivos JS/MJS, 47 no nível superior. As entradas npm apontam diretamente para 19 arquivos após incluir o benchmark. Scripts chamados por testes, hooks ou CLIs podem estar fora dessa lista. A ausência de um alias npm é insuficiente para decidir exclusão.

| Comando npm | O que mede ou exige |
| --- | --- |
| `npm run lint` | Sintaxe JS, CJS e MJS. Falha de processo, sintaxe inválida ou varredura vazia encerram com erro. |
| `npm run test:prewave` | Regressões de processo, poda, workbench, MCP e HTTP. Inclui duas amostras por cenário stdio. |
| `npm run --silent benchmark -- --json` | `benchmark-v4-latency.js`, relatório v2. N0, cardinalidade, assinatura PNG e 20 chamadas por cenário ao MCP local em diretório temporário. |
| `npm run benchmark:local` | Benchmark anterior → `gate:kinetic` → `gate:generalization`. Interrompe na primeira falha. Os dois gates reutilizam os fixtures existentes em Chromium headless. |
| `npm run gate:kinetic -- --report <arquivo.json>` | Captura, DNA-IR e replay com controles negativos. Reúne os verificadores de width, pseudo-elementos, trilhos, cenas, sequenciador e mobile. |
| `npm run gate:generalization` | Observações da fonte e retenção no L1 em fixtures. `verify:references -- --plan <plano.json>` é separado e exige escopo real explícito. |
| `npm run gate:fidelity`, `gate:readiness`, `gate:variation` | Fixtures dos contratos G4–G8, G9 e G10. Execuções reais usam `verify:base`, `g9` e `variation` com os recibos exigidos. |

### Contrato do benchmark

O processo mede do início da conexão stdio ao handshake uma vez. Cada latência subsequente inclui a chamada ao SDK, leitura do disco, seleção e resposta. O p50 e o p95 usam a ordem das amostras, sem interpolação. Erros RPC contam como falha. Os tempos MCP são diagnósticos. O critério de tempo existente é a média N0 inferior a 200 ms em 50 execuções.

`prune_context_for_task` requer `clientSlug` e `targetSectionSelector` explícitos. O alvo deve ser único em `site/index.html` ou, na ausência desse arquivo, em `skeleton.html`. Os códigos `SECTION_SELECTOR_INVALID`, `SECTION_NOT_FOUND` e `SECTION_AMBIGUOUS` distinguem as recusas. A consulta ao Vault é separada e `topTemplates` permanece vazio por compatibilidade.

O limite de 6.143 bytes UTF-8 cobre o resultado serializado da ferramenta, incluindo metadados e escapes. Exclui o envelope JSON-RPC e o retorno da função JS interna. Em `CONTEXT_BUDGET_EXCEEDED`, consultar `requiredBytes`, `slotCount` e `p0Count` e refinar o seletor ou a intenção. O erro não traz HTML parcial. CSS externo, cascata computada, movimento e identidade entre estados exigem outros probes.

O relatório v2 substitui o fan-out com espera artificial e a geração de direções legada bloqueada por G9. A entrada CLI anterior continua disponível. [Resultados da Pre-Wave 1A](../docs/workflow/evidence/pre-wave-1a-benchmark.json).

## Outros utilitários e dependências

| Script | Função |
| :--- | :--- |
| `audit-syntax.js` | `node --check` em `src`, `icm`, `scripts`, `test` e `bin` |
| `box-diff-linter.js` | Linter visual e dimensional de layout (`npm run audit`) |
| `detect-antipatterns-browser.js` | Detector de antipadrões executado no Chromium pelo `ImpeccableGate` |
| `detect-antipatterns.mjs` | CLI de varredura de antipadrões (`node scripts/detect-antipatterns.mjs`) |
| `dna-extractor.js` | Extrator/auditor de tokens P0/P1 via `--project` / `--audit` |
| `export-community.js` | Empacotador da distribuição Community Open Source |
| `normalize-all-copies.js` | Utilitário histórico de normalização em lote. Manter fora da bateria e preservar as referências imutáveis em `copias/`. |
| `run-low-spec-gate.js` | Quality Gate para hardware de baixo desempenho (`npm run test:low-spec`) |
| `run-scrutiny-test.js` | Runner de escrutínio profundo (`npm run audit:scrutiny`) |
| `run-unified-gate.js` | Runner do `UnifiedQualityGate` (`npm run audit:unified`) |
| `cleanup-scratch.js` | Higienização de temporários locais (`npm run clean:scratch`) |
| `ide-pre-tool-hook.js` / `ide-post-edit-hook.js` | Hooks de validação estrita de tokens |
| `compare-execution-cost.js` | Comparativo de telemetria de custo de execução |
| `extract-capsule-spike.js` / `scalex-ast-transformer.js` / `build-and-certify-pilot.js` | Auxiliares históricos de extração e piloto. Não concedem autoridade para gerar variantes. |
