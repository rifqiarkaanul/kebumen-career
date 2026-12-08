# Architecture & Product Decision Log (Revised v0.3)

**Project:** Kebumen Career  
**Version:** 0.3 · Synchronized with 3-Pillar Direction, Mandatory Internal Dashboard & 9-Phase Roadmap  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)

Status taxonomy (per v0.3 revision):
- `Confirmed product requirement` — Owner-approved product scope or business constraint.
- `Proposed architecture` — Engineering design not yet live-verified.
- `Verified technical capability` — Proven by recorded Phase 00 empirical evidence.
- `Pending validation` — Requires sandbox PoC / empirical verification before relying on it.
- `Blocked integration` — Waiting on external account/credentials or explicit owner live approval.
- `Superseded` — Replaced by a newer decision; preserved for historical audit trail.

## 1. Confirmed Product & Operational Decisions
| ID | Decision | Classification | Basis / Evidence |
|---|---|---|---|
| D-001 | Product name: Kebumen Career (target: Kabupaten Kebumen) | `Confirmed product requirement` | Owner confirmed |
| D-002 | Instagram target: two publication slots/day (`07:00` & `17:00` WIB); skip when 0 eligible jobs | `Confirmed product requirement` | Owner confirmed |
| D-003 | Primary UI library: official `@openai/apps-sdk-ui` (no Shadcn UI as primary) | `Confirmed product requirement` · `Verified technical capability` | `P00-07` verified `@openai/apps-sdk-ui@0.2.2` + Next.js 16 + Tailwind v4 build |
| D-019 | T3 multi-agent workflow with Gemini and ChatGPT or Codex; no Claude | `Confirmed product requirement` | Owner confirmed |
| D-023 | GitHub operations use personal account `rifqiarkaanul` | `Confirmed product requirement` · `Verified technical capability` | Verified active in `gh auth status` |
| D-024 | Free-tier-first `$0/month` non-commercial MVP stack (Vercel Hobby, Supabase Free DB/Auth/Storage, GitHub Actions, Gemini API Free Tier, Playwright JPEG, Official Instagram API, Telegram, `@openai/apps-sdk-ui`) | `Confirmed product requirement` · `Verified technical capability` (core) / `Pending validation` (observability) | `P00-03`, `P00-04`, `P00-05`, `P00-07`, `P00-08` passed; `P00-10`/`P00-11` pending |
| D-026 | Public GitHub repository `rifqiarkaanul/kebumen-career` (unlimited Linux Actions minutes; strict zero-secret/zero-PII hygiene) | `Confirmed product requirement` · `Verified technical capability` | Repo live; GH Actions run `48130565006` (`36s`) & CI `48134606134` passed |
| D-027 | Instagram publisher remains in dry-run mode until owner authorizes live account & Meta App test | `Confirmed product requirement` · `Blocked integration` | Owner confirmed (2026-12-09); dry-run harness ready |
| D-028 | **3-Pillar Direction & Mandatory Internal Dashboard:** Instagram (~90% focus) + Mandatory Comprehensive Internal Dashboard (`/admin/*`, 12 routes in single Next.js app) + Lightweight Public Website | `Confirmed product requirement` | Owner confirmed (2026-12-09); supersedes earlier v0.2 minimal-only admin scope |
| D-029 | **Revised 9-Phase Roadmap (`Phase 00` – `Phase 08`):** Internal Dashboard Foundation moves to **Phase 02** (observability-first before full pipeline) | `Confirmed product requirement` | Owner confirmed (2026-12-09); supersedes prior 8-phase roadmap |
| D-031 | **Canonical PRD Filename:** Renamed `docs/KEBUMEN_CAREER_PRD_T3.md` → `docs/KEBUMEN_CAREER_PRD.md` | `Confirmed product requirement` | Resolved broken links across all docs |

## 2. Architecture, Technical & Validation Decisions
| ID | Decision | Classification | Validation / Notes |
|---|---|---|---|
| D-006 | Publishing target slots `07:00` & `17:00` WIB via off-minute UTC cron + grace window | `Proposed architecture` · `Verified technical capability` (rules) | Cron-jitter grace window unit-tested in `P00-09`; live schedule test in Phase 05 |
| D-007 | Discovery every 3h (`15 */3 * * *` UTC) | `Proposed architecture` | Implemented in `discovery-pipeline.yml`; live run pending secrets & DB migration |
| D-011 | Authorized local source allowlist (zero paid crawlers; native HTTP/RSS + `/submit-job` + local partnerships) | `Pending validation` | `P00-02` probed 6 portals & verified Karirhub Kebumen listings; owner formal allowlist sign-off pending |
| D-012 | Official Instagram API integration (JPEG-only, ≤10 carousel, 60d token refresh, `reconcile_required`) | `Verified technical capability` (docs) · `Blocked integration` (live) | Specs verified; live controlled test (`P00-06`) deferred per `D-027` |
| D-013 | Brand identity, tagline (`Temukan peluang, bangun karier.`), and exact visual tokens | `Pending validation` | Open; finalize in Phase 04 |
| D-014 | `$0/month` (`Rp0`) MVP spend cap; paid services require verified limit breach + explicit owner approval | `Confirmed product requirement` | Owner approved Free Tier (`2026-12-09`) |
| D-016 | Retention policies: 90d Supabase Storage posters, 30d granular events/logs, 180d run/audit/usage summaries | `Proposed architecture` | Protects Supabase Free 500 MB DB & 1 GB Storage |
| D-020 | Playwright outputs standard sRGB **JPEG only** (`1080×1350`, ≤8 MB) | `Verified technical capability` | `P00-05` verified `129.6 KB` baseline JFIF JPEG locally & in GH Actions (`1s`) |
| D-021 | Native HTTP/RSS discovery only (no paid Firecrawl/crawling SaaS) | `Confirmed product requirement` · `Verified technical capability` | Verified in `packages/pipeline` with SSRF host allowlist |
| D-022 | Custom thin UI wrappers (`DataTable`, `ConfirmDialog`, `StatusBanner`, `ExecutionTimeline`, `DashboardShell`) on `@openai/apps-sdk-ui` tokens | `Proposed architecture` · `Verified technical capability` | Verified `@openai/apps-sdk-ui@0.2.2` omits `Modal`, `Tabs`, `Table`, `Toast` |
| D-025 | Strip/redact private employer PII before calling Gemini API Free Tier (`gemini-3.5-flash-lite`) | `Verified technical capability` | `P00-03` & `P00-09` passed live & unit tests |
| D-030 | **Automation Observability Architecture:** GitHub Actions writes step events + 30–60s heartbeats directly to Supabase; dashboard uses conditional polling + GitHub Actions server-side `workflow_dispatch`/cancel proxy + stale-run reconciliation | `Proposed architecture` · `Pending validation` (`P00-10`) | Specified in `AUTOMATION_OBSERVABILITY.md`; requires `P00-10` spike |
| D-032 | **Node.js 22 LTS Minimum Runtime** across GitHub Actions, Vercel, and dev | `Verified technical capability` | `@supabase/supabase-js@2.120.0` & `@google/genai@3.8.0` require Node `>=22.0.0` |
| D-033 | **Server-Side Admin Auth & `admin_users` RBAC** protecting `/admin/*` and `/api/v1/admin/*` | `Proposed architecture` · `Pending validation` (`P00-11`) | SQL helper defined; live login + RBAC denial spike pending (`P00-11`) |

## 3. Superseded Decisions (Preserved for Audit Trail)
| ID | Original Decision | Status | Superseded By |
|---|---|---|---|
| D-008 | Paid infrastructure stack: VPS + Docker + self-hosted n8n + Cloudflare R2 + Firecrawl + Vercel Pro + Supabase Pro | `Superseded` (2026-12-09) | `D-024` ($0 Free-Tier Stack); historical v0.1 cost research preserved in `docs/evidence/phase-00/COST_MODEL.md` |
| D-009 (v0.1) | Persistent VPS worker / n8n orchestration | `Superseded` (2026-12-09) | `D-024` + `D-030` (GitHub Actions + Supabase observability) |
| D-004/005 (v0.2) | Minimal/lightweight-only admin UI deferred to late Phase 05 | `Superseded` (2026-12-09) | `D-028` + `D-029` (Mandatory full Internal Dashboard built in Phase 02) |
