-- ============================================================================
-- Team S — CR-01 Data Update
-- Adds Hiksemi brand, multi-brand Team S assignments (Hasin & Rohan on Corsair
-- + Hiksemi; Sabbir over all 3), moves Abdur Rahman Munna & adds Faysal Khan
-- under Corsair Principal, populates Brand Value propositions, and updates
-- official Corsair & BLUETTI Facebook links.
--
-- Prerequisite: Run `supabase/migrations/0004_principals_hiksemi.sql` FIRST.
-- Safe to re-run (idempotent upserts).
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. BRANDS: Update Corsair & BLUETTI + Add Published Hiksemi
-- ----------------------------------------------------------------------------

insert into public.brands (
  slug, name, tagline, category_label, introduction, focus_statement,
  key_pillars, value_points, theme, website_url, social_links, sort_order, status
)
values
  (
    'corsair',
    'Corsair Bangladesh',
    'High-performance PC hardware, gaming peripherals, and enthusiast build ecosystems.',
    'PC Hardware & Gaming Ecosystem',
    'Team Corsair at Smart Technologies (BD) Ltd. drives nationwide channel availability, enthusiast community growth, and authentic brand representation for Corsair in Bangladesh.',
    'Empowering Bangladesh''s PC builders, competitive gamers, and creators with genuine Corsair hardware backed by authorized local warranty and partner support.',
    '[
      {
        "title": "Channel & Retail Expansion",
        "description": "Strengthening relationships with authorized dealers, PC builders, and e-commerce platforms across Bangladesh."
      },
      {
        "title": "Community & Brand Advocacy",
        "description": "Driving brand visibility and engagement among gamers, content creators, and PC enthusiasts."
      },
      {
        "title": "Commercial Execution & Launch Campaigns",
        "description": "Managing product availability, strategic inventory planning, and competitive market positioning."
      }
    ]'::jsonb,
    '[
      {
        "icon": "shield",
        "title": "100% Authentic Authorized Supply",
        "description": "Official distribution through Smart Technologies (BD) Ltd. guarantees genuine Corsair components with verifiable local warranty coverage."
      },
      {
        "icon": "cpu",
        "title": "Unified Performance Ecosystem",
        "description": "From power delivery and cooling to precision peripherals, Corsair delivers synchronized hardware control powered by iCUE."
      },
      {
        "icon": "award",
        "title": "Built for Enthusiasts & Creators",
        "description": "Engineered for competitive responsiveness, long-term thermal stability, and clean workstation aesthetics."
      },
      {
        "icon": "users",
        "title": "Dedicated Local Brand Stewardship",
        "description": "Backed by both Team S product specialists and Corsair principal representatives supporting Bangladesh''s gaming community."
      }
    ]'::jsonb,
    'corsair',
    'https://www.corsair.com/',
    '{
      "facebook": "https://www.facebook.com/corsairteambd"
    }'::jsonb,
    1,
    'published'
  ),
  (
    'bluetti',
    'BLUETTI Bangladesh',
    'Reliable portable power stations and clean backup energy solutions.',
    'Portable Energy Storage',
    'Team BLUETTI at Smart Technologies (BD) Ltd. delivers localized go-to-market execution, technical sizing enablement, and dependable backup-power solutions across Bangladesh.',
    'Bringing quiet, zero-emission LiFePO4 backup energy and practical digital sizing workflows tailored to Bangladesh households and businesses.',
    '[
      {
        "title": "Portfolio & Channel Development",
        "description": "Expanding B2B and B2C availability of portable power stations tailored to local backup power needs."
      },
      {
        "title": "Technical Enablement & Digital Tools",
        "description": "Helping customers choose the right power station through localized sizing tools and technical guidance."
      },
      {
        "title": "Customer Experience & After-Sales",
        "description": "Streamlining installation registration, service workflows, and localized digital engagement."
      }
    ]'::jsonb,
    '[
      {
        "icon": "zap",
        "title": "Clean, Silent Uninterrupted Backup",
        "description": "Instantaneous, fume-free power backup engineered for home offices, routers, workstations, and essential household loads."
      },
      {
        "icon": "shield",
        "title": "Long-Life LiFePO4 Safety",
        "description": "Built on durable lithium iron phosphate battery chemistry with intelligent battery management and fast recharging."
      },
      {
        "icon": "compass",
        "title": "Localized Sizing & Advisory",
        "description": "Supported by Team S''s BLUETTI BD Load Calculator so families and businesses pick the exact capacity they need."
      },
      {
        "icon": "headphones",
        "title": "Authorized Local After-Sales Support",
        "description": "Backed by Smart Technologies (BD) Ltd. with structured customer guidance and local warranty confidence."
      }
    ]'::jsonb,
    'bluetti',
    'https://www.bluettipower.com/',
    '{
      "facebook": "https://www.facebook.com/profile.php?id=61597051870519",
      "instagram": "https://www.instagram.com/bluettibd"
    }'::jsonb,
    2,
    'published'
  ),
  (
    'hiksemi',
    'Hiksemi Bangladesh',
    'High-speed storage, NVMe SSDs, and memory engineering built for modern computing.',
    'Storage & Memory Solutions',
    'Team Hiksemi at Smart Technologies (BD) Ltd. manages channel expansion, product positioning, and market growth for Hiksemi''s solid-state storage and memory portfolio in Bangladesh.',
    'Delivering reliable, high-throughput SSDs, DRAM, and portable storage backed by global semiconductor expertise and local authorized distribution.',
    '[
      {
        "title": "Nationwide Channel Readiness",
        "description": "Ensuring consistent stock availability across authorized IT retailers, system integrators, and e-commerce partners."
      },
      {
        "title": "Performance-Per-Value Positioning",
        "description": "Bringing high-speed PCIe Gen4/Gen5 storage and RGB memory within reach of mainstream and enthusiast PC builders."
      },
      {
        "title": "Partner & Retail Enablement",
        "description": "Equipping dealers with clear product positioning, technical specifications, and dependable after-sales backing."
      }
    ]'::jsonb,
    '[
      {
        "icon": "cpu",
        "title": "Next-Gen Storage Velocity",
        "description": "High-speed NVMe SSD and DDR memory architectures built for rapid boot times, gaming loads, and content creation."
      },
      {
        "icon": "shield",
        "title": "Rigorous Quality Engineering",
        "description": "Backed by Hikvision-ecosystem manufacturing discipline, multi-stage reliability testing, and dependable endurance."
      },
      {
        "icon": "layers",
        "title": "Complete Storage Ecosystem",
        "description": "Spanning consumer and enthusiast SSDs, desktop/laptop memory, flash media, and portable storage solutions."
      },
      {
        "icon": "award",
        "title": "Authorized Bangladesh Warranty",
        "description": "Officially distributed by Smart Technologies (BD) Ltd. with dedicated local product management and channel support."
      }
    ]'::jsonb,
    'hiksemi',
    'https://www.hiksemitech.com/',
    '{}'::jsonb,
    3,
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
  social_links    = excluded.social_links,
  sort_order      = excluded.sort_order,
  status          = excluded.status;

-- ----------------------------------------------------------------------------
-- 2. TEAM S UPDATES (Sabbir leads all 3; Hasin & Rohan on Corsair + Hiksemi)
-- ----------------------------------------------------------------------------

update public.team_members
set
  affiliation = 'team_s',
  short_intro = 'Overall division strategy, brand partnerships, commercial targets, and cross-brand growth across Corsair, BLUETTI, and Hiksemi in Bangladesh.',
  responsibilities = array[
    'Overall leadership of Team S across Corsair, BLUETTI, and Hiksemi',
    'Division strategy and international brand partnerships',
    'Commercial direction and cross-brand market growth'
  ]
where slug = 'sabbir-karim';

update public.team_members
set affiliation = 'team_s'
where slug in (
  'mainul-hasan-tuhin',
  'mahamudul-hasan-rohan',
  'hasin-saleh',
  'naim-shahriar',
  'shoeb-mahmood'
);

-- Link Mainul Hasan Tuhin, Mahamudul Hasan Rohan, and Hasin Saleh to BOTH Corsair (primary) and Hiksemi
insert into public.team_member_brands (team_member_id, brand_id, is_primary)
select tm.id, b.id, false
from public.team_members tm
join public.brands b on b.slug = 'hiksemi'
where tm.slug in ('mainul-hasan-tuhin', 'hasin-saleh', 'mahamudul-hasan-rohan')
on conflict (team_member_id, brand_id) do nothing;

-- Add Syed Mahbubuz Zaman (Team BLUETTI — Senior Executive, reporting to Sabbir Karim)
insert into public.team_members (
  slug, full_name, designation, affiliation, brand_id, manager_id,
  short_intro, responsibilities, sort_order, status
)
values (
  'syed-mahbubuz-zaman',
  'Syed Mahbubuz Zaman',
  'Senior Executive',
  'team_s',
  (select id from public.brands where slug = 'bluetti'),
  (select id from public.team_members where slug = 'sabbir-karim'),
  'Senior Executive in Team BLUETTI at Smart Technologies (BD) Ltd. Detailed profile information will be updated shortly.',
  array[]::text[],
  7,
  'published'
)
on conflict (slug) do update set
  full_name   = excluded.full_name,
  designation = excluded.designation,
  affiliation = excluded.affiliation,
  brand_id    = excluded.brand_id,
  manager_id  = excluded.manager_id,
  sort_order  = excluded.sort_order,
  status      = excluded.status;

insert into public.team_member_brands (team_member_id, brand_id, is_primary)
select tm.id, b.id, true
from public.team_members tm
join public.brands b on b.slug = 'bluetti'
where tm.slug = 'syed-mahbubuz-zaman'
on conflict (team_member_id, brand_id) do update set is_primary = true;

-- ----------------------------------------------------------------------------
-- 3. PRINCIPAL REPRESENTATIVES (Corsair Principal: Faysal Khan #1, Munna #2)
--    BLUETTI & Hiksemi Principals intentionally remain empty for now.
-- ----------------------------------------------------------------------------

-- 3.1 Add Faysal Khan (Corsair Principal — Marketing Incharge, sort_order = 1)
insert into public.team_members (
  slug, full_name, designation, role_label, affiliation, brand_id, manager_id,
  short_intro, responsibilities, sort_order, status
)
values (
  'faysal-khan',
  'Faysal Khan',
  'Marketing Incharge',
  'Principal Representative',
  'principal',
  (select id from public.brands where slug = 'corsair'),
  null,
  'Marketing Incharge representing Corsair Principal operations in Bangladesh, coordinating brand campaigns and market presence.',
  array[
    'Corsair brand marketing strategy and campaign coordination in Bangladesh',
    'Principal-side alignment with authorized distribution and retail partners',
    'Community engagement and brand visibility initiatives'
  ],
  1,
  'published'
)
on conflict (slug) do update set
  full_name        = excluded.full_name,
  designation      = excluded.designation,
  role_label       = excluded.role_label,
  affiliation      = excluded.affiliation,
  brand_id         = excluded.brand_id,
  manager_id       = excluded.manager_id,
  short_intro      = excluded.short_intro,
  responsibilities = excluded.responsibilities,
  sort_order       = excluded.sort_order,
  status           = excluded.status;

-- 3.2 Move Abdur Rahman Munna to Corsair Principal (Senior Executive, sort_order = 2)
update public.team_members
set
  designation = 'Senior Executive',
  role_label  = 'Principal Representative',
  affiliation = 'principal',
  brand_id    = (select id from public.brands where slug = 'corsair'),
  manager_id  = null,
  short_intro = 'Senior Executive representing Corsair Principal operations in Bangladesh, supporting brand execution and partner coordination.',
  sort_order  = 2,
  status      = 'published'
where slug = 'abdur-rahman-munna';

-- Reset Munna's and Faysal's team_member_brands cleanly to Corsair only
delete from public.team_member_brands
where team_member_id in (
  select id from public.team_members where slug in ('faysal-khan', 'abdur-rahman-munna')
);

insert into public.team_member_brands (team_member_id, brand_id, is_primary)
select tm.id, b.id, true
from public.team_members tm
join public.brands b on b.slug = 'corsair'
where tm.slug in ('faysal-khan', 'abdur-rahman-munna')
on conflict (team_member_id, brand_id) do update set is_primary = true;

-- ----------------------------------------------------------------------------
-- 4. SITE SETTINGS: Update Hero, Intro, Footer & Corrected Official Links
-- ----------------------------------------------------------------------------

insert into public.site_settings (key, value, is_public)
values
  (
    'hero',
    '{
      "eyebrow": "Smart Technologies (BD) Ltd.",
      "headline": "Team S — Driving Corsair, BLUETTI & Hiksemi in Bangladesh",
      "subheadline": "End-to-end product management, market expansion, dealer enablement, and brand growth across high-performance PC hardware, portable energy storage, and next-gen memory & storage.",
      "primary_cta_label": "Meet Team S",
      "primary_cta_to": "/team",
      "secondary_cta_label": "Explore Brand Portfolios",
      "secondary_cta_to": "/brands/corsair"
    }'::jsonb,
    true
  ),
  (
    'intro',
    '{
      "eyebrow": "About Team S",
      "heading": "Dedicated Product Management for Three Global Technology Brands",
      "body": "Operating within Smart Technologies (BD) Ltd., Team S manages the Bangladesh portfolios of Corsair, BLUETTI, and Hiksemi—combining commercial strategy, channel enablement, technical product support, and localized marketing execution."
    }'::jsonb,
    true
  ),
  (
    'footer',
    '{
      "company_name": "Smart Technologies (BD) Ltd.",
      "location": "Dhaka, Bangladesh",
      "distributor_statement": "Authorized Distributor of Corsair, BLUETTI & Hiksemi in Bangladesh",
      "copyright_holder": "Team S — Smart Technologies (BD) Ltd."
    }'::jsonb,
    true
  ),
  (
    'contact',
    '{
      "company_name": "Smart Technologies (BD) Ltd.",
      "division": "Team S (Corsair, BLUETTI & Hiksemi Division)",
      "location": "Dhaka, Bangladesh",
      "email": "",
      "phone": "",
      "office_address": "",
      "business_note": "For official partnership, dealer, or brand inquiries regarding Corsair, BLUETTI, and Hiksemi in Bangladesh, please reach out through our official channels.",
      "official_links": [
        { "label": "Corsair Bangladesh (Facebook)", "url": "https://www.facebook.com/corsairteambd", "brand": "corsair" },
        { "label": "BLUETTI Bangladesh (Facebook)", "url": "https://www.facebook.com/profile.php?id=61597051870519", "brand": "bluetti" },
        { "label": "BLUETTI Bangladesh (Instagram)", "url": "https://www.instagram.com/bluettibd", "brand": "bluetti" },
        { "label": "BLUETTI BD Load Calculator", "url": "https://bluetti-bd-load-calculator.netlify.app/", "brand": "bluetti" },
        { "label": "Corsair Official Website", "url": "https://www.corsair.com/", "brand": "corsair" },
        { "label": "Hiksemi Official Website", "url": "https://www.hiksemitech.com/", "brand": "hiksemi" }
      ]
    }'::jsonb,
    true
  )
on conflict (key) do update set
  value     = excluded.value,
  is_public = excluded.is_public;

commit;
