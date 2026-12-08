# Phase 00 — Free-Tier Compatibility Matrix & Environment Inventory

**Project:** Kebumen Career  
**Revision:** `v0.2` (2026-12-09, Asia/Jakarta) — Revised for $0/month Free-Tier Instagram-First Architecture  
**Sources:** Local machine inspection, live npm registry (`npm view`), official GitHub/Supabase/Vercel/Google AI/Meta/Next.js/OpenAI documentation.

---

## 1. Local Workspace & Runtime Inventory (`P00-01` — `PASS`)

| Item | Observed Value (2026-12-09) | Status / Notes |
|---|---|---|
| **Workspace Path** | `/Users/admin/Documents/kebumen-career` | Contains `AGENTS.md`, `GEMINI.md`, `docs/`. No app code yet. |
| **OS / Architecture** | macOS Darwin 27.2.0 (`arm64` Apple Silicon) | Compatible with Node 20, Playwright, Next.js. |
| **Available Disk** | `32 GiB` free / `228 GiB` total (`85%` used) | Keep worktrees/caches lean. Removing Docker requirement saves significant disk space. |
| **Git Status** | `fatal: not a git repository` | `.git` not initialized yet; awaits owner approval (`D-010`). |
| **Git & GitHub CLI** | `git 2.54.0`, `gh 2.97.0` | `gh auth status` confirmed personal account **`rifqiarkaanul`** is active (`Active account: true`, HTTPS). Another account is in keyring (`Active account: false`); always verify `rifqiarkaanul` is active (`D-023`). |
| **Node.js & Package Managers** | `Node v20.20.0` (local), `npm 10.8.2`, `pnpm 12.23.0` | **Important empirical finding (`P00-03`/`04`):** `@supabase/supabase-js@2.120.0` and `@google/genai@3.8.0` require **Node.js `>=22.0.0`** (Node 20 lacks native `WebSocket`). Use **Node 22 LTS** in GitHub Actions, Vercel, and local dev (Phase 01). |
| **Docker** | Not installed | **No longer required** under revised GitHub Actions architecture. |
| **Doc Link Mismatch** | Actual PRD file is `docs/KEBUMEN_CAREER_PRD_T3.md` | Docs link to `KEBUMEN_CAREER_PRD.md`; align on owner approval (`D-010`). |

---

## 2. Free-Tier Platform & Stack Compatibility Matrix

> **Verification Rule:** `DOCS_VERIFIED` means official provider documentation/npm metadata has been checked as of 2026-12-09, **NOT** that live integration has passed. Full verification requires passing the corresponding `P00` sandbox spike.

| Layer | Service / Package | Verified Version / Tier (2026-12-09) | Free-Tier Limits & Key Terms | Compatibility Assessment & Constraints | Verification Status |
|---|---|---|---|---|---|
| **Website Hosting** | **Vercel Hobby** | Free Tier (`$0/mo`) | 100 GB Fast Data Transfer, 1M function invocations, 4h active CPU, hard pause on cap. **Strictly non-commercial use only.** | Compatible for initial non-commercial MVP directory + lightweight admin. Must upgrade to Pro ($20/mo) or migrate before monetization (Phase 07). | `DOCS_VERIFIED` (deploy smoke pending Phase 01) |
| **Database, Auth & Media Storage** | **Supabase Free** (`@supabase/supabase-js@2.120.0`) | Free Tier (`$0/mo`) | 500 MB DB, **1 GB Storage** (50 MB max file), **5 GB standard + 5 GB cached egress/mo**, 50k MAU, max 2 active projects. **Pauses after 7d inactivity; NO automated backups.** | Public Storage buckets provide direct HTTPS URLs usable by Meta's Instagram API. 3h discovery prevents 7d pause. Requires 90-day poster cleanup (<200 MB) and scheduled GitHub Actions backup export. | `DOCS_VERIFIED` (`P00-04` spike pending) |
| **Automation & Scheduler** | **GitHub Actions** (`ubuntu-latest`) | GitHub Free (`$0/mo`, personal `rifqiarkaanul`) | **Private repo: 2,000 min/mo**, 500 MB artifact storage. **Public repo: unlimited min.** 6h max job timeout. **Cron jitter/delays (5–60+ min) & 60-day inactivity auto-disable.** | Estimated ~450–1,140 min/mo fits private free quota (22%–57%). Requires off-minute UTC cron, DB slot grace window, `concurrency` guards, and DB idempotency keys. | `DOCS_VERIFIED` (live GH Actions dry-run pending) |
| **AI Extraction & Captioning** | **Gemini API Free Tier** (`@google/genai@3.8.0`) | Free Tier (`$0/mo`) | ~5–15 RPM, 250k TPM, ~20–500 RPD (Flash-Lite up to ~500 RPD; resets midnight PT). **Google may use Free Tier prompts/outputs for product improvement.** | Native JSON Schema (`responseSchema`) supported. Estimated 15–40 RPD fits Flash-Lite free quota. **MUST strip/redact private contact PII before calling Gemini Free Tier.** | `DOCS_VERIFIED` (`P00-03` spike pending) |
| **Poster Rendering** | **Playwright** (`playwright@1.65.2`) | Open Source (Apache-2.0) | Runs headless Chromium on GitHub Actions `ubuntu-latest` (7 GB RAM runner). | Renders `1080×1350` HTML/CSS to **sRGB JPEG** (`type: 'jpeg'`). Cache Playwright browser binary in GH Actions to keep render jobs ~1–2 min. | `DOCS_VERIFIED` (`P00-05` spike pending) |
| **Social Publishing** | **Official Instagram API (Meta)** | Graph API / Instagram Platform (`$0/mo`) | **JPEG ONLY** (no PNG), sRGB, max 8 MB, 4:5 supported, **2–10 carousel items**, **50–100 posts/24h**, **60-day long-lived token**, container expires in 24h. | Requires Professional Account (Business/Creator) + Meta App. Automated token refresh job required at day 45. | `DOCS_VERIFIED` (`P00-06` blocked on owner approval) |
| **Notifications** | **Telegram Bot API** | Free (`$0/mo`) | Standard Bot API rate limits (well above operational alert volume). | Ideal for critical errors, quarantine notifications, token expiry alerts, and daily summaries. | `DOCS_VERIFIED` |
| **Web Framework** | `next@16.5.1` + `react@19.3.1` + `tailwindcss@4.3.5` + `zod@4.6.7` | Latest stable (MIT) | Node `>=20.9.0` required (local is `v20.20.0`). | Matches `@openai/apps-sdk-ui@0.2.2` peer dependencies. | `DOCS_VERIFIED` (`P00-07` build spike pending) |
| **Primary UI Library** | `@openai/apps-sdk-ui@0.2.2` | MIT | PeerDeps: `react@^18 \|\| ^19`, `tailwindcss@^4.0.10`. Built on `radix-ui@^1.1.3`. | Requires `"use client"` in App Router and `@source` in CSS. Actual `dist/es/components` includes `Input`, `Textarea`, `DatePicker`, `Alert`, `Menu`, `Switch`, `EmptyMessage`, `ShimmerText`; omits `Modal`, `Tabs`, `Table`, `Toast`. | **`BUILD_VERIFIED`** (`P00-07` `tsc` + `next build` passed) |

---

## 3. Superseded Components (Removed as Mandatory Dependencies)

The following components from `v0.1` are **removed from the MVP mandatory stack** (retained only as documented upgrade paths if a verified free-tier limit is hit and owner approves):
- **VPS (Hetzner / DigitalOcean)** & **Docker** → Replaced by **GitHub Actions** (`ubuntu-latest`).
- **Self-hosted n8n** → Replaced by **GitHub Actions** scheduled & dispatch workflows invoking TypeScript modules.
- **Cloudflare R2** → Replaced by **Supabase Storage** (Free Tier 1 GB / 5 GB egress) with 90-day lifecycle cleanup.
- **Paid Crawling Services (Firecrawl Paid)** → Replaced by **native polite HTTP fetch + HTML/RSS parsing** (using Playwright only when strictly required for JS-rendered authorized public pages).
- **Vercel Pro & Supabase Pro** → Deferred until commercial/monetization phase (Phase 07) or verified limit breach with owner approval.

---

## 4. `@openai/apps-sdk-ui@0.2.2` Component Gap Summary (Simplified Website Scope)

With the simplified website scope (public job directory + lightweight admin), `@openai/apps-sdk-ui@0.2.2` covers most core controls (`Button`, `ButtonLink`, `TextLink`, `Badge`, `Avatar`, `Icon`, `Image`, `Checkbox`, `RadioGroup`, `Select`, `Tabs`, `Modal`, `Popover`, `Tooltip`, `EmptyState`). Only minimal custom components using its Tailwind v4 tokens are needed: `JobCard`, `JobFacts`, `JobFilters`, `PosterPreview`, simple admin list/table rows, and accessible inline status/alert banners.
