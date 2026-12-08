# Kebumen Career — Agent instructions

## Read first
1. [Documentation index](docs/README.md)
2. [Product requirements](docs/KEBUMEN_CAREER_PRD.md)
3. [Development roadmap](docs/DEVELOPMENT_ROADMAP.md)
4. [Phase 00 validation](docs/PHASE_00_VALIDATION.md)
5. [Development workflow](docs/DEVELOPMENT_WORKFLOW.md)
6. [Decision log](docs/DECISION_LOG.md)
7. [T3 workflow](docs/T3_WORKFLOW.md)

## Development environment
- T3 is the development workspace. Use Gemini and ChatGPT or Codex; no Claude-specific tooling or instructions.
- `AGENTS.md` is the shared canonical agent instruction file. `GEMINI.md` points Gemini to it; `docs/T3_WORKFLOW.md` defines session coordination. Explicitly instruct each agent to read these files; do not assume T3 loads them automatically.
- Proposed role split: Gemini for research, exploration and scoped implementation; ChatGPT for planning/review and Codex for implementation or code review. Roles are flexible according to task and available tools.
- Assign one accountable writer per worktree/branch. Reviewers are read-only unless separately assigned a change. Parallelize only independent tasks, avoid duplicate builds/caches and preserve existing work.

## Non-negotiables
- Product name: Kebumen Career. Target: Kabupaten Kebumen. Public site and Instagram; no native app or applicant accounts in MVP.
- Automation-first. Do not build the whole website before technical feasibility is proven.
- Two Instagram publication slots/day (proposed 07:00 and 17:00 Asia/Jakarta). Skip if no eligible job; never fabricate content to fill a slot.
- Primary UI library: official `@openai/apps-sdk-ui`. Validate standalone compatibility before committing the stack. Do not silently substitute another UI library.
- Use authorized sources only. Preserve evidence, never infer missing facts, and quarantine uncertain records.
- Never publish live, rotate credentials, apply production migrations, deploy to production, or spend money without explicit owner approval. A scheduled production workflow, once separately authorized, may operate within its approved scope.
- Never expose secrets, applicant data, raw source records, private contacts or internal logs in public responses. Do not collect CVs in MVP.
- Keep changes scoped; inspect actual repository, git status and lockfiles first. Do not discard unrelated changes. Do not assume docs are implemented.
- Use fixture/sandbox data for development, label it clearly, and never count it as live integration evidence.

## Execution protocol
For every task: read relevant docs → inspect repo → identify phase and acceptance criteria → plan small changes → implement → verify → update evidence/checklist → report changes, tests and blockers. Run lint/typecheck/build and relevant deterministic unit/integration checks when applicable. Do not run continuous browser QA or costly loops; use targeted smoke checks and leave visual acceptance to the owner. Do not auto-open PR, merge, push, or deploy unless requested.

## Current starting point
Phase 00 is not verified. Start with `docs/PHASE_00_VALIDATION.md` and produce evidence. Do not mark anything complete without evidence. Do not create paid resources or publish to Instagram until authorized. Record every architecture deviation in `docs/DECISION_LOG.md`.
