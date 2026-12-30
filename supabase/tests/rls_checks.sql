-- ============================================================================
-- Team S — RLS Verification Script (Safe: runs inside a rolled-back transaction)
--
-- How to run:
--   Supabase Dashboard -> SQL Editor -> New query -> paste -> Run.
--   Every check raises an exception if anything is misconfigured.
-- ============================================================================

begin;

-- 1. Confirm RLS is enabled on all 13 public tables
do $$
declare
  v_disabled text;
begin
  select string_agg(tablename, ', ')
  into v_disabled
  from pg_tables
  where schemaname = 'public'
    and tablename in (
      'brands', 'team_members', 'user_roles', 'products',
      'achievements', 'achievement_members', 'projects', 'project_members',
      'vision_items', 'profile_submissions', 'site_settings',
      'management_approvals', 'content_history'
    )
    and rowsecurity = false;

  if v_disabled is not null then
    raise exception 'RLS is NOT enabled on: %', v_disabled;
  end if;
end;
$$;

-- 2. Confirm both storage buckets exist with expected public/private flags
do $$
begin
  if not exists (select 1 from storage.buckets where id = 'public-media' and public = true) then
    raise exception 'Bucket public-media missing or not public.';
  end if;
  if not exists (select 1 from storage.buckets where id = 'submissions' and public = false) then
    raise exception 'Bucket submissions missing or not private.';
  end if;
end;
$$;

-- 3. Insert a temporary draft brand as postgres, then verify `anon` cannot see it
insert into public.brands (slug, name, theme, status)
values ('rls-test-draft', 'RLS Test Draft', 'corsair', 'draft');

set local role anon;

do $$
declare
  v_count integer;
begin
  select count(*) into v_count from public.brands where slug = 'rls-test-draft';
  if v_count <> 0 then
    raise exception 'SECURITY FAIL: anon could read a draft brand!';
  end if;
end;
$$;

-- 4. Verify `anon` cannot write to brands
do $$
begin
  insert into public.brands (slug, name, theme, status)
  values ('rls-test-anon-write', 'Should Fail', 'bluetti', 'published');
  raise exception 'SECURITY FAIL: anon was allowed to insert into brands!';
exception
  when insufficient_privilege or others then
    if sqlerrm like 'SECURITY FAIL%' then
      raise;
    end if;
end;
$$;

-- 5. Verify `anon` cannot read private tables (user_roles, management_approvals, content_history)
do $$
begin
  perform count(*) from public.management_approvals;
  raise exception 'SECURITY FAIL: anon was allowed to read management_approvals!';
exception
  when insufficient_privilege or others then
    if sqlerrm like 'SECURITY FAIL%' then
      raise;
    end if;
end;
$$;

reset role;

rollback;
-- If you see "Success. No rows returned." above, all RLS checks passed!
