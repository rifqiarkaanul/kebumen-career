# Phase 00 — Free-Tier Feasibility & Observability Evidence (Revised v0.3)

**Project:** Kebumen Career  
**Version:** 0.3 · Revised to Include Internal Dashboard Observability & Admin Auth Gates  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Mission
Prove that the 3-pillar, **$0/month free-tier architecture** (Instagram + Mandatory Internal Dashboard + Lightweight Public Website on Vercel Hobby, Supabase Free, GitHub Actions, Gemini API Free Tier, Playwright JPEG, Official Instagram API, Telegram Bot, and `@openai/apps-sdk-ui`) is technically feasible—including **GitHub Actions dispatch, persistent step-level execution events, dashboard progress monitoring, and admin authentication/authorization**—before advancing to full product implementation.

| ID | Experiment (Revised v0.3) | Pass Condition |
|---|---|---|
| P00-01 | Inspect repository, tools & GitHub account | Actual paths, git status, package manager, runtimes, active personal GitHub account (`rifqiarkaanul`), and blockers recorded |
| P00-02 | Build authorized source inventory (no paid crawler) | At least one real authorized Kebumen source with URL, native HTTP/RSS method, terms/permission evidence, geography, live sample, and volume assessment |
| P00-03 | Extract real posting via Gemini Free Tier | Live AI Studio free-tier quota verified (`gemini-3.5-flash-lite`); private PII stripped before call; required fields supported by source; missing facts null; schema passes; adversarial prompt injection ignored |
| P00-04 | Validate & persist in Supabase Free (DB + Storage + RLS) | Valid job stored in isolated Supabase Free DB; RLS blocks anonymous/non-admin access; duplicate replay creates no second listing; uploaded `.jpg` reachable via public HTTPS `200 image/jpeg` URL |
| P00-05 | Playwright `1080×1350` JPEG poster & caption (local + GH Actions) | `1080×1350` sRGB `.jpg` (≤ 8 MB) rendered via Playwright (benchmarked on GH Actions `ubuntu-latest`), readable long title, no logo fallback, no invented facts, visual evidence & checksum |
| P00-06 | Official Instagram integration & controlled test | Verify Professional account eligibility, permissions, 60-day token lifecycle, JPEG-only/≤10-carousel limits; controlled single JPEG and carousel publish from Supabase Storage HTTPS URL only when owner authorizes (may remain in dry-run per `D-027` until Phase 05 live gate) |
| P00-07 | UI library spike (`@openai/apps-sdk-ui` + Next.js) | Actual installed `@openai/apps-sdk-ui@0.2.2` + Next.js + React + Tailwind v4 versions, production build, `"use client"` boundaries, and verified component inventory |
| P00-08 | Free-tier resource consumption & `$0` cost model | Monthly usage estimates (GitHub Actions, Supabase DB/Storage/egress, Gemini RPD, Vercel Hobby) verified against official limits & empirical GH Actions timing; `$0` cap approved by owner |
| P00-09 | Reliability, cron-jitter, quota & security simulations | Simulated GH Actions cron delay/grace window, concurrent slot claim, Gemini 429, schema invalid, duplicate, expired job, PII redaction, and failure cases produce safe outcomes |
| **P00-10** | **GitHub Actions dispatch, event persistence & dashboard observability spike** | Verify server-side `workflow_dispatch` (and cancel capability) via fine-grained GitHub token, step-level event + heartbeat persistence in Supabase Free (`automation_runs` / `automation_run_steps`), stale-run detection, and lightweight dashboard polling overhead |
| **P00-11** | **Admin authentication & RBAC enforcement spike** | Verify Supabase Auth login + server-side `admin_users` authorization check + RLS denial for anonymous and authenticated non-admin users across all internal observability and job tables |

## Evidence Folder
`docs/evidence/phase-00/`: `FEASIBILITY_REPORT.md`, `SOURCE_INVENTORY.md`, `COMPATIBILITY_MATRIX.md`, `COST_MODEL.md`, `TEST_RESULTS.md`, `DOC_CONSISTENCY_REPORT.md`, `HANDOFF_REPORT.md`, `assets/`. Keep secrets and private contact info out of Git.

## Go/No-Go
- `P00-01` through `P00-09` (with `P00-06` in owner-approved dry-run per `D-027`) plus newly added **`P00-10`** and **`P00-11`** must pass with real evidence before declaring the revised observability-first Phase 00 gate complete.
- Do not claim untested observability, dispatch, or auth capabilities are verified.
- No paid subscriptions, production deploys, or live Instagram publishing without explicit owner approval.
