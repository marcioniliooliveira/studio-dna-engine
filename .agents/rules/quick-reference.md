---
trigger: model_decision
description: Apply when you need a fast lookup of which agents, skills, or validation scripts exist — for routing decisions or recalling the master/key components of the kit.
---

# Quick Reference - AG Kit

> A fast index of the most-used agents, skills, and scripts.

## Agents & Skills

- **Masters**: `orchestrator`, `project-planner`, `security-auditor` (Cyber/Audit), `backend-specialist` (API/DB), `frontend-specialist` (UI/UX), `mobile-developer`, `debugger`, `game-developer`
- **Key Skills**: `clean-code`, `brainstorming`, `app-builder`, `dna-lock`, `impeccable`, `awwwards-motion-engine`, `mobile-design`, `plan-writing`, `behavioral-modes`

## Key Scripts

- **Current mechanism workflow**: `npm run gate:fidelity`, `gate:readiness`, `gate:variation`, `gate:generalization` (bounded local fixtures).
- **Explicit reference campaign**: `npm run verify:references -- --plan <plan.json>`; see `docs/workflow/INCREMENTO-8-USO.md`. It measures source retention and never approves variants.
- **Required repo/client checks**: use `AGENTS.md`; legacy helper names below are discovery hints, not substitutes for current gates.

- **Verify**: `.agents/scripts/verify_all.py`, `.agents/scripts/checklist.py`
- **Scanners**: `security_scan.py`
- **Audits**: `ux_audit.py`, `mobile_audit.py`, `lighthouse_audit.py`, `seo_checker.py`
- **Test**: `playwright_runner.py`, `test_runner.py`

---
