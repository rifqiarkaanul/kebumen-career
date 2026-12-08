# Phase 00 — Technical Feasibility Report (Revised: Instagram-First, $0 Free-Tier Architecture)

**Project:** Kebumen Career  
**Phase:** Phase 00 — Research & Technical Validation  
**Revision:** `v0.2` (2026-12-09, Asia/Jakarta) — Revised per owner product & infrastructure pivot  
**Author:** Gemini (T3 Research & Technical Validation Session)  
**Product Reference:** [KEBUMEN_CAREER_PRD_T3.md](../../KEBUMEN_CAREER_PRD_T3.md)  
**Gate Status:** `IN_PROGRESS` (Free-tier research complete; sandbox PoC spikes `P00-03`–`P00-07`, `P00-09`, GitHub Actions dry-run validation, and owner-approved controlled Instagram test `P00-06` remain required before declaring compatibility verified or accepting Phase 00)

> **Historical Evidence Note:** Initial `v0.1` research (2026-12-09) evaluated the earlier paid-infrastructure stack (Vercel Pro, Supabase Pro, Hetzner/DO VPS, Docker, self-hosted n8n, Cloudflare R2, Firecrawl). Those findings are preserved in [COST_MODEL.md](COST_MODEL.md) (Historical Appendix) and [DECISION_LOG.md](../../DECISION_LOG.md) as superseded baselines.

---

## 1. Executive Summary

Under the revised direction—**Instagram-first automated local job media platform (~90% operational focus on Instagram automation; lightweight supporting job directory)** targeting **$0/month infrastructure cost during the initial non-commercial MVP stage**—the revised stack (**Vercel Hobby + Supabase Free [DB/Auth/Storage] + GitHub Actions + Gemini API Free Tier + Playwright JPEG renderer + Official Instagram API + Telegram Bot + `@openai/apps-sdk-ui`**) is **feasible on paper for a non-commercial MVP**, subject to **seven strict free-tier constraints and verification gates**:

1. **GitHub Actions Cron Jitter & 60-Day Inactivity Rule:** GitHub Free grants **2,000 Linux minutes/month** for private repos (unlimited for public repos). Estimated consumption is **~450–1,140 min/month** (`22%–57%` of private free quota). However, GitHub `schedule:` cron jobs suffer **5–60+ minute delays** (especially at `:00` UTC) and **auto-disable after 60 days without default-branch commits**. Mitigation: schedule off-minute triggers (`40 23 * * *` UTC / `40 9 * * *` UTC), enforce a DB-backed slot grace window & idempotency key, and monitor daily Telegram summaries.
2. **Supabase Free Tier Storage, Egress, Pausing & No Backups:** Free tier provides **500 MB DB**, **1 GB Storage** (50 MB max file), and **5 GB standard egress (+ 5 GB cached)/month**, with **7-day inactivity pausing** and **no automated backups**. Public Storage buckets serve direct HTTPS URLs compatible with Meta's `image_url` fetch. Mitigation: 90-day poster retention cleanup (<200 MB steady state), 3h discovery keeps DB active, and scheduled `daily-maintenance.yml` backup export.
3. **Vercel Hobby Non-Commercial ToS:** Vercel Hobby ($0) strictly forbids commercial, business, or monetized use. Acceptable for the **initial non-commercial MVP stage**; must upgrade to Vercel Pro ($20/mo) or migrate before Phase 07 monetization/commercialization.
4. **Gemini API Free Tier Quotas & Data Terms:** Free tier provides ~5–15 RPM, 250k TPM, and up to ~500 RPD on Flash-Lite (exact live quotas must be checked in Google AI Studio; estimated need is ~15–40 RPD). **Critical privacy constraint:** Google may use Free Tier prompts/responses to improve products. Therefore, **strip/redact any private employer contact PII before calling Gemini Free Tier** (send public vacancy text only).
5. **Instagram API Strict Media & Token Rules:** Meta Content Publishing API requires **JPEG only** (sRGB, max 8 MB, 4:5 `1080×1350` supported; **PNG rejected**), caps carousels at **2–10 items**, limits publishing to **50–100 posts/24h**, and expires long-lived tokens after **60 days** (requires automated refresh workflow + Telegram expiry alert).
6. **Local Kebumen Source Scarcity (`P00-02`):** Live HTTP probes (2026-12-09) showed `disnaker.kebumenkab.go.id` returning `403`, `bursakerja.kebumenkab.go.id/v3/index.php/LowonganController` returning `404`, and `bursakerja.jatengprov.go.id` (`kota=3305`) having 0 active Kebumen listings despite 30 provincial SSR listings. Native HTTP fetch + HTML parsing removes the need for paid Firecrawl, while `/submit-job` and local partnerships (Disnaker Kebumen, BKK SMK, hospitals, campuses) remain essential for steady Kebumen volume.
7. **`@openai/apps-sdk-ui@0.2.2` Compatibility (`P00-07`):** Verified MIT license, `react@^18 || ^19`, `tailwindcss@^4.0.10`. Requires `"use client"` wrappers in Next.js App Router and thin custom components for missing primitives (table, toast, drawer, skeleton) using its Tailwind v4 tokens. Actual `next build` spike still required.

---

## 2. Revised Lightweight Architecture Summary

- **Website & Lightweight Admin (Vercel Hobby):** Next.js App Router + React 19 + Tailwind CSS v4 + `@openai/apps-sdk-ui`. Serves public job directory (`/`, `/jobs`, `/jobs/[slug]`, `/submit-job`, `/about`, `/privacy`, `/terms`, `/disclaimer`, `/contact`) and lightweight admin (`/admin`, `/admin/jobs`, `/admin/publishing`, `/admin/sources`, `/admin/settings`).
- **Canonical State, Auth & Poster Media (Supabase Free):** PostgreSQL with RLS + Supabase Auth (admin-only) + Supabase Storage public bucket for ready-to-publish JPEG posters (with automated 90-day lifecycle cleanup).
- **Scheduled Automation & Poster Rendering (GitHub Actions Free — `ubuntu-latest`):**
  1. `discovery-pipeline.yml` (every 3h): Authorized source fetch (native HTTP/RSS, no paid crawler) → PII minimization → Gemini Free Tier structured extraction → deterministic validation/dedupe/scam/geography rules → Supabase upsert (auto-publishes approved jobs to website).
  2. `instagram-publish.yml` (2×/day, off-minute UTC triggers targeting 07:00 & 17:00 WIB): Atomic DB slot reservation → Playwright Chromium renders `1080×1350` sRGB JPEG → upload to Supabase Storage → caption generation → revalidate → Official Instagram API container/publish → persist media ID + permalink (or `reconcile_required` on timeout). Skips cleanly when 0 eligible jobs exist.
  3. `daily-maintenance.yml` (1×/day): Expiration check, source health check, 90-day poster storage cleanup, token expiry check (refresh at day 45), lightweight DB backup export, and Telegram daily operational summary.
- **Notifications (Telegram Bot API — $0):** Critical failure alerts, quarantine alerts, token expiry warnings, and daily summaries.

---

## 3. Remaining Technical Blockers (Before Phase 00 Acceptance)

| Blocker | Status | Required Evidence to Clear |
|---|---|---|
| **GitHub Repo Initialization (`D-010`, `D-023`)** | Open | Owner approves `git init` and remote repo under personal GitHub account `rifqiarkaanul` (private vs public decision affects 2,000 min/mo vs unlimited quota). |
| **GitHub Actions Free-Tier Runtime Proof** | `NOT_RUN` | Run actual GitHub Actions dry-run workflow on `ubuntu-latest` executing Playwright JPEG render + Supabase Storage upload + timing measurement to verify billed minutes and cron jitter. |
| **Live Kebumen Source Sample (`P00-02`)** | `PARTIAL` | Capture 1 verified live Kebumen job record from an authorized source (`karirhub.kemnaker.go.id` public page or approved local employer) + owner source allowlist sign-off. |
| **Gemini Free Tier Extraction & Quota Check (`P00-03`)** | `BLOCKED` | Verify live AI Studio free-tier quotas on owner's project and pass structured extraction + adversarial prompt-injection test with redacted input. |
| **Supabase Free Storage + DB Dedupe/RLS (`P00-04`)** | `BLOCKED` | Verify isolated Supabase Free project schema, RLS denial tests, duplicate replay safety, and public HTTPS JPEG accessibility. |
| **Playwright 1080×1350 JPEG Render (`P00-05`)** | `BLOCKED` | Generate real 1080×1350 `.jpg` poster (long title, no logo, missing optional fields), verify overflow check & checksum, and get owner visual QA. |
| **Official Instagram Controlled Test (`P00-06`)** | `BLOCKED` | Owner approves Professional Account + Meta App setup; verify single-image JPEG & carousel publish from Supabase Storage HTTPS URL + replay safety. |
| **Next.js + `@openai/apps-sdk-ui` Build (`P00-07`)** | `PARTIAL` | Run isolated `next build` with `next@16.5.1` + `react@19.3.1` + `tailwindcss@4.3.5` + `@openai/apps-sdk-ui@0.2.2` and verify keyboard/responsive/theme checks. |

**Gate Recommendation:** **HOLD Phase 01.** Do not declare free-tier compatibility verified until the sandbox spikes above pass with recorded evidence.
