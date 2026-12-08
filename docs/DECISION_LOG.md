# Architecture and product decision log

**Project:** Kebumen Career  
**Version:** 0.1 · Draft untuk Phase 00  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Confirmed direction
| ID | Decision | Basis |
|---|---|---|
| D-001 | Product name Kebumen Career | Owner confirmed |
| D-002 | Instagram target two publication slots/day | Owner confirmed |
| D-003 | OpenAI Apps SDK UI as primary component library | Owner approved direction; technical compatibility pending |
| D-019 | T3 development workflow using Gemini and ChatGPT or Codex; no Claude | Owner confirmed |
| D-023 | GitHub remote & CLI operations must use owner's personal GitHub account (`rifqiarkaanul`), never other accounts logged into `gh` | Owner confirmed (2026-12-09); verified active in `gh auth status` |
| D-024 | **Revised Product & Free-Tier Direction (v0.2):** Instagram-first (~90% operational focus), lightweight supporting web directory, **$0/month non-commercial MVP** using Vercel Hobby + Supabase Free (DB/Auth/Storage) + GitHub Actions + Gemini Free Tier + Playwright JPEG + Official Instagram API + Telegram + `@openai/apps-sdk-ui`. Removes mandatory VPS, n8n, Docker, R2, Firecrawl Paid, Vercel Pro, and Supabase Pro. | Owner confirmed (2026-12-09); free-tier trade-offs accepted; live sandbox verification in progress |
| D-026 | **Public GitHub Repository** under personal account `rifqiarkaanul` (`kebumen-career`) — grants unlimited GitHub Actions Linux runner minutes on Free plan; strict zero-secret/zero-PII repo hygiene enforced | Owner confirmed (2026-12-09) |
| D-027 | **Instagram Publisher Kept in Dry-Run Mode** during current Phase 00 / early build; live controlled Instagram API test (`P00-06`) deferred until owner authorizes account & Meta App credentials | Owner confirmed (2026-12-09); dry-run does not satisfy live publishing gate |

## PRD baseline / proposed & superseded decisions
| ID | Decision | Status / validation |
|---|---|---|
| D-004 | Local Kebumen scope, Instagram-first + lightweight website directory, no native apps/seeker accounts/employer accounts/payments in MVP | Confirmed (updated v0.2) |
| D-005 | Instagram-first (~90% focus), automation-first, lightweight website-second | Confirmed (updated v0.2) |
| D-006 | 07:00 and 17:00 WIB (via GitHub Actions off-minute UTC cron + slot grace window) | Proposed, configurable |
| D-007 | Discovery every 3h (configurable to 4h/6h to protect 2,000 min/mo private GH Actions quota) | Proposed, source & quota limits pending |
| D-008 | ~~Next.js + Supabase Pro + n8n + Gemini + Firecrawl + R2 + Vercel Pro/VPS~~ | **Superseded by D-024** (2026-12-09). Historical v0.1 research preserved in `docs/evidence/phase-00/COST_MODEL.md`. Paid services require verified limit breach + explicit owner approval. |
| D-009 | PostgreSQL durable queue/idempotency + GitHub Actions scheduled/dispatch runner (replaces VPS worker/n8n) | Proposed (updated v0.2); validate cron jitter & concurrency in Phase 00 |
| D-010 | Repository layout & Git initialization (`rifqiarkaanul`, private vs public repo visibility) | Open; `.git` absent, PRD filename `KEBUMEN_CAREER_PRD_T3.md` vs `KEBUMEN_CAREER_PRD.md`. Owner approval needed for `git init` & repo visibility (private = 2,000 min/mo; public = unlimited). |
| D-011 | Authorized source allowlist and collection rights (zero paid crawlers) | Open; Phase 00 (`P00-02`) probed 6 portals (`bursakerja.jatengprov.go.id` & `karirhub.kemnaker.go.id` allow public crawling; `disnaker.kebumenkab.go.id` returns 403; `bursakerja.kebumenkab.go.id` listing route returns 404). Prioritize `/submit-job` & local partnerships. |
| D-012 | Official Instagram permissions/account/limits | Open; verified Meta API requires Professional Account, **JPEG-only** (no PNG), 2–10 carousel cap, 60-day token refresh, 50–100 posts/24h. Owner to confirm account, login path, and authorize `P00-06`. |
| D-013 | Brand identity, tagline and exact design tokens | Open |
| D-014 | Cost cap and provider plans | Revised to **`$0/month` (`Rp0`)** non-commercial MVP cap (`D-024`); owner to confirm free-tier trade-offs (Vercel Hobby non-commercial ToS, Supabase Free backup script, Gemini Free PII redaction, GH Actions cron jitter). |
| D-015 | Seven-day pilot, ≥99% reliability objective | Proposed, measurement plan (account for GH Actions cron grace window) |
| D-016 | Data retention, freshness policy & 90-day Supabase Storage JPEG poster cleanup | Proposed (updated v0.2 to keep Storage `<200 MB` of 1 GB free quota) |
| D-017 | Slot grace window (e.g., 65 min for GH Actions cron jitter), retry count & ≤10 carousel cap | Proposed, validate in Phase 00 |
| D-018 | Public cache strategy & scheduled GitHub Actions DB backup export (Supabase Free has no built-in backups) | Open, Phase 00/01 |
| D-020 | Poster renderer outputs standard sRGB JPEG only (no PNG) | Proposed (Meta Instagram API rejects PNG; Playwright exports 1080×1350 `.jpg` ≤ 8 MB) |
| D-021 | Native HTTP/RSS discovery only (no paid Firecrawl / crawling SaaS) | Confirmed direction (`D-024`); Playwright only if strictly required for JS-rendered authorized public pages |
| D-022 | Custom lightweight domain/admin UI primitives on `@openai/apps-sdk-ui` Tailwind v4 tokens (no Shadcn UI) | Proposed (`@openai/apps-sdk-ui@0.2.2` lacks native DataTable, Toast, Drawer, Skeleton) |
| D-025 | Strip/redact private employer contact PII before calling Gemini API Free Tier | Proposed (mandatory mitigation for Gemini Free Tier product-improvement data terms) |

## ADR template (copy to docs/decisions/ADR-NNN.md when needed)
```
# ADR-NNN: Title
Status: Proposed | Accepted | Rejected | Superseded
Date / owner / phase:
Context and requirement:
Options considered:
Decision and rationale:
Evidence and limitations:
Consequences (cost, security, UX, maintenance):
Migration/rollback:
Owner approval / date:
```
No acceptance inferred from document creation. Keep historical decisions, mark superseded rather than deleting. Update PRD only for approved product changes.
