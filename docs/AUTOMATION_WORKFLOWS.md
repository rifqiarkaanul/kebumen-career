# Automation workflows and recovery (Revised v0.2 — GitHub Actions)

**Project:** Kebumen Career  
**Version:** 0.2 · Revised for GitHub Actions Free Tier  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD_T3.md](KEBUMEN_CAREER_PRD_T3.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Jika konflik dengan PRD, hentikan perubahan terkait dan catat keputusan yang dibutuhkan.

## Execution contract
All automation runs on **GitHub Actions** (`ubuntu-latest`, personal account `rifqiarkaanul`) invoking modular TypeScript scripts—replacing self-hosted n8n and VPS/Docker. Every run records `workflow_id`, `run_id` (`GITHUB_RUN_ID`), `correlation_id`, trigger timestamp, outcome, duration, and sanitized error in Supabase `automation_runs`. Supabase PostgreSQL owns all business state, leases, and idempotency keys. Secrets live exclusively in GitHub Actions Encrypted Secrets (never hardcoded or printed in logs).

| Workflow File | Logical IDs | Trigger (UTC → WIB) | Input → Action → Output | Failure / replay |
|---|---|---|---|---|
| `discovery-pipeline.yml` | WF-01–04 | Every 3h (`15 */3 * * *` UTC; configurable to 4h/6h) + `workflow_dispatch` | Authorized sources (native HTTP/RSS) → PII strip → Gemini Free Tier JSON extraction → deterministic rules (geo, dedupe, scam, expiry) → Supabase upsert + auto-publish approved jobs to website | Source isolation; cursor advances only after DB write; Gemini 429 pacing (`sleep 4–6s`) + bounded retry; replay dedupes |
| `instagram-publish.yml` | WF-05–06 | 2×/day off-minute UTC (`40 23 * * *` → 06:40 WIB; `40 9 * * *` → 16:40 WIB) + `workflow_dispatch` | Check `PUBLISHING_ENABLED` → atomic DB slot reservation → Playwright Chromium renders `1080×1350` sRGB JPEG → upload to Supabase Storage → caption → revalidate → Official Instagram API → record media ID + permalink | Invalid render blocks slot; 0 eligible jobs = clean `skipped` (no filler); publish timeout = `reconcile_required` (never blind retry) |
| `daily-maintenance.yml` | WF-07–08, 12 | Daily (`00 18 * * *` UTC → 01:00 WIB) | Expiration check, source health check, Supabase Storage 90-day poster cleanup, Instagram 60-day token check (refresh at day 45), lightweight DB backup export, quota check & Telegram daily summary | Alerts on anomalies/quota ≥70%; missing daily summary signals GH Actions 60-day inactivity or outage |
| Integrated + `workflow_dispatch` | WF-09–10 | On failure / critical event | Redact & send Telegram alert; manual/safe retry or reconciliation dispatch | Bounded retries; alert dedupe; never leak tokens |
| Next.js API → DB | WF-11 | Employer `/submit-job` | Rate-limited validation + attestation → save to `job_submissions` / `job_source_records` → processed by next `discovery-pipeline.yml` (or optional `repository_dispatch`) | Abuse throttled; untrusted employer content quarantined as needed |

## GitHub Actions scheduling, cron jitter & concurrency
- **Cron jitter handling:** GitHub Actions `schedule:` triggers frequently experience 5–60+ minute delays (especially at `:00` UTC). Scheduling at `:40` UTC (`06:40` and `16:40` WIB) with a configurable **slot grace window** (e.g., `06:40–07:45` WIB and `16:40–17:45` WIB) ensures timely execution without missing slots.
- **Idempotency & concurrency:** Combine GitHub Actions `concurrency: { group: "<workflow>-<env>", cancel-in-progress: false }` with PostgreSQL unique slot constraint `(platform, account_key, local_date, slot_key)` so overlapping, delayed, or manually re-triggered runs never double-publish.
- **60-day inactivity rule:** GitHub automatically disables scheduled workflows if no commit is pushed to the default branch for 60 days. Track workflow liveness via the daily Telegram summary and maintain periodic repo activity.
- **Quota control:** Estimated usage is **420–1,140 min/month** (21%–57% of GitHub Free's 2,000 min/month private repo quota; unlimited if public). Cache Playwright Chromium (`actions/cache`) to keep render runs fast (~1–3 min). If monthly minutes reach 80%, reduce discovery cadence from 3h to 4h/6h.

## Retry classification
Transient (network before side effect, Gemini 429, temporary 5xx): exponential backoff with jitter, max 3 attempts within job timeout. Permanent (revoked token, invalid permission, schema failure after repair, quota exhausted): pause affected scope and alert via Telegram. Unknown after `media_publish` call: set `reconcile_required`, inspect provider container/media before any action; never blindly re-publish.
