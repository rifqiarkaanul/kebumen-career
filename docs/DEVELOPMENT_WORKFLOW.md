# Development workflow and handoff

**Project:** Kebumen Career  
**Version:** 0.3 · Synchronized with 9-Phase Roadmap & Canonical PRD  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## T3 multi-agent protocol
T3 is the development workspace; use Gemini and ChatGPT or Codex. Read [T3_WORKFLOW.md](T3_WORKFLOW.md) for proposed responsibilities, branch ownership, handoff and verification. `AGENTS.md` is shared; `GEMINI.md` is a thin Gemini-specific entry point. ChatGPT in a planning/review session must not claim filesystem or terminal access unless the session actually provides it. No assumption that T3 automatically loads instruction files or can dispatch agents.

## Repository protocol
1. Inspect existing tree, current branch, git status, uncommitted changes, package manager/lockfile, runtimes and docs. Never overwrite unrelated user work.
2. Start from a clean known base for scoped tasks; proposed branch names `research/phase-00`, `feat/job-discovery`, `fix/queue-idempotency`, `docs/architecture`. Use worktrees only when useful; avoid redundant dependency caches/build outputs.
3. Read PRD, applicable docs, decision log and current tracker. Write task scope, acceptance criteria, affected files and dependencies before major changes.
4. Implement minimal coherent changes; prefer shared schemas, typed boundaries, accessible components, migrations under version control. No production secrets or real raw PII in fixtures.
5. Run relevant tests/lint/typecheck/build based on existing scripts. Manual visual QA by owner; targeted smoke checks as needed, no costly automated loops. Record exact commands and outcomes; don't claim tests you didn't run.
6. Update docs and progress evidence when verified. Commit/push/PR/deploy only per owner instruction. Keep commit messages descriptive, e.g. `feat(discovery): persist source fingerprints`.

## Development quality
- No speculative features or payment implementation during MVP.
- Version API/schema/templates; preserve backward compatibility and migrations.
- Verify package versions and integration docs before installing, commit lockfiles. Use only necessary dependencies.
- Validate UI library with real components. Do not imitate UI via screenshot-only output or use another library without decision.
- No paid provider calls beyond explicitly approved test budgets. Default dry-run and sandbox.

## Agent task template
```
Task ID / phase:
Objective:
Source of truth / relevant docs:
Scope / out of scope:
Implementation constraints:
Acceptance criteria:
Verification commands / evidence:
Expected handoff:
```

## Completion report template
```
Summary:
Branch / commit (if applicable):
Changed files:
Implemented behavior:
Verification (commands + results):
Manual QA notes:
Risks / blockers:
Decisions requiring owner approval:
Next recommended task:
```

## Change management
Record material departures from PRD or stack as proposed ADR, include alternatives, impact, evidence and owner decision. Do not implement a conflicting change before approval. Keep documentation updates in the same scoped change when behavior changes. Don't mark phase complete from mocked integrations. Maintain actual progress in `PROGRESS_TRACKER.md` rather than relying on static PRD baseline.
