# Kebumen Career — Agent instructions

## Read first
1. [Documentation index](docs/README.md)
2. [Product requirements](docs/KEBUMEN_CAREER_PRD.md)
3. [Internal dashboard spec](docs/INTERNAL_DASHBOARD_SPEC.md)
4. [Automation observability](docs/AUTOMATION_OBSERVABILITY.md)
5. [Development roadmap](docs/DEVELOPMENT_ROADMAP.md)
6. [Phase 00 validation](docs/PHASE_00_VALIDATION.md)
7. [Development workflow](docs/DEVELOPMENT_WORKFLOW.md)
8. [Decision log](docs/DECISION_LOG.md)
9. [T3 workflow](docs/T3_WORKFLOW.md)

## Development environment
- T3 is the development workspace. Use Gemini and ChatGPT or Codex; no Claude-specific tooling or instructions.
- `AGENTS.md` is the shared canonical agent instruction file. `GEMINI.md` points Gemini to it; `docs/T3_WORKFLOW.md` defines session coordination. Explicitly instruct each agent to read these files; do not assume T3 loads them automatically.
- Proposed role split: Gemini for research, exploration and scoped implementation; ChatGPT for planning/review and Codex for implementation or code review. Roles are flexible according to task and available tools.
- Assign one accountable writer per worktree/branch. Reviewers are read-only unless separately assigned a change. Parallelize only independent tasks, avoid duplicate builds/caches and preserve existing work.

## Non-negotiables
- Product name: Kebumen Career. Target: Kabupaten Kebumen. Three core pillars: Instagram (primary ~90% focus), Mandatory Internal Dashboard (`/admin/*`), and Lightweight Public Website; no native app or applicant accounts in MVP.
- Free-tier-first (`$0/month` non-commercial MVP): Vercel Hobby, Supabase Free (DB/Auth/Storage), GitHub Actions (`rifqiarkaanul/kebumen-career`), Gemini API Free Tier (with PII redaction), Playwright JPEG, Official Instagram API, Telegram Bot. No mandatory VPS, Docker, n8n, Cloudflare R2, or paid crawlers without explicit owner approval.
- Two Instagram publication slots/day (`07:00` and `17:00` Asia/Jakarta). Skip if no eligible job; never fabricate content to fill a slot.
- Primary UI library: official `@openai/apps-sdk-ui` (build-verified `0.2.2`). Do not replace with Shadcn UI.
- Use authorized sources only. Preserve evidence, never infer missing facts, and quarantine uncertain records.
- Never publish live, rotate credentials, apply production migrations, deploy to production, or spend money without explicit owner approval.
- Never expose secrets, GitHub dispatch tokens, raw source records, private contacts, or internal logs in public responses or browser bundles. Do not collect CVs in MVP.
- Keep changes scoped; inspect actual repository, git status and lockfiles first. Do not discard unrelated changes or claim untested capabilities are verified.

## Current starting point
Core Phase 00 spikes (`P00-01`, `03`, `04`, `05`, `07`, `08`, `09`) passed; `P00-06` is deferred in dry-run mode (`D-027`). Under v0.3, complete observability & auth validation gates (`P00-10`, `P00-11`) in `docs/PHASE_00_VALIDATION.md` before building the Phase 02 Internal Dashboard Foundation. Record every architecture deviation in `docs/DECISION_LOG.md`.
