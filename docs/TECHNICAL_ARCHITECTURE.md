# Technical architecture (Revised v0.2 — Instagram-First, $0 Free-Tier MVP)

**Project:** Kebumen Career  
**Version:** 0.2 · Revised for Phase 00 Validation  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD_T3.md](KEBUMEN_CAREER_PRD_T3.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Revised topology ($0/Month Non-Commercial MVP)
```mermaid
flowchart LR
 S[Authorized sources] --> G1[GitHub Actions: discovery-pipeline]
 E[Employer submissions] --> W[Next.js on Vercel Hobby]
 W --> DB[(Supabase Free PostgreSQL)]
 G1 --> AI[Gemini API Free Tier]
 AI --> DB
 DB --> W
 DB --> G2[GitHub Actions: instagram-publish]
 G2 --> R[Playwright Chromium JPEG]
 R --> ST[(Supabase Free Storage)]
 ST --> G2
 G2 --> I[Official Instagram API]
 G2 --> DB
 DB --> G3[GitHub Actions: daily-maintenance]
 G1 --> T[Telegram Bot]
 G2 --> T
 G3 --> T
 A[Admin] --> W
```

**Vercel Hobby** hosts the lightweight Next.js public directory and minimal admin interface (non-commercial MVP terms). **Supabase Free** provides canonical PostgreSQL state, admin Auth, and public HTTPS Storage for rendered JPEG posters (with 90-day lifecycle cleanup). **GitHub Actions** (`ubuntu-latest`, personal account `rifqiarkaanul`) executes all scheduled discovery, AI extraction, Playwright JPEG rendering, Instagram publishing, and daily maintenance workflows—removing mandatory dependencies on VPS, self-hosted n8n, Docker, Cloudflare R2, Firecrawl Paid, Supabase Pro, and Vercel Pro.

PostgreSQL owns claim/lease/idempotency and business transitions; GitHub Actions workflows remain thin wrappers invoking typed TypeScript scripts in `scripts/` or `packages/pipeline/`.

| Boundary | Responsibility | Must not do |
|---|---|---|
| Web frontend (Vercel Hobby) | Public job directory, search/filter, `/submit-job`, report, lightweight admin | Access service keys, raw source records, or run Playwright renders |
| Server/API (Next.js Route Handlers) | Auth check, Zod validation, safe DTOs, DB mutations, optional `repository_dispatch` | Trust client status/roles or bypass validation |
| Discovery (GitHub Actions) | Native polite HTTP/RSS fetch, normalized evidence, SSRF checks | Use paid crawlers, bypass auth/403, or publish directly |
| Extraction (Gemini Free Tier) | Strict JSON Schema extraction from **PII-stripped** public text | Receive private employer PII, invent facts, or access credentials |
| Validation (TypeScript) | Deterministic rules, Kebumen geo check, scam flags, dedupe, expiry | Treat AI confidence as verification |
| Renderer (Playwright in GH Actions) | Deterministic `1080×1350` sRGB **JPEG** from escaped local HTML/CSS | Output PNG, fetch remote URLs, or execute source HTML |
| Publisher (GitHub Actions) | Atomic DB slot claim, Supabase Storage upload, IG API publish, reconcile | Blindly retry ambiguous publish timeouts |

## Proposed repository layout (Lightweight)
```text
kebumen-career/
  AGENTS.md
  GEMINI.md
  docs/
  .github/workflows/         # discovery-pipeline, instagram-publish, daily-maintenance, ci
  apps/web/                  # Next.js public directory + lightweight admin (Vercel Hobby)
  packages/domain/           # shared Zod schemas, validation rules, state machine
  packages/pipeline/         # discovery adapters, Gemini client, Playwright JPEG renderer, IG client
  supabase/migrations/       # SQL migrations & RLS policies
  tests/fixtures/            # synthetic fixtures, no production PII
  .env.example
```
This is a proposal; a single Next.js root app plus `src/pipeline/` is also acceptable if it minimizes overhead while preserving strict server/client/secret boundaries (`D-010`).

## Runtime and free-tier constraints
- **Separate dev and production Supabase projects/credentials** (Supabase Free allows up to 2 active projects per organization—1 staging/dev + 1 production). Production publishing defaults `PUBLISHING_ENABLED=false` until owner enables it.
- **UTC storage, Asia/Jakarta (`WIB`) slot derivation:** GitHub Actions `schedule:` runs in UTC; use off-minute triggers (`40 23 * * *` and `40 9 * * *`) plus a DB-backed slot grace window to absorb GitHub cron jitter without double-publishing.
- **60-day inactivity protection:** GitHub auto-disables scheduled workflows after 60 days without commits; monitor daily Telegram summaries and maintain periodic maintenance activity.
- **Supabase Free storage & backup discipline:** Keep Storage `<200 MB` (of 1 GB) via 90-day poster deletion; 3h discovery keeps DB active (prevents 7-day pause); `daily-maintenance.yml` runs lightweight backup export since Supabase Free lacks automated daily backups.
- **Gemini Free Tier privacy:** Strip personal phone numbers/private contact info before sending text to Gemini Free Tier because unpaid tier prompts may be used by Google for product improvement.

## Failure boundaries
Discovery or Gemini quota exhaustion must not affect website uptime. Playwright rendering failure blocks the affected slot rather than publishing incomplete slides. Unknown Instagram publish timeout moves the queue row to `reconcile_required` (no blind retry). No local Mac dependency for daily operations.

*Superseded v0.1 architecture (VPS + Docker + n8n + Cloudflare R2 + Firecrawl + Vercel/Supabase Pro) is documented as historical reference in [DECISION_LOG.md](DECISION_LOG.md) and [COST_MODEL.md](evidence/phase-00/COST_MODEL.md).*
