# Automation Workflows & Recovery (Revised v0.3 — GitHub Actions + Full Observability)

**Project:** Kebumen Career  
**Version:** 0.3 · Revised for Step-Level Observability & Dashboard Controls  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)  
**Observability spec:** [AUTOMATION_OBSERVABILITY.md](AUTOMATION_OBSERVABILITY.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final.

## 1. Execution & Observability Contract
All automation runs on **GitHub Actions** (`ubuntu-latest`, Node 22, public repo `rifqiarkaanul/kebumen-career`) invoking typed TypeScript modules in `packages/pipeline`. Every run creates an `automation_runs` row, emits ordered `automation_run_steps` records, updates `last_heartbeat_at` every 30–60s during active work, logs sanitized `automation_events`, and supports the **11 execution states**: `pending`, `queued`, `running`, `completed`, `partially_completed`, `failed`, `cancelled`, `skipped`, `retrying`, `paused`, `unknown_stale`.

| GitHub Actions File | Tracked Workflows | Schedule (UTC → WIB) | Dashboard Controls |
|---|---|---|---|
| `discovery-pipeline.yml` | Job Discovery, AI Extraction, Validation, Duplicate Detection, DB Publication | Every 3h (`15 */3 * * *` UTC) + `workflow_dispatch` | Manual trigger, idempotent retry, cancel, pause/resume, enable/disable |
| `instagram-publish.yml` | Poster Generation (`1080×1350` JPEG), Caption Generation, Instagram Publishing | 2×/day off-minute (`40 23 * * *` → 06:40 WIB; `40 9 * * *` → 16:40 WIB) + `workflow_dispatch` | Manual dry-run/trigger, cancel pending slot, pause/resume global publishing, safe reconcile |
| `daily-maintenance.yml` | Job Expiration, Source Health, Storage 90d Cleanup, Log 30d Retention, Token Refresh Check, Usage Snapshot, Stale Run Reconciliation, DB Backup, Daily Summary | Daily (`00 18 * * *` UTC → 01:00 WIB) + `workflow_dispatch` | Manual trigger, inspect history |
| `p00-observability-test.yml` *(Phase 00/02)* | Safe Test Workflow | `workflow_dispatch` only | Verifies dashboard trigger → queued → running → step timeline → completed & stale detection |

## 2. Scheduling, Cron Jitter, Concurrency & 60-Day Rule
- **Cron Jitter:** Off-minute UTC triggers (`:40`) + DB-backed slot grace window (`06:40–07:45` and `16:40–17:45` WIB) absorb GitHub Actions scheduling delays.
- **Idempotency & Concurrency:** Combine GitHub Actions `concurrency:` groups with PostgreSQL unique constraints (`job_source_records(source_id, fingerprint)`, `jobs(dedupe_fingerprint)`, `publishing_queue(platform, account_key, local_date, slot_key)`).
- **60-Day Inactivity:** GitHub auto-disables scheduled workflows after 60 days without default-branch commits; monitored via daily Telegram summary.

## 3. Stale Detection, Retry & Reconciliation
- **Stale Detection:** Runs in `queued` >15m or `running` without `last_heartbeat_at` >10m are marked `unknown_stale` and reconciled via GitHub Actions REST API.
- **Transient Retries:** Bounded exponential backoff (max 3 attempts) before side effects; Gemini Free Tier calls paced 4–6s apart.
- **Ambiguous Instagram Publish:** Never blindly retry; set `publishing_queue.state = 'reconcile_required'` and inspect Meta container/media before any action.
