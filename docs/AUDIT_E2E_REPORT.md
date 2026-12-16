# Relatório de Auditoria Forense E2E — Studio DNA Engine
- **Data / Commit / Branch:** coleta em 11/12/2026; fechamento e contraprovas em 16/12/2026 (America/Sao_Paulo). Commit `fb4186fc8b013d74a38987775fd8a4f8131dc59e`; branch `codex/elyse-continuous-replay`.
- **Veredito para Wave 1:** `BLOCKED`.

O RFC-003 anexado orientou esta auditoria. Sua proposta de daemon, cinco tools e novos pacotes permanece uma hipótese arquitetural. O principal risco é substituir contratos e consumidores existentes antes de resolver as falhas mensuráveis. O estado do motor permanece `experimental`.

`observed` identifica execução ou leitura direta; `documented`, afirmação de documento; `inferred`, consequência ainda não comprovada em runtime; `unverified`, ausência de prova. Testes executados em 11/12 não são apresentados como nova execução em 16/12. O mesmo commit não identifica sozinho os arquivos sem commit.

## 1. Mapa Real do Repositório (Baseline Empírico)

**Observed em 11/12:** 15.092 arquivos e 3.439.285.850 bytes (3.279,96 MiB), excluindo node_modules, .git, .venv e venv. Inventário recursivo em Node, equivalente aos diagnósticos PowerShell do RFC; duração 28.093 ms, sem erros de enumeração. Tamanho local não equivale ao tamanho versionado no Git.

| Diretório | Arquivos | Bytes |
| --- | ---: | ---: |
| copias/ | 8.007 | 1.793.097.407 |
| qa-reports/ | 932 | 993.722.361 |
| clientes/ | 2.555 | 451.209.396 |
| design-vault/ | 199 | 25.610.844 |
| src/ | 276 | 2.923.979 |
| .agents/ | 323 | 2.313.151 |

A superfície textual .agents/ contém 1.750.028 bytes em Markdown/JSON: aproximadamente 437.507 tokens pelo estimador bytes/4, incluindo plugins. Essa é capacidade em disco, **não** volume comprovadamente carregado por tarefa. Foram contados 15 agentes, 14 workflows e sete arquivos de regras. Nesta auditoria foram aplicadas as skills brainstorming e powershell-windows.

O inventário de executáveis encontrou 273 arquivos: dois em bin/, 265 em src/ e seis em .agents/scripts/; três scripts Python e 270 arquivos JS/TS/JSX/TSX. A análise Acorn cobriu 253 arquivos JS sem erro de parse. TS/TSX/JSX e resolução dinâmica não foram certificados por essa análise. packages/ não existe.

Há 224 arquivos *.test.js sob test/. O comando test:all seleciona 51 arquivos, incluindo a expansão de test/e2e/*.test.js. A checagem de imports diretos não encontrou import de teste para 57 módulos JS de src/: isso **não demonstra ausência de cobertura transitiva**.

**Observed no Git em 11/12 e reconferido em 16/12:** branch atual e outras seis branches de mecanismos apontam para o mesmo commit. Havia 63 entradas modificadas e 48 entradas não rastreadas antes dos dois artefatos desta auditoria. A seleção da branch baseou-se nas refs locais; não houve fetch. Não houve checkout, reset, stash ou commit nesta auditoria.

O ledger complementar registra inventário, hashes atuais dos executáveis, métricas, falhas extraídas dos logs e critérios TDD. As métricas de coleta inicial e fechamento são identificadas separadamente.

### Baseline de testes

| Comando / execução de 11/12 | Resultado observado | Limite |
| --- | --- | --- |
| npm run lint | 560 examinados, 560 passaram na sintaxe | O próprio runner não propaga falha por exit code; BT-001 |
| npm run test:mcp | 18 passaram, exit 0; 4.156 ms do runner | Contratos MCP existentes; não prova budgets de payload |
| node --test test/continuous-replay.test.js test/capture-elyse-recovery.test.js | 5 passaram, exit 0; 4.286 ms | Modelos e proveniência; não certifica o site inteiro |
| npm test | Interrompido após 667.199 ms; sem resumo final | Log estagnou após falha Chat Orb; árvore desta execução encerrada |
| test:all + --test-timeout=60000 --test-reporter=tap | Interrompido após 153.572 ms; sem resumo final | Reproduziu o mesmo travamento; nenhuma terceira tentativa idêntica |
| test:all expandido, excluindo chat-orb-pipeline.test.js, com --test-timeout=90000 --test-force-exit --test-reporter=tap | **682 testes: 598 passaram, 84 falharam**, 80 suites; 600.085,93 ms | Execução diagnóstica de 50 arquivos; não equivale a npm test aprovado |

O log da última execução está em `C:/Users/wd/AppData/Local/Temp/dna-audit-remainder-e762e559-b4ad-4a6e-8919-a1de9615d104.tap`. Seu resumo e falhas são preservados no ledger, com hash. Não somar suites ancestrais e subtestes para recalcular as 84 falhas.

As falhas incluem chamadas legadas bloqueadas por G9 (`G9_COMPILER_ACCESS_REQUIRED` e `G9_MECHANISM_MIGRATION_REQUIRED`), respostas H02 409 onde testes esperavam 200 e expectativas antigas de um DAG CI sem h02-promotion. Isso exige reconciliar contratos e testes, preservando os bloqueios de autoridade. Nem toda falha é defeito do mecanismo novo.

## 2. Mapa de Travamentos Encontrados (Tabela Consolidada)

| ID | Pilar (A/B/C/D) | Severidade | Arquivo(s):Linha | Sintoma Medido | Causa-Raiz | Ação de Destravamento (Wave Alvo) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| BT-001 | A | P0 | scripts/audit-syntax.js:23–39 | observed: fixture com erro de sintaxe retorna failed=1 e exit=0; reconfirmado em 16/12 | Falhas são agregadas e impressas sem definir exitCode | Pre-Wave1: teste de processo e propagação de falha |
| BT-002 | B | P0 | src/mcp/tools/context-pruning-tools.js:180–224 | observed: resposta MCP sintética de 200.471 bytes, ~50.118 tokens, apesar da promessa <6 KB | Serialização integral da subárvore sem teto de saída | Pre-Wave1: budget explícito, referência a artefato e erro verificável de excesso |
| BT-003 | B | P1 | src/mcp/tools/context-pruning-tools.js:69–81 | observed: #missing lança seletor inválido; .missing retorna a primeira seção alheia | Construção de section.#missing e fallback silencioso | Pre-Wave1: seleção exata e erro para alvo ausente/ambíguo |
| BT-004 | B | P1 | src/quality/reference-validation.js:25–39,159–173 | observed: captura Elyse de 25.557.134 bytes; cinco snapshots; 567 nós no primeiro; relatório negativo 25/41 e 27/41 probes falhos | observed: snapshot antecede probes sequenciais, retransmitindo todos os nós; contribuição temporal é inferred | Wave1: regressão de superfície assíncrona, medir latência e preservar observação independente |
| BT-005 | C | P1 | src/qa/triangulated-audit-engine.js:24–32,92–100; src/qa/n0-fast-gate.js:6–9 | observed: dois consumidores legados e um v3; regras com 20 e nove IDs, respectivamente | Caminhos e modelos de governança distintos | Wave2: contrato de precedência e testes de equivalência/exceções de marca |
| BT-006 | B | P1 | src/mcp/schemas.js:126–129; src/mcp/tools/client-tools.js:278–299 | observed: zero campo expectedHash; leitura/merge/escrita direta na tool patch_brand_spec | Ausência local de controle otimista e journal de rollback | Wave2: conflito e rollback em workspace sintético; não conceder G9 implicitamente |
| BT-007 | A | P1 | test/e2e/chat-orb-pipeline.test.js:41–81 | observed: dois erros ERR_NETWORK_ACCESS_DENIED; log ficou 520 s sem avançar | observed: browser.close só após asserts; origem dos erros de rede é ambiental nesta execução | Pre-Wave1: teardown incondicional e fixture offline explícito |
| BT-008 | A | P1 | package.json:30; test/dna-composer.test.js:137–277; .github/workflows/ci.yml:104–106 | observed: 84 falhas na execução diagnóstica | Parte dos testes ainda exige geração legada e DAG anterior; causas restantes estão no ledger | Pre-Wave1: classificar cada grupo e atualizar provas sem remover G9/H02 |
| BT-009 | A | P2 | .agents/scripts/find_external_media.js:2; .agents/scripts/find_lines.js:2; .agents/scripts/download_curated_assets.js:5; .agents/scripts/auto_preview.py:38–79 | observed: três auxiliares fixam outro cliente; preview injeta PORT, mas npm start fixa --port 4000 | Scripts de tarefa convivem com ferramentas genéricas | Wave2: isolar auxiliares e parametrizar; não executar downloads nesta auditoria |
| BT-010 | C | P2 | PROJECT.md:1–4; PROJECT_STATUS.md:3–7; HANDOFF.md:3–5 | observed: especificação v2.6, status v3 experimental e handoff histórico v5.3 | Documentos com propósitos/épocas diferentes; cabeçalho histórico já reduz o conflito | Wave2: índice de estado derivado; conservar recibos e L1 imutáveis |
| BT-011 | D | P2 | design-vault/capsules/khanhnguyen-design--work-horizontal-rail/capsule.html:833 | observed: quatro referências /_astro e nenhum arquivo correspondente dentro da cápsula | Dependência de assets externos à cápsula; quebra no consumidor real é unverified | Wave3: manifesto de fechamento de dependências e prova em origem isolada |
| BT-012 | D | P2 | design-vault/INDEX.json:12–22; src/config/workspace.js:23–41 | observed: seis pastas de referência, três templates indexados; 51 mídias rastreadas somam apenas 5.741.774 bytes | Topologias e perfis distintos; volume local mistura caches, outputs e evidências | Wave3: perfis de admissão e migração com hashes; sem limpeza automática |

Cada item tem comando ou artefato, métrica, Wave e critério TDD no ledger. P0/P1 constituem backlog aberto; o registro de um item não significa sua resolução.

## 3. Análise Profunda por Pilar

### 3.1 Scripts, Entrypoints & Runtime (Pilar A)

Fluxo observado: `bin/cli.js → index.js → createPipelineRunner → detectSiteType → cloneSite → extractDesignDna → extractUiUx → captura cinética/L1`, conforme modo. O orquestrador é uma entrada distinta: RunStore, BlueprintValidator, BudgetGovernor, DAGScheduler, WorkflowMachine, ArtifactRegistry e serviços de execução. Não é correto assumir que todo scrape passa por bin/orchestrator.js.

bin/cli.js mede 8.037 bytes; bin/orchestrator.js, 27.782 bytes e 614 linhas. O ramo sem URL usa readline interativo (bin/cli.js:119–179,236–237); é um risco para automação sem argumentos, não um travamento reproduzido nesta auditoria. O orquestrador verifica escopo de manifesto em bin/orchestrator.js:55–67 e bloqueia promoção legada na linha 237.

Foram localizados **16** sites de launch considerando aliases por AST, dos quais 14 usam chromium.launch diretamente. Há reutilização local em DeterministicCapturePool (src/capture/deterministic-capture-pool.js:74–79), e reference-validation reutiliza um browser entre cenários. Portanto, a alegação de ausência total de reutilização é refutada. Zero correspondências connectOverCDP e DOMSnapshot.captureSnapshot no escopo estático pesquisado; não é prova de ausência em dependências externas.

Nenhum benchmark isolado de cold-start, RAM de árvore de processos ou vazamento sustentado foi concluído. O teto 1,2 GB e 180 s de inatividade do RFC permanecem metas propostas, não limites comprovados.

A leitura da captura Elyse de 25.557.134 bytes consumiu 149,39 ms; JSON.parse, 122,54 ms, numa medição sob carga. Isso prova custo nesse arquivo/ambiente; não prova vazamento. A análise identificou 147 ocorrências de readFileSync no inventário de fechamento.

Node observado: v26.13.1; Python: 3.11.15. package.json declara Node >=20; CI tem 20.x/24.x; src/persistence/sqlite-engine.js:14 importa node:sqlite diretamente. Compatibilidade integral dessa matriz não foi executada localmente. Docker build e smoke real não foram executados: testes de inspeção textual não os substituem.

**Contraprova do lint em 16/12:** copiar o runner sem alterações para um diretório temporário com src/broken.js contendo `const broken = ;`; executar esse runner via node. Saída observada: totalChecked=2, passed=1, failed=1, exit=0. O script copiado foi comparado byte a byte ao atual antes da contraprova.

### 3.2 MCP & Precisão Pixel-Perfect de Seções (Pilar B)

Handshake local real por InMemoryTransport/client.listTools: **21 tools**, 13.668 bytes, 13.593 caracteres, ~3.399 tokens (caracteres/4); listagem medida em 590 ms após criação do servidor. A versão declarada pelo servidor é 2.0.0; isso não comprova a arquitetura v2 proposta pelo RFC.

A medição de payloads usou workspace sintético temporário e a tool real:
- prune_context_for_task, 100 nós: 2.467 bytes, ~617 tokens, 45,24 ms.
- prune_context_for_task, 10.000 nós: 200.471 bytes, ~50.118 tokens, 803,50 ms.
- inspect_reference, erro de fixture ausente: 114 bytes; esse valor não representa resposta de sucesso.

Essas duas amostras não estabelecem média de produção nem máximo global. Payload de sucesso das outras tools não foi executado para evitar geração/mutação de clientes. Não há base para afirmar um máximo por tool ainda.

O prune lê HTML estático via Cheerio. Não recupera estado sticky/scroll/canvas; examina referências var() no HTML do alvo, não o fechamento completo de seletores CSS. Em fixture com .some-class usando var(--ink) numa regra CSS, consumedVariables ficou vazio. A captura moderna é diferente: percorre DOM, shadow roots abertos e frames acessíveis, lê layout/position, tipografia, superfícies e checkpoints (src/capture/mechanism-discovery.js:85–216,317–334). Não depende exclusivamente de tags section. Canvas pixels e closed shadow são explicitamente unsupported.

Também existem snapshots de viewport em múltiplos checkpoints (scripts/box-diff-linter.js:334–425). As duas ocorrências fullPage:true encontradas não demonstram que todo pipeline use full-page, nem que todos os estados sejam scrollY=0. Não foi comprovada uma implementação de SoM em dois níveis com crops 1:1.

No relatório negativo Elyse beliefs, desktop levou 82.929 ms e reduced-motion 84.301 ms; houve fechamento de contexto por orçamento e divergências de superfície. Leitura estática do código mostra o intervalo entre snapshot e observadores sequenciais. A contribuição causal precisa de teste assíncrono e timestamps; não se deve relaxar tolerâncias ou equiparar snapshot ao observador para fazer o teste passar.

A referência MCP conectada foi consultada pelo tool inspect_reference: HTML de 176.624 bytes. A checagem local encontrou o mesmo tamanho. A divergência narrada no handoff de continuação não se reproduziu nesta auditoria. Não se concluiu identidade de todos os assets só pela igualdade de tamanho.

### 3.3 Metodologia, Governança & Context Rot (Pilar C)

AGENTS.md, ICM.md e PROJECT_STATUS.md atuais exigem isolamento, L1 versionado, direção/recibo vigente e G4–G10. HANDOFF.md já se apresenta como histórico. PROJECT.md preserva arquitetura anterior. É incorreto tratar toda diferença de versão como dois estados atuais simultaneamente válidos.

A superfície .agents/ em disco não implica carregamento integral. Recomenda-se progressive disclosure; não foi produzida lista de skills a apagar, pois não houve medição de utilização por tarefa. Nenhuma regra, skill ou memória foi editada.

A governança legada tem 20 IDs e 5.104 bytes; v3 tem nove IDs e 3.041 bytes. TriangulatedAuditEngine e rota v2-vault leem o arquivo legado; N0FastGate lê v3. O motor nativo APCA existe em src/constraints/contrast.js e é consumido pelo box-diff; suporte reduced-motion existe nos contratos e testes. Logo, alegar ausência geral desses mecanismos seria falso. Cobertura completa de APCA sobre imagens, forced-colors, PBT com fast-check e enforcement de Scoped Diff Budget continua unverified. Não se encontrou dependência fast-check em package.json.

A fábrica e tools legadas contêm defaults históricos, mas várias entradas agora chamam denyLegacy antes de executar. Não classificá-los como geração livre atualmente alcançável sem demonstrar o caminho. G9 bloqueado é proteção, não falha a contornar.

A proposta RFC exige ajustes:
1. STATE.json pode ser índice operacional derivado; não substituir L1, manifestos SHA, recibos humanos e stores assinados por cliente.
2. O brief de 25 linhas deve apontar a contratos completos. Não pode truncar P0/P1, mecanismo ou evidência exigida.
3. Duas falhas devem suspender retries e preservar evidências. Não executar reset/rollback global sobre o trabalho sem commit.
4. Um browser por daemon deve preservar contextos por cliente e ciclo de vida explícito; não significa controlar browsers de outros trabalhos.
5. Cinco tools é uma meta de interface. Compatibilidade e budgets precisam de testes antes da remoção de 16 tools existentes.

### 3.4 Vault, Binários & Vazamento de Bundler (Pilar D)

Inventário de metadados por pasta de referência em 11/12:

| Pasta | Arquivos | tokens.json | skeleton.html | slots | REFERENCE_CARD | dna-ir.json |
| --- | ---: | :---: | :---: | :---: | :---: | :---: |
| bymonolog-com | 3 | sim | não | não | não | não |
| elyse-residence-dev-webflow-io | 64 | sim | sim | sim | sim | não |
| equinox-com | 2 | não | não | não | não | sim |
| jumpflex-com | 1 | não | sim | não | não | não |
| khanhnguyen-design | 79 | sim | sim | não | sim | não |
| op-xy-76-aura-build | 8 | sim | sim | não | sim | sim |

Só Elyse tem os quatro artefatos do perfil legado tokens/skeleton/slots/card; isso não é um gate universal de conformidade. IR moderno, governança, componentes e patterns exigem perfis distintos. O ledger chama essa contagem de métrica descritiva, sem revogar certificações históricas ou promover entradas novas.

INDEX.json distingue evidence, patterns e templates, com três templates catalogados. Não tem coleção components, embora exista design-vault/components/. Mistura indevida no resultado de recuperação editorial permanece unverified; precisa de teste por domínio, não apenas inspeção de nomes.

Foram verificadas quatro dependências /_astro no HTML da cápsula horizontal. Os arquivos não estão fechados dentro da pasta dessa cápsula. Uma referência hasheada não é por si só corrupção: é necessário provar resolução, licença/proveniência e empacotamento do consumidor. Não houve render dessa cápsula nem alteração de seus arquivos.

As 51 mídias rastreadas pelo Git somam 5.741.774 bytes. O maior arquivo local é .colab-offload/fixtures-bundle.tar.gz, 74.401.518 bytes. Entre os maiores há capture.json e L1 Elyse com 70.528.668 e 70.534.606 bytes. Foi encontrado cache .next de 30.610.331 bytes. Portanto, o maior peso observado não é explicado apenas por vídeos no Git.

Hashing de 138 arquivos de fonte identificou 27 grupos duplicados e 3.161.628 bytes redundantes. Duplicação entre artefatos imutáveis pode ser deliberada; a economia não autoriza romper deploys.

Mapa de preservação/migração proposto:
- **Preservar no core:** bin/, src/, icm/, schemas/, scripts e fixtures de contratos; contratos de authority e gates.
- **Preservar isolado:** clientes/ com URLs e manifesto atuais; copias/ imutável; negativos e L1 em qa-reports/ com digests.
- **Candidatos a CAS/workspace externo:** novos assets/evidências pesadas, caches .next e pacotes de offload. Primeiro inventariar owners, hashes e ligações; copiar e provar preview/deploy offline; só então discutir remoção da origem.
- **Não executar migração agora:** não há backup/restauração e prova de todos os previews ativos. Isso mantém o critério de migração validada pendente.

## 4. Plano de Transição Segura (Antes da Wave 1)

**Proposta para revisão humana, ainda sem implementação:**

1. **Pre-Wave1 A — gates e seção exata (BT-001/002/003):** teto de quatro arquivos e 300 linhas de diff: scripts/audit-syntax.js, src/mcp/tools/context-pruning-tools.js e dois testes de regressão dedicados. RED: erro de sintaxe deve retornar não zero; payload excessivo deve bloquear ou devolver referência limitada sem truncamento silencioso; seletor ausente/ambíguo deve falhar. GREEN mínimo, npm run lint, testes focados e npm run test:mcp.
2. **Pre-Wave1 B — baseline (BT-007/008):** mudanças separadas por causa, máximo quatro arquivos/300 linhas por corte. Garantir teardown e fixtures offline; reconciliar testes de autorização e CI sem reduzir G9/H02. Obter execução padrão encerrando com contagem e classificação completa.
3. **Wave1 — custo/tempo de probes Elyse (BT-004):** até quatro arquivos/300 linhas por corte. Iniciar com regressão de superfície assíncrona e medição da separação temporal. Preservar independência do verificador e dados L1; medir ida, retorno e reduced-motion. Não gerar variantes.
4. **Wave2:** governança, patch transacional e auxiliares, cada hipótese com seu próprio budget/RED.
5. **Wave3:** admissão por perfil, fechamento de assets e experimento de daemon/Code Mode. Definir antes workloads, isolamento, lifecycle, RAM da árvore de processos e compatibilidade CLI/MCP. Novos packages e CAS dependem dessas provas.

Os budgets são limites propostos para revisão; se excedidos, replanejar antes de editar. Não são estimativa de conclusão de todo o backlog.

### Go / No-Go

| Critério do RFC | Estado neste fechamento |
| --- | --- |
| 1. Inventário completo e fluxo real de chamadas | Inventário e grafo estático registrados; fluxo dinâmico de todos os executáveis, TS/JSX e caminhos opcionais **unverified** |
| 2. Baseline registrado | Registrado com falhas e duas interrupções; npm test verde **não demonstrado** |
| 3. Diagnóstico fechado de toda segmentação | Prune e caminho de probes diagnosticados; todos os mecanismos sticky/WebGL e payloads de todas as tools **unverified** |
| 4. Preservação/migração validada | Mapa proposto; restauração e previews de todos os clientes **unverified** |
| 5. P0/P1 com Wave e TDD | Alocados no ledger; permanecem abertos |
| 6. Aprovação humana do corte | **Pendente** |

Somente os dois artefatos de auditoria foram adicionados deliberadamente ao repositório. O motor, clientes, referências, skills, regras e aprovações não receberam edições desta auditoria. Não há commit de implementação. O pedido de revisão humana decorre expressamente da Seção 6, item 6, do RFC-003 anexado; não de exigência inferida de uma skill.

**Decisão solicitada:** aprovar ou ajustar o recorte Pre-Wave1 A de quatro arquivos/300 linhas. A arquitetura v2 continua bloqueada até a satisfação dos critérios acima.

