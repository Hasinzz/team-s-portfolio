-- ============================================================================
-- Team S — Official Team Portfolio & Content Portal
-- Migration 0004: Hiksemi Brand Theme, Multi-Brand Assignments, Principals,
--                 and Editable Brand Value Propositions
--
-- How to run:
--   1. Run THIS file first in Supabase Dashboard -> SQL Editor -> Run.
--   2. Then run `supabase/seed/0004_data_update.sql` in a separate query.
-- ============================================================================

-- 1. Extend brand_theme enum with 'hiksemi' (must run outside a transaction block)
alter type public.brand_theme add value if not exists 'hiksemi';

begin;

-- 2. Create member_affiliation enum ('team_s' vs brand-side 'principal')
do $$
begin
  create type public.member_affiliation as enum ('team_s', 'principal');
exception
  when duplicate_object then null;
end;
$$;

-- 3. Add affiliation column to team_members
alter table public.team_members
  add column if not exists affiliation public.member_affiliation not null default 'team_s';

create index if not exists idx_team_members_affiliation_sort
  on public.team_members (affiliation, status, sort_order);

-- 4. Add value_points jsonb column to brands (replaces product catalog on public brand pages)
alter table public.brands
  add column if not exists value_points jsonb not null default '[]'::jsonb;

-- 5. Create team_member_brands join table (supports members working across multiple brands)
create table if not exists public.team_member_brands (
  team_member_id uuid not null references public.team_members(id) on delete cascade,
  brand_id       uuid not null references public.brands(id) on delete cascade,
  is_primary     boolean not null default false,
  primary key (team_member_id, brand_id)
);

create index if not exists idx_team_member_brands_brand_id
  on public.team_member_brands (brand_id);

-- 6. Grants & RLS for team_member_brands
grant select on public.team_member_brands to anon, authenticated;
grant insert, update, delete on public.team_member_brands to authenticated;

alter table public.team_member_brands enable row level security;

drop policy if exists "Public reads published team member brands" on public.team_member_brands;
create policy "Public reads published team member brands"
  on public.team_member_brands for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.team_members tm
      where tm.id = team_member_id and tm.status = 'published'
    )
  );

drop policy if exists "Super Admins manage team member brands" on public.team_member_brands;
create policy "Super Admins manage team member brands"
  on public.team_member_brands for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 7. Backfill existing single-brand links into team_member_brands
insert into public.team_member_brands (team_member_id, brand_id, is_primary)
select id, brand_id, true
from public.team_members
where brand_id is not null
on conflict (team_member_id, brand_id) do nothing;

commit;
