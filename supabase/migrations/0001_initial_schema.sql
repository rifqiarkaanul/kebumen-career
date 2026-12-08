-- Kebumen Career — Initial Schema & Row Level Security (Phase 01)
-- Target: Supabase Free PostgreSQL (UUID PKs, timestamptz UTC, WIB slot derivation)
-- Safety: Publishing defaults OFF; anon can ONLY read approved+published+active jobs.

create extension if not exists pgcrypto;

-- 1. Helper: updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Admin users (explicit allowlist; never trust user-editable metadata)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('owner', 'admin')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_active_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
      and active = true
  );
$$;

-- 3. Core domain tables
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  canonical_name text not null,
  normalized_name text not null unique,
  website_url text,
  identity_status text not null default 'unverified' check (identity_status in ('verified', 'unverified', 'flagged')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.job_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.job_sources (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  source_type text not null check (source_type in ('government_portal', 'company_career', 'rss_feed', 'employer_submission', 'partner')),
  base_url text not null,
  permission_status text not null default 'proposed' check (permission_status in ('proposed', 'approved', 'blocked', 'revoked')),
  permission_ref text,
  enabled boolean not null default false,
  schedule_cron text,
  config_version integer not null default 1,
  last_success_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.job_source_records (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.job_sources(id) on delete restrict,
  external_id text,
  canonical_url text not null,
  fingerprint text not null,
  observed_at timestamptz not null default now(),
  source_published_at timestamptz,
  raw_text_hash text,
  extraction_status text not null default 'pending' check (extraction_status in ('pending', 'extracted', 'failed', 'skipped')),
  extracted_json jsonb,
  schema_version integer not null default 1,
  created_at timestamptz not null default now(),
  unique (source_id, fingerprint)
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  category_id uuid references public.job_categories(id) on delete set null,
  primary_source_record_id uuid references public.job_source_records(id) on delete set null,
  slug text not null unique,
  dedupe_fingerprint text not null unique,
  title text not null,
  district text,
  location_text text not null,
  employment_type text,
  education_level text,
  salary_min integer check (salary_min is null or salary_min >= 0),
  salary_max integer check (salary_max is null or (salary_max >= 0 and (salary_min is null or salary_max >= salary_min))),
  currency text,
  salary_period text,
  description text not null,
  requirements text,
  responsibilities text,
  application_method text not null,
  application_target text not null,
  source_name text not null,
  source_url text not null,
  deadline_local_date date,
  source_published_at timestamptz,
  -- Orthogonal states (per DATABASE_SCHEMA.md)
  validation_status text not null default 'pending' check (validation_status in ('pending', 'approved', 'needs_review', 'rejected', 'duplicate')),
  publication_status text not null default 'unpublished' check (publication_status in ('unpublished', 'published', 'withdrawn')),
  freshness_status text not null default 'active' check (freshness_status in ('active', 'unknown', 'expired')),
  first_seen_at timestamptz not null default now(),
  last_verified_at timestamptz,
  next_recheck_at timestamptz,
  published_at timestamptz,
  content_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.job_validations (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  record_id uuid references public.job_source_records(id) on delete set null,
  rule_version text not null default 'v1',
  decision text not null check (decision in ('approved', 'needs_review', 'rejected', 'duplicate', 'expired')),
  reason_codes text[] not null default '{}',
  evidence_summary jsonb,
  checked_at timestamptz not null default now()
);

create table if not exists public.job_submissions (
  id uuid primary key default gen_random_uuid(),
  employer_contact_private text not null,
  payload jsonb not null,
  status text not null default 'received' check (status in ('received', 'processed', 'quarantined', 'rejected')),
  attested_accurate_at timestamptz not null default now(),
  job_id uuid references public.jobs(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.job_reports (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  reason text not null check (reason in ('expired', 'wrong_details', 'suspicious', 'unauthorized_reuse', 'other')),
  description text,
  reporter_contact_private text,
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Content & Instagram Publishing (Primary ~90% operational engine)
create table if not exists public.content_templates (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  version integer not null default 1,
  render_config jsonb not null default '{}',
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  unique (key, version)
);

create table if not exists public.content_assets (
  id uuid primary key default gen_random_uuid(),
  template_id uuid references public.content_templates(id) on delete set null,
  input_snapshot jsonb not null,
  content_hash text not null,
  storage_bucket text not null default 'posters',
  object_key text not null,
  mime text not null default 'image/jpeg' check (mime = 'image/jpeg'),
  dimensions text not null default '1080x1350',
  caption text,
  expires_at timestamptz not null default (now() + interval '90 days'),
  status text not null default 'ready' check (status in ('ready', 'published', 'deleted', 'failed')),
  created_at timestamptz not null default now()
);

create table if not exists public.publishing_queue (
  id uuid primary key default gen_random_uuid(),
  platform text not null default 'instagram' check (platform in ('instagram')),
  account_key text not null default 'primary',
  local_date date not null,
  slot_key text not null check (slot_key in ('morning', 'evening')),
  idempotency_key text not null unique,
  state text not null default 'scheduled' check (
    state in ('scheduled', 'claimed', 'rendering', 'ready', 'publishing', 'published', 'retry_wait', 'reconcile_required', 'failed', 'skipped', 'cancelled')
  ),
  planned_at timestamptz not null,
  lease_until timestamptz,
  attempts integer not null default 0,
  last_error_code text,
  provider_container_id text,
  asset_manifest jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (platform, account_key, local_date, slot_key)
);

create table if not exists public.publishing_queue_jobs (
  queue_id uuid not null references public.publishing_queue(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete restrict,
  job_version integer not null,
  position integer not null check (position >= 1 and position <= 10),
  primary key (queue_id, job_id),
  unique (queue_id, position)
);

create table if not exists public.publication_history (
  id uuid primary key default gen_random_uuid(),
  queue_id uuid not null unique references public.publishing_queue(id) on delete restrict,
  account_key text not null default 'primary',
  provider_media_id text not null,
  permalink text,
  published_at timestamptz not null default now(),
  payload_hash text not null,
  unique (account_key, provider_media_id)
);

-- 5. Operations, settings & audit
create table if not exists public.automation_runs (
  id uuid primary key default gen_random_uuid(),
  workflow_id text not null,
  github_run_id text,
  correlation_id text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  outcome text not null default 'running' check (outcome in ('running', 'success', 'partial', 'skipped', 'failed')),
  metrics jsonb not null default '{}',
  redacted_error text
);

create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null,
  version integer not null default 1,
  changed_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor text not null,
  action text not null,
  target_id text,
  redacted_change jsonb,
  correlation_id text,
  occurred_at timestamptz not null default now()
);

-- 6. Indexes
create index if not exists idx_jobs_public_listing
  on public.jobs (validation_status, publication_status, freshness_status, published_at desc)
  where validation_status = 'approved' and publication_status = 'published' and freshness_status = 'active';
create index if not exists idx_jobs_district on public.jobs (district);
create index if not exists idx_jobs_category on public.jobs (category_id);
create index if not exists idx_jobs_deadline on public.jobs (deadline_local_date) where deadline_local_date is not null;
create index if not exists idx_queue_state_planned on public.publishing_queue (state, planned_at);
create index if not exists idx_assets_expires on public.content_assets (expires_at) where status <> 'deleted';

-- 7. Updated_at triggers
drop trigger if exists trg_companies_updated on public.companies;
create trigger trg_companies_updated before update on public.companies for each row execute function public.set_updated_at();
drop trigger if exists trg_job_sources_updated on public.job_sources;
create trigger trg_job_sources_updated before update on public.job_sources for each row execute function public.set_updated_at();
drop trigger if exists trg_jobs_updated on public.jobs;
create trigger trg_jobs_updated before update on public.jobs for each row execute function public.set_updated_at();
drop trigger if exists trg_publishing_queue_updated on public.publishing_queue;
create trigger trg_publishing_queue_updated before update on public.publishing_queue for each row execute function public.set_updated_at();

-- 8. Row Level Security (Strict fail-closed default)
alter table public.admin_users enable row level security;
alter table public.companies enable row level security;
alter table public.job_categories enable row level security;
alter table public.job_sources enable row level security;
alter table public.job_source_records enable row level security;
alter table public.jobs enable row level security;
alter table public.job_validations enable row level security;
alter table public.job_submissions enable row level security;
alter table public.job_reports enable row level security;
alter table public.content_templates enable row level security;
alter table public.content_assets enable row level security;
alter table public.publishing_queue enable row level security;
alter table public.publishing_queue_jobs enable row level security;
alter table public.publication_history enable row level security;
alter table public.automation_runs enable row level security;
alter table public.platform_settings enable row level security;
alter table public.audit_events enable row level security;

-- Public read policies (ONLY safe public directory entities)
drop policy if exists "public_read_categories" on public.job_categories;
create policy "public_read_categories" on public.job_categories
  for select to anon, authenticated using (enabled = true);

drop policy if exists "public_read_companies" on public.companies;
create policy "public_read_companies" on public.companies
  for select to anon, authenticated using (identity_status <> 'flagged');

drop policy if exists "public_read_eligible_jobs" on public.jobs;
create policy "public_read_eligible_jobs" on public.jobs
  for select to anon, authenticated
  using (
    validation_status = 'approved'
    and publication_status = 'published'
    and freshness_status = 'active'
  );

-- Active admin read policies (mutations go through server-side audited actions)
drop policy if exists "admin_read_jobs" on public.jobs;
create policy "admin_read_jobs" on public.jobs for select to authenticated using (public.is_active_admin());
drop policy if exists "admin_read_sources" on public.job_sources;
create policy "admin_read_sources" on public.job_sources for select to authenticated using (public.is_active_admin());
drop policy if exists "admin_read_queue" on public.publishing_queue;
create policy "admin_read_queue" on public.publishing_queue for select to authenticated using (public.is_active_admin());
drop policy if exists "admin_read_runs" on public.automation_runs;
create policy "admin_read_runs" on public.automation_runs for select to authenticated using (public.is_active_admin());
drop policy if exists "admin_read_settings" on public.platform_settings;
create policy "admin_read_settings" on public.platform_settings for select to authenticated using (public.is_active_admin());

-- 9. Initial non-secret seeds (idempotent)
insert into public.job_categories (slug, label) values
  ('administrasi', 'Administrasi & Keuangan'),
  ('retail-fnb', 'Retail, Kasir & F&B'),
  ('produksi-gudang', 'Produksi, Gudang & Operasional'),
  ('kesehatan', 'Kesehatan & Medis'),
  ('pendidikan', 'Pendidikan & Pengajaran'),
  ('penjualan-marketing', 'Penjualan & Marketing'),
  ('teknologi-kreatif', 'Teknologi & Kreatif'),
  ('lainnya', 'Lainnya')
on conflict (slug) do nothing;

insert into public.platform_settings (key, value) values
  ('publishing_enabled', 'false'::jsonb),
  ('instagram_slots_wib', '["07:00", "17:00"]'::jsonb),
  ('slot_grace_window_minutes', '65'::jsonb),
  ('poster_retention_days', '90'::jsonb)
on conflict (key) do nothing;

insert into public.content_templates (key, version, render_config) values
  ('single-job-portrait', 1, '{"width": 1080, "height": 1350, "format": "jpeg", "quality": 92}'::jsonb),
  ('carousel-multi-job', 1, '{"width": 1080, "height": 1350, "format": "jpeg", "maxSlides": 10}'::jsonb)
on conflict (key, version) do nothing;
