# Development roadmap (Revised v0.2 — Instagram-First, $0 Free-Tier MVP)

**Project:** Kebumen Career  
**Version:** 0.2 · Revised for Instagram-First & $0 Free-Tier Stack  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD_T3.md](KEBUMEN_CAREER_PRD_T3.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Delivery sequence (Instagram-First)
| Phase | Deliverable | Depends on | Exit evidence |
|---|---|---|---|
| 00 | Free-tier feasibility + PoCs + ADR | None | Authorized source, Gemini Free extraction (PII-stripped), Supabase Free DB+Storage+RLS, Playwright JPEG in GH Actions, IG API controlled test, Apps SDK UI build, $0 resource model |
| 01 | Core foundation | 00 accepted | GitHub repo (`rifqiarkaanul`), reproducible install/build, Supabase Free `dev`/`prod` migrations + RLS + Storage bucket, GitHub Actions CI, Vercel Hobby staging smoke |
| 02 | Job automation engine (GitHub Actions) | 01 | `discovery-pipeline.yml` (native HTTP/RSS, Gemini Free Tier, deterministic geo/dedupe/scam/expiry rules) + auto-publish approved jobs to DB |
| 03 | Instagram content & publishing engine (Primary ~90% focus) | 02 | `instagram-publish.yml` + `daily-maintenance.yml`, deterministic JPEG templates, Supabase Storage upload + 90d cleanup, 2-slot schedule with cron-jitter grace window, replay safety, controlled single/carousel verification |
| 04 | Lightweight public website directory | 02 + 03 gate | Homepage, `/jobs` search/filters, `/jobs/[slug]` detail + external apply + IG CTA, `/submit-job`, essential supporting pages, SEO, mobile/accessibility on Vercel Hobby |
| 05 | Lightweight admin interface | 03 + 04 | Minimal Supabase Auth admin UI for monitoring, reviewing quarantined jobs, pausing/controlling IG publishing, and toggling sources (no complex dashboards) |
| 06 | Reliability & controlled pilot launch | 01–05 | Security/RLS tests, cron-jitter & quota guardrails, backup rehearsal, 7-day controlled pilot (14 slots), owner launch approval |
| 07 | Growth & monetization (Commercial Transition) | 06 accepted | Separate PRD + **mandatory commercial hosting upgrade** (Vercel Pro / Supabase Pro as needed) before paid listings or ads |

## Work packages
- **P00-A:** repo/runtime inventory (`PASS`), authorized source registry (`PARTIAL`). **P00-B:** Gemini Free Tier extraction + Supabase Free DB/RLS/Storage PoC. **P00-C:** Playwright JPEG render in GitHub Actions + owner-approved Instagram controlled test. **P00-D:** isolated `@openai/apps-sdk-ui` + Next.js build spike. **P00-E:** free-tier usage model + ADR sign-off.
- **P01-A:** Git init (`rifqiarkaanul`), lockfile, `.env.example`, GitHub Actions CI. **P01-B:** Supabase Free migrations, RLS, Storage bucket. **P01-C:** shared Zod domain schemas & state machine. **P01-D:** Vercel Hobby staging deploy smoke.
- **P02-A:** native HTTP/RSS discovery adapters (no paid crawler). **P02-B:** PII-stripped Gemini Free Tier extraction. **P02-C:** deterministic geo/dedupe/scam/expiry engine. **P02-D:** `discovery-pipeline.yml` + Telegram alerts.
- **P03-A:** deterministic 1080×1350 sRGB JPEG templates + overflow validation. **P03-B:** atomic DB slot reservation + Supabase Storage upload + 90d cleanup. **P03-C:** Official Instagram API adapter + `reconcile_required` + 60-day token refresh. **P03-D:** `instagram-publish.yml` + `daily-maintenance.yml` (expiry, health, backup, daily summary).
- **P04-A:** mobile-first homepage, `/jobs`, `/jobs/[slug]` + IG CTA. **P04-B:** `/submit-job`, report job, essential legal/info pages. **P04-C:** SEO (`JobPosting` JSON-LD for active jobs only) & WCAG 2.2 AA check.
- **P05-A:** admin auth + monitoring summary. **P05-B:** quarantined job review + approve/reject/unpublish. **P05-C:** publishing queue preview, pause switch, source enable/disable.
- **P06-A:** automated rule & RLS tests. **P06-B:** failure/cron-jitter/backup rehearsal. **P06-C:** 7-day controlled pilot. **P06-D:** owner launch approval.

## Rules
Do not advance a phase simply because files exist. Free-tier compatibility is not considered verified until live sandbox runs pass. No paid subscriptions or live Instagram publishing without explicit owner approval.
