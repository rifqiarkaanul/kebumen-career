# Phase 00 — Free-Tier Feasibility and Evidence (Revised v0.2)

**Project:** Kebumen Career  
**Version:** 0.2 · Revised for Instagram-First, $0 Free-Tier MVP  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD_T3.md](KEBUMEN_CAREER_PRD_T3.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Mission
Prove that the revised **Instagram-first, $0/month free-tier architecture** (Vercel Hobby + Supabase Free [DB/Auth/Storage] + GitHub Actions + Gemini API Free Tier + Playwright JPEG + Official Instagram API + Telegram Bot + `@openai/apps-sdk-ui`) works reliably before building production systems. Deliver feasibility report, free-tier compatibility matrix, monthly resource consumption model, decision records, and live sandbox evidence. No live publication or paid resource creation without approval.

| ID | Experiment (Revised) | Pass condition |
|---|---|---|
| P00-01 | Inspect repository, tools & GitHub account | Actual paths, git status, package manager, runtimes, active personal GitHub account (`rifqiarkaanul`), and blockers recorded |
| P00-02 | Build authorized source inventory (no paid crawler) | At least one real authorized Kebumen source with URL, native HTTP/RSS method, terms/permission evidence, geography, live sample, and volume assessment |
| P00-03 | Extract real posting via Gemini Free Tier | Live AI Studio free-tier quota verified; private PII stripped before call; required fields supported by source; missing facts null; schema passes; adversarial content ignored |
| P00-04 | Validate & persist in Supabase Free (DB + Storage + RLS) | Valid job stored in isolated Supabase Free DB; RLS blocks anonymous/non-admin access to raw/admin data; duplicate replay creates no second listing; ambiguous location quarantined; uploaded `.jpg` reachable via public HTTPS URL |
| P00-05 | Playwright 1080×1350 JPEG poster & caption (incl. GitHub Actions dry-run) | `1080×1350` sRGB `.jpg` (≤ 8 MB) rendered via Playwright (tested on GitHub Actions `ubuntu-latest` with measured billed minutes), readable long title, no logo fallback, no invented facts, visual evidence & checksum |
| P00-06 | Official Instagram integration & controlled test | Verify Professional account eligibility, permissions, 60-day token lifecycle, JPEG-only/10-carousel limits; controlled single JPEG and carousel publish from Supabase Storage HTTPS URL only when owner authorizes; record provider IDs & replay safety |
| P00-07 | UI library spike (`@openai/apps-sdk-ui` + Next.js) | Actual installed `@openai/apps-sdk-ui` + Next.js + React + Tailwind v4 versions, production build, `"use client"` boundaries, keyboard/responsive/theme checks verified |
| P00-08 | Free-tier resource consumption & $0 cost model | Monthly usage estimates (GitHub Actions min, Supabase DB/Storage/egress, Gemini RPD, Vercel Hobby) verified against official limits & empirical dry-run timing; $0 cap & upgrade triggers approved by owner |
| P00-09 | Reliability, cron-jitter, quota & security simulations | Simulated GH Actions cron delay/grace window, concurrent slot claim, Gemini 429, schema invalid, duplicate, expired job, inaccessible source, and credential failure produce safe outcomes |

## Evidence folder
`docs/evidence/phase-00/`: `FEASIBILITY_REPORT.md`, `SOURCE_INVENTORY.md`, `COMPATIBILITY_MATRIX.md`, `COST_MODEL.md`, `TEST_RESULTS.md`, `HANDOFF_REPORT.md`, `assets/` (redacted posters/screenshots). Keep secrets and private contact info out of Git.

Each result must record date, environment, actual inputs (redacted), steps, expected vs actual, pass/fail/blocked, evidence path, limitations, and next action. Docs-only checks are `DOCS_VERIFIED` / `PARTIAL`, **never** live pass.

## Go/no-go
- All critical `P00-02` through `P00-07` must pass with real sandbox evidence (including GitHub Actions `ubuntu-latest` dry-run timing); `P00-08` resource model & `$0` cap must be owner-approved; `P00-09` failures must have safe dispositions.
- If any free-tier limit proves incompatible during live testing, document the exact failure/quota evidence and request explicit owner approval before introducing any paid service.
- If Instagram access is blocked, stop live attempts, keep publisher in dry-run mode, document missing permissions, and do not mark Phase 00 complete.
