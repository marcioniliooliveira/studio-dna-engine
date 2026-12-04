---
trigger: glob
globs: **/*.{tsx,jsx,vue,svelte,css,scss},**/components/**,**/app/**/page.tsx
---

# Design Rules (TIER 2) - AG Kit

> Loaded when touching UI files. Active craft rules live in `AGENTS.md` and the active UI skill stack, not in legacy specialist files.

| Task         | Read & Enforce |
| ------------ | ------------------------------- |
| Web UI/UX    | `AGENTS.md` + `.agents/skills/dna-lock/SKILL.md` + `impeccable` (`reference/craft-floor.md`) + `.agents/skills/awwwards-motion-engine/SKILL.md` |
| Mobile UI/UX | `mobile-design` (`SKILL.md`) + `impeccable` |
| Automated Enforcement | `npm run audit:unified -- <clientSlug>` (`src/qa/impeccable-gate.js`) |

**Active invariants enforced across these layers:**

- DNA Lock P0/P1 client token isolation (`dna-lock` — declare aloud before coding)
- Anti-mediana craft floor (`impeccable` — zero dark-glow, nested-cards, overused-font, bounce-easing)
- Motion physics & Lenis/GSAP invariants (`awwwards-motion-engine` + `.agents/memory/project-conventions.md`)
- Fail-closed gate check via `UnifiedQualityGate` + `ImpeccableGate`

> 🔴 **For design work:** Read `dna-lock` + `impeccable/reference/craft-floor.md` + `awwwards-motion-engine` before editing UI code.

---
