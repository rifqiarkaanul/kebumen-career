# Automation Observability Specification — Kebumen Career

**Project:** Kebumen Career  
**Version:** 1.0 (GitHub Actions + Supabase Free Observability Architecture)  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)  
**Dashboard reference:** [INTERNAL_DASHBOARD_SPEC.md](INTERNAL_DASHBOARD_SPEC.md)

---

## 1. Architecture Overview
**GitHub Actions** executes all scheduled and manually dispatched automation workflows (`ubuntu-latest`, Node 22). **Supabase Free PostgreSQL** is the canonical persistent source of truth for execution state, step timelines, structured logs, and operational events.

```text
Workflow triggered (schedule / workflow_dispatch / retry)
    ↓
Execution record created (`automation_runs`: queued / running)
    ↓
Step started (`automation_run_steps`: running)
    ↓
Heartbeat & measurable progress updated (periodic, low-write)
    ↓
Step completed / failed / skipped
    ↓
Execution completed / partially_completed / failed / cancelled
    ↓
Dashboard refreshes via lightweight polling (or verified Realtime)
    ↓
Telegram notification sent ONLY for critical failures / anomalies
```

Dashboard state must remain accurate after browser refreshes, GitHub Actions runner crashes, or Vercel serverless cold starts.

---

## 2. Workflow Execution State Machine (11 States)

| State | Meaning | Terminal? |
|---|---|---|
| `pending` | Scheduled/created locally before runner pickup | No |
| `queued` | Dispatched to GitHub Actions, awaiting runner start | No |
| `running` | Actively executing with fresh `last_heartbeat_at` | No |
| `retrying` | Waiting/executing bounded transient retry attempt | No |
| `paused` | Workflow or global automation paused by admin | No (hold) |
| `completed` | All required steps succeeded | Yes |
| `partially_completed` | Run finished with partial record/source failures isolated | Yes |
| `failed` | Run terminated due to fatal error | Yes |
| `cancelled` | Explicitly cancelled by admin or concurrency policy | Yes |
| `skipped` | Intentionally skipped (e.g., 0 eligible jobs at IG slot, paused) | Yes |
| `unknown_stale` | Marked `running`/`queued` past heartbeat timeout without completion | Requires reconciliation |

### Allowed Transitions
- `pending` → `queued` | `skipped` | `cancelled`
- `queued` → `running` | `cancelled` | `unknown_stale`
- `running` → `completed` | `partially_completed` | `failed` | `retrying` | `cancelled` | `unknown_stale`
- `retrying` → `running` | `failed` | `unknown_stale`
- `unknown_stale` → `completed` | `failed` | `cancelled` *(after GitHub Actions API reconciliation)*

---

## 3. Step-Level Monitoring & Honest Progress Calculation

Every workflow emits deterministic step records (`automation_run_steps`) with `step_key`, `step_order`, `status`, `started_at`, `finished_at`, `duration_ms`, `processed_count`, `total_count` (nullable), `success_count`, `failed_count`, and sanitized `summary_json`.

Example Discovery Pipeline timeline:
1. `discover_sources` — Load approved & enabled sources
2. `collect_records` — Polite HTTP/RSS fetch & fingerprint dedupe
3. `extract_gemini` — PII-redacted Gemini Free Tier structured extraction
4. `validate_jobs` — Completeness, 26-kecamatan Kebumen geo, scam & expiry checks
5. `detect_duplicates` — Fingerprint & canonical matching
6. `save_approved` — Persist companies, jobs, and validation records
7. `prepare_candidates` — Mark eligible publishing candidates
8. `complete_run` — Finalize metrics, snapshot usage, alert if needed

### Progress Calculation Rules
- **Never fabricate progress percentages.**
- When `total_count` is known and `> 0`: display exact counts (e.g., `4 / 10 records processed`) and completed step count (`Step 3 of 8`).
- When `total_count` is unknown (e.g., initial remote crawl): display **indeterminate progress** + elapsed time + current step name.

---

## 4. Event Ingestion Contract & Security
- **Primary Ingestion Path (Free-Tier Optimal):** GitHub Actions runners write directly to Supabase PostgreSQL using server-only `SUPABASE_SECRET_KEY` (stored in GitHub Actions Encrypted Secrets) via idempotent `upsert` on `(run_id, step_key)` and `event_id` dedupe key (`automation_events`). This avoids extra Vercel serverless function invocations and avoids exposing public webhook endpoints.
- **Alternative / Fallback:** Authenticated internal server endpoint (`POST /api/v1/internal/events`) signed with `INTERNAL_EVENT_SECRET` (HMAC + timestamp replay window) if an external caller ever needs ingestion.
- **Sanitization Rule:** All `summary_json`, `message`, and `error_message` fields MUST strip tokens, authorization headers, private contact numbers/emails, and raw HTML dumps before persistence.

---

## 5. Heartbeat, Stale Execution Detection & Reconciliation
- **Heartbeat Interval:** Long-running workflow steps update `automation_runs.last_heartbeat_at` at step boundaries and at most every **30–60 seconds** (low write volume for Supabase Free).
- **Stale Thresholds (Proposed, configurable):**
  - `queued` for `> 15 minutes` without starting → flag `unknown_stale`.
  - `running` with no `last_heartbeat_at` update for `> 10 minutes` (or exceeding `timeout-minutes`) → flag `unknown_stale`.
- **Reconciliation Strategy:**
  - Triggered lazily on `/admin/automation` load (bounded) and daily in `daily-maintenance.yml`.
  - Queries GitHub Actions REST API (`GET /repos/{owner}/{repo}/actions/runs/{github_run_id}`) using server-side token.
  - Updates `automation_runs.status` to actual GitHub conclusion (`completed` / `failed` / `cancelled`) while preserving `reconciled_at` and audit trail.
  - **Instagram Publishing Special Rule:** If a run died during `instagram_publish` (`publishing` state), reconciliation MUST NOT automatically re-publish; it sets `publishing_queue.state = 'reconcile_required'` until Meta container/media status is verified.

---

## 6. Error Recovery & Idempotent Retries
- **Transient Errors (network timeout before side effect, Gemini 429, HTTP 5xx):** Exponential backoff with jitter (max 3 attempts), recording `retry_count` and error code in `automation_run_steps`.
- **Manual Retry from Dashboard:** Dispatches a new GitHub Actions run (`workflow_dispatch`) referencing `parent_run_id` and `correlation_id`. Because `job_source_records`, `jobs.dedupe_fingerprint`, and `publishing_queue` enforce unique constraints in PostgreSQL, retries cannot create duplicate jobs or duplicate Instagram posts.
- **Permanent Errors (revoked token, invalid schema after repair, quota exhausted):** Fail cleanly, pause affected scope if needed, and send one deduplicated Telegram alert.

---

## 7. Dashboard Refresh, Log Retention & Free-Tier Resource Guardrails
- **Dashboard Updates (Pending `P00-10` verification):** Default to **lightweight conditional polling** (e.g., every 10–15s ONLY while an active `running`/`queued` run is visible on `/admin/automation*`, pausing when idle or tab hidden) to stay well within Supabase Free 5 GB egress and avoid persistent Realtime connection limits. Evaluate Supabase Realtime only if proven lower overhead.
- **Log Retention (Supabase Free 500 MB Protection):**
  - `automation_events` / granular step logs: retain **30 days**, purged daily by `daily-maintenance.yml`.
  - `automation_runs` summaries & `audit_logs`: retain **180 days** (compact rows).
  - `resource_usage_snapshots`: retain **180 days** (1 row/day).
- **Security:** `automation_workflows`, `automation_runs`, `automation_run_steps`, `automation_events`, `notifications`, `resource_usage_snapshots`, and `audit_logs` have RLS enabled with **zero `anon` access**; read access restricted to `public.is_active_admin()`.
