# T3 development workflow

**Status:** T3 and agent selection confirmed by owner; role assignment and coordination protocol are proposed.  
**Scope:** Development workflow, not the runtime AI architecture of Kebumen Career.

## 1. Shared context
- T3 is the workspace for development sessions using Gemini and ChatGPT or Codex.
- All agents read root `AGENTS.md`, `docs/README.md`, PRD, progress tracker, decision log and relevant phase documents. Gemini additionally reads `GEMINI.md`. Give explicit read instructions at session start; automatic loading and inter-session synchronization are not assumed.
- The repository is the source of truth for shared development state. A chat/session history is not a substitute for committed code or written evidence.
- Gemini API remains the proposed product runtime extraction provider. Development-agent selection does not change the product technology stack.

## 2. Proposed division of work
| Role | Primary responsibilities | Output |
|---|---|---|
| Gemini | Technical research, official docs, feasibility, design exploration; scoped implementation if assigned | Evidence report, options, scoped changes |
| ChatGPT | Product planning, requirements, task breakdown, architecture or design review | Decision proposals, acceptance criteria, actionable review |
| Codex | Scoped implementation, integration, refactoring, deterministic tests; code review when assigned | Code diff, test output, handoff |
| Owner | Product decisions, manual visual QA, approval for spending, live publication, deploy and phase gates | Acceptance or requested changes |

Use Gemini plus either ChatGPT or Codex as appropriate. Roles are not rigid; do not require all three for every task. If ChatGPT lacks repository access, pass sanitized evidence/diffs or use Codex for filesystem work. Do not claim that a session has performed actions it cannot verify.

## 3. Session lifecycle
1. Inspect repo, branch, status, available runtimes and tools. Read shared context. Identify current phase and outstanding blockers.
2. Define a task ID, scope, acceptance criteria, branch/base, writer, reviewer and required evidence. Owner assigns tasks or starts separate sessions; automatic dispatch is not a requirement.
3. For sequential work, use one branch and hand off after the writer finishes. For independent parallel tasks, use distinct branches/worktrees when justified. Never edit the same files concurrently without coordination.
4. Execute only assigned tasks. Prefer targeted tests and reuse dependencies/build caches safely. Do not run repetitive browser QA, duplicate builds or expensive provider calls. Owner handles visual acceptance.
5. Writer records evidence and changed files; reviewer reads actual diff and evidence, reports issues with severity and file/line references, and does not edit unless assigned.
6. Resolve issues in a scoped task. Re-run affected checks, update tracker and decision log, and hand off. Push, PR, merge and production deployment require the existing owner approval rules.

## 4. Parallel task safety
- Confirm git status and base commit before any branch/worktree creation; preserve unrelated and uncommitted work.
- One accountable writer per branch/worktree. Avoid simultaneously editing schema migrations, lockfiles, shared contracts or workflow state documents. Assign an integration owner for those files.
- Parallel work should be independent or use an agreed contract. For dependencies, sequence the tasks rather than guessing interfaces.
- Keep local disk use reasonable; inspect storage before creating large worktrees or running builds, and never remove user files or shared dependencies without permission.
- Integrate only after reviewing the combined diff and relevant tests. Do not force push, reset or discard other agents' changes.

## 5. Handoff record
Use `docs/evidence/<phase>/` for durable evidence and update shared tracker in a coordinated change. Never include credentials or personal data.

```text
Task ID / phase:
Agent / role:
Base commit / branch / worktree:
Scope and acceptance criteria:
Status: planned | in progress | blocked | ready for review | accepted
Changed files / diff reference:
Evidence / official references:
Commands executed and results:
Manual QA required:
Known limitations / blockers:
Decision(s) required from owner:
Next agent / task / dependency:
```

## 6. Initial T3 task: Phase 00 (Revised v0.3 — Observability & Auth Gates)
- Gemini: research free-tier stack & local sources, verify APIs and constraints, synchronize docs (`KEBUMEN_CAREER_PRD.md`, `INTERNAL_DASHBOARD_SPEC.md`, `AUTOMATION_OBSERVABILITY.md`), and flag unsupported assumptions.
- ChatGPT or Codex: review revised v0.3 docs against PRD and Phase 00 gates (`P00-10` GitHub Actions dispatch + observability event persistence; `P00-11` Admin Auth & RBAC); implement narrowly scoped sandbox checks before advancing to Phase 02 Internal Dashboard Foundation.
- Controlled Instagram publication (`P00-06`) remains in dry-run mode (`D-027`) until explicit owner approval. Store evidence under `docs/evidence/phase-00/`.

## 7. Workspace limitations
T3's installed version, agent integrations, local repository permissions and automatic context loading have not been inspected. Verify them in the actual workspace; if a feature is unavailable, use explicit prompts and Git-backed handoff rather than assuming a product capability.
