-- ============================================================================
-- Team S — Official Team Portfolio & Content Portal
-- Migration 0003: Storage Buckets & Object Security Policies
--
-- How to run:
--   Supabase Dashboard -> SQL Editor -> New query -> paste this file -> Run.
--   Requires 0002_security.sql to have been run first.
-- ============================================================================

begin;

-- 1. Public media bucket (team photos, brand banners, products, projects, achievements)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'public-media',
  'public-media',
  true,
  3145728, -- 3 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public             = excluded.public,
  file_size_limit    = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 2. Private submissions bucket (member-uploaded profile photos pending review)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'submissions',
  'submissions',
  false,
  3145728, -- 3 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public             = excluded.public,
  file_size_limit    = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 3. Policies for `public-media`
drop policy if exists "Public reads public-media" on storage.objects;
create policy "Public reads public-media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'public-media');

drop policy if exists "Super Admins upload to public-media" on storage.objects;
create policy "Super Admins upload to public-media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'public-media' and public.is_super_admin());

drop policy if exists "Super Admins update public-media" on storage.objects;
create policy "Super Admins update public-media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'public-media' and public.is_super_admin())
  with check (bucket_id = 'public-media' and public.is_super_admin());

drop policy if exists "Super Admins delete public-media" on storage.objects;
create policy "Super Admins delete public-media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'public-media' and public.is_super_admin());

-- 4. Policies for `submissions` (members can only access folder `<their-auth-uid>/...`)
drop policy if exists "Members read own submission files" on storage.objects;
create policy "Members read own submission files"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'submissions'
    and (
      public.is_super_admin()
      or (storage.foldername(name))[1] = auth.uid()::text
    )
  );

drop policy if exists "Members upload own submission files" on storage.objects;
create policy "Members upload own submission files"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'submissions'
    and (
      public.is_super_admin()
      or (storage.foldername(name))[1] = auth.uid()::text
    )
  );

drop policy if exists "Members update own submission files" on storage.objects;
create policy "Members update own submission files"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'submissions'
    and (
      public.is_super_admin()
      or (storage.foldername(name))[1] = auth.uid()::text
    )
  );

drop policy if exists "Members delete own submission files" on storage.objects;
create policy "Members delete own submission files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'submissions'
    and (
      public.is_super_admin()
      or (storage.foldername(name))[1] = auth.uid()::text
    )
  );

commit;
