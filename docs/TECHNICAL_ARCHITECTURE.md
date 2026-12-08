# Technical Architecture (Revised v0.3 — 3-Pillar, Observability-First, Free-Tier MVP)

**Project:** Kebumen Career  
**Version:** 0.3 · Revised for Mandatory Internal Dashboard & Automation Observability  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)  
**Companion specs:** [INTERNAL_DASHBOARD_SPEC.md](INTERNAL_DASHBOARD_SPEC.md) · [AUTOMATION_OBSERVABILITY.md](AUTOMATION_OBSERVABILITY.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## 1. Revised Topology (Single Next.js App + Supabase Free + GitHub Actions)
```mermaid
flowchart LR
  S[Authorized Sources] --> GHA[GitHub Actions<br/>Discovery, Render, Publish, Maintenance]
  GHA --> AI[Gemini API Free Tier<br/>PII-stripped JSON]
  GHA --> R[Playwright Chromium<br/>1080x1350 sRGB JPEG]
  R --> ST[(Supabase Free Storage<br/>Public HTTPS JPEG)]
  GHA -->|Step Events + Heartbeats + Business State| DB[(Supabase Free PostgreSQL<br/>Canonical State + Observability + RLS)]
  ST --> IG[Official Instagram API<br/>07:00 & 17:00 WIB]
  GHA --> IG
  GHA --> TG[Telegram Bot<br/>Critical Alerts]
  DB --> WEB[Single Next.js App on Vercel Hobby<br/>Public Directory + /admin/* Internal Dashboard]
  WEB -->|Server-Side Dispatch / Cancel Proxy| GHA
  ADMIN[Authorized Owner/Admin] -->|Supabase Auth + admin_users RBAC| WEB
  SEEKER[Job Seekers & Employers] -->|Public Routes Only| WEB
```

**Single Next.js Application (`apps/web`, hosted on Vercel Hobby — non-commercial MVP):**
- **Public Website (`/`, `/jobs`, `/jobs/[slug]`, `/submit-job`, essential support pages):** Lightweight supporting job directory serving only RLS-approved active jobs.
- **Internal Dashboard (`/admin` + 11 operational sub-routes):** Mandatory core MVP control center providing end-to-end observability, step-level execution timelines, stale run reconciliation, job/source/content/publishing controls, logs, notifications, resource usage, and settings—all gated by server-side Supabase Auth + `admin_users` RBAC.

**Canonical State, Auth & Storage (Supabase Free):** Owns domain records, execution/step observability tables, slot reservation/idempotency, admin RBAC, and public HTTPS JPEG poster storage (90-day lifecycle cleanup).

**Execution Engine (GitHub Actions — `ubuntu-latest`, Node 22, public repo `rifqiarkaanul/kebumen-career`):** Executes scheduled and dashboard-dispatched TypeScript workflows, reporting structured step events and heartbeats directly to Supabase PostgreSQL via server-only secrets.

*Superseded v0.1 dependencies (VPS, Docker, self-hosted n8n, Cloudflare R2, Firecrawl Paid, Supabase Pro, Vercel Pro) remain removed unless a verified free-tier limit requires them and the owner explicitly approves (`D-024`).*

## 2. System Boundaries
| Boundary | Responsibility | Must Not Do |
|---|---|---|
| Public Web (`/`, `/jobs`, `/submit-job`) | Read safe public DTOs, submit/report | Access `/admin/*` data, internal runs/logs, service keys, or raw source records |
| Internal Dashboard (`/admin/*`) | Authenticated monitoring, review, safe server-side controls, audit | Expose GitHub PATs, Supabase secret keys, Meta tokens, or Gemini keys to browser; fabricate progress % |
| Server Route Handlers (`/api/v1/admin/*`) | Verify Supabase Auth + `admin_users`, proxy GitHub Actions dispatch/cancel, audit mutations | Trust client roles or simulate unsupported actions |
| Pipeline (`packages/pipeline` in GH Actions) | Native HTTP/RSS fetch, PII redaction, Gemini extraction, Playwright JPEG, IG API, emit step events & heartbeats | Bypass robots/auth, output PNG, blindly retry ambiguous IG timeouts |

## 3. Repository Layout (Actual + Planned)
```text
kebumen-career/
  AGENTS.md
  GEMINI.md
  docs/                      # Canonical PRD + specs + Phase 00 evidence
  .github/workflows/         # ci, discovery-pipeline, instagram-publish, daily-maintenance
  apps/web/                  # Single Next.js 16 + @openai/apps-sdk-ui app (Public + /admin/*)
  packages/domain/           # Shared Zod schemas, 26-kecamatan Kebumen rules, slot/PII helpers
  packages/pipeline/         # Discovery adapters, Gemini extractor, Playwright JPEG, IG publisher, observability emitter
  supabase/migrations/       # Versioned SQL migrations + RLS policies
  spikes/phase-00/           # Historical Phase 00 validation spikes (excluded from workspace)
  .env.example
```

## 4. Observability & Free-Tier Safeguards
- **Event & Heartbeat Discipline:** Write step transitions + 30–60s heartbeats only during active runs; dashboard uses conditional polling (10–15s only while an active run is displayed) to protect Supabase Free 5 GB egress.
- **Stale Execution Reconciliation:** Runs missing heartbeats >10m (or queued >15m) transition to `unknown_stale` and reconcile against GitHub Actions REST API; Instagram publish timeouts move to `reconcile_required`.
- **Retention:** 30-day granular event/log retention + 90-day Supabase Storage poster cleanup keep DB well under 500 MB and Storage under 200 MB of 1 GB.
- **Node 22 LTS:** Required across GitHub Actions, Vercel, and local dev (verified empirically: `@supabase/supabase-js@2.120.0` and `@google/genai@3.8.0` require Node `>=22.0.0`).
