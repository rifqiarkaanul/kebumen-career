# Logical Database Schema & Observability State Model (Revised v0.3)

**Project:** Kebumen Career  
**Version:** 0.3 · Extended for Internal Dashboard & Automation Observability  
**Date:** 9 December 2026  
**Product reference:** [KEBUMEN_CAREER_PRD.md](KEBUMEN_CAREER_PRD.md)  
**Observability reference:** [AUTOMATION_OBSERVABILITY.md](AUTOMATION_OBSERVABILITY.md)

Dokumen pendukung. Detail implementasi yang belum diuji merupakan proposal, bukan hasil audit atau keputusan final. Foundational schema (`0001_initial_schema.sql`) exists in `supabase/migrations/`; observability extensions (`0002_observability_schema.sql`) will be created during Phase 01/02 implementation.

## 1. Core & Observability Entities (PostgreSQL UUID + `timestamptz`)

| Table | Category | Primary Fields & Constraints | Retention |
|---|---|---|---|
| `companies` | Core | `id`, `canonical_name`, `normalized_name` unique, `website_url?`, `identity_status` | Active |
| `job_categories` | Core | `id`, `slug` unique, `label`, `enabled` | Active |
| `job_sources` | Core | `id`, `code` unique, `name`, `source_type`, `base_url`, `permission_status`, `permission_ref?`, `enabled`, `schedule_cron?`, `last_success_at?`, `last_error?` | Active |
| `job_source_records` | Core | `id`, `source_id` FK, `external_id?`, `canonical_url`, `fingerprint`, `observed_at`, `extraction_status`, `extracted_json?`; unique `(source_id, fingerprint)` | 30d raw |
| `jobs` | Core | `id`, `company_id` FK, `category_id?` FK, `slug` unique, `dedupe_fingerprint` unique, `title`, `district?`, `location_text`, `employment_type?`, `education_level?`, `salary_min/max?`, `currency?`, `description`, `application_method`, `application_target`, `source_name`, `source_url`, `deadline_local_date?`, `validation_status`, `publication_status`, `freshness_status`, `published_at?`, `content_version` | Active + archive |
| `job_validations` | Core | `id`, `job_id` FK, `record_id?` FK, `rule_version`, `decision`, `reason_codes[]`, `confidence?`, `evidence_summary`, `checked_at` | 90d |
| `job_submissions` | Core | `id`, `employer_contact_private`, `payload`, `status`, `attested_accurate_at`, `job_id?` FK | 90d post-resolution |
| `job_reports` | Core | `id`, `job_id` FK, `reason`, `description?`, `reporter_contact_private?`, `status` | 90d post-resolution |
| `automation_workflows` *(v0.3)* | Observability | `id`, `workflow_key` unique, `name`, `github_workflow_file`, `trigger_type`, `schedule_cron?`, `enabled`, `supports_dispatch`, `supports_cancel`, `stale_timeout_minutes`, `config_json` | Active |
| `automation_runs` *(extended v0.3)* | Observability | `id`, `workflow_key` FK, `github_run_id?`, `github_run_url?`, `parent_run_id?` FK, `correlation_id`, `trigger_source`, `status` (11 states), `current_step?`, `processed_count`, `total_count?`, `success_count`, `failed_count`, `retry_count`, `started_at`, `last_heartbeat_at?`, `finished_at?`, `reconciled_at?`, `metrics`, `redacted_error?` | 180d |
| `automation_run_steps` *(v0.3)* | Observability | `id`, `run_id` FK, `step_key`, `step_order`, `label`, `status`, `started_at?`, `finished_at?`, `duration_ms?`, `processed_count`, `total_count?`, `success_count`, `failed_count`, `summary_json?`, `error_code?`, `error_message?`; unique `(run_id, step_key)` | 30d |
| `automation_events` *(v0.3)* | Observability | `id`, `event_id` unique, `run_id` FK, `step_key?`, `severity` (`info`/`warn`/`error`/`critical`), `event_type`, `message` (sanitized), `error_code?`, `duration_ms?`, `record_ref?`, `occurred_at` | 30d |
| `content_templates` | Publishing | `id`, `key`, `version`, `render_config`, `enabled`; unique `(key, version)` | Active |
| `content_assets` | Publishing | `id`, `template_id` FK, `input_snapshot`, `content_hash`, `storage_bucket`, `object_key`, `mime` (`image/jpeg`), `dimensions` (`1080x1350`), `size_bytes?`, `caption?`, `render_valid`, `expires_at` (90d), `status` | 90d Storage cleanup |
| `publishing_queue` | Publishing | `id`, `platform`, `account_key`, `local_date`, `slot_key` (`morning`/`evening`), `idempotency_key` unique, `state` (9 states), `planned_at`, `lease_until?`, `attempts`, `last_error_code?`, `provider_container_id?`, `asset_manifest`; unique `(platform, account_key, local_date, slot_key)` | 180d |
| `publishing_queue_jobs` | Publishing | `queue_id` FK, `job_id` FK, `job_version`, `position` (1..10); PK `(queue_id, job_id)`, unique `(queue_id, position)` | 180d |
| `publication_history` | Publishing | `id`, `queue_id` FK unique, `account_key`, `provider_media_id`, `permalink?`, `published_at`, `payload_hash`; unique `(account_key, provider_media_id)` | Indefinite |
| `resource_usage_snapshots` *(v0.3)* | Operations | `id`, `snapshot_date`, `provider` (`github`/`supabase`/`gemini`/`vercel`/`instagram`), `metric_key`, `value`, `quota_limit?`, `source_type` (`provider_reported`/`local_estimate`), `recorded_at`; unique `(snapshot_date, provider, metric_key)` | 180d |
| `notifications` *(v0.3)* | Operations | `id`, `channel` (`telegram`/`dashboard`), `severity`, `category`, `title`, `message` (sanitized), `run_id?` FK, `dedupe_key?`, `delivery_status`, `sent_at?`, `created_at` | 90d |
| `platform_settings` | Admin | `key` PK, `value` jsonb (non-secret only), `version`, `changed_by?` FK, `updated_at` | Active |
| `admin_users` | Auth/RBAC | `user_id` PK FK `auth.users`, `role` (`owner`/`admin`), `active`, `created_at`, `updated_at` | Active |
| `audit_logs` *(consolidated from `audit_events`)* | Security | `id`, `actor`, `action`, `target_type`, `target_id?`, `redacted_change`, `correlation_id?`, `occurred_at` | 180d |

## 2. State Machines & Invariants
- **Job Orthogonal States:** `validation_status` (`pending`, `approved`, `needs_review`, `rejected`, `duplicate`), `publication_status` (`unpublished`, `published`, `withdrawn`), `freshness_status` (`active`, `unknown`, `expired`). Public eligibility = `approved` + `published` + `active`.
- **Workflow Execution States (11):** `pending`, `queued`, `running`, `completed`, `partially_completed`, `failed`, `cancelled`, `skipped`, `retrying`, `paused`, `unknown_stale`.
- **Publishing Queue States (9):** `draft`, `ready`, `scheduled`, `publishing`, `published`, `failed`, `cancelled`, `skipped`, `reconcile_required`.

## 3. Access Control & Row Level Security
- **Anonymous (`anon`):** `SELECT` ONLY on eligible public `jobs`, non-flagged `companies`, and enabled `job_categories`. **Zero access** to `automation_*`, `job_sources`, `job_source_records`, `job_submissions`, `job_reports`, `publishing_*`, `resource_usage_snapshots`, `notifications`, `platform_settings`, `admin_users`, or `audit_logs`.
- **Authenticated Non-Admin:** Same as `anon` — signing in confers zero admin privileges.
- **Active Admin (`public.is_active_admin()`):** Authorized `SELECT` via RLS; all mutations execute server-side via Next.js Route Handlers with `audit_logs` recording.
- **GitHub Actions Pipeline:** Uses server-only `SUPABASE_SECRET_KEY` from GitHub Actions Encrypted Secrets.
