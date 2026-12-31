-- ============================================================================
-- Team S — Official Team Portfolio & Content Portal
-- Migration 0006: Add `gallery_paths` to `achievements` for multi-photo posts
--                 (group photos, events, launches).
--
-- How to run:
--   Supabase Dashboard -> SQL Editor -> New query -> paste -> Run.
-- ============================================================================

begin;

alter table public.achievements
  add column if not exists gallery_paths text[] not null default '{}';

commit;
