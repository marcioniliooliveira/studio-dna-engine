# Agent Operating Contract

## Purpose

Agents working in this repository optimize for evidence, client isolation and reproducible outcomes. Agreement with prior documentation or with the user is not a substitute for verification.

## Truth protocol

- Runtime evidence and executable tests override documentation, comments and handoff claims.
- Label material conclusions as `observed`, `inferred`, `documented` or `unverified`.
- Do not use `complete`, `fixed`, `validated`, `100%`, `zero errors` or `production-ready` without a fresh command or artifact that proves the claim.
- Every status claim must identify its evidence in the current run.
- A caught exception, fallback, stub or preview-only repair is not success.
- Report contradictions between intended architecture and current behavior.
- Before supporting a consequential approach, state the strongest failure mode or disconfirming evidence.

## Change protocol

- Use a dedicated branch for material work.
- Preserve unrelated user changes and generated client artifacts.
- Write a failing regression test before changing production behavior.
- Keep changes scoped and independently reviewable.
- Preview, QA and production must evaluate the same immutable artifact.
- Builder and verifier should be separate review roles for material releases.

## Context and client isolation

- ICM means **Interpretable Context Methodology**.
- ICM governs context routing; it is not the name of the site-transformation engine.
- Treat `copias/` as immutable reference evidence.
- Read only the active client's `DNA.md`, `brand-spec.json`, content and decisions.
- Never reuse client-specific colors, copy, assets or patches as global defaults.
- Do not load all clients or the entire Vault when a stage can name narrower inputs.

## Production status

- The repository is currently `experimental`.
- A build may be promoted through `experimental → candidate → verified → production` only by explicit quality gates.
- Read `PROJECT_STATUS.md` before relying on claims in `README.md` or `HANDOFF.md`.
- Follow `project-transformation-plan.md` for the active hardening sequence.

## IDE-Agnostic Operational Bootstrap (Codex, Antigravity, Cursor, Claude Code)

1. **Mandatory Session Boot (before coding or UI work):**
   - Read `.agents/memory/MEMORY.md` (active anti-mediana policy, client directory, invariants) and `.agents/memory/project-conventions.md` (scoped capture, supported consumers, evidence-based recovery, versioned direction and FIW).
   - For client/reference pipelines, read `ICM.md` and only the active stage file under `icm/stages/01..05/STAGE.md`.
   - Note on `.ignore`: `copias/` and `clientes/` are excluded from grep/indexing by design (ICM). Never assume they are empty; inspect via `studio-dna-engine` MCP tools (`inspect_reference`, `query_design_vault`) or explicit paths.

2. **Anti-Mediana UI & Motion Stack (Mandatory):**
   - When `clientes/<slug>/DNA.md` or `brand-spec.json` exists: apply `dna-lock` (`.agents/skills/dna-lock/SKILL.md`) and declare P0/P1 invariants aloud before editing code.
   - For any UI/design/editorial work: load `impeccable` (including `reference/craft-floor.md` before UI edits) and `awwwards-motion-engine` (`.agents/skills/awwwards-motion-engine/SKILL.md`). Use `design-taste-frontend` (v2) only for greenfield work without `DNA.md`; use `forensic-invariant-workflow` for complex WebGL/motion refactors.
   - **Platform, A11y & Visual Asset Support Skills (On-Demand):**
     - `modern-web-guidance`: consult on-demand for modern CSS/HTML/DOM APIs (not for trivial edits or replacing validated `DNA-IR` GSAP/Lenis/Three.js kinematics). **Browser Support Policy:** *Baseline Widely Available* features require no fallback; *Baseline Newly Available* features are allowed only with graceful degradation or lightweight custom fallbacks (`<= 20` lines, zero external dependencies) and never breaking `copias/` reference contracts.
     - `a11y-debugging`: use with `chrome-devtools-mcp` for live AXTree, keyboard `Tab` focus/trap, orphaned inputs, and viewport-calibrated tap target audits (keep native APCA as normative contrast engine).
     - `image-prompt-craft`: use when crafting natural-language, APCA-aware visual briefs for `image-generator`.
   - **Banned median skills (never use):** `frontend-design`, `design-taste-frontend-v1`, `high-end-visual-design`, `minimalist-ui`, `web-design-guidelines`.

3. **Canonical Scraper & Production Pipeline (Do NOT Freehand-Rewrite Scraped HTML):**
   - Prefer `studio-dna-engine` MCP tools when connected: `scrape_and_extract_dna`, `inspect_reference`, `query_design_vault`, `create_client_project`, `patch_brand_spec`, `inject_content_slots`, `transmute_client_site`, `run_unified_quality_gate`, `run_impeccable_gate`, `run_box_diff_linter`, `audit_visual_saliency`.
   - CLI equivalents:
     - Scrape & extract DNA: `npm run scrape -- <url>`
     - Scaffold isolated client: `npm run client -- --brand "<Name>" --ref "<refSlug>"`
     - Deterministic transmutation: `npm run transmute`
     - Vault specimen certification (IDE-agnostic blind critic via `--ide-export` / `--ide-verdict`): `npm run vault:promote -- <slug> --dry-run`
   - Current mechanism workflow: versioned L1/direction → base G4–G8 → current G9 → approved operator plan → G10 → human review/selection. See `docs/workflow/INCREMENTO-5-USO.md` through `INCREMENTO-8-USO.md`. Legacy scaffold/transmutation commands are not authority shortcuts.
   - `npm run gate:generalization` uses local fixtures only. `npm run verify:references -- --plan <plan.json>` requires explicitly scoped real references. Reference validation measures source probes and L1 retention; it does not certify full replay, issue G9 or grant human approval.

4. **Fail-Closed Verification Gates (Required Before Any Success Claim):**
   - Client sites: `npm run audit:unified -- <clientSlug>` (runs Console, Network, Structural, ScrollDynamics, Anti-Slop, and Impeccable Tier-4 craft-floor; exits non-zero on failure) + `npm run audit -- clientes/<clientSlug>` (`scripts/box-diff-linter.js`).
   - Repo changes: `npm run lint`, `npm run test:mcp` (if MCP touched), and targeted `node --test ...` suites.

