-- Kebumen Career — Automation Observability & Internal Dashboard Schema (v0.3)
-- Apply AFTER 0001_initial_schema.sql in Supabase SQL Editor.
-- Safety: Zero anon access on all observability/audit/notification/usage tables; active admin only.

-- 1. Registered automation workflows catalog
create table if not exists public.automation_workflows (
  id uuid primary key default gen_random_uuid(),
  workflow_key text not null unique,
  name text not null,
  github_workflow_file text not null,
  trigger_type text not null default 'schedule' check (trigger_type in ('schedule', 'workflow_dispatch', 'hybrid')),
  schedule_cron text,
  enabled boolean not null default true,
  supports_dispatch boolean not null default true,
  supports_cancel boolean not null default true,
  stale_timeout_minutes integer not null default 10,
  config_json jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_automation_workflows_updated on public.automation_workflows;
create trigger trg_automation_workflows_updated
  before update on public.automation_workflows
  for each row execute function public.set_updated_at();

-- 2. Extend automation_runs to support 11 execution states, heartbeats, retries & reconciliation
alter table public.automation_runs
  add column if not exists workflow_key text references public.automation_workflows(workflow_key) on delete set null,
  add column if not exists github_run_url text,
  add column if not exists parent_run_id uuid references public.automation_runs(id) on delete set null,
  add column if not exists trigger_source text not null default 'schedule',
  add column if not exists status text not null default 'queued',
  add column if not exists current_step text,
  add column if not exists processed_count integer not null default 0,
  add column if not exists total_count integer,
  add column if not exists success_count integer not null default 0,
  add column if not exists failed_count integer not null default 0,
  add column if not exists retry_count integer not null default 0,
  add column if not exists last_heartbeat_at timestamptz,
  add column if not exists reconciled_at timestamptz;

alter table public.automation_runs drop constraint if exists automation_runs_status_check;
alter table public.automation_runs
  add constraint automation_runs_status_check
  check (status in (
    'pending', 'queued', 'running', 'completed', 'partially_completed',
    'failed', 'cancelled', 'skipped', 'retrying', 'paused', 'unknown_stale'
  ));

-- 3. Step-level execution timeline
create table if not exists public.automation_run_steps (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.automation_runs(id) on delete cascade,
  step_key text not null,
  step_order integer not null,
  label text not null,
  status text not null default 'pending' check (
    status in ('pending', 'running', 'completed', 'failed', 'skipped', 'cancelled')
  ),
  started_at timestamptz,
  finished_at timestamptz,
  duration_ms integer,
  processed_count integer not null default 0,
  total_count integer,
  success_count integer not null default 0,
  failed_count integer not null default 0,
  summary_json jsonb,
  error_code text,
  error_message text,
  created_at timestamptz not null default now(),
  unique (run_id, step_key)
);

-- 4. Structured sanitized execution logs / events (30-day retention)
create table if not exists public.automation_events (
  id uuid primary key default gen_random_uuid(),
  event_id text not null unique,
  run_id uuid references public.automation_runs(id) on delete cascade,
  workflow_key text,
  step_key text,
  severity text not null default 'info' check (severity in ('info', 'warn', 'error', 'critical')),
  event_type text not null,
  message text not null,
  error_code text,
  duration_ms integer,
  record_ref text,
  occurred_at timestamptz not null default now()
);

-- 5. Resource usage snapshots (distinguishes provider_reported vs local_estimate)
create table if not exists public.resource_usage_snapshots (
  id uuid primary key default gen_random_uuid(),
  snapshot_date date not null,
  provider text not null check (provider in ('github', 'supabase', 'gemini', 'vercel', 'instagram')),
  metric_key text not null,
  value numeric not null,
  quota_limit numeric,
  source_type text not null check (source_type in ('provider_reported', 'local_estimate')),
  recorded_at timestamptz not null default now(),
  unique (snapshot_date, provider, metric_key)
);

-- 6. Notifications history (Telegram & dashboard alerts)
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  channel text not null default 'telegram' check (channel in ('telegram', 'dashboard')),
  severity text not null default 'warn' check (severity in ('info', 'warn', 'error', 'critical')),
  category text not null,
  title text not null,
  message text not null,
  run_id uuid references public.automation_runs(id) on delete set null,
  dedupe_key text,
  delivery_status text not null default 'pending' check (delivery_status in ('pending', 'sent', 'failed', 'suppressed')),
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

-- 7. Indexes for dashboard queries & retention cleanup
create index if not exists idx_automation_runs_status_started on public.automation_runs (status, started_at desc);
create index if not exists idx_automation_runs_workflow_started on public.automation_runs (workflow_key, started_at desc);
create index if not exists idx_automation_run_steps_run_order on public.automation_run_steps (run_id, step_order);
create index if not exists idx_automation_events_run_time on public.automation_events (run_id, occurred_at desc);
create index if not exists idx_automation_events_severity_time on public.automation_events (severity, occurred_at desc);
create index if not exists idx_notifications_created on public.notifications (created_at desc);
create index if not exists idx_usage_snapshots_date on public.resource_usage_snapshots (snapshot_date desc);

-- 8. Row Level Security (Strict fail-closed: active admins only, ZERO anon access)
alter table public.automation_workflows enable row level security;
alter table public.automation_run_steps enable row level security;
alter table public.automation_events enable row level security;
alter table public.resource_usage_snapshots enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "admin_read_workflows" on public.automation_workflows;
create policy "admin_read_workflows" on public.automation_workflows
  for select to authenticated using (public.is_active_admin());

drop policy if exists "admin_read_run_steps" on public.automation_run_steps;
create policy "admin_read_run_steps" on public.automation_run_steps
  for select to authenticated using (public.is_active_admin());

drop policy if exists "admin_read_events" on public.automation_events;
create policy "admin_read_events" on public.automation_events
  for select to authenticated using (public.is_active_admin());

drop policy if exists "admin_read_usage" on public.resource_usage_snapshots;
create policy "admin_read_usage" on public.resource_usage_snapshots
  for select to authenticated using (public.is_active_admin());

drop policy if exists "admin_read_notifications" on public.notifications;
create policy "admin_read_notifications" on public.notifications
  for select to authenticated using (public.is_active_admin());

-- Also ensure active admins can read audit_events, job_validations, job_submissions, job_reports, content_assets, publication_history
drop policy if exists "admin_read_audit_events" on public.audit_events;
create policy "admin_read_audit_events" on public.audit_events
  for select to authenticated using (public.is_active_admin());

drop policy if exists "admin_read_validations" on public.job_validations;
create policy "admin_read_validations" on public.job_validations
  for select to authenticated using (public.is_active_admin());

drop policy if exists "admin_read_submissions" on public.job_submissions;
create policy "admin_read_submissions" on public.job_submissions
  for select to authenticated using (public.is_active_admin());

drop policy if exists "admin_read_reports" on public.job_reports;
create policy "admin_read_reports" on public.job_reports
  for select to authenticated using (public.is_active_admin());

drop policy if exists "admin_read_assets" on public.content_assets;
create policy "admin_read_assets" on public.content_assets
  for select to authenticated using (public.is_active_admin());

drop policy if exists "admin_read_pub_history" on public.publication_history;
create policy "admin_read_pub_history" on public.publication_history
  for select to authenticated using (public.is_active_admin());

-- 9. Seed workflow catalog (idempotent)
insert into public.automation_workflows (workflow_key, name, github_workflow_file, trigger_type, schedule_cron, enabled, supports_dispatch, supports_cancel) values
  ('discovery-pipeline', 'Job Discovery & AI Processing', 'discovery-pipeline.yml', 'hybrid', '15 */3 * * *', true, true, true),
  ('instagram-publish', 'Content Generation & Instagram Publishing', 'instagram-publish.yml', 'hybrid', '40 23,9 * * *', false, true, true),
  ('daily-maintenance', 'Daily Maintenance, Expiry & Summary', 'daily-maintenance.yml', 'hybrid', '0 18 * * *', true, true, true),
  ('p00-observability-test', 'Phase 00 Safe Observability Test', 'p00-observability-test.yml', 'workflow_dispatch', null, true, true, true)
on conflict (workflow_key) do nothing;
