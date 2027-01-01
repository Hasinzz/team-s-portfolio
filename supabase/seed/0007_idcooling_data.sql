-- ============================================================================
-- Team S — IDCOOLING Brand & Team Assignment Update
-- Adds published IDCOOLING brand (orange theme) and assigns:
--   - Sabbir Karim (Team Lead — in charge of Corsair, BLUETTI, Hiksemi & IDCOOLING)
--   - Mainul Hasan Tuhin (Corsair, Hiksemi & IDCOOLING)
--   - Mahamudul Hasan Rohan (Corsair, Hiksemi & IDCOOLING)
--
-- Prerequisite: Run `supabase/migrations/0007_idcooling_brand.sql` FIRST.
-- Safe to re-run (idempotent upserts).
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. BRAND: Add Published IDCOOLING Bangladesh
-- ----------------------------------------------------------------------------
insert into public.brands (
  slug, name, tagline, category_label, introduction, focus_statement,
  key_pillars, value_points, theme, website_url, social_links, sort_order, status
)
values (
  'idcooling',
  'IDCOOLING Bangladesh',
  'Precision CPU liquid coolers, high-airflow air coolers, and thermal engineering for modern PCs.',
  'PC Cooling & Thermal Solutions',
  'Team IDCOOLING at Smart Technologies (BD) Ltd. drives nationwide dealer availability, enthusiast awareness, and authentic thermal hardware stewardship for ID-COOLING in Bangladesh.',
  'Delivering high-efficiency liquid and air cooling solutions backed by authorized distribution, reliable warranty support, and strong PC builder channel partnerships.',
  '[
    {
      "title": "Nationwide Channel & Builder Reach",
      "description": "Expanding authorized availability across PC hardware retailers, system integrators, and enthusiast build hubs in Bangladesh."
    },
    {
      "title": "Thermal Performance Positioning",
      "description": "Highlighting quiet acoustics, high TDP cooling headroom, and modern LCD/ARGB aesthetics for gamers and creators."
    },
    {
      "title": "Dealer Enablement & Launch Execution",
      "description": "Coordinating timely product launches, merchandising support, and consistent partner engagement across key markets."
    }
  ]'::jsonb,
  '[
    {
      "icon": "shield",
      "title": "Authorized Local Distribution",
      "description": "Official supply through Smart Technologies (BD) Ltd. ensures 100% genuine ID-COOLING hardware with dependable local warranty."
    },
    {
      "icon": "cpu",
      "title": "High-Efficiency Thermal Engineering",
      "description": "Engineered for high-TDP modern CPUs with precision copper cold plates, high-static-pressure fans, and low-noise pump designs."
    },
    {
      "icon": "award",
      "title": "Performance-to-Value Leadership",
      "description": "Brings flagship AIO liquid cooling and dual-tower air cooling performance to mainstream and enthusiast PC builds alike."
    },
    {
      "icon": "users",
      "title": "Dedicated Team S Stewardship",
      "description": "Managed by Team S specialists committed to dealer enablement, product education, and responsive local market execution."
    }
  ]'::jsonb,
  'idcooling',
  'https://www.idcooling.com/',
  '{}'::jsonb,
  4,
  'published'
)
on conflict (slug) do update set
  name            = excluded.name,
  tagline         = excluded.tagline,
  category_label  = excluded.category_label,
  introduction    = excluded.introduction,
  focus_statement = excluded.focus_statement,
  key_pillars     = excluded.key_pillars,
  value_points    = excluded.value_points,
  theme           = excluded.theme,
  website_url     = excluded.website_url,
  sort_order      = excluded.sort_order,
  status          = 'published';

-- ----------------------------------------------------------------------------
-- 2. TEAM S ASSIGNMENTS:
--    - Sabbir Karim leads all 4 brands (manager_id IS NULL; not duplicated in brand squad)
--    - Mainul Hasan Tuhin & Mahamudul Hasan Rohan linked to IDCOOLING in team_member_brands
-- ----------------------------------------------------------------------------
update public.team_members
set
  short_intro = 'Overall division strategy, brand partnerships, commercial targets, and cross-brand growth across Corsair, BLUETTI, Hiksemi, and IDCOOLING in Bangladesh.',
  responsibilities = array[
    'Overall leadership of Team S across Corsair, BLUETTI, Hiksemi, and IDCOOLING',
    'Division strategy and international brand partnerships',
    'Commercial direction and cross-brand market growth'
  ]
where slug = 'sabbir-karim';

insert into public.team_member_brands (team_member_id, brand_id, is_primary)
select tm.id, b.id, false
from public.team_members tm
join public.brands b on b.slug = 'idcooling'
where tm.slug in ('mainul-hasan-tuhin', 'mahamudul-hasan-rohan')
on conflict (team_member_id, brand_id) do nothing;

-- ----------------------------------------------------------------------------
-- 3. SITE SETTINGS: Update Hero, Footer & Contact Official Links for IDCOOLING
-- ----------------------------------------------------------------------------
update public.site_settings
set value = jsonb_set(
  jsonb_set(
    value,
    '{headline}',
    '"Team S — Driving Corsair, BLUETTI, Hiksemi & IDCOOLING in Bangladesh"'::jsonb
  ),
  '{subheadline}',
  '"End-to-end product management, market expansion, dealer enablement, and brand growth across Corsair, BLUETTI, Hiksemi, and IDCOOLING in Bangladesh."'::jsonb
)
where key = 'hero';

update public.site_settings
set value = jsonb_set(
  value,
  '{distributor_statement}',
  '"Authorized Distributor of Corsair, BLUETTI, Hiksemi & IDCOOLING in Bangladesh"'::jsonb
)
where key = 'footer';

update public.site_settings
set value = jsonb_set(
  value,
  '{official_links}',
  (coalesce(value->'official_links', '[]'::jsonb)) || '[{"label":"ID-COOLING Official Website","url":"https://www.idcooling.com/"}]'::jsonb
)
where key = 'contact'
  and not (coalesce(value->'official_links', '[]'::jsonb)::text ilike '%idcooling.com%');

commit;
