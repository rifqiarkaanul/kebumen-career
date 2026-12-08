# Phase 00 — Verification & Experiment Results (`P00-01` – `P00-09`, Revised `v0.2`)

**Project:** Kebumen Career  
**Date:** 2026-12-09 (Asia/Jakarta)  
**Architecture Baseline:** Revised Instagram-first, $0/month free-tier stack (Vercel Hobby, Supabase Free [DB/Auth/Storage], GitHub Actions, Gemini API Free Tier, Playwright JPEG, Official Instagram API, Telegram Bot, `@openai/apps-sdk-ui`).  
**Environment:** Local macOS arm64 (`Darwin 27.2.0`), Node `v20.20.0`, npm `10.8.2`, pnpm `12.23.0`, Python `3.9.6`, git `2.54.0`, gh `2.97.0` (`rifqiarkaanul` active), no `.git` repo yet, no live API credentials configured.  
**Rule Compliance:** Zero paid resources created; zero live Instagram posts published; zero production deployments; **free-tier compatibility is NOT declared verified until live sandbox runs pass.**

---

## Summary Table

| ID | Experiment (Revised Phase 00 Scope) | Status | Evidence Path | Blocker / Next Action |
|---|---|---|---|---|
| `P00-01` | Inspect repository, runtimes, and GitHub CLI account | **`PASS`** | [COMPATIBILITY_MATRIX.md](COMPATIBILITY_MATRIX.md) | Initialize Git repo under personal GitHub account `rifqiarkaanul` (`D-010`, `D-023`). |
| `P00-02` | Build authorized local source inventory (no paid crawler) | **`PARTIAL`** | [SOURCE_INVENTORY.md](SOURCE_INVENTORY.md) | 6 portals probed; need 1 verified live Kebumen listing sample + owner allowlist sign-off. |
| `P00-03` | Extract real posting via Gemini Free Tier (with PII minimization) | **`BLOCKED`** | [FEASIBILITY_REPORT.md](FEASIBILITY_REPORT.md) | Needs owner's Gemini Free Tier API key + live AI Studio quota check + extraction PoC script. |
| `P00-04` | Validate & persist in Supabase Free (DB + RLS + Storage JPEG URL) | **`BLOCKED`** | [FEASIBILITY_REPORT.md](FEASIBILITY_REPORT.md) | Needs isolated Supabase Free dev project + schema/RLS/dedupe/Storage HTTPS URL PoC. |
| `P00-05` | Playwright 1080×1350 JPEG poster + caption (local & GitHub Actions) | **`BLOCKED`** | [COMPATIBILITY_MATRIX.md](COMPATIBILITY_MATRIX.md) | Needs Playwright sandbox spike + GitHub Actions `ubuntu-latest` dry-run timing & owner visual QA. |
| `P00-06` | Official Instagram integration & controlled test (from Supabase Storage URL) | **`BLOCKED`** | [COMPATIBILITY_MATRIX.md](COMPATIBILITY_MATRIX.md) | Official API specs verified (JPEG-only, 10-item carousel, 60d token). Live controlled test blocked on owner approval, Professional Account, and Meta App credentials. |
| `P00-07` | OpenAI Apps SDK UI + Next.js compatibility spike | **`PARTIAL`** | [COMPATIBILITY_MATRIX.md](COMPATIBILITY_MATRIX.md) | `@openai/apps-sdk-ui@0.2.2` registry/peerDeps verified. Isolated `next build` + responsive/keyboard smoke spike pending. |
| `P00-08` | Free-tier resource consumption & $0 cost model | **`PARTIAL`** | [COST_MODEL.md](COST_MODEL.md) | GitHub Actions (`420–1,140 min/mo`), Supabase Free, Gemini Free, and Vercel Hobby models calculated; needs empirical GitHub Actions timing confirmation + owner approval (`D-014`, `D-024`). |
| `P00-09` | Reliability, cron jitter, quota & security failure simulations | **`NOT_RUN`** | [FEASIBILITY_REPORT.md](FEASIBILITY_REPORT.md) | Run alongside sandbox PoC harness (simulate GH Actions delayed cron, Gemini 429, duplicate slot claim, schema error, expired job, credential failure). |

---

## Key Recorded Verification Evidence (2026-12-09)

1. **`P00-01` (`PASS`):** Verified macOS arm64, Node `v20.20.0`, npm `10.8.2`, pnpm `12.23.0`, git `2.54.0`, gh `2.97.0` with active account `rifqiarkaanul` (`Active account: true`, HTTPS). Confirmed `.git` absent and `KEBUMEN_CAREER_PRD_T3.md` filename mismatch.
2. **`P00-02` (`PARTIAL`):** Polite HTTP + `robots.txt` probes confirmed `bursakerja.jatengprov.go.id` (200, `Allow: /`, SSR HTML) and `karirhub.kemnaker.go.id` (200, `Allow: /`, `Disallow: /api/`), while `disnaker.kebumenkab.go.id` returned `403` and `bursakerja.kebumenkab.go.id/v3/index.php/LowonganController` returned `404`.
3. **`P00-07` (`PARTIAL`):** `npm view` verified `@openai/apps-sdk-ui@0.2.2` (MIT, `react@^18||^19`, `tailwindcss@^4.0.10`), `next@16.5.1`, `react@19.3.1`, `tailwindcss@4.3.5`, `@google/genai@3.8.0`, `@supabase/supabase-js@2.120.0`, `playwright@1.65.2`, `zod@4.6.7`.
4. **`P00-08` (`PARTIAL`):** Verified official 2026 free-tier limits for GitHub Actions (2,000 min/mo private / unlimited public, cron jitter, 60d inactivity disable), Supabase Free (500 MB DB, 1 GB Storage, 5 GB egress, 7d pause, no backups), Gemini Free Tier (5–15 RPM, 250k TPM, up to ~500 RPD Flash-Lite, data-usage terms), and Vercel Hobby (100 GB transfer, non-commercial only).
