# Development progress tracker

**Project:** Kebumen Career  
**Version:** 0.1 · Draft untuk Phase 00  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Baseline
0 accepted phases. Phase 00 (`IN_PROGRESS`): architecture revised to **v0.2 Instagram-first, $0/month free-tier MVP** (Vercel Hobby, Supabase Free [DB/Auth/Storage], GitHub Actions under `rifqiarkaanul`, Gemini API Free Tier, Playwright JPEG, Official Instagram API, Telegram Bot, `@openai/apps-sdk-ui`). Local workspace/runtime inventory (`P00-01`) passed, and v0.2 research/evidence reports are recorded in `docs/evidence/phase-00/`. Free-tier compatibility is **NOT yet verified live**: sandbox PoC spikes (`P00-03`–`P00-05` incl. GitHub Actions `ubuntu-latest` dry-run, `P00-07` build, `P00-09`), live Kebumen sample (`P00-02`), owner-approved controlled Instagram test (`P00-06`), and owner approvals remain required. Status: `NOT_STARTED`, `IN_PROGRESS`, `BLOCKED`, `VERIFIED`, `ACCEPTED`.

| Phase | Status | Evidence | Blockers / next action |
|---|---|---|---|
| 00 Feasibility | ACCEPTED | [docs/evidence/phase-00/](evidence/phase-00/TEST_RESULTS.md) | Accepted by owner (2026-12-09) with `P00-06` live Instagram deferred in dry-run mode (`D-027`). 7/9 passed (`P00-01`, `03`, `04`, `05`, `07`, `08`, `09`). |
| 01 Foundation | IN_PROGRESS | `package.json`, `packages/domain`, `apps/web`, `supabase/migrations/0001_initial_schema.sql`, `.github/workflows/ci.yml` | Workspace install, domain tests (4/4), typecheck, and Next.js 16 + Apps SDK UI build passed. Remaining for P01 exit: apply `0001_initial_schema.sql` to Supabase dev + connect Vercel Hobby staging. |
| 02 Job automation | IN_PROGRESS | `packages/pipeline`, `.github/workflows/discovery-pipeline.yml` | Native HTTP E-Makaryo adapter, SSRF allowlist, PII-stripped `gemini-3.5-flash-lite` extractor, Supabase persister, Telegram alerts & 4/4 pipeline unit tests built and verified. Pending: apply `0001_initial_schema.sql` to Supabase dev + add GitHub Actions secrets. |
| 03 Publishing | NOT_STARTED | — | Automation |
| 04 Public website | NOT_STARTED | — | Publishing gate |
| 05 Admin | NOT_STARTED | — | Public + publishing |
| 06 Reliability/launch | NOT_STARTED | — | Prior gates |
| 07 Monetization | NOT_STARTED | — | Post-MVP only |

## Phase 00 checklist
- [x] P00-01 Repository and runtime inventory — `PASS` ([COMPATIBILITY_MATRIX.md](evidence/phase-00/COMPATIBILITY_MATRIX.md), public repo `rifqiarkaanul/kebumen-career` initialized)
- [ ] P00-02 Real authorized source and permission evidence — `PARTIAL` ([SOURCE_INVENTORY.md](evidence/phase-00/SOURCE_INVENTORY.md): 6 portals probed; need 1 live Kebumen sample + owner allowlist/permission review)
- [x] P00-03 Real extraction, missing fields and adversarial data checks — `PASS` (live `gemini-3.5-flash-lite` Free Tier passed structured Kebumen extraction, PII redaction, null missing fields & prompt-injection immunity; [TEST_RESULTS.md](evidence/phase-00/TEST_RESULTS.md))
- [x] P00-04 Storage, validation and duplicate replay — `PASS` (live Supabase Free dev project verified: `duplicateBlocked: true`, `rlsPass: true`, `storagePass: true` `HEAD 200 image/jpeg`; [TEST_RESULTS.md](evidence/phase-00/TEST_RESULTS.md))
- [x] P00-05 Poster/caption output and visual review — `PASS` (pending owner visual QA; [sample-poster-synthetic.jpg](evidence/phase-00/assets/sample-poster-synthetic.jpg) `1080×1350` JPEG `129.6 KB` + GH Actions run `48130565006` `1s` render)
- [ ] P00-06 Official Instagram single/carousel controlled test and replay safety (requires approval) — `BLOCKED` (kept in **dry-run mode** per owner 2026-12-09; dry-run harness ready in `spikes/phase-00/p00-06-instagram/`; live IG test required before Phase 03 live publishing)
- [x] P00-07 Official UI library production build and responsiveness — `PASS` (`spikes/phase-00/p00-07-ui-nextjs/`: `next@16.5.1` + `react@19.3.1` + `tailwindcss@4.3.5` + `@openai/apps-sdk-ui@0.2.2` `tsc` + `next build` passed in `1499ms`)
- [x] P00-08 Cost model and spending cap approval — `PASS` ([COST_MODEL.md](evidence/phase-00/COST_MODEL.md): owner confirmed `$0` Free Tier + public GitHub repo `D-024`/`D-026`; GH Actions cold run benchmarked at `36s`)
- [x] P00-09 Failure and security cases — `PASS` (`spikes/phase-00/p00-09-rules/`: 8/8 tests passed locally & on GitHub Actions `ubuntu-latest`)
- [ ] Feasibility report + compatibility matrix + ADR accepted — Pending remaining live credentialed spikes (`P00-02` live Kebumen sample, `P00-03`, `P00-04`, `P00-06`)

## Subsequent gate checklist
- [ ] P01 Environment separation, schema, RLS, build and staging verification
- [ ] P02 Authorized discovery, extraction, rules, source provenance and website publication
- [ ] P03 Templates, queue, two-slot schedule and controlled end-to-end verification
- [ ] P04 Search/detail/forms, mobile UX, SEO and accessibility
- [ ] P05 Admin auth, metrics, review, queue, source/automation/settings controls
- [ ] P06 QA, security, recovery, pilot, cost cap and owner launch approval
- [ ] P07 Separate monetization PRD accepted (after MVP)

## Checkpoint format
| Date | Task/phase | Status | Evidence / commit | Blocker / next action |
|---|---|---|---|---|
| 2026-12-09 | Supporting documentation | DRAFT | This package | Repository and Phase 00 not verified |
| 2026-12-09 | P00-RESEARCH-01 / Phase 00 | IN_PROGRESS | [docs/evidence/phase-00/](evidence/phase-00/HANDOFF_REPORT.md) (no git commit; repo not initialized) | `P00-01` PASS; `P00-02`/`07`/`08` PARTIAL. Next: ChatGPT/Codex review, owner decisions (`D-010`, `D-011`, `D-012`, `D-014`, `D-020`–`D-022`), then sandbox PoC spikes (`P00-03`–`07`, `09`) and approved `P00-06`. |
| 2026-12-09 | P00-ARCH-REV-02 / Phase 00 | IN_PROGRESS | [docs/evidence/phase-00/](evidence/phase-00/FEASIBILITY_REPORT.md) (v0.2 free-tier revision; all docs synchronized) | Revised to Instagram-first, $0 free-tier stack (GitHub Actions + Supabase Free + Vercel Hobby + Gemini Free). Free-tier live verification NOT complete yet. Next: ChatGPT review → owner sign-off (`D-010`, `D-014`, `D-024`) → Codex sandbox PoCs + GH Actions dry-run. |
| 2026-12-09 | P00-SPIKES-03 / Phase 00 | ACCEPTED | `rifqiarkaanul/kebumen-career` (`55b82b0`), GH Actions run `48130565006`, [TEST_RESULTS.md](evidence/phase-00/TEST_RESULTS.md) | Owner accepted Phase 00 (2026-12-09) with `P00-06` live Instagram deferred in dry-run mode (`D-027`). |
| 2026-12-09 | P01-FOUNDATION-01 / Phase 01 | IN_PROGRESS | `packages/domain`, `apps/web`, `supabase/migrations/0001_initial_schema.sql`, `.github/workflows/ci.yml` | Workspace `pnpm test` (4/4), `pnpm typecheck`, `pnpm build` (Next.js 16 + Apps SDK UI) PASS. Next: apply `0001_initial_schema.sql` to Supabase dev, verify GH Actions CI, then start Phase 02 pipeline. |

Checklist changes must link evidence; blocked or simulated tests cannot be counted as production success. Track open technical decisions in DECISION_LOG.md and blockers in the relevant phase evidence report.
