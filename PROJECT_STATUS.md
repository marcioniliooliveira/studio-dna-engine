# Project Status — Studio DNA Engine v3.0

> Current snapshot: 2026-12-16 — `experimental`.
> [Sequência ativa pós-auditoria](plano-correcao-workflow.md#sequência-ativa-após-a-auditoria). Pre-Wave 1A tem [evidência de seleção estática e orçamento MCP](docs/workflow/evidence/pre-wave-1a-benchmark.json). A execução diagnóstica anterior registrou 598 testes passando e 84 falhando. A reconciliação de `npm test` continua na Pre-Wave 1B.
> Incrementos 1–7 têm evidência em fixtures locais. O incremento 8 tem validação delimitada de captura/retenção em seis cenários da Elyse e Khanh Nguyen publicados; conformidade visual integral, replay contínuo e renderers adicionais permanecem não comprovados. Não há nova aprovação artística real de cliente nesta rodada. As certificações abaixo são registros históricos de escopos e revisões anteriores, não uma promoção deste snapshot.

> Implementação de 10/12/2026: [incremento 5](mechanism-fidelity-plan.md), com consumidores HTML/CSS 2D e gates G4–G8. Evidência local: `test/e2e/mechanism-fidelity.test.js` e `npm run gate:fidelity`; [uso e limites](docs/workflow/INCREMENTO-5-USO.md). A leitura dos contratos legados é preservada; a geração sem G9 agora bloqueia, conforme [incremento 6](docs/workflow/INCREMENTO-6-USO.md); nenhum contrato ou recibo humano de cliente foi alterado. Aprovações simuladas existem apenas nos fixtures isolados.

This document records the observed runtime state of the Studio DNA engine, verified by automated test suites and immutable artifacts. Claims follow the **Truth Protocol** (`AGENTS.md`): status claims are updated only when verified by executable evidence.

---

## 📊 Claim–Evidence Ledger

| Claim | Evidence | Status |
|:---|:---|:---|
| **Incremento 8 — transferência delimitada e ICM** | Generalização 10/10; Elyse 33/33 e Khanh 45/45 probes, seis cenários headless, retenção exata no L1 e erro máximo fonte/captura 0,01 px. ICM, diretivas, skills e L0 moderno alinhados. [Evidência, regressões e lacunas](mechanism-generalization-plan.md). G9 permanece bloqueado para as novas observações; nenhuma aprovação/variante criada. | Observed pass for declared source samples/retention; full replay `unverified`; `experimental` |
| **Incremento 7 — operadores e G10** | `gate:variation`: 15/15, com 10 cenários de integração. Base e candidatos: 51 obrigações/246 amostras; quatro pares de quadros por candidato. CLI/MCP/API conservam plano/pacote; hipótese sem ganho, ausência de revisão, adulteração e revogação bloqueiam. [Evidência e limites](mechanism-variation-plan.md). | Observed pass in local fixtures; `experimental` |
| **Incremento 6 — G9 comum** | `gate:readiness`: 30/30; CLI/MCP/API produzem o mesmo pacote; base e candidato: 240 amostras cada. Compatibilidade focada: 42/42; MCP: 18/18; lint: 533. [Evidência e limites](mechanism-readiness-plan.md#execução-observada--10122026). Geração legada sem consumidor contratado agora bloqueia. | Observed pass in local fixtures; `experimental` |
| **Incremento 5 — base HTML/CSS 2D, G4–G8** | `test:fidelity`: 34 testes; `gate:fidelity`: 48 obrigações/240 amostras; reavaliação sem build conserva o pacote. Compatibilidade: 66 testes; gate cinético: 8/26; lint: 525. [Evidência e limites](mechanism-fidelity-plan.md#execução-observada--10122026). | Observed pass in local fixtures; `experimental` |
| **Git Branch Consolidation (R1)** | Unified trunk `integration/staging-consolidated-v3` resolves all 11 local/remote branches with 0 merge conflicts (`TC-R1-T1-01`). High-value assets (Hub GenUI, Three.js cloud hero, local vendor determinism) ported cleanly. | Observed pass (`verified`) |
| **dnastudio 21st.dev UI/UX (R2)** | Rebuilt control panel with Bento metric ribbon, SVG sparklines, ⌘K command palette, interactive file explorer, visual diff slider (1440/768/390px), 38-var polar radar chart, and Sonner toasts (`test/dnastudio-modern-ui.test.js`, commit `a66f5cd`). | Observed pass (`verified`) |
| **Zero Blocking Dialogs Invariant** | Audited dashboard markup and scripts confirm 0 blocking `alert()` or `confirm()` calls (`test/dnastudio-modern-ui.test.js`). | Observed pass (`verified`) |
| **Native SQLite Relational Engine (R3)** | `node:sqlite` (`DatabaseSync`) in WAL mode (`data/studio_dna.db`) with `PRAGMA busy_timeout = 5000`, foreign keys, statement caching, and nested transactions verified in `test/persistence-sqlite.test.js` (commit `47a434f`). | Observed pass (`verified`) |
| **Embedded NoSQL Document Store (R3)** | Schemaless document storage (`data/documents/`) with atomic `.tmp` rename protocol, dot-notation filtering, and NTFS validation verified in `test/persistence-docstore.test.js`. | Observed pass (`verified`) |
| **Hybrid Persistence Coordinator (R3)** | `HybridRepository` bridging SQLite queries and DocumentStore retrieval with legacy filesystem sync scanner verified in `test/persistence-hybrid.test.js` and `test/persistence-sync.test.js`. | Observed pass (`verified`) |
| **Persistence REST API Layer v3 (R3)** | `/api/v3/*` endpoints (`/analytics/kpi`, `/runs`, `/runs/:id/raw`, `/clients`, `/files/tree`, `/files/content`, `/admin/sync`) verified in `test/preview-server-v3-api.test.js`. | Observed pass (`verified`) |
| **Architectural Cleanup & Hygiene (R4)** | 21 obsolete debug scripts (`check-*.js`, `find-*.js`), scratch clutter (`gemini_share_content.txt`), and redundant audit manifests pruned. | Observed pass (`verified`) |
| **Syntax Validity Audit** | `node scripts/audit-syntax.js` executes `node --check` across 100% of project JavaScript files with 0 syntax errors. | Observed pass (`verified`) |
| **DevOps Multi-Stage Dockerfile (R5)** | Multi-stage build with Node builder, unprivileged `pwuser` (UID 1000), exposed port 4000, persistent volumes (`/app/copias`, `/app/data`), and HTTP healthcheck verified in `test/e2e/r1-r5-tier1-feature-coverage.test.js`. | Observed pass (`verified`) |
| **CI/CD GitHub Actions Pipeline (R5)** | 3-job workflow (`lint` -> `test` -> `docker-build`) configured in `.github/workflows/ci.yml` with Playwright browser installation and container build test. | Observed pass (`verified`) |
| **4-Tier E2E System Verification Suite** | 4-tier requirement test harness (`test/e2e/r1-r5-*.test.js`) passing across Feature Coverage, Boundary/Corner, Pairwise Combinations, and Real-World Scenarios. | Observed pass (`verified`) |
| **Preview Server Client Isolation** | Path traversal, NTFS characters, and cross-client leakage blocked and verified in `test/server-security.test.js` and `test/preview-server.integration.test.js`. | Observed pass (`verified`) |
| **Anti-Slop & Deterministic Transmutation** | SHA-256 idempotency, brand residue removal, and length-budget compliance ($\pm 15\%$) verified in `test/transmuter-and-anti-slop.test.js`. | Observed pass (`verified`) |
| **Dual-Stack Compiler Architecture** | Static HTML Edge CDN compiler and Next.js 15 App Router RSC compiler verified in `test/m4-compiler-dualstack.test.js`. | Observed pass (`verified`) |
| **CDP Decompiler & Kinetic Trajectories** | Decompilation, tracker sanitization, $C^2$ Catmull-Rom splines, and Squad quaternions verified in `test/m1-cdp-decompiler.test.js` and `test/m2-kinetic-trajectory.test.js`. | Observed pass (`verified`) |

---

## 👥 Client Inventory & ICM Scope Isolation

Under ICM rules, each client directory in `clientes/` is an isolated production environment:

| Client Directory | Brand Name | DNA Spec | Brand Spec | Site Artifact | QA Status | Maturity Level |
|:---|:---|:---:|:---:|:---:|:---|:---|
| `piloto-elyse-luxe` | Elyse Luxe Residence | Yes | Yes | Yes | Certified (0 JS err, 0 broken img, 0 slop) | Verified Pilot |
| `silvio-iwata-imobiliaria` | Silvio Iwata Imóveis | Yes | Yes | Yes | 21st.dev tokens, dual-stack Next.js/HTML | Candidate |
| `negocia-bem` | Negocia Bem Imóveis | Yes | Yes | Yes | Dual text reveal, catalog routing | Candidate |
| `jumpflex-home-evolution` | Jumpflex Home | Yes | Yes | Yes | Kinetic Toybox design system, 3D lab | Candidate |
| `opxy-tuning-lab` | OP-XY Tuning Lab | Yes | Yes | Yes | 8-beat synth scroll lab, gradient sync | Candidate |
| `caso-01-healthtech` | PulseMed Health | No | Yes | Yes | Gates pending | Experimental |
| `flashtech-caso-02-ecommerce` | NorthTrail Gear | No | No | Yes | Gates pending | Experimental |
| `flashtech-caso-03-d2c` | APEX Wireless | Yes | No | Yes | Gates pending | Experimental |
| `flashtech-caso-04-growth` | SCALEX Digital | Yes | Yes | Yes | Hash certification pending | Experimental |
| `apex-barbearia` | Apex Barbearia | Yes | Yes | Yes | Gates pending | Experimental |
| `marcionilio-oliveira` | Marcionilio Oliveira | Yes | Yes | Yes | Reference clone verified | Experimental |

---

## 🚦 Promotion Rules & Maturity Roadmap

1. **Experimental**: Early exploration, prototype features, or uncertified client sites.
2. **Candidate**: Code complete, required inputs sealed, deterministic checks pass, and integration tests green.
3. **Verified**: Runtime security, persistence contracts, visual diffs, and 4-tier E2E suites pass with reproducible evidence.
4. **Production**: Verified build is approved by independent reviewer, passes Docker smoke tests, and reproduces on clean checkout.

### Milestone Progress Matrix

| Milestone | Scope | Status | Evidence Commit |
|:---|:---|:---:|:---|
| **M1** | Git Branch Audit, Conflict Resolution & Trunk Integration | **DONE** | Clean merge into `integration/staging-consolidated-v3` |
| **M2** | Hybrid Persistence Layer (SQLite WAL + DocumentStore + REST API) | **DONE** | Commit `47a434f` |
| **M3** | Modernization of dnastudio UI/UX with 21st.dev Patterns | **DONE** | Commit `a66f5cd` |
| **M4** | Architectural Consolidation, Dependency Pruning & Doc Modernization | **IN PROGRESS** | Active milestone |
| **M5** | DevOps CI/CD Pipeline (Multi-stage Dockerfile & GitHub Actions) | **IN PROGRESS** | Specification validated in Tier 1 E2E |
| **M6** | Final Verification, 100% E2E Green Pass & Main Merge | **PLANNED** | Dependent on M4 & M5 completion |


---

## ⚡ Studio DNA v4.0 — Waves 0–4 Evidence & Real Latency Benchmark (2026-11-24)

Executed on branch `wave_execution_architecture` (`node v26.13.1`, zero external dependencies added):

- **Waves 1–4 + Framer Base + Phase 4 Purge Suite** (`node --test test/v4-wave1-ingestion.test.js test/v4-wave2-design-qa.test.js test/v4-wave3-runtime.test.js test/v4-wave4-workbench.test.js test/framer-workspace-base.test.js test/phase4-purge-and-workspace.test.js`): **27/27 pass, 0 fail**.
- **Syntax Audit** (`node scripts/audit-syntax.js`): **407/407 files passed, 0 errors**.
- **Full Baseline & E2E Suite** (`npm run test:all`): **393/393 pass (80 suites), 0 fail**.
- **Playwright E2E Workbench Flow** (`npx playwright test tests/e2e/v4-workbench-flow.spec.ts`): **1/1 pass (5.6s), 0 console errors**.
- **Legacy Purge:** Removed 13 obsolete root markdown docs, 2 artisanal client scripts (`scripts/audit-scalex.js`, `scripts/build-scalex-runtime.js`), and 73 generic `.agents/` files while preserving `HANDOFF.md`, `README.md`, `scripts/scalex-ast-transformer.js`, `src/hub/` (frozen), `src/motion/jev-classifier.js`, `copias/`, and `clientes/`.

### Historical benchmark (superseded)

The old parallelism comparison used an artificial delay. Its generation path is now blocked by G9. Use [benchmark v2](scripts/README.md) for current measurements.

| Fase Medida | Tempo / Valor Observado | Status |
| :--- | :--- | :--- |
| N0 Fast Static Gate (média 50x) | `0.31 ms` | PASS (`<200ms`) |
| H02 3 Direções Visuais (Paint/Job) | `4.17 ms` | PASS |
| Reconciliação de Cardinalidade (14→8→16) | `0.60 ms` | PASS |
| Contact Sheet PNG (4 tiles 64x64, 0 deps) | `6.96 ms` | PASS |
| Fan-Out Paralelo 3 Variantes V3 | `71 ms` wall vs `213 ms` sum (`3x`) | PASS |


---

## 🏛️ Consolidação Metodologia de Ingestão & Mutação (Waves 1–4 — exec-001..exec-008)

Concluída em 2026-11-26 na branch `feature/exec-008-e2e-hardening-and-consolidation` sobre a base `main` (`82e8c23`), operando via protocolo de orquestração externa subordinada e execução determinística local com zero dependências externas extras adicionadas.

### 1. Linhagem Linear de Branches e Commits (exec-001..exec-008)
- `82e8c23` (`main` / `wave_execution_architecture`) Base consolidada v4
- `557e68b` (`feature/exec-001-zod-contracts`): Zod v4 schemas (`DnaIrSchema`, `CapabilityGraphSchema`, `ConstraintGraphSchema`, `MutationSchema`) e validadores em runtime fail-closed.
- `b94050d` (`feature/exec-002-genome-and-gate-modes`): `ReferenceGenomeSchema`, `MutationBudgetSchema`, roteamento multi-referência no `ContextRouter` com isolamento de doadoras L0/L1 e modo `mutate` no `AntiSlopGate`.
- `f99cc8d` (`feature/exec-003-kinetic-to-dna-ir-compiler`): Compilador determinístico `dna-ir-compiler.js` e emissão do manifesto L0 `INGESTION_BRIEF.md` (teto <= 2.048 bytes UTF-8).
- `5ea6c24` (`feature/exec-004-pipeline-ingestion-wiring`): Time Machine em memória via Playwright CDP (`kinetic-capture.js`) e integração reversível no `pipeline-runner.js` com zero PNGs em disco.
- `4d11b83` (`feature/exec-005-structural-distance-linter`): Quality Gate Dual (`box-diff-linter.js`) com piso de craft (overflow <= 1px, APCA nativo), teto de similaridade estrutural (`structuralDistanceScore` contra reskin) e snapshots efêmeros em memória.
- `1cc34d1` (`feature/exec-006-blind-visual-critic`): Crítico Visual Cego (`blind-visual-critic.js`) em padrão Abyssal Garden via `@google/genai` (isolamento de código/DOM, buffers efêmeros) e promoção atômica fail-closed no `design-vault/INDEX.json` (`candidate` → `verified`).
- `e1e98ad` (`feature/exec-007-dna-composer-and-mutations`): Adaptadores agnósticos de binding (`binding-adapters.js`), compositor generativo paramétrico (`dna-composer.js`) com crossover de genoma, operadores de mutação estrutural e compensação APCA via OKLCH.
- `HEAD` (`feature/exec-008-e2e-hardening-and-consolidation`): Suíte E2E ponta a ponta (`waves-ingestion-mutation-e2e.test.js`), script `test:waves` e hardening do `test:all` no `package.json`.

### 2. Módulos e Contratos Consolidados por Onda
- **Onda 1 (Fundações de Contratos & Roteamento):** `icm/_core/contracts.js`, `icm/_core/context-router.js`, `src/qa/anti-slop-gate.js`.
- **Onda 2 (Ingestão de Runtime):** `src/extractors/dna-ir-compiler.js`, `src/extractors/ingestion-brief.js`, `src/extractors/kinetic-capture.js`, `src/pipeline/pipeline-runner.js`.
- **Onda 3 (Quality Gate Dual & Crítico Visual Cego):** `scripts/box-diff-linter.js`, `src/gates/blind-visual-critic.js`, `icm/stages/05-quality-gate/STAGE.md`.
- **Onda 4 (Composição, Mutação Paramétrica, Hardening e E2E):** `src/pipeline/adapters/binding-adapters.js`, `src/pipeline/dna-composer.js`, `test/e2e/waves-ingestion-mutation-e2e.test.js`, `package.json` (`test:waves`, `test:all`).

### 3. Evidência Executável Fresca (Truth Protocol)
- **Auditoria Sintática Geral (`npm run lint` -> `node scripts/audit-syntax.js`):**
  - **427/427** arquivos verificados com **0 falhas e 0 erros**.
- **Suíte Consolidada das Ondas 1 a 4 (`npm run test:waves`):**
  - **73/73** testes aprovados (0 falhas, 0 pulados) em `35.07s`.
- **Suíte Global com Hardening das 4 Ondas (`npm test` -> `npm run test:all`):**
  - **466/466** testes aprovados (80 suítes, 0 falhas, 0 pulados) em `92.84s`.
  - Cobertura expandida de 393 para 466 testes protegendo permanentemente todos os contratos, estágios ICM, compiladores cinéticos, Quality Gate Dual e suíte E2E contra regressão.
