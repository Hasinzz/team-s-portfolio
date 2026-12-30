-- ============================================================================
-- Team S — Official Team Portfolio & Content Portal
-- Stage 4: Initial Verified Seed Data
--
-- How to run:
--   Supabase Dashboard -> SQL Editor -> New query -> paste this file -> Run.
--   Requires 0001_schema.sql, 0002_security.sql, and 0003_storage.sql first.
--
-- Notes:
--   - Uses verified & management-confirmed information only.
--   - No fabricated commercial figures, dealer counts, bios, or education.
--   - Achievements table is intentionally left empty.
--   - Items requiring management confirmation (survey, 1000FiX QR workflow,
--     proposed vision pillars) are seeded as `draft`.
--   - Safe to re-run (uses ON CONFLICT upserts).
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. BRANDS (Corsair & BLUETTI)
-- ----------------------------------------------------------------------------

insert into public.brands (
  slug, name, tagline, category_label, introduction, focus_statement,
  key_pillars, theme, website_url, social_links, sort_order, status
)
values
  (
    'corsair',
    'Corsair Bangladesh',
    'High-performance PC hardware, gaming peripherals, and enthusiast build ecosystems.',
    'PC Hardware & Peripherals',
    'Team Corsair at Smart Technologies (BD) Ltd. drives product availability, channel enablement, and brand advocacy for Corsair across Bangladesh.',
    'High-performance PC hardware, gaming peripherals, and enthusiast build ecosystems across Bangladesh.',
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
    'corsair',
    'https://www.corsair.com/',
    '{}'::jsonb,
    1,
    'published'
  ),
  (
    'bluetti',
    'BLUETTI Bangladesh',
    'Reliable portable power stations and clean backup energy solutions.',
    'Portable Energy Storage',
    'Team BLUETTI at Smart Technologies (BD) Ltd. delivers localized go-to-market execution, technical enablement, and customer-centric portable energy solutions across Bangladesh.',
    'Portable power stations, home backup energy storage, and localized sizing and service workflows for Bangladesh.',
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
    'bluetti',
    'https://www.bluettipower.com/',
    '{
      "facebook": "https://www.facebook.com/bluettibd",
      "instagram": "https://www.instagram.com/bluettibd"
    }'::jsonb,
    2,
    'published'
  )
on conflict (slug) do update set
  name            = excluded.name,
  tagline         = excluded.tagline,
  category_label  = excluded.category_label,
  introduction    = excluded.introduction,
  focus_statement = excluded.focus_statement,
  key_pillars     = excluded.key_pillars,
  theme           = excluded.theme,
  website_url     = excluded.website_url,
  social_links    = excluded.social_links,
  sort_order      = excluded.sort_order,
  status          = excluded.status;

-- ----------------------------------------------------------------------------
-- 2. TEAM MEMBERS (All 7 individuals + reporting hierarchy via manager_id)
-- ----------------------------------------------------------------------------

-- 2.1 Team Lead: Sabbir Karim (root of org chart; brand_id = NULL = cross-brand)
insert into public.team_members (
  slug, full_name, designation, role_label, brand_id, manager_id,
  short_intro, responsibilities, sort_order, status
)
values (
  'sabbir-karim',
  'Sabbir Karim',
  'Senior Manager — Product Management',
  'Team Lead',
  null,
  null,
  'Overall division strategy, brand partnerships, commercial targets, and cross-brand growth across Corsair and BLUETTI in Bangladesh.',
  array[
    'Overall leadership of Team S across Corsair and BLUETTI',
    'Division strategy and international brand partnerships',
    'Commercial direction and cross-brand market growth'
  ],
  1,
  'published'
)
on conflict (slug) do update set
  full_name        = excluded.full_name,
  designation      = excluded.designation,
  role_label       = excluded.role_label,
  brand_id         = excluded.brand_id,
  manager_id       = excluded.manager_id,
  short_intro      = excluded.short_intro,
  responsibilities = excluded.responsibilities,
  sort_order       = excluded.sort_order,
  status           = excluded.status;

-- 2.2 Team Corsair (3 members reporting to Sabbir Karim)
insert into public.team_members (
  slug, full_name, designation, brand_id, manager_id,
  short_intro, responsibilities, sort_order, status
)
select
  v.slug,
  v.full_name,
  v.designation,
  (select id from public.brands where slug = 'corsair'),
  (select id from public.team_members where slug = 'sabbir-karim'),
  v.short_intro,
  v.responsibilities,
  v.sort_order,
  'published'::public.content_status
from (
  values
    (
      'mainul-hasan-tuhin',
      'Mainul Hasan Tuhin',
      'Assistant Manager',
      'Product strategy, channel & dealer management, and PC component market expansion.',
      array[
        'Product strategy for Corsair in Bangladesh',
        'Channel and dealer management',
        'PC component market expansion'
      ],
      2
    ),
    (
      'mahamudul-hasan-rohan',
      'Mahamudul Hasan Rohan',
      'Assistant Manager',
      'Campaign execution, retail enablement, inventory planning, and partner relations.',
      array[
        'Campaign execution and retail enablement',
        'Inventory planning',
        'Partner relations'
      ],
      3
    ),
    (
      'hasin-saleh',
      'Hasin Saleh',
      'Senior Executive',
      'Operational execution, e-commerce placement, marketing coordination, and sales support.',
      array[
        'Operational execution and sales support',
        'E-commerce placement',
        'Marketing coordination'
      ],
      4
    )
) as v(slug, full_name, designation, short_intro, responsibilities, sort_order)
on conflict (slug) do update set
  full_name        = excluded.full_name,
  designation      = excluded.designation,
  brand_id         = excluded.brand_id,
  manager_id       = excluded.manager_id,
  short_intro      = excluded.short_intro,
  responsibilities = excluded.responsibilities,
  sort_order       = excluded.sort_order,
  status           = excluded.status;

-- 2.3 Team BLUETTI (3 members reporting to Sabbir Karim)
insert into public.team_members (
  slug, full_name, designation, brand_id, manager_id,
  short_intro, responsibilities, sort_order, status
)
select
  v.slug,
  v.full_name,
  v.designation,
  (select id from public.brands where slug = 'bluetti'),
  (select id from public.team_members where slug = 'sabbir-karim'),
  v.short_intro,
  v.responsibilities,
  v.sort_order,
  'published'::public.content_status
from (
  values
    (
      'naim-shahriar',
      'Naim Shahriar',
      'Assistant Manager',
      'Portable power station portfolio strategy, B2B/B2C channel development, and pricing.',
      array[
        'Portable power station portfolio strategy',
        'B2B and B2C channel development',
        'Commercial pricing'
      ],
      5
    ),
    (
      'shoeb-mahmood',
      'Shoeb Mahmood',
      'Senior Executive',
      'Product marketing, technical enablement, digital tools, and customer experience workflows.',
      array[
        'Product marketing and technical enablement',
        'Digital tools development and coordination',
        'Customer experience workflows'
      ],
      6
    ),
    (
      'abdur-rahman-munna',
      'Abdur Rahman Munna',
      'Senior Executive',
      'Senior Executive in Team BLUETTI at Smart Technologies (BD) Ltd. Detailed profile information will be updated shortly.',
      array[]::text[],
      7
    )
) as v(slug, full_name, designation, short_intro, responsibilities, sort_order)
on conflict (slug) do update set
  full_name        = excluded.full_name,
  designation      = excluded.designation,
  brand_id         = excluded.brand_id,
  manager_id       = excluded.manager_id,
  short_intro      = excluded.short_intro,
  responsibilities = excluded.responsibilities,
  sort_order       = excluded.sort_order,
  status           = excluded.status;

-- ----------------------------------------------------------------------------
-- 3. PRODUCTS (Corsair official 4 categories + BLUETTI reference lineup)
-- ----------------------------------------------------------------------------

-- 3.1 Corsair Product Lineup (PSU, Keyboards, Mice, Headsets)
insert into public.products (
  brand_id, slug, name, category, key_specs, description, product_url, is_highlight, sort_order, status
)
select
  (select id from public.brands where slug = 'corsair'),
  v.slug, v.name, v.category, v.key_specs, v.description, v.product_url, v.is_highlight, v.sort_order, 'published'::public.content_status
from (
  values
    -- Power Supplies (PSU)
    (
      'corsair-rme-series',
      'RMe Series PSU',
      'Power Supply (PSU)',
      'Fully Modular · ATX 3.1 / PCIe 5.1 · Gold Efficiency · Zero RPM Fan',
      'Compact, quiet, fully modular ATX power supplies with native 12V-2x6 GPU cable support for modern PC builds.',
      'https://www.corsair.com/us/en/c/psu',
      true,
      1
    ),
    (
      'corsair-rmx-shift-series',
      'RMx & RMx SHIFT Series PSU',
      'Power Supply (PSU)',
      'Fully Modular · Side-Mounted or Rear Connectors · Gold Efficiency',
      'Enthusiast-grade power supplies combining quiet acoustics and high reliability, with RMx SHIFT offering side-mounted cable access.',
      'https://www.corsair.com/us/en/c/psu',
      true,
      2
    ),
    (
      'corsair-hxi-series',
      'HXi & HXi SHIFT Series PSU',
      'Power Supply (PSU)',
      'Fully Modular · Platinum Efficiency · 1000W–1500W · iCUE Monitoring',
      'Flagship high-wattage digital power supplies engineered for workstations and enthusiast systems with real-time iCUE monitoring.',
      'https://www.corsair.com/us/en/c/psu',
      false,
      3
    ),
    (
      'corsair-sf-series',
      'SF Series SFX PSU',
      'Power Supply (PSU)',
      'SFX / SF-L Form Factor · Fully Modular · Gold / Platinum Efficiency',
      'High-wattage small form factor power supplies built for compact Mini-ITX systems without compromising power delivery.',
      'https://www.corsair.com/us/en/c/psu',
      false,
      4
    ),
    -- Keyboards
    (
      'corsair-k100-series',
      'K100 Series (K100 RGB / K100 Air)',
      'Keyboard',
      'Full-Size Flagship · Optical-Mechanical or Ultra-Low-Profile · iCUE Control Wheel',
      'Flagship mechanical and ultra-slim wireless keyboards offering macro controls, aluminum construction, and high-speed polling.',
      'https://www.corsair.com/us/en/c/keyboards',
      true,
      5
    ),
    (
      'corsair-k70-series',
      'K70 Series (K70 Max / Pro / Core)',
      'Keyboard',
      'Full-Size & TKL · Aluminum Frame · Magnetic Hall-Effect or Mechanical Switches',
      'Corsair''s signature performance keyboard lineup spanning adjustable magnetic switches (Rapid Trigger) to sound-dampened mechanical builds.',
      'https://www.corsair.com/us/en/c/keyboards',
      true,
      6
    ),
    (
      'corsair-k65-series',
      'K65 Series (K65 Plus Wireless / Mini)',
      'Keyboard',
      '75% / 65% / 60% Compact · Hot-Swappable · Multi-Device Wireless',
      'Space-saving compact keyboards combining enthusiast acoustics, hot-swappable switches, and flexible wireless connectivity.',
      'https://www.corsair.com/us/en/c/keyboards',
      false,
      7
    ),
    -- Mice
    (
      'corsair-m75-wireless',
      'M75 Series (M75 Wireless / M75 Air)',
      'Mouse',
      'Symmetrical Lightweight · 26,000 DPI Marksman Sensor · Slipstream Wireless & Bluetooth',
      'Precision lightweight wireless gaming mice designed for fast, accurate tracking in competitive play.',
      'https://www.corsair.com/us/en/c/gaming-mouse',
      true,
      8
    ),
    (
      'corsair-sabre-nightsabre',
      'SABRE & NIGHTSABRE Series',
      'Mouse',
      'Ergonomic Shape · High-Precision Optical Sensor · Quickstrike Buttons',
      'Ergonomic performance mice built for comfortable all-day grip and responsive click actuation across genres.',
      'https://www.corsair.com/us/en/c/gaming-mouse',
      false,
      9
    ),
    (
      'corsair-darkstar-wireless',
      'DARKSTAR Wireless',
      'Mouse',
      '15 Programmable Buttons · 26,000 DPI Sensor · Slipstream Wireless & Bluetooth',
      'Multi-genre wireless mouse featuring a 6-button thumb cluster and tilt-scroll wheel for productivity and macro-heavy workflows.',
      'https://www.corsair.com/us/en/c/gaming-mouse',
      false,
      10
    ),
    -- Headsets / Headphones
    (
      'corsair-virtuoso-max',
      'VIRTUOSO Series (VIRTUOSO MAX Wireless)',
      'Headset',
      'Machined Aluminum · Slipstream Wireless + Bluetooth · Dolby Atmos · Broadcast Mic',
      'Flagship wireless headsets crafted for high-fidelity audio, multi-platform flexibility, and studio-grade voice clarity.',
      'https://www.corsair.com/us/en/c/gaming-headsets',
      true,
      11
    ),
    (
      'corsair-hs80-max',
      'HS80 Series (HS80 RGB / HS80 MAX Wireless)',
      'Headset',
      'Floating Headband · 50mm Drivers · Dolby Atmos (PC) · 2.4GHz & Bluetooth',
      'Performance headsets built for long-session comfort, clear spatial cues, and reliable low-latency wireless audio.',
      'https://www.corsair.com/us/en/c/gaming-headsets',
      true,
      12
    ),
    (
      'corsair-hs55-series',
      'HS55 Series (Stereo / Surround / Wireless)',
      'Headset',
      'Lightweight Frame · Memory Foam Earcups · Flip-to-Mute Mic',
      'Accessible everyday headsets available in wired and wireless options with plug-and-play versatility.',
      'https://www.corsair.com/us/en/c/gaming-headsets',
      false,
      13
    )
) as v(slug, name, category, key_specs, description, product_url, is_highlight, sort_order)
on conflict (slug) do update set
  name         = excluded.name,
  category     = excluded.category,
  key_specs    = excluded.key_specs,
  description  = excluded.description,
  product_url  = excluded.product_url,
  is_highlight = excluded.is_highlight,
  sort_order   = excluded.sort_order,
  status       = excluded.status;

-- 3.2 BLUETTI Core Product Lineup (from Team S reference HTML)
insert into public.products (
  brand_id, slug, name, category, key_specs, description, product_url, is_highlight, sort_order, status
)
select
  (select id from public.brands where slug = 'bluetti'),
  v.slug, v.name, v.category, v.key_specs, v.description, v.product_url, v.is_highlight, v.sort_order, 'published'::public.content_status
from (
  values
    (
      'bluetti-elite-10',
      'BLUETTI Elite 10',
      'Portable Power Station',
      '200W Output · 128Wh Capacity',
      'Ultra-compact portable power station suited for personal electronics, routers, and light backup needs.',
      'https://www.bluettipower.com/',
      false,
      1
    ),
    (
      'bluetti-ac50p',
      'BLUETTI AC50P',
      'Portable Power Station',
      '700W Output · 504Wh Capacity',
      'Compact portable power station designed for laptops, Wi-Fi setups, fans, and everyday home backup.',
      'https://www.bluettipower.com/',
      true,
      2
    ),
    (
      'bluetti-ac180p',
      'BLUETTI AC180P',
      'Portable Power Station',
      '1,800W Output · 1,440Wh Capacity',
      'High-capacity portable power station capable of running essential household appliances during extended outages.',
      'https://www.bluettipower.com/',
      true,
      3
    ),
    (
      'bluetti-ac200pl',
      'BLUETTI AC200PL',
      'Portable Power Station',
      '2,400W Output · 2,304Wh Capacity',
      'Heavy-duty expandable portable power station built for demanding residential and professional backup loads.',
      'https://www.bluettipower.com/',
      true,
      4
    ),
    (
      'bluetti-home-star-3',
      'BLUETTI Home Star 3',
      'Home Energy Storage',
      '2,000W Output · 3,014.4Wh Capacity',
      'High-capacity home energy storage system built for sustained household backup reliability.',
      'https://www.bluettipower.com/',
      true,
      5
    )
) as v(slug, name, category, key_specs, description, product_url, is_highlight, sort_order)
on conflict (slug) do update set
  name         = excluded.name,
  category     = excluded.category,
  key_specs    = excluded.key_specs,
  description  = excluded.description,
  product_url  = excluded.product_url,
  is_highlight = excluded.is_highlight,
  sort_order   = excluded.sort_order,
  status       = excluded.status;

-- ----------------------------------------------------------------------------
-- 4. INITIATIVES & PROJECTS
-- ----------------------------------------------------------------------------

insert into public.projects (
  slug, title, summary, description, brand_id, project_type, progress,
  external_url, partner_name, is_featured, sort_order, status
)
select
  v.slug,
  v.title,
  v.summary,
  v.description,
  (select id from public.brands where slug = 'bluetti'),
  v.project_type::public.project_type,
  v.progress::public.project_progress,
  v.external_url,
  v.partner_name,
  v.is_featured,
  v.sort_order,
  v.status::public.content_status
from (
  values
    (
      'bluetti-bd-load-calculator',
      'BLUETTI BD Load Calculator',
      'Interactive appliance sizing tool matching Bangladesh household loads to the right BLUETTI power station.',
      'A localized web tool built to help Bangladesh consumers and dealers calculate appliance wattage and runtime requirements and identify the right BLUETTI power station for their backup power needs.',
      'digital_tool',
      'ongoing',
      'https://bluetti-bd-load-calculator.netlify.app/',
      null,
      true,
      1,
      'published'
    ),
    (
      'bluetti-load-shedding-survey',
      'Localized Load-Shedding Market Survey & Sizing Engine',
      'Bilingual demand insights driving smarter backup-power recommendations.',
      'A bilingual market research initiative designed to understand real household load-shedding patterns in Bangladesh and improve product sizing recommendations. (Pending management confirmation before public publication.)',
      'initiative',
      'in_progress',
      null,
      null,
      true,
      2,
      'draft'
    ),
    (
      'bluetti-qr-installation-registration',
      'Automated QR Installation Registration',
      'Co-branded customer service and installation registration workflow with 1000FiX Service Ltd.',
      'A streamlined QR-based installation registration workflow developed in coordination with 1000FiX Service Ltd. to simplify customer onboarding and after-sales tracking. (Pending management confirmation for public partner mention.)',
      'initiative',
      'in_progress',
      null,
      '1000FiX Service Ltd.',
      true,
      3,
      'draft'
    )
) as v(slug, title, summary, description, project_type, progress, external_url, partner_name, is_featured, sort_order, status)
on conflict (slug) do update set
  title        = excluded.title,
  summary      = excluded.summary,
  description  = excluded.description,
  project_type = excluded.project_type,
  progress     = excluded.progress,
  external_url = excluded.external_url,
  partner_name = excluded.partner_name,
  is_featured  = excluded.is_featured,
  sort_order   = excluded.sort_order,
  status       = excluded.status;

-- Record pending management approvals for the 2 draft BLUETTI initiatives
insert into public.management_approvals (
  entity_table, entity_id, approval_required, approval_status, internal_remarks
)
select
  'projects',
  p.id::text,
  true,
  'pending'::public.approval_status,
  case
    when p.slug = 'bluetti-qr-installation-registration'
      then 'Confirm approval from Sabbir Karim before publicly naming 1000FiX Service Ltd.'
    else 'Confirm scope and public wording with Sabbir Karim before publishing.'
  end
from public.projects p
where p.slug in ('bluetti-load-shedding-survey', 'bluetti-qr-installation-registration')
on conflict (entity_table, entity_id) do nothing;

-- ----------------------------------------------------------------------------
-- 5. ACHIEVEMENTS (Intentionally empty per requirement)
-- ----------------------------------------------------------------------------
-- No rows seeded. Super Admins can add verified achievements from /admin/achievements.

-- ----------------------------------------------------------------------------
-- 6. FUTURE VISION (4 proposed strategic pillars — seeded as draft)
-- ----------------------------------------------------------------------------

insert into public.vision_items (
  title, description, pillar, brand_id, target_period, progress, sort_order, status
)
select v.title, v.description, v.pillar::public.vision_pillar, null, v.target_period, 'proposed'::public.vision_progress, v.sort_order, 'draft'::public.content_status
from (
  values
    (
      'Structured Channel & Market Expansion',
      'Proposed direction: broaden authorized dealer coverage and retail visibility for both Corsair and BLUETTI across key metropolitan and regional markets in Bangladesh.',
      'market_expansion',
      'Ongoing',
      1
    ),
    (
      'Elevated Customer & After-Sales Experience',
      'Proposed direction: standardize pre-purchase guidance, installation onboarding, and responsive warranty support workflows across both brand ecosystems.',
      'customer_experience',
      'Ongoing',
      2
    ),
    (
      'Digital Tools & Operational Enablement',
      'Proposed direction: build practical digital utilities—such as sizing calculators and registration tools—that simplify decisions for customers and channel partners.',
      'digital_transformation',
      'Ongoing',
      3
    ),
    (
      'Brand Awareness & Community Development',
      'Proposed direction: strengthen local engagement with PC enthusiasts, creators, and clean-energy adopters through consistent education and localized campaigns.',
      'brand_community',
      'Ongoing',
      4
    )
) as v(title, description, pillar, target_period, sort_order)
where not exists (
  select 1 from public.vision_items vi where vi.title = v.title
);

-- ----------------------------------------------------------------------------
-- 7. SITE SETTINGS (Homepage hero, intro, footer, contact)
-- ----------------------------------------------------------------------------

insert into public.site_settings (key, value, is_public)
values
  (
    'hero',
    '{
      "eyebrow": "Smart Technologies (BD) Ltd.",
      "headline": "Team S — Driving Corsair & BLUETTI in Bangladesh",
      "subheadline": "End-to-end product management, market expansion, dealer enablement, and brand growth across high-performance PC hardware and portable energy storage.",
      "primary_cta_label": "Meet Team S",
      "primary_cta_to": "/team",
      "secondary_cta_label": "Explore Portfolios",
      "secondary_cta_to": "/brands/corsair"
    }'::jsonb,
    true
  ),
  (
    'intro',
    '{
      "eyebrow": "About Team S",
      "heading": "Dedicated Product Management for Two Global Technology Brands",
      "body": "Operating within Smart Technologies (BD) Ltd., Team S manages the Bangladesh portfolios of Corsair and BLUETTI—combining commercial strategy, channel enablement, technical product support, and localized marketing execution."
    }'::jsonb,
    true
  ),
  (
    'footer',
    '{
      "company_name": "Smart Technologies (BD) Ltd.",
      "location": "Dhaka, Bangladesh",
      "distributor_statement": "Authorized Distributor of Corsair & BLUETTI in Bangladesh",
      "copyright_holder": "Team S — Smart Technologies (BD) Ltd."
    }'::jsonb,
    true
  ),
  (
    'contact',
    '{
      "company_name": "Smart Technologies (BD) Ltd.",
      "division": "Team S (Corsair & BLUETTI Division)",
      "location": "Dhaka, Bangladesh",
      "email": "",
      "phone": "",
      "office_address": "",
      "business_note": "For official partnership, dealer, or brand inquiries regarding Corsair and BLUETTI in Bangladesh, please reach out through our official channels.",
      "official_links": [
        { "label": "BLUETTI Bangladesh (Facebook)", "url": "https://www.facebook.com/bluettibd", "brand": "bluetti" },
        { "label": "BLUETTI Bangladesh (Instagram)", "url": "https://www.instagram.com/bluettibd", "brand": "bluetti" },
        { "label": "BLUETTI BD Load Calculator", "url": "https://bluetti-bd-load-calculator.netlify.app/", "brand": "bluetti" },
        { "label": "Corsair Official Website", "url": "https://www.corsair.com/", "brand": "corsair" }
      ]
    }'::jsonb,
    true
  )
on conflict (key) do update set
  value     = excluded.value,
  is_public = excluded.is_public;

commit;
