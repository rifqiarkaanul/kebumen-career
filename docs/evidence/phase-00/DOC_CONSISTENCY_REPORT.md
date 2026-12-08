# Documentation Consistency Report (Revision v0.3)

**Project:** Kebumen Career  
**Date:** 2026-12-09 (Asia/Jakarta)  
**Scope:** Full synchronization of PRD, architecture, roadmap, observability, internal dashboard, schema, API, security, QA, operations, tracker, decision log, and agent instructions.

---

## 1. Inconsistencies Resolved
1. **Canonical PRD Filename (`D-031`):** Renamed `docs/KEBUMEN_CAREER_PRD_T3.md` → `docs/KEBUMEN_CAREER_PRD.md` (`git mv`), resolving broken links across `AGENTS.md`, `GEMINI.md`, `docs/README.md`, and all supporting docs.
2. **Product Direction Alignment (`D-028`):** Replaced the v0.2 "minimal-only admin" assumption with the owner's confirmed 3-pillar direction: **Instagram (primary ~90% focus) + Mandatory Comprehensive Internal Dashboard (`/admin/*`, 12 routes in single Next.js app) + Lightweight Public Website**.
3. **Roadmap Phase Numbering (`D-029`):** Standardized all documents to the revised **9-phase roadmap (`Phase 00` – `Phase 08`)**, moving **Internal Dashboard Foundation** to **Phase 02** (observability-first before full pipeline).
4. **Execution & Publication State Taxonomies:** Aligned all specs (`INTERNAL_DASHBOARD_SPEC.md`, `AUTOMATION_OBSERVABILITY.md`, `DATABASE_SCHEMA.md`, `AUTOMATION_WORKFLOWS.md`, `CONTENT_AND_PUBLISHING.md`) on the exact **11 workflow execution states** and **9 Instagram publication states**.
5. **Runtime & Package Realities Preserved:** Kept verified empirical findings intact—`@openai/apps-sdk-ui@0.2.2` actual 29 exported components (omitting `Modal`, `Tabs`, `Table`, `Toast`), **Node 22 LTS** minimum runtime (`D-032`), **`gemini-3.5-flash-lite`** (`gemini-2.5-flash-lite` retired 404), **JPEG-only** Instagram requirement (`D-020`), and **public repo `rifqiarkaanul/kebumen-career`** (`D-023`, `D-026`).
6. **Honest Verification Status:** Distinguished `Confirmed product requirement`, `Proposed architecture`, `Verified technical capability`, `Pending validation`, `Blocked integration`, and `Superseded` in [DECISION_LOG.md](../../DECISION_LOG.md). Newly added observability & auth gates (`P00-10`, `P00-11`) are explicitly marked `NOT_RUN` rather than assumed verified.

---

## 2. Historical Evidence Preserved (Not Deleted)
- Prior v0.1 paid-stack cost model preserved in [COST_MODEL.md](COST_MODEL.md) Historical Appendix and marked `Superseded` in [DECISION_LOG.md](../../DECISION_LOG.md) (`D-008`, `D-009`).
- Prior Phase 00 empirical spikes (`spikes/phase-00/*`, GH Actions run `48130565006`, CI run `48134606134`) and early Phase 01/02 code (`packages/domain`, `packages/pipeline`, `apps/web`, `supabase/migrations/0001_initial_schema.sql`) preserved intact.

---

## 3. Remaining Technical Blockers
| Blocker | Status | Required Action |
|---|---|---|
| `P00-10` — GitHub Actions server-side `workflow_dispatch`/cancel + execution event persistence + dashboard polling spike | `NOT_RUN` (`Pending validation`) | Validate fine-grained GitHub token dispatch/cancel, step event + heartbeat persistence in Supabase Free, and stale-run reconciliation before Phase 02 dashboard build. |
| `P00-11` — Admin Auth & `admin_users` RBAC + RLS denial spike | `NOT_RUN` (`Pending validation`) | Verify Supabase Auth login + server-side `admin_users` check + `anon`/non-admin denial on internal tables. |
| `0001_initial_schema.sql` (+ Phase 01 observability migration `0002`) not yet applied to Supabase Free `dev` | `Pending` | Apply migrations in Supabase SQL Editor during Phase 01/02 transition. |
| `P00-02` — Formal source allowlist sign-off | `PARTIAL` (`Pending validation`) | Owner signs off initial authorized source allowlist & local partnership outreach. |
| `P00-06` — Live Instagram controlled publish test | `Blocked integration` (`D-027`) | Remains in dry-run mode per owner until Professional Account & Meta App credentials are authorized before Phase 05 live publishing. |
