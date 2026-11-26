# Estágio 05: Quality Gate Dual & Crítico Visual Cego (`05-quality-gate`)

> **Responsável:** Auditor de QA / Verifier Independente + Crítico Visual Cego  
> **Tipo:** Validação Executável Dual-Axis (Headless Browser + Auditoria Perceptual Isolada)

---

## 📥 1. Contrato de Entrada (Inputs)
- `clientes/<client-slug>/site/index.html` (servido localmente em porta efêmera)
- `clientes/<client-slug>/DNA.md` ou `INGESTION_BRIEF.md` (Camada L0, teto de 2.048 bytes UTF-8)
- `brand-spec.json` (resumo sanitizado de direção visual — sem código/DOM)
- Baseline `layoutBoxes` da referência primária (obrigatório quando operando em modo `mutate`)

## 🚫 2. Contexto Proibido (Forbidden Context)
- NUNCA confiar em autodeclaração de sucesso do agente de build.
- NUNCA enviar HTML, CSS, JS, árvore DOM, `skeleton.html` ou histórico/raciocínio do construtor para o Crítico Visual Cego (`src/gates/blind-visual-critic.js`).
- NUNCA persistir PNGs de keyframes em disco durante auditoria; usar exclusivamente buffers efêmeros em memória capturados via seek determinístico da Time Machine.

## ⚙️ 3. Processo Dual-Axis
1. **Piso de Craft + Distância Estrutural (`scripts/box-diff-linter.js`):**
   - Executar o linter headless com `captureEphemeralSnapshots: true` e modo resolvido (`clone` vs. `mutate`).
   - Validar `jsErrors === 0`, `brokenImages === 0`, `overflowPx <= 1`, contraste perceptual APCA nativo (`src/constraints/contrast.js`) e `structuralDistanceScore >= 0.20` em modo `mutate` (bloqueio de Reskin Excessivo).
   - Capturar snapshots efêmeros em memória nos pontos de inflexão da timeline via `KineticTimelineInterceptor`.
2. **Eixo Perceptual — Crítico Visual Cego (`src/gates/blind-visual-critic.js`):**
   - Enviar apenas os buffers efêmeros + `INGESTION_BRIEF.md` (L0) + resumo de marca ao modelo multimodal.
   - Validar a resposta JSON via Zod v4 e computar aprovação binária: zero `blocker` e zero `major`.
3. **Promoção no Design Vault (`promoteVaultSpecimen`):**
   - Promover espécime em `design-vault/INDEX.json` (`candidate` → `verified`) apenas quando os 4 portões (`dna-ir.json`, L0 Brief <= 2 KB, Box-Diff Linter Dual e Crítico Visual Cego) passam simultaneamente.

## 🔍 4. Checkpoint & Auditoria (Fail-Closed)
- Qualquer erro de runtime, overflow, violação APCA, reskin excessivo em modo `mutate`, falha de isolamento cego ou defeito `blocker`/`major` mantém o build em estado `failed` e bloqueia promoção no Vault.

## 📤 5. Contrato de Saída (Outputs)
- `clientes/<client-slug>/linter-report.json` (com `gates` e `ephemeralSnapshotsSummary`, zero buffers/PNGs em disco)
- Relatório tipado do `BlindVisualCritic` (`verdict`, `counts`, `defects`, `snapshotsDigest`)

## ✅ 6. Definition of Done (DoD)
- `jsErrors === 0`, `brokenImages === 0`, `overflow.passed === true`, `contrast.passed === true`, `structuralDistance.passed === true`
- `BlindVisualCritic`: `verdict === "approved"` (`blocker === 0` e `major === 0`)
- Zero arquivos `.png` residuais gravados em disco pela Time Machine
