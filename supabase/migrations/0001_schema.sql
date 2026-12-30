-- ============================================================================
-- Team S — Official Team Portfolio & Content Portal
-- Migration 0001: Database Schema (enums, tables, constraints, indexes, triggers)
--
-- How to run:
--   Supabase Dashboard -> SQL Editor -> New query -> paste this file -> Run.
--
-- Note: Row Level Security (RLS) policies and storage buckets are added in
-- Stage 3 (0002_security.sql and 0003_storage.sql).
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. ENUM TYPES
-- ----------------------------------------------------------------------------

create type public.content_status as enum (
  'draft',
  'in_review',
  'published',
  'archived'
);

create type public.app_role as enum (
  'super_admin',
  'member'
);

create type public.brand_theme as enum (
  'corsair',
  'bluetti'
);

create type public.project_type as enum (
  'initiative',
  'campaign',
  'digital_tool',
  'project'
);

create type public.project_progress as enum (
  'planned',
  'in_progress',
  'ongoing',
  'completed'
);

create type public.vision_pillar as enum (
  'market_expansion',
  'customer_experience',
  'digital_transformation',
  'brand_community'
);

create type public.vision_progress as enum (
  'proposed',
  'planned',
  'in_progress',
  'achieved',
  'on_hold'
);

create type public.submission_type as enum (
  'profile_update',
  'photo',
  'achievement',
  'project_contribution'
);

create type public.review_status as enum (
  'pending',
  'changes_requested',
  'approved',
  'rejected'
);

create type public.approval_status as enum (
  'pending',
  'confirmed'
);

-- ----------------------------------------------------------------------------
-- 2. CORE TABLES
-- ----------------------------------------------------------------------------

-- 2.1 Brands (Corsair, BLUETTI)
create table public.brands (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name            text not null,
  tagline         text,
  category_label  text,
  introduction    text,
  focus_statement text,
  key_pillars     jsonb not null default '[]'::jsonb,
  theme           public.brand_theme not null,
  logo_path       text,
  hero_image_path text,
  gallery_paths   text[] not null default '{}',
  website_url     text,
  social_links    jsonb not null default '{}'::jsonb,
  sort_order      integer not null default 0,
  status          public.content_status not null default 'draft',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  created_by      uuid references auth.users(id) on delete set null,
  updated_by      uuid references auth.users(id) on delete set null
);

-- 2.2 Team Members (all 7 profiles; manager_id drives the dynamic org chart)
create table public.team_members (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  full_name        text not null,
  designation      text not null,
  role_label       text,
  brand_id         uuid references public.brands(id) on delete set null,
  manager_id       uuid references public.team_members(id) on delete set null,
  short_intro      text,
  biography        text,
  responsibilities text[] not null default '{}',
  skills           text[] not null default '{}',
  education        jsonb not null default '[]'::jsonb,
  social_links     jsonb not null default '{}'::jsonb,
  photo_path       text,
  sort_order       integer not null default 0,
  status           public.content_status not null default 'draft',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  created_by       uuid references auth.users(id) on delete set null,
  updated_by       uuid references auth.users(id) on delete set null,
  constraint team_members_no_self_manager check (manager_id is null or manager_id <> id)
);

-- 2.3 User Roles (links auth.users to permissions and optional team_member profile)
-- Kept separate from team_members so auth user IDs are never exposed publicly.
create table public.user_roles (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  role           public.app_role not null default 'member',
  team_member_id uuid unique references public.team_members(id) on delete set null,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  created_by     uuid references auth.users(id) on delete set null,
  updated_by     uuid references auth.users(id) on delete set null
);

-- 2.4 Products (brand product portfolio & highlights)
create table public.products (
  id           uuid primary key default gen_random_uuid(),
  brand_id     uuid not null references public.brands(id) on delete cascade,
  slug         text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name         text not null,
  category     text not null,
  key_specs    text,
  description  text,
  image_path   text,
  product_url  text,
  is_highlight boolean not null default false,
  sort_order   integer not null default 0,
  status       public.content_status not null default 'draft',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  created_by   uuid references auth.users(id) on delete set null,
  updated_by   uuid references auth.users(id) on delete set null
);

-- 2.5 Achievements (Corsair, BLUETTI, or team-wide when brand_id is null)
create table public.achievements (
  id                 uuid primary key default gen_random_uuid(),
  slug               text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title              text not null,
  description        text,
  brand_id           uuid references public.brands(id) on delete set null,
  achieved_on        date,
  image_path         text,
  measurable_outcome text,
  outcome_verified   boolean not null default false,
  is_featured        boolean not null default false,
  sort_order         integer not null default 0,
  status             public.content_status not null default 'draft',
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  created_by         uuid references auth.users(id) on delete set null,
  updated_by         uuid references auth.users(id) on delete set null
);

-- 2.6 Achievement Contributors (many-to-many)
create table public.achievement_members (
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  team_member_id uuid not null references public.team_members(id) on delete cascade,
  primary key (achievement_id, team_member_id)
);

-- 2.7 Projects & Initiatives (campaigns, digital tools, brand & team projects)
create table public.projects (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title            text not null,
  summary          text,
  description      text,
  brand_id         uuid references public.brands(id) on delete set null,
  project_type     public.project_type not null default 'initiative',
  progress         public.project_progress not null default 'planned',
  start_date       date,
  end_date         date,
  external_url     text,
  partner_name     text,
  cover_image_path text,
  gallery_paths    text[] not null default '{}',
  is_featured      boolean not null default false,
  sort_order       integer not null default 0,
  status           public.content_status not null default 'draft',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  created_by       uuid references auth.users(id) on delete set null,
  updated_by       uuid references auth.users(id) on delete set null,
  constraint projects_valid_dates check (
    end_date is null or start_date is null or end_date >= start_date
  )
);

-- 2.8 Project Contributors (many-to-many with optional contribution note)
create table public.project_members (
  project_id     uuid not null references public.projects(id) on delete cascade,
  team_member_id uuid not null references public.team_members(id) on delete cascade,
  contribution   text,
  primary key (project_id, team_member_id)
);

-- 2.9 Future Vision & Strategic Roadmap
create table public.vision_items (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  description   text,
  pillar        public.vision_pillar not null,
  brand_id      uuid references public.brands(id) on delete set null,
  target_period text,
  progress      public.vision_progress not null default 'proposed',
  sort_order    integer not null default 0,
  status        public.content_status not null default 'draft',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  created_by    uuid references auth.users(id) on delete set null,
  updated_by    uuid references auth.users(id) on delete set null
);

-- 2.10 Profile & Content Submissions (member self-service approval queue)
create table public.profile_submissions (
  id              uuid primary key default gen_random_uuid(),
  team_member_id  uuid not null references public.team_members(id) on delete cascade,
  submitted_by    uuid not null references auth.users(id) on delete cascade,
  submission_type public.submission_type not null,
  payload         jsonb not null default '{}'::jsonb,
  attachment_path text,
  review_status   public.review_status not null default 'pending',
  reviewed_by     uuid references auth.users(id) on delete set null,
  reviewed_at     timestamptz,
  review_comment  text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- 2.11 Site Settings (homepage hero, intro, contact, footer, official links)
create table public.site_settings (
  key        text primary key check (key ~ '^[a-z0-9_]+$'),
  value      jsonb not null default '{}'::jsonb,
  is_public  boolean not null default true,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- 2.12 Internal Management Approval Tracking (Sabbir Karim's face-to-face approvals)
-- Admin-only table so internal remarks are never exposed on public endpoints.
create table public.management_approvals (
  id                uuid primary key default gen_random_uuid(),
  entity_table      text not null check (
    entity_table in (
      'brands',
      'team_members',
      'products',
      'achievements',
      'projects',
      'vision_items',
      'site_settings'
    )
  ),
  entity_id         text not null,
  approval_required boolean not null default true,
  approval_status   public.approval_status not null default 'pending',
  confirmed_on      date,
  confirmed_by      uuid references auth.users(id) on delete set null,
  internal_remarks  text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  created_by        uuid references auth.users(id) on delete set null,
  updated_by        uuid references auth.users(id) on delete set null,
  unique (entity_table, entity_id),
  constraint management_approvals_confirmed_fields check (
    approval_status <> 'confirmed'
    or (confirmed_on is not null and confirmed_by is not null)
  )
);

-- 2.13 Content Modification History (admin-only audit log)
create table public.content_history (
  id         bigint generated always as identity primary key,
  table_name text not null,
  record_id  text not null,
  action     text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  changed_by uuid references auth.users(id) on delete set null,
  changed_at timestamptz not null default now(),
  old_data   jsonb,
  new_data   jsonb
);

-- ----------------------------------------------------------------------------
-- 3. INDEXES
-- ----------------------------------------------------------------------------

create index idx_brands_status_sort on public.brands (status, sort_order);

create index idx_team_members_brand_id on public.team_members (brand_id);
create index idx_team_members_manager_id on public.team_members (manager_id);
create index idx_team_members_status_sort on public.team_members (status, sort_order);

create index idx_user_roles_role_active on public.user_roles (role, is_active);

create index idx_products_brand_id on public.products (brand_id);
create index idx_products_status_sort on public.products (status, sort_order);

create index idx_achievements_brand_id on public.achievements (brand_id);
create index idx_achievements_status_sort on public.achievements (status, sort_order);
create index idx_achievement_members_member on public.achievement_members (team_member_id);

create index idx_projects_brand_id on public.projects (brand_id);
create index idx_projects_status_sort on public.projects (status, sort_order);
create index idx_project_members_member on public.project_members (team_member_id);

create index idx_vision_items_brand_id on public.vision_items (brand_id);
create index idx_vision_items_status_sort on public.vision_items (status, sort_order);

create index idx_profile_submissions_member on public.profile_submissions (team_member_id);
create index idx_profile_submissions_submitted_by on public.profile_submissions (submitted_by);
create index idx_profile_submissions_queue on public.profile_submissions (review_status, created_at desc);

create index idx_management_approvals_status on public.management_approvals (approval_required, approval_status);

create index idx_content_history_lookup on public.content_history (table_name, record_id, changed_at desc);

-- ----------------------------------------------------------------------------
-- 4. AUDIT & HISTORY TRIGGERS
-- ----------------------------------------------------------------------------

-- Automatically maintain updated_at, created_by, and updated_by
create or replace function public.set_audit_fields()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    new.created_at := coalesce(new.created_at, now());
    new.created_by := coalesce(new.created_by, auth.uid());
  end if;
  new.updated_at := now();
  new.updated_by := coalesce(auth.uid(), new.updated_by);
  return new;
end;
$$;

create or replace function public.set_settings_audit()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  new.updated_by := coalesce(auth.uid(), new.updated_by);
  return new;
end;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Record content changes into content_history (SECURITY DEFINER so it works under RLS)
create or replace function public.record_content_history()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_record_id text;
begin
  if tg_op = 'DELETE' then
    v_record_id := coalesce(to_jsonb(old)->>'id', to_jsonb(old)->>'key', 'unknown');
    insert into public.content_history (table_name, record_id, action, changed_by, old_data, new_data)
    values (tg_table_name, v_record_id, tg_op, auth.uid(), to_jsonb(old), null);
    return old;
  elsif tg_op = 'INSERT' then
    v_record_id := coalesce(to_jsonb(new)->>'id', to_jsonb(new)->>'key', 'unknown');
    insert into public.content_history (table_name, record_id, action, changed_by, old_data, new_data)
    values (tg_table_name, v_record_id, tg_op, auth.uid(), null, to_jsonb(new));
    return new;
  else
    v_record_id := coalesce(to_jsonb(new)->>'id', to_jsonb(new)->>'key', 'unknown');
    insert into public.content_history (table_name, record_id, action, changed_by, old_data, new_data)
    values (tg_table_name, v_record_id, tg_op, auth.uid(), to_jsonb(old), to_jsonb(new));
    return new;
  end if;
end;
$$;

-- Attach audit triggers
create trigger trg_brands_audit
  before insert or update on public.brands
  for each row execute function public.set_audit_fields();

create trigger trg_team_members_audit
  before insert or update on public.team_members
  for each row execute function public.set_audit_fields();

create trigger trg_user_roles_audit
  before insert or update on public.user_roles
  for each row execute function public.set_audit_fields();

create trigger trg_products_audit
  before insert or update on public.products
  for each row execute function public.set_audit_fields();

create trigger trg_achievements_audit
  before insert or update on public.achievements
  for each row execute function public.set_audit_fields();

create trigger trg_projects_audit
  before insert or update on public.projects
  for each row execute function public.set_audit_fields();

create trigger trg_vision_items_audit
  before insert or update on public.vision_items
  for each row execute function public.set_audit_fields();

create trigger trg_management_approvals_audit
  before insert or update on public.management_approvals
  for each row execute function public.set_audit_fields();

create trigger trg_site_settings_audit
  before insert or update on public.site_settings
  for each row execute function public.set_settings_audit();

create trigger trg_profile_submissions_updated_at
  before update on public.profile_submissions
  for each row execute function public.set_updated_at();

-- Attach content history triggers to all CMS-managed tables
create trigger trg_brands_history
  after insert or update or delete on public.brands
  for each row execute function public.record_content_history();

create trigger trg_team_members_history
  after insert or update or delete on public.team_members
  for each row execute function public.record_content_history();

create trigger trg_products_history
  after insert or update or delete on public.products
  for each row execute function public.record_content_history();

create trigger trg_achievements_history
  after insert or update or delete on public.achievements
  for each row execute function public.record_content_history();

create trigger trg_projects_history
  after insert or update or delete on public.projects
  for each row execute function public.record_content_history();

create trigger trg_vision_items_history
  after insert or update or delete on public.vision_items
  for each row execute function public.record_content_history();

create trigger trg_site_settings_history
  after insert or update or delete on public.site_settings
  for each row execute function public.record_content_history();

create trigger trg_management_approvals_history
  after insert or update or delete on public.management_approvals
  for each row execute function public.record_content_history();

commit;
