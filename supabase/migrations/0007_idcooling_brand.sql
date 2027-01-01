-- ============================================================================
-- Team S — Official Team Portfolio & Content Portal
-- Migration 0007: Add 'idcooling' to brand_theme enum
--
-- How to run:
--   1. Run THIS file first in Supabase Dashboard -> SQL Editor -> Run.
--   2. Then run `supabase/seed/0007_idcooling_data.sql` in a separate query.
-- ============================================================================

-- Must run outside a transaction block in PostgreSQL
alter type public.brand_theme add value if not exists 'idcooling';
