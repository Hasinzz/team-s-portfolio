-- ============================================================================
-- Team S — One-Time Super Admin Bootstrap Template
--
-- NEVER commit real email addresses to Git.
-- Either edit this in the Supabase SQL Editor directly, or save a local copy
-- as `bootstrap_super_admins.local.sql` (which is git-ignored).
--
-- PREREQUISITES:
--   1. Run 0001_schema.sql, 0002_security.sql, and 0003_storage.sql.
--   2. In Supabase Dashboard -> Authentication -> Sign In / Providers:
--        Turn OFF "Allow new users to sign up".
--   3. In Supabase Dashboard -> Authentication -> Users:
--        Click "Invite user" for Hasin Saleh and Shoeb Mahmood.
--   4. Replace <HASIN_EMAIL> and <SHOEB_EMAIL> below and run in SQL Editor.
--
-- Note: If you run this before Stage 4 (seed.sql), team_member_id will be NULL
-- initially. Re-run this exact script after Stage 4 and it will automatically
-- link both accounts to their `hasin-saleh` and `shoeb-mahmood` profiles.
-- ============================================================================

-- Assign Super Admin role to Hasin Saleh
insert into public.user_roles (user_id, role, team_member_id, is_active)
select
  u.id,
  'super_admin'::public.app_role,
  tm.id,
  true
from auth.users u
left join public.team_members tm on tm.slug = 'hasin-saleh'
where lower(u.email) = lower('<HASIN_EMAIL>')
on conflict (user_id) do update
set
  role           = 'super_admin'::public.app_role,
  team_member_id = coalesce(excluded.team_member_id, public.user_roles.team_member_id),
  is_active      = true;

-- Assign Super Admin role to Shoeb Mahmood
insert into public.user_roles (user_id, role, team_member_id, is_active)
select
  u.id,
  'super_admin'::public.app_role,
  tm.id,
  true
from auth.users u
left join public.team_members tm on tm.slug = 'shoeb-mahmood'
where lower(u.email) = lower('<SHOEB_EMAIL>')
on conflict (user_id) do update
set
  role           = 'super_admin'::public.app_role,
  team_member_id = coalesce(excluded.team_member_id, public.user_roles.team_member_id),
  is_active      = true;

-- Verify both Super Admins were assigned
select
  ur.user_id,
  u.email,
  ur.role,
  ur.is_active,
  tm.full_name as linked_profile
from public.user_roles ur
join auth.users u on u.id = ur.user_id
left join public.team_members tm on tm.id = ur.team_member_id
order by ur.created_at;
