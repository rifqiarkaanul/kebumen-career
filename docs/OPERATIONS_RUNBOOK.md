# Operations, deployment and free-tier cost control (Revised v0.2)

**Project:** Kebumen Career  
**Version:** 0.3 · Revised for Observability, Log Retention & Usage Monitoring  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Environments ($0 Free-Tier Separation)
| Environment | Hosting & DB (Supabase Free allows 2 active projects) | Publishing |
|---|---|---|
| Development / Staging | Local Next.js / Vercel Preview + Supabase Free Project #1 (`dev`) | Dry-run only (`PUBLISHING_ENABLED=false`); controlled `P00-06` test only with explicit owner approval |
| Production (Non-Commercial MVP) | Vercel Hobby + Supabase Free Project #2 (`prod`) + GitHub Actions (`rifqiarkaanul`) | Disabled until launch approval; 2 daily slots (07:00 & 17:00 WIB) |

Removed from MVP operations: VPS, Docker, self-hosted n8n, Cloudflare R2, Firecrawl Paid, Vercel Pro, Supabase Pro. Paid upgrades require a verified free-tier limit breach + explicit owner approval.

## Configuration inventory (GitHub Actions Secrets & Vercel Env)
- **Public (Vercel only):** `APP_ENV`, `APP_BASE_URL`, `APP_TIMEZONE=Asia/Jakarta`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- **Server-only (Vercel Server & GitHub Actions Secrets — never `NEXT_PUBLIC_`):** `SUPABASE_SECRET_KEY`, `GEMINI_API_KEY`, `INSTAGRAM_ACCOUNT_ID`, `INSTAGRAM_ACCESS_TOKEN`, `INSTAGRAM_APP_SECRET` (if token refresh requires), `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `PUBLISHING_ENABLED=false`, `GITHUB_DISPATCH_TOKEN` (optional narrow-scope PAT/App token if admin triggers workflows).
- Store secrets exclusively in Vercel Environment Variables and GitHub Actions Encrypted Secrets; commit only placeholder `.env.example`.

## Operating schedule (WIB / UTC)
- `discovery-pipeline.yml`: Every 3h (`15 */3 * * *` UTC; configurable to 4h/6h to conserve private GH Actions minutes).
- `instagram-publish.yml`: 2 slots/day off-minute UTC (`40 23 * * *` UTC → 06:40 WIB; `40 9 * * *` UTC → 16:40 WIB) with configurable grace window to absorb GitHub cron jitter.
- `daily-maintenance.yml`: Daily (`00 18 * * *` UTC → 01:00 WIB) for expiration check, source health, 90-day Supabase Storage JPEG cleanup, Instagram 60-day token expiry check/refresh (at day 45), lightweight DB backup export, and Telegram daily summary.

## Incident runbook
| Incident | First action | Recovery condition |
|---|---|---|
| Stale/disconnected workflow (`unknown_stale`) | Trigger reconciliation against GitHub Actions REST API (never auto-republish IG) | Actual status recorded with `reconciled_at`; safe retry only if idempotent |
| GitHub Actions cron delayed/dropped | Slot grace window absorbs ≤65m delay; if missed, skip cleanly (no late double-post) | Next slot picks up eligible unsent jobs; check GH Status |
| GitHub Actions 60-day auto-disable | Triggered if daily Telegram summary goes silent | Re-enable workflow in GitHub Actions UI / `gh workflow enable` + push maintenance commit |
| GitHub Actions private minutes ≥80% | Throttle `discovery-pipeline.yml` from 3h → 6h | Monthly usage safely below 2,000 min/mo |
| Supabase Free 7-day pause risk | 3h discovery keeps DB awake; if paused, unpause in Supabase dashboard | DB active; verify queue state & leases |
| Supabase Storage ≥70% (700 MB) | Run 90-day (or 30-day) published poster cleanup | Storage `<500 MB`; egress `<3.5 GB/mo` |
| Gemini Free Tier 429 / RPD hit | Pace requests (`4–6s`), skip unchanged source fingerprints, pause extraction | Quota resets midnight PT; or owner approves Paid Tier |
| Instagram token nearing 60d expiry | Automated refresh at day 45; if refresh fails, pause publishing + Telegram alert | Owner refreshes token + verifies controlled status |
| Publish response unknown | Lock queue row as `reconcile_required`; inspect IG media list | Confirmed result or documented owner resolution (no blind retry) |
| Scam or privacy report | Quarantine listing + cancel affected queue slot | Reviewed evidence, correction/takedown completed |

## Free-tier quota & cost guardrails
- **MVP Spend Cap:** **`$0/month` (`Rp0`)** (zero paid plans enabled without owner approval).
- **Quota Alerts (via `daily-maintenance.yml` → Telegram):**
  - **70% of any free quota** (GH Actions 1,400 min, Supabase Storage 700 MB, Egress 3.5 GB, Gemini 70% RPD) → Warning alert.
  - **90% of any free quota** → Urgent alert + auto-throttle non-essential discovery.
  - **100%** → Pause billable/exhausted workflow; preserve website readability, expiry, and safety alerts.
- **Commercial Transition Gate:** Before Phase 07 monetization/ads/paid listings, upgrade Vercel Hobby → Vercel Pro ($20/mo) to remain compliant with Vercel's non-commercial Hobby Terms of Service, and evaluate Supabase Pro ($25/mo) for managed daily backups.
