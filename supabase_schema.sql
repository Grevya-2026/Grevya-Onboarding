-- =====================================================================
-- Employee Onboarding — Supabase schema
-- Run this once in: Supabase Dashboard → SQL Editor → New query → Run
-- =====================================================================

-- 1. Candidates table (JSONB per section for fast iteration)
create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  emp_id text unique,
  status text not null default 'draft',   -- draft | received | docs_verified | hr_review | complete
  personal jsonb not null default '{}'::jsonb,
  qualification jsonb not null default '[]'::jsonb,
  employment jsonb not null default '[]'::jsonb,
  family jsonb not null default '[]'::jsonb,
  payroll jsonb not null default '{}'::jsonb,
  documents jsonb not null default '[]'::jsonb,
  files jsonb not null default '{}'::jsonb,
  letters jsonb not null default '{}'::jsonb, -- { offer, experience, relieving } each { content, generatedAt, updatedAt }
  exit jsonb,                                  -- { lastWorkingDay, reason, remarks, generatedAt, updatedAt } when employee exits
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe migration for existing installations
alter table public.candidates add column if not exists letters jsonb not null default '{}'::jsonb;
alter table public.candidates add column if not exists "exit" jsonb;

create index if not exists candidates_status_idx on public.candidates (status);
create index if not exists candidates_created_at_idx on public.candidates (created_at desc);

-- auto-update updated_at
create or replace function public.touch_updated_at()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;

drop trigger if exists touch_candidates on public.candidates;
create trigger touch_candidates before update on public.candidates
  for each row execute procedure public.touch_updated_at();

-- 2. Row Level Security (permissive — matches the no-auth spec)
-- NOTE: Not production-safe; anyone with the publishable key can read/write.
alter table public.candidates enable row level security;

drop policy if exists "public read" on public.candidates;
drop policy if exists "public insert" on public.candidates;
drop policy if exists "public update" on public.candidates;
drop policy if exists "public delete" on public.candidates;

create policy "public read"   on public.candidates for select using (true);
create policy "public insert" on public.candidates for insert with check (true);
create policy "public update" on public.candidates for update using (true) with check (true);
create policy "public delete" on public.candidates for delete using (true);

-- 3. Storage bucket for uploaded documents
insert into storage.buckets (id, name, public)
values ('onboarding-files', 'onboarding-files', false)
on conflict (id) do nothing;

-- Storage policies (same permissive stance)
drop policy if exists "onboarding read"   on storage.objects;
drop policy if exists "onboarding insert" on storage.objects;
drop policy if exists "onboarding update" on storage.objects;
drop policy if exists "onboarding delete" on storage.objects;

create policy "onboarding read"   on storage.objects for select
  using (bucket_id = 'onboarding-files');
create policy "onboarding insert" on storage.objects for insert
  with check (bucket_id = 'onboarding-files');
create policy "onboarding update" on storage.objects for update
  using (bucket_id = 'onboarding-files')
  with check (bucket_id = 'onboarding-files');
create policy "onboarding delete" on storage.objects for delete
  using (bucket_id = 'onboarding-files');
