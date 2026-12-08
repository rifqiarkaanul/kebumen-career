-- Minimal isolated Phase 00 (P00-04) validation schema for Supabase Free dev project
create table if not exists public.p00_jobs (
  id uuid primary key default gen_random_uuid(),
  fingerprint text not null unique,
  title text not null,
  company_name text not null,
  location text not null,
  validation_status text not null check (validation_status in ('approved', 'needs_review', 'rejected', 'expired')),
  publication_status text not null check (publication_status in ('unpublished', 'published', 'withdrawn')),
  raw_source_notes text,
  created_at timestamptz not null default now()
);

alter table public.p00_jobs enable row level security;

-- Public anon can ONLY read approved + published jobs
drop policy if exists "p00_public_read_eligible" on public.p00_jobs;
create policy "p00_public_read_eligible"
  on public.p00_jobs
  for select
  to anon
  using (validation_status = 'approved' and publication_status = 'published');
