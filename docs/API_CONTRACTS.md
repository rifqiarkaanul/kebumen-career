# API & Event Contracts (Revised v0.3 — Internal Dashboard & Observability)

**Project:** Kebumen Career  
**Version:** 0.3 · Revised for Internal Dashboard Controls & Execution Events  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final.

## 1. Public Endpoints (Lightweight Directory)
| Method & Route | Actor | Contract |
|---|---|---|
| `GET /api/health` | Public | Safe status check (`status`, `timezone`, `publishingEnabled`, `timestamp`); zero secrets |
| `GET /api/v1/jobs` | Public | `q`, `district`, `category`, `type`, `education`, `cursor`, `limit` (default 20, max 50); eligible rows only |
| `GET /api/v1/jobs/:slug` | Public | Safe public DTO or 404/expired notice; never raw source record |
| `POST /api/v1/submissions` | Public | Zod-validated employer submission + `attestedAccurate: true`; rate-limited; returns receipt |
| `POST /api/v1/jobs/:id/reports` | Public | Reason code + optional description; rate-limited |

## 2. Internal Dashboard Endpoints (`/api/v1/admin/*` — Server-Side Admin Auth + `admin_users` RBAC Required)
| Method & Route | Dashboard Module | Contract & Safeguards |
|---|---|---|
| `GET /api/v1/admin/overview` | `/admin` | Live DB aggregates (jobs, active/stale runs, next IG slot, errors, usage summary); zero hardcoded stats |
| `GET /api/v1/admin/automation` | `/admin/automation` | Registered workflows, latest runs, 11 states, stale check, supported controls matrix |
| `GET /api/v1/admin/automation/:runId` | `/admin/automation/[runId]` | Run header, ordered `automation_run_steps`, sanitized logs, retry lineage, GH Actions link |
| `POST /api/v1/admin/automation/:workflowKey/dispatch` | Controls | Server-side GitHub Actions `workflow_dispatch` proxy; creates `queued` run record + `audit_logs`; rejects if unsupported |
| `POST /api/v1/admin/automation/:runId/retry` | Controls | Dispatches idempotent retry referencing `parent_run_id`; never duplicates jobs or IG posts |
| `POST /api/v1/admin/automation/:runId/cancel` | Controls | Server-side GitHub Actions cancel proxy for supported running jobs; audits action |
| `PATCH /api/v1/admin/automation/:workflowKey` | Controls | Enable/disable workflow or update non-secret schedule/config + `audit_logs` |
| `GET /api/v1/admin/jobs` & `POST /api/v1/admin/jobs/:id/actions` | `/admin/jobs` | Filter all states; approve/reject/edit/unpublish/expire + reason + expected version (`409` on conflict) |
| `GET /api/v1/admin/sources` & `POST /api/v1/admin/sources/:id/actions` | `/admin/sources` | Source health, enable/disable, manual trigger (only for `approved` sources) |
| `GET /api/v1/admin/content` & `POST /api/v1/admin/content/:id/actions` | `/admin/content` | Poster/carousel/caption previews; regenerate poster/caption, edit caption, exclude job, cancel |
| `GET /api/v1/admin/publishing` & `POST /api/v1/admin/publishing/:id/actions` | `/admin/publishing` | Calendar/queue/history; cancel/reconcile/safe retry (no blind publish on `reconcile_required`) |
| `GET /api/v1/admin/analytics` | `/admin/analytics` | Lightweight operational/web/IG metrics with explicit `sourceType` (`provider_reported` / `local_estimate` / `unavailable`) |
| `GET /api/v1/admin/logs` | `/admin/logs` | Paginated `automation_events` filtered by workflow, `runId`, date, severity |
| `GET /api/v1/admin/notifications` | `/admin/notifications` | Telegram/dashboard alert history + notification preferences |
| `GET /api/v1/admin/usage` | `/admin/usage` | Latest `resource_usage_snapshots` + quota warning thresholds (distinguishes provider-reported vs estimate) |
| `GET/PATCH /api/v1/admin/settings` | `/admin/settings` | Non-secret settings patch (`publishing_enabled`, `automation_paused`, schedules, retention) + integration health status (no raw credentials) |

## 3. Execution Event Ingestion Contract
- **Primary Path (GitHub Actions → Supabase):** Pipeline writes directly to `automation_runs`, `automation_run_steps`, and `automation_events` using server-only `SUPABASE_SECRET_KEY` with idempotent upserts (`(run_id, step_key)` and `event_id` unique).
- **Optional HTTP Path:** `POST /api/v1/internal/events` authenticated with HMAC signature (`INTERNAL_EVENT_SECRET`) + 5-minute timestamp replay guard if ever needed outside GitHub Actions.
- **Error Envelope:** `{"error":{"code":"UNAUTHORIZED|FORBIDDEN|VERSION_CONFLICT|UNSUPPORTED_ACTION|RATE_LIMITED","message":"...","requestId":"..."}}`.
