# Development Progress Tracker (Revised v0.3 — 9-Phase Roadmap)

**Project:** Kebumen Career  
**Version:** 0.3 · Aligned to 9-Phase Observability-First Roadmap (`Phase 00` – `Phase 08`)  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)

## Baseline & Current State
Existing repository code (`packages/domain`, `packages/pipeline`, `apps/web`, `supabase/migrations/0001_initial_schema.sql`, `.github/workflows/ci.yml`, `discovery-pipeline.yml`, and `spikes/phase-00/`) is preserved as verified prior work. Under the v0.3 revision, **Phase 00** is re-opened strictly for the two newly added observability/auth validation gates (**`P00-10`** and **`P00-11`**) before implementing the **Phase 02 Internal Dashboard Foundation**. Status taxonomy: `NOT_STARTED`, `IN_PROGRESS`, `BLOCKED`, `VERIFIED`, `ACCEPTED`.

| Phase | Name | Status | Evidence | Blockers / Next Action |
|---|---|---|---|---|
| **00** | Research & Technical Validation | `VERIFIED` *(9/11 PASS; `P00-06` dry-run `D-027`; `P00-02` allowlist sign-off open)* | [docs/evidence/phase-00/](evidence/phase-00/TEST_RESULTS.md) | `P00-01`, `03`, `04`, `05`, `07`, `08`, `09`, `10`, `11` PASS. Ready for **Phase 02 Internal Dashboard Foundation**. |
| **01** | Core Foundation | `VERIFIED` *(DB `0001`+`0002` & CI green)* | `apps/web`, `packages/domain`, `supabase/migrations/0001+0002`, CI `48134606134` | `0001_initial_schema.sql` & `0002_observability_schema.sql` applied live in Supabase Free dev (`activeOwnerCount: 1`, RLS verified). |
| **02** | Internal Dashboard Foundation | `VERIFIED` *(pending owner visual QA)* | `apps/web/src/app/admin/*`, `apps/web/src/app/api/v1/admin/*`, `packages/domain/src/observability.ts`, `.github/workflows/p00-observability-test.yml` | Built DashboardShell (12 routes, Workspace+System sidebar), Supabase Auth + `admin_users` RBAC, live Overview, Automation Monitoring (11 states, stale detection, conditional polling, dispatch proxy), Execution Detail timeline, and safe test workflow. `typecheck`, `9/9` tests, `next build` PASS. |
| **03** | Job Discovery & AI Processing | `IN_PROGRESS` *(pipeline + observability + admin UI built; live secrets pending)* | `packages/pipeline`, `apps/web/src/app/admin/{jobs,sources}`, `discovery-pipeline.yml` | Core adapters/extractor/persister, step-level `PipelineObservabilityReporter`, and `/admin/jobs` + `/admin/sources` built & unit-tested; pending live Supabase/Gemini secrets for end-to-end live run verification. |
| **04** | Automated Content Generation | `IN_PROGRESS` *(Content Engine, Content Studio `/admin/content`, dry-run runner & QA built)* | `packages/domain/src/content.ts`, `packages/pipeline/src/run-content.ts`, `apps/web/src/app/admin/(protected)/content/page.tsx`, `apps/web/src/app/api/v1/admin/content/route.ts` | Built deterministic `1080×1350` sRGB JPEG single & carousel (≤10 slides) templates, factual caption generator, automated QA validator, dry-run content runner with observability, and live Content Studio UI (`/admin/content`). Pending Playwright JPEG upload to Supabase Storage when live secrets are attached. |
| **05** | Instagram Publishing & Scheduling | `IN_PROGRESS` *(dry-run queue engine, Meta payload planner, CLI runner & `/admin/publishing` UI built; live publish OFF per `D-027`)* | `packages/domain/src/publishing.ts`, `packages/pipeline/src/run-publish.ts`, `apps/web/src/app/admin/(protected)/publishing/page.tsx`, `apps/web/src/app/api/v1/admin/publishing/route.ts` | Built 11-state publishing machine (`reconcile_required` safe), 2-slot/day WIB calendar (`07:00` & `17:00`), JPEG-only single/carousel (≤10) Meta API dry-run planner, observability-wired CLI runner, and `/admin/publishing` UI. Live IG publishing remains disabled until owner authorizes `P00-06`. |
| **06** | Public Website | `VERIFIED` *(public directory, detail + JSON-LD SEO, employer submit-job & public APIs built)* | `apps/web/src/app/(public)/*`, `apps/web/src/app/api/v1/{jobs,submissions}`, `packages/domain/src/seo.ts` | Built responsive homepage (`/` with search, kecamatan chips & IG CTA), `/jobs` search & 26-kecamatan/employment filters, `/jobs/[slug]` detail with Schema.org `JobPosting` JSON-LD (active jobs only) & official external apply link, `/submit-job` with `JobSubmissionSchema` + accuracy attestation (no CV collection). |
| **07** | Operational Monitoring & Reliability | `NOT_STARTED` | [AUTOMATION_OBSERVABILITY.md](AUTOMATION_OBSERVABILITY.md) | Depends on Phase 02–06. |
| **08** | Testing & Production Launch | `NOT_STARTED` | [QA_AND_ACCEPTANCE.md](QA_AND_ACCEPTANCE.md) | Depends on Phase 01–07 + 7-day controlled pilot + owner approval. |

## Phase 00 Checklist (v0.3)
- [x] P00-01 Repository, runtimes & personal GitHub account (`rifqiarkaanul`) — `PASS`
- [ ] P00-02 Authorized local source inventory & allowlist sign-off — `PARTIAL` (6 portals probed, Karirhub Kebumen verified; formal allowlist sign-off pending)
- [x] P00-03 Live Gemini Free Tier (`gemini-3.5-flash-lite`) extraction + PII redaction + prompt injection — `PASS`
- [x] P00-04 Live Supabase Free DB + RLS + dedupe + public HTTPS `200 image/jpeg` Storage — `PASS`
- [x] P00-05 Playwright `1080×1350` sRGB JPEG poster (`129.6 KB`) + GH Actions `1s` render — `PASS` (visual QA open)
- [ ] P00-06 Official Instagram controlled publish — `BLOCKED` (kept in dry-run per `D-027` until owner authorizes live test)
- [x] P00-07 `@openai/apps-sdk-ui@0.2.2` + Next.js 16 + React 19 + Tailwind v4 build — `PASS`
- [x] P00-08 `$0` Free-Tier resource model & GH Actions `36s` cold run benchmark — `PASS`
- [x] P00-09 Deterministic rules, PII redaction, cron-jitter & slot idempotency tests — `PASS` (8/8)
- [x] **P00-10** GitHub Actions server-side `workflow_dispatch`/cancel, execution event persistence & dashboard polling spike — `PASS` (live Supabase Free write verified: `automation_runs` → 3 `automation_run_steps` → heartbeat → `automation_events` → `completed`; GH Actions `workflow_dispatch` verified in run `48130565006`)
- [x] **P00-11** Admin authentication & `admin_users` RBAC + RLS denial spike — `PASS` (live Supabase Free verified: `activeOwnerCount: 1`, `anonPublicCategoriesCount: 8`, `0` rows returned to `anon` across all 9 internal observability/admin tables)

## Checkpoints
| Date | Task / Phase | Status | Evidence / Commit | Blocker / Next Action |
|---|---|---|---|---|
| 2026-12-09 | P00-RESEARCH-01 & P00-ARCH-REV-02 | `VERIFIED` | `c88e3f7`, `55b82b0` | Core free-tier PoCs (`P00-01`, `03`, `04`, `05`, `07`, `08`, `09`) passed; `P00-06` deferred dry-run (`D-027`). |
| 2026-12-09 | Early P01 & P02 Foundation Code | `IN_PROGRESS` | `a733a07`, `9438a4a`, `8be1ba4`, CI `48134606134` | Preserved workspace (`domain`, `pipeline`, `web`, `0001_initial_schema.sql`, CI green). |
| 2026-12-09 | **v0.3 Internal Dashboard & Observability Revision** | `READY_FOR_REVIEW` | `INTERNAL_DASHBOARD_SPEC.md`, `AUTOMATION_OBSERVABILITY.md`, `DOC_CONSISTENCY_REPORT.md` | All docs synchronized to 3-pillar direction & 9-phase roadmap; PRD canonicalized to `docs/KEBUMEN_CAREER_PRD.md`. Next: run `P00-10` & `P00-11` spikes before Phase 02 dashboard build. |
