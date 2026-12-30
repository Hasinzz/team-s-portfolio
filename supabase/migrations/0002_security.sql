-- ============================================================================
-- Team S — Official Team Portfolio & Content Portal
-- Migration 0002: Database Security (Grants, RLS, Policies, Guards, Admin RPCs)
--
-- How to run:
--   Supabase Dashboard -> SQL Editor -> New query -> paste this file -> Run.
--   Requires 0001_schema.sql to have been run first.
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. SCHEMA & TABLE GRANTS
-- RLS enforces row-level rules; these grants control baseline role capabilities.
-- ----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;

-- Public-readable content tables (anon can only read published rows via RLS)
grant select on
  public.brands,
  public.team_members,
  public.products,
  public.achievements,
  public.achievement_members,
  public.projects,
  public.project_members,
  public.vision_items,
  public.site_settings
to anon, authenticated;

-- Authenticated writes on content tables (only Super Admins pass RLS)
grant insert, update, delete on
  public.brands,
  public.team_members,
  public.products,
  public.achievements,
  public.achievement_members,
  public.projects,
  public.project_members,
  public.vision_items,
  public.site_settings
to authenticated;

-- Private/admin tables (anon has ZERO privileges)
revoke all on
  public.user_roles,
  public.profile_submissions,
  public.management_approvals,
  public.content_history
from anon;

grant select, insert, update, delete on
  public.user_roles,
  public.profile_submissions,
  public.management_approvals
to authenticated;

-- Audit history is read-only for Super Admins; writes happen only via trigger
grant select on public.content_history to authenticated;

-- ----------------------------------------------------------------------------
-- 2. ENABLE ROW LEVEL SECURITY ON ALL 13 TABLES
-- ----------------------------------------------------------------------------

alter table public.brands               enable row level security;
alter table public.team_members         enable row level security;
alter table public.user_roles           enable row level security;
alter table public.products             enable row level security;
alter table public.achievements         enable row level security;
alter table public.achievement_members  enable row level security;
alter table public.projects             enable row level security;
alter table public.project_members      enable row level security;
alter table public.vision_items         enable row level security;
alter table public.profile_submissions  enable row level security;
alter table public.site_settings        enable row level security;
alter table public.management_approvals enable row level security;
alter table public.content_history      enable row level security;

-- ----------------------------------------------------------------------------
-- 3. SECURITY HELPER FUNCTIONS
-- ----------------------------------------------------------------------------

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = auth.uid()
      and ur.role = 'super_admin'
      and ur.is_active = true
  );
$$;

create or replace function public.current_member_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select ur.team_member_id
  from public.user_roles ur
  where ur.user_id = auth.uid()
    and ur.is_active = true
  limit 1;
$$;

revoke all on function public.is_super_admin() from public;
grant execute on function public.is_super_admin() to anon, authenticated;

revoke all on function public.current_member_id() from public;
grant execute on function public.current_member_id() to authenticated;

-- ----------------------------------------------------------------------------
-- 4. INTEGRITY & GOVERNANCE TRIGGERS
-- ----------------------------------------------------------------------------

-- 4.1 Prevent publishing content that still has a pending management approval
create or replace function public.enforce_management_approval_before_publish()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_record_id text;
  v_is_publishing boolean := false;
begin
  if tg_table_name = 'site_settings' then
    v_record_id := new.key;
    v_is_publishing := (new.is_public = true);
  else
    v_record_id := new.id::text;
    v_is_publishing := (new.status = 'published');
  end if;

  if v_is_publishing then
    if exists (
      select 1
      from public.management_approvals ma
      where ma.entity_table = tg_table_name
        and ma.entity_id = v_record_id
        and ma.approval_required = true
        and ma.approval_status = 'pending'
    ) then
      raise exception 'Cannot publish % (%): management approval is still pending.', tg_table_name, v_record_id;
    end if;
  end if;

  return new;
end;
$$;

create trigger trg_brands_publish_gate
  before insert or update on public.brands
  for each row execute function public.enforce_management_approval_before_publish();

create trigger trg_team_members_publish_gate
  before insert or update on public.team_members
  for each row execute function public.enforce_management_approval_before_publish();

create trigger trg_products_publish_gate
  before insert or update on public.products
  for each row execute function public.enforce_management_approval_before_publish();

create trigger trg_achievements_publish_gate
  before insert or update on public.achievements
  for each row execute function public.enforce_management_approval_before_publish();

create trigger trg_projects_publish_gate
  before insert or update on public.projects
  for each row execute function public.enforce_management_approval_before_publish();

create trigger trg_vision_items_publish_gate
  before insert or update on public.vision_items
  for each row execute function public.enforce_management_approval_before_publish();

create trigger trg_site_settings_publish_gate
  before insert or update on public.site_settings
  for each row execute function public.enforce_management_approval_before_publish();

-- 4.2 Prevent removing, demoting, or deactivating the last active Super Admin
create or replace function public.protect_last_super_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_remaining integer;
begin
  if old.role = 'super_admin' and old.is_active = true then
    if tg_op = 'DELETE'
       or new.role <> 'super_admin'
       or new.is_active = false then
      select count(*) into v_remaining
      from public.user_roles
      where role = 'super_admin'
        and is_active = true
        and user_id <> old.user_id;

      if v_remaining = 0 then
        raise exception 'Cannot remove, demote, or deactivate the last active Super Admin.';
      end if;
    end if;
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

create trigger trg_user_roles_last_admin_guard
  before update or delete on public.user_roles
  for each row execute function public.protect_last_super_admin();

-- 4.3 Prevent normal members from tampering with submission review columns
create or replace function public.protect_submission_review_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_super_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.review_status := 'pending';
    new.reviewed_by := null;
    new.reviewed_at := null;
    new.review_comment := null;
    return new;
  end if;

  -- UPDATE by non-admin: preserve ownership & review metadata; allow resubmitting as pending
  if new.team_member_id <> old.team_member_id or new.submitted_by <> old.submitted_by then
    raise exception 'Cannot reassign submission ownership.';
  end if;

  if new.reviewed_by is distinct from old.reviewed_by
     or new.reviewed_at is distinct from old.reviewed_at
     or new.review_comment is distinct from old.review_comment then
    raise exception 'Only Super Admins can modify review metadata.';
  end if;

  if new.review_status <> 'pending' then
    raise exception 'Members can only submit or resubmit changes as pending.';
  end if;

  return new;
end;
$$;

create trigger trg_profile_submissions_guard
  before insert or update on public.profile_submissions
  for each row execute function public.protect_submission_review_fields();

-- ----------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY POLICIES
-- ----------------------------------------------------------------------------

-- 5.1 brands
create policy "Public reads published brands"
  on public.brands for select
  to anon, authenticated
  using (status = 'published');

create policy "Super Admins manage brands"
  on public.brands for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 5.2 team_members
create policy "Public reads published team members"
  on public.team_members for select
  to anon, authenticated
  using (status = 'published');

create policy "Super Admins manage team members"
  on public.team_members for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 5.3 products
create policy "Public reads published products"
  on public.products for select
  to anon, authenticated
  using (status = 'published');

create policy "Super Admins manage products"
  on public.products for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 5.4 achievements
create policy "Public reads published achievements"
  on public.achievements for select
  to anon, authenticated
  using (status = 'published');

create policy "Super Admins manage achievements"
  on public.achievements for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 5.5 achievement_members
create policy "Public reads published achievement contributors"
  on public.achievement_members for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.achievements a
      where a.id = achievement_id and a.status = 'published'
    )
  );

create policy "Super Admins manage achievement contributors"
  on public.achievement_members for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 5.6 projects
create policy "Public reads published projects"
  on public.projects for select
  to anon, authenticated
  using (status = 'published');

create policy "Super Admins manage projects"
  on public.projects for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 5.7 project_members
create policy "Public reads published project contributors"
  on public.project_members for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.status = 'published'
    )
  );

create policy "Super Admins manage project contributors"
  on public.project_members for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 5.8 vision_items
create policy "Public reads published vision items"
  on public.vision_items for select
  to anon, authenticated
  using (status = 'published');

create policy "Super Admins manage vision items"
  on public.vision_items for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 5.9 site_settings
create policy "Public reads public site settings"
  on public.site_settings for select
  to anon, authenticated
  using (is_public = true);

create policy "Super Admins manage site settings"
  on public.site_settings for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 5.10 user_roles (members read own row only; cannot modify roles)
create policy "Users read their own role"
  on public.user_roles for select
  to authenticated
  using (user_id = auth.uid());

create policy "Super Admins manage user roles"
  on public.user_roles for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 5.11 profile_submissions
create policy "Members read own submissions"
  on public.profile_submissions for select
  to authenticated
  using (submitted_by = auth.uid());

create policy "Members create own submissions"
  on public.profile_submissions for insert
  to authenticated
  with check (
    submitted_by = auth.uid()
    and team_member_id = public.current_member_id()
    and review_status = 'pending'
  );

create policy "Members update own open submissions"
  on public.profile_submissions for update
  to authenticated
  using (
    submitted_by = auth.uid()
    and review_status in ('pending', 'changes_requested')
  )
  with check (
    submitted_by = auth.uid()
    and team_member_id = public.current_member_id()
    and review_status = 'pending'
  );

create policy "Members delete own open submissions"
  on public.profile_submissions for delete
  to authenticated
  using (
    submitted_by = auth.uid()
    and review_status in ('pending', 'changes_requested')
  );

create policy "Super Admins manage all submissions"
  on public.profile_submissions for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 5.12 management_approvals (Super Admin only)
create policy "Super Admins manage management approvals"
  on public.management_approvals for all
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- 5.13 content_history (Super Admin read-only)
create policy "Super Admins read content history"
  on public.content_history for select
  to authenticated
  using (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 6. ADMIN WORKFLOW RPC FUNCTIONS
-- ----------------------------------------------------------------------------

-- 6.1 Approve a member submission and apply whitelisted changes atomically
create or replace function public.approve_submission(
  p_submission_id uuid,
  p_comment text default null,
  p_published_photo_path text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sub public.profile_submissions%rowtype;
  v_new_id uuid;
  v_slug text;
begin
  if not public.is_super_admin() then
    raise exception 'Forbidden: Super Admin access required.';
  end if;

  select * into v_sub
  from public.profile_submissions
  where id = p_submission_id
  for update;

  if not found then
    raise exception 'Submission not found.';
  end if;

  if v_sub.review_status not in ('pending', 'changes_requested') then
    raise exception 'Submission has already been %.', v_sub.review_status;
  end if;

  if v_sub.submission_type = 'profile_update' then
    update public.team_members
    set
      short_intro      = coalesce(v_sub.payload->>'short_intro', short_intro),
      biography        = coalesce(v_sub.payload->>'biography', biography),
      responsibilities = case
        when v_sub.payload ? 'responsibilities'
        then array(select jsonb_array_elements_text(v_sub.payload->'responsibilities'))
        else responsibilities
      end,
      skills = case
        when v_sub.payload ? 'skills'
        then array(select jsonb_array_elements_text(v_sub.payload->'skills'))
        else skills
      end,
      education    = coalesce(v_sub.payload->'education', education),
      social_links = coalesce(v_sub.payload->'social_links', social_links)
    where id = v_sub.team_member_id;

  elsif v_sub.submission_type = 'photo' then
    update public.team_members
    set photo_path = coalesce(p_published_photo_path, v_sub.attachment_path)
    where id = v_sub.team_member_id;

  elsif v_sub.submission_type = 'achievement' then
    v_slug := regexp_replace(lower(coalesce(v_sub.payload->>'title', 'achievement')), '[^a-z0-9]+', '-', 'g');
    v_slug := trim(both '-' from v_slug) || '-' || substr(gen_random_uuid()::text, 1, 6);

    insert into public.achievements (
      slug, title, description, brand_id, achieved_on, measurable_outcome, status
    )
    values (
      v_slug,
      coalesce(v_sub.payload->>'title', 'Untitled Achievement'),
      v_sub.payload->>'description',
      nullif(v_sub.payload->>'brand_id', '')::uuid,
      nullif(v_sub.payload->>'achieved_on', '')::date,
      v_sub.payload->>'measurable_outcome',
      'draft'
    )
    returning id into v_new_id;

    insert into public.achievement_members (achievement_id, team_member_id)
    values (v_new_id, v_sub.team_member_id)
    on conflict do nothing;

  elsif v_sub.submission_type = 'project_contribution' then
    if nullif(v_sub.payload->>'project_id', '') is not null then
      insert into public.project_members (project_id, team_member_id, contribution)
      values (
        (v_sub.payload->>'project_id')::uuid,
        v_sub.team_member_id,
        v_sub.payload->>'contribution'
      )
      on conflict (project_id, team_member_id)
      do update set contribution = excluded.contribution;
    else
      v_slug := regexp_replace(lower(coalesce(v_sub.payload->>'title', 'project')), '[^a-z0-9]+', '-', 'g');
      v_slug := trim(both '-' from v_slug) || '-' || substr(gen_random_uuid()::text, 1, 6);

      insert into public.projects (
        slug, title, summary, description, brand_id, status
      )
      values (
        v_slug,
        coalesce(v_sub.payload->>'title', 'Untitled Project'),
        v_sub.payload->>'summary',
        v_sub.payload->>'description',
        nullif(v_sub.payload->>'brand_id', '')::uuid,
        'draft'
      )
      returning id into v_new_id;

      insert into public.project_members (project_id, team_member_id, contribution)
      values (v_new_id, v_sub.team_member_id, v_sub.payload->>'contribution')
      on conflict do nothing;
    end if;
  end if;

  update public.profile_submissions
  set
    review_status  = 'approved',
    reviewed_by    = auth.uid(),
    reviewed_at    = now(),
    review_comment = p_comment
  where id = p_submission_id;

  return jsonb_build_object(
    'submission_id', p_submission_id,
    'status', 'approved',
    'created_record_id', v_new_id
  );
end;
$$;

-- 6.2 Reject a member submission
create or replace function public.reject_submission(
  p_submission_id uuid,
  p_comment text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_super_admin() then
    raise exception 'Forbidden: Super Admin access required.';
  end if;

  update public.profile_submissions
  set
    review_status  = 'rejected',
    reviewed_by    = auth.uid(),
    reviewed_at    = now(),
    review_comment = p_comment
  where id = p_submission_id
    and review_status in ('pending', 'changes_requested');

  if not found then
    raise exception 'Open submission not found.';
  end if;
end;
$$;

-- 6.3 Request modifications on a member submission
create or replace function public.request_submission_changes(
  p_submission_id uuid,
  p_comment text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_super_admin() then
    raise exception 'Forbidden: Super Admin access required.';
  end if;

  update public.profile_submissions
  set
    review_status  = 'changes_requested',
    reviewed_by    = auth.uid(),
    reviewed_at    = now(),
    review_comment = p_comment
  where id = p_submission_id
    and review_status in ('pending', 'changes_requested');

  if not found then
    raise exception 'Open submission not found.';
  end if;
end;
$$;

-- 6.4 List auth accounts for Super Admins (for /admin/users without service key)
create or replace function public.admin_list_accounts()
returns table (
  user_id uuid,
  email text,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  email_confirmed_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public, auth
as $$
begin
  if not public.is_super_admin() then
    raise exception 'Forbidden: Super Admin access required.';
  end if;

  return query
  select
    u.id as user_id,
    u.email::text,
    u.created_at,
    u.last_sign_in_at,
    u.email_confirmed_at
  from auth.users u
  order by u.created_at desc;
end;
$$;

revoke all on function public.approve_submission(uuid, text, text) from public;
grant execute on function public.approve_submission(uuid, text, text) to authenticated;

revoke all on function public.reject_submission(uuid, text) from public;
grant execute on function public.reject_submission(uuid, text) to authenticated;

revoke all on function public.request_submission_changes(uuid, text) from public;
grant execute on function public.request_submission_changes(uuid, text) to authenticated;

revoke all on function public.admin_list_accounts() from public;
grant execute on function public.admin_list_accounts() to authenticated;

commit;
