-- Aurelia Matchmaking Platform: Initial PostgreSQL Schema
-- Designed for Supabase PostgreSQL + Authentication + Private Storage

create extension if not exists "pgcrypto";

-- Enums
do $$ begin
  create type public.staff_role as enum ('admin', 'matchmaker');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.member_status as enum ('available', 'active', 'paused', 'matched', 'inactive');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.matchmaking_tier as enum ('bespoke', 'premier', 'signature', 'essential');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.introduction_status as enum (
    'pending',
    'awaiting_first_response',
    'awaiting_second_response',
    'mutually_accepted',
    'declined',
    'expired',
    'cancelled'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.member_response as enum ('yes', 'no');
exception when duplicate_object then null; end $$;

-- Internal Staff Profiles (linked to auth.users)
create table if not exists public.staff_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role public.staff_role not null default 'matchmaker',
  title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Members Directory
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  member_code text not null unique,
  full_name text not null,
  email text not null unique,
  phone text,
  date_of_birth date not null,
  gender text not null,
  seeking_genders text[] not null default '{}',
  city text not null,
  state_or_region text,
  country text not null default 'United States',
  occupation text,
  company text,
  education text,
  height_cm integer,
  marital_status text not null default 'single',
  has_children boolean not null default false,
  wants_children text not null default 'open',
  religion text,
  smoking text not null default 'non_smoker',
  tier public.matchmaking_tier not null default 'signature',
  status public.member_status not null default 'available',
  bio text not null default '',
  interests text[] not null default '{}',
  values_tags text[] not null default '{}',
  -- Preferences & hard requirements
  pref_age_min integer not null default 25,
  pref_age_max integer not null default 45,
  pref_locations text[] not null default '{}',
  pref_education_min text,
  pref_wants_children text not null default 'any',
  pref_smoking_acceptable boolean not null default false,
  dealbreakers text[] not null default '{}',
  assigned_matchmaker_id uuid references public.staff_profiles (id) on delete set null,
  last_introduced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_members_status on public.members (status);
create index if not exists idx_members_tier on public.members (tier);
create index if not exists idx_members_city on public.members (city);
create index if not exists idx_members_assigned_matchmaker on public.members (assigned_matchmaker_id);

-- Private Member Photos (stored in private Supabase Storage bucket `member-photos`)
create table if not exists public.member_photos (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members (id) on delete cascade,
  storage_path text not null,
  is_primary boolean not null default false,
  display_order integer not null default 0,
  caption text,
  uploaded_by uuid references public.staff_profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_member_photos_member on public.member_photos (member_id);

-- Internal Matchmaker Notes
create table if not exists public.member_notes (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members (id) on delete cascade,
  author_id uuid references public.staff_profiles (id) on delete set null,
  author_name text not null,
  category text not null default 'general',
  content text not null,
  is_pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_member_notes_member on public.member_notes (member_id, created_at desc);

-- Matching Rules & Scoring Configuration
create table if not exists public.matching_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  age_weight integer not null default 20,
  location_weight integer not null default 20,
  tier_weight integer not null default 20,
  interests_weight integer not null default 20,
  values_weight integer not null default 20,
  enforce_age_range boolean not null default true,
  enforce_gender_preference boolean not null default true,
  enforce_dealbreakers boolean not null default true,
  allow_adjacent_tiers boolean not null default true,
  minimum_score_threshold integer not null default 60,
  updated_by uuid references public.staff_profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Introductions Workflow
create table if not exists public.introductions (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  first_member_id uuid not null references public.members (id) on delete cascade,
  second_member_id uuid not null references public.members (id) on delete cascade,
  matchmaker_id uuid references public.staff_profiles (id) on delete set null,
  compatibility_score integer not null check (compatibility_score >= 0 and compatibility_score <= 100),
  compatibility_summary text not null default '',
  status public.introduction_status not null default 'awaiting_first_response',
  first_member_response public.member_response,
  first_member_responded_at timestamptz,
  second_member_response public.member_response,
  second_member_responded_at timestamptz,
  first_member_notified_of_decline boolean not null default false,
  matchmaker_notified_of_acceptance boolean not null default false,
  first_response_token uuid not null default gen_random_uuid(),
  second_response_token uuid not null default gen_random_uuid(),
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_distinct_members check (first_member_id <> second_member_id)
);

create index if not exists idx_introductions_status on public.introductions (status);
create index if not exists idx_introductions_first_member on public.introductions (first_member_id);
create index if not exists idx_introductions_second_member on public.introductions (second_member_id);

-- Introduction State-Transition Audit Log
create table if not exists public.introduction_events (
  id uuid primary key default gen_random_uuid(),
  introduction_id uuid not null references public.introductions (id) on delete cascade,
  event_type text not null,
  actor_label text not null,
  description text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_introduction_events_intro on public.introduction_events (introduction_id, created_at asc);

-- Pair Exclusion History (prevents repeated introductions for declined/skipped pairs)
create table if not exists public.pair_exclusions (
  id uuid primary key default gen_random_uuid(),
  member_a_id uuid not null references public.members (id) on delete cascade,
  member_b_id uuid not null references public.members (id) on delete cascade,
  reason text not null default 'declined',
  introduction_id uuid references public.introductions (id) on delete set null,
  created_by uuid references public.staff_profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint chk_ordered_pair check (member_a_id < member_b_id),
  constraint uq_excluded_pair unique (member_a_id, member_b_id)
);

-- Operational Activity Feed
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  action_type text not null,
  title text not null,
  description text not null,
  actor_name text not null,
  member_id uuid references public.members (id) on delete set null,
  introduction_id uuid references public.introductions (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_logs_created on public.activity_logs (created_at desc);

-- Updated-at trigger helper
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_staff_profiles_updated_at on public.staff_profiles;
create trigger trg_staff_profiles_updated_at
  before update on public.staff_profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_members_updated_at on public.members;
create trigger trg_members_updated_at
  before update on public.members
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_introductions_updated_at on public.introductions;
create trigger trg_introductions_updated_at
  before update on public.introductions
  for each row execute function public.handle_updated_at();

-- Row Level Security (Internal Staff Only)
alter table public.staff_profiles enable row level security;
alter table public.members enable row level security;
alter table public.member_photos enable row level security;
alter table public.member_notes enable row level security;
alter table public.matching_rules enable row level security;
alter table public.introductions enable row level security;
alter table public.introduction_events enable row level security;
alter table public.pair_exclusions enable row level security;
alter table public.activity_logs enable row level security;

create or replace function public.is_internal_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.staff_profiles where id = auth.uid()
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.staff_profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- Staff policies
create policy "staff_read_own_or_all_staff" on public.staff_profiles
  for select using (public.is_internal_staff());

create policy "staff_manage_members" on public.members
  for all using (public.is_internal_staff()) with check (public.is_internal_staff());

create policy "staff_manage_photos" on public.member_photos
  for all using (public.is_internal_staff()) with check (public.is_internal_staff());

create policy "staff_manage_notes" on public.member_notes
  for all using (public.is_internal_staff()) with check (public.is_internal_staff());

create policy "staff_read_rules" on public.matching_rules
  for select using (public.is_internal_staff());

create policy "admin_update_rules" on public.matching_rules
  for all using (public.is_admin()) with check (public.is_admin());

create policy "staff_manage_introductions" on public.introductions
  for all using (public.is_internal_staff()) with check (public.is_internal_staff());

create policy "staff_manage_introduction_events" on public.introduction_events
  for all using (public.is_internal_staff()) with check (public.is_internal_staff());

create policy "staff_manage_pair_exclusions" on public.pair_exclusions
  for all using (public.is_internal_staff()) with check (public.is_internal_staff());

create policy "staff_manage_activity_logs" on public.activity_logs
  for all using (public.is_internal_staff()) with check (public.is_internal_staff());

-- Private Storage Bucket for Member Photographs
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'member-photos',
  'member-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "staff_read_member_photos_bucket" on storage.objects
  for select to authenticated
  using (bucket_id = 'member-photos' and public.is_internal_staff());

create policy "staff_upload_member_photos_bucket" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'member-photos' and public.is_internal_staff());

create policy "staff_delete_member_photos_bucket" on storage.objects
  for delete to authenticated
  using (bucket_id = 'member-photos' and public.is_internal_staff());

-- Link seeded auth admin user to staff_profiles if present in auth.users
insert into public.staff_profiles (id, email, full_name, role, title)
select
  id,
  email,
  coalesce(raw_user_meta_data ->> 'full_name', 'Platform Administrator'),
  'admin'::public.staff_role,
  coalesce(raw_user_meta_data ->> 'title', 'Platform Administrator')
from auth.users
where email = 'admin@concordmatch.com'
on conflict (id) do update
set
  email = excluded.email,
  full_name = excluded.full_name,
  role = 'admin'::public.staff_role,
  title = excluded.title;
