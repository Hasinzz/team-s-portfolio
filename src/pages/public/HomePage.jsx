import { useState } from 'react'
import { Link } from 'react-router'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  Compass,
  Handshake,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import useSiteSettings from '../../hooks/useSiteSettings'
import { getPublishedBrands } from '../../services/brandService'
import { getPublishedTeamMembers } from '../../services/teamService'
import { getPublishedProjects } from '../../services/projectService'
import { getPublishedAchievements } from '../../services/achievementService'
import { getPublishedVisionItems } from '../../services/visionService'
import { getPublicStats } from '../../services/statsService'
import { getPublicMediaUrl } from '../../lib/storage'
import { BRAND_FALLBACK_HERO, VISION_PILLAR_LABELS } from '../../lib/constants'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import SectionHeader from '../../components/ui/SectionHeader'
import Badge from '../../components/ui/Badge'
import RgbBorder, { RgbDivider } from '../../components/ui/RgbBorder'
import OrgChart from '../../components/public/OrgChart'
import MemberCard from '../../components/public/MemberCard'
import ProjectCard from '../../components/public/ProjectCard'
import AchievementCard from '../../components/public/AchievementCard'
import SpecularLogoOrbit from '../../components/public/SpecularLogoOrbit'

async function fetchHomeData() {
  const [stats, brands, allMembers, projects, achievements, visionItems] = await Promise.all([
    getPublicStats(),
    getPublishedBrands(),
    getPublishedTeamMembers(),
    getPublishedProjects({ featuredOnly: true }),
    getPublishedAchievements({ featuredOnly: true }),
    getPublishedVisionItems(),
  ])

  const teamMembers = allMembers.filter((m) => m.affiliation === 'team_s')
  const principals = allMembers.filter((m) => m.affiliation === 'principal')

  return { stats, brands, teamMembers, principals, projects, achievements, visionItems }
}

const PROPOSED_PILLARS = [
  {
    key: 'market_expansion',
    title: 'Market Expansion',
    description: 'Broadening authorized dealer reach and retail presence across Bangladesh.',
  },
  {
    key: 'customer_experience',
    title: 'Customer Experience',
    description: 'Delivering clear product guidance, onboarding, and dependable after-sales workflows.',
  },
  {
    key: 'digital_transformation',
    title: 'Digital Transformation',
    description: 'Building practical digital tools like sizing calculators and streamlined registrations.',
  },
  {
    key: 'brand_community',
    title: 'Brand Awareness & Community',
    description: 'Engaging PC enthusiasts, creators, and clean-energy users with localized education.',
  },
]

function renderHeadline(headline) {
  const text = headline || 'Team S — Driving Corsair, BLUETTI, Hiksemi & IDCOOLING in Bangladesh'
  const match = text.match(
    /(Corsair,\s*BLUETTI,\s*Hiksemi\s*&\s*IDCOOLING|Corsair,\s*BLUETTI\s*&\s*Hiksemi|Corsair\s*&\s*BLUETTI)/i,
  )
  if (!match) return text
  const [brandSpan] = match
  const idx = text.indexOf(brandSpan)
  return (
    <>
      {text.slice(0, idx)}
      <span className="text-dual-gradient">{brandSpan}</span>
      {text.slice(idx + brandSpan.length)}
    </>
  )
}

export default function HomePage() {
  useDocumentTitle('')
  const { settings } = useSiteSettings()
  const { data, loading, error, refetch } = useQuery(fetchHomeData, [])
  const [openStat, setOpenStat] = useState(null)

  const hero = settings.hero ?? {}
  const intro = settings.intro ?? {}
  const footer = settings.footer ?? {}

  const stats = data?.stats
  const brands = data?.brands ?? []
  const teamMembers = data?.teamMembers ?? []
  const principals = data?.principals ?? []
  const projects = data?.projects ?? []
  const achievements = data?.achievements ?? []
  const visionItems = data?.visionItems ?? []

  const teamLead = teamMembers.find((m) => !m.manager_id)
  const teamOthers = teamMembers.filter((m) => m.manager_id)

  const heroCounters = stats
    ? [
        {
          key: 'brands',
          value: stats.brands,
          label: 'Global Brands',
          tone: 'text-white',
          rgb: 'team',
          footerTo: '/brands/corsair',
          footerLabel: 'Explore brand pages',
          items: brands.map((b) => ({
            label: b.name.replace(' Bangladesh', ''),
            sub: b.category_label,
            to: `/brands/${b.slug}`,
            dot:
              b.theme === 'corsair'
                ? 'bg-corsair'
                : b.theme === 'hiksemi'
                  ? 'bg-hiksemi'
                  : b.theme === 'idcooling'
                    ? 'bg-idcooling'
                    : 'bg-bluetti',
          })),
        },
        {
          key: 'team',
          value: stats.teamMembers,
          label: 'Team S Specialists',
          tone: 'text-bluetti',
          rgb: 'bluetti',
          footerTo: '/team',
          footerLabel: 'Full Team S directory',
          items: teamMembers.map((m) => ({
            label: m.full_name,
            sub: m.designation,
            to: `/team/${m.slug}`,
            dot: !m.manager_id
              ? 'bg-white'
              : m.brand?.theme === 'corsair'
                ? 'bg-corsair'
                : m.brand?.theme === 'hiksemi'
                  ? 'bg-hiksemi'
                  : m.brand?.theme === 'idcooling'
                    ? 'bg-idcooling'
                    : 'bg-bluetti',
          })),
        },
        {
          key: 'principals',
          value: stats.principals,
          label: 'Principal Partners',
          tone: 'text-corsair',
          rgb: 'corsair',
          footerTo: '/principals',
          footerLabel: 'All Principal brands',
          items: principals.map((p) => ({
            label: p.full_name,
            sub: p.designation,
            to: `/team/${p.slug}`,
            dot:
              p.brand?.theme === 'corsair'
                ? 'bg-corsair'
                : p.brand?.theme === 'hiksemi'
                  ? 'bg-hiksemi'
                  : p.brand?.theme === 'idcooling'
                    ? 'bg-idcooling'
                    : 'bg-bluetti',
          })),
        },
        {
          key: 'initiatives',
          value: stats.achievements > 0 ? stats.achievements : stats.projects,
          label: stats.achievements > 0 ? 'Verified Achievements' : 'Active Initiatives',
          tone: 'text-hiksemi',
          rgb: 'hiksemi',
          footerTo: stats.achievements > 0 ? '/achievements' : '/initiatives',
          footerLabel: stats.achievements > 0 ? 'All achievements' : 'All initiatives',
          items:
            stats.achievements > 0
              ? achievements.map((a) => ({
                  label: a.title,
                  sub: a.brand?.name || 'Team-Wide',
                  to: '/achievements',
                  dot: 'bg-emerald-400',
                }))
              : projects.map((p) => ({
                  label: p.title,
                  sub: p.brand?.name || 'Team S',
                  to: `/initiatives/${p.slug}`,
                  dot: 'bg-bluetti',
                })),
        },
      ]
    : []

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-x-clip bg-obsidian text-white">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div className="glow-corsair pointer-events-none absolute -left-32 -top-32 h-[30rem] w-[30rem]" />
        <div className="glow-bluetti pointer-events-none absolute -right-32 top-8 h-[30rem] w-[30rem]" />
        <div className="glow-hiksemi pointer-events-none absolute -bottom-32 left-1/2 h-[26rem] w-[26rem] -translate-x-1/2" />
        <SpecularLogoOrbit mode="home" />

        <div className="container-page relative py-20 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-slate-200 sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-corsair" />
              <span className="h-2 w-2 rounded-full bg-bluetti" />
              <span className="h-2 w-2 rounded-full bg-hiksemi" />
              <span className="h-2 w-2 rounded-full bg-idcooling" />
              <span>{hero.eyebrow || 'Smart Technologies (BD) Ltd.'}</span>
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {renderHeadline(hero.headline)}
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {hero.subheadline ||
                'End-to-end product management, market expansion, dealer enablement, and brand growth across Corsair, BLUETTI, Hiksemi, and IDCOOLING in Bangladesh.'}
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <Link
                to={hero.primary_cta_to || '/team'}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 font-display text-sm font-bold text-obsidian shadow-lg shadow-white/10 transition-colors hover:bg-slate-200 sm:w-auto sm:text-base"
              >
                <span>{hero.primary_cta_label || 'Meet Team S'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={hero.secondary_cta_to || '/brands/corsair'}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-charcoal px-7 py-3.5 font-display text-sm font-semibold text-white transition-colors hover:border-bluetti/60 hover:bg-bluetti/10 sm:w-auto sm:text-base"
              >
                <span>{hero.secondary_cta_label || 'Explore Brand Portfolios'}</span>
              </Link>
            </div>

            {heroCounters.length > 0 && (
              <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
                {heroCounters.map((item) => {
                  const isOpen = openStat === item.key
                  return (
                    <div
                      key={item.key}
                      onMouseEnter={() => setOpenStat(item.key)}
                      onMouseLeave={() => setOpenStat((cur) => (cur === item.key ? null : cur))}
                      className={`group relative ${isOpen ? 'z-30' : 'z-10'}`}
                    >
                      <RgbBorder
                        variant={item.rgb}
                        mode="always"
                        rounded="rounded-2xl"
                        className="transition-transform duration-200 group-hover:-translate-y-0.5"
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenStat((cur) => (cur === item.key ? null : item.key))}
                          className="w-full cursor-pointer rounded-[14.5px] bg-charcoal/95 px-4 py-5 text-center transition-colors hover:bg-charcoal-soft/90"
                        >
                          <p className={`font-display text-3xl font-extrabold sm:text-4xl ${item.tone}`}>
                            {item.value}
                          </p>
                          <p className="mt-1 inline-flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                            <span>{item.label}</span>
                            <ChevronDown
                              className={`h-3 w-3 text-slate-400 transition-transform duration-200 ${
                                isOpen ? 'rotate-180 text-white' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </p>
                        </button>
                      </RgbBorder>

                      {/* Smooth slidable hover dropdown */}
                      <div
                        className={`absolute left-1/2 top-full w-60 -translate-x-1/2 pt-2.5 text-left transition-all duration-200 sm:w-64 ${
                          isOpen
                            ? 'pointer-events-auto translate-y-0 opacity-100'
                            : 'pointer-events-none -translate-y-2 opacity-0'
                        }`}
                      >
                        <RgbBorder variant={item.rgb} mode="always" rounded="rounded-2xl" className="shadow-2xl">
                          <div className="max-h-72 overflow-y-auto rounded-[14.5px] bg-obsidian/95 p-2 backdrop-blur-xl">
                            {item.items.length > 0 ? (
                              <ul className="space-y-0.5">
                                {item.items.map((entry) => (
                                  <li key={`${item.key}-${entry.label}`}>
                                    <Link
                                      to={entry.to}
                                      onClick={() => setOpenStat(null)}
                                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 transition-colors hover:bg-white/10"
                                    >
                                      <span className={`h-2 w-2 shrink-0 rounded-full ${entry.dot}`} />
                                      <span className="min-w-0 flex-1">
                                        <span className="block truncate text-xs font-semibold text-white">
                                          {entry.label}
                                        </span>
                                        {entry.sub && (
                                          <span className="block truncate text-[10px] text-slate-400">
                                            {entry.sub}
                                          </span>
                                        )}
                                      </span>
                                      <ArrowRight className="h-3 w-3 shrink-0 text-slate-500" />
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="px-3 py-2 text-xs text-slate-400">No items published yet.</p>
                            )}
                            <div className="mt-1 border-t border-white/10 pt-1">
                              <Link
                                to={item.footerTo}
                                onClick={() => setOpenStat(null)}
                                className="flex items-center justify-between rounded-xl px-3 py-1.5 text-[11px] font-semibold text-bluetti hover:bg-white/5"
                              >
                                <span>{item.footerLabel}</span>
                                <ArrowRight className="h-3 w-3" />
                              </Link>
                            </div>
                          </div>
                        </RgbBorder>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
        <RgbDivider variant="team" />
      </section>

      {/* 2. SHORT COMPANY / TEAM INTRODUCTION */}
      <section className="bg-section-tint py-16 sm:py-20 dark:bg-obsidian dark:bg-none">
        <div className="container-page grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-widest text-bluetti-ink dark:text-bluetti">
              {intro.eyebrow || 'About Team S'}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
              {intro.heading || 'Dedicated Product Management for Three Global Technology Brands'}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {intro.body ||
                'Operating within Smart Technologies (BD) Ltd., Team S manages the Bangladesh portfolios of Corsair, BLUETTI, and Hiksemi—combining commercial strategy, channel enablement, technical product support, and localized marketing execution.'}
            </p>
          </div>
          <div className="lg:col-span-5">
            <RgbBorder variant="team" mode="always" rounded="rounded-2xl" className="shadow-sm">
              <div className="rounded-[14.5px] bg-white/95 p-6 backdrop-blur-sm dark:bg-charcoal/95">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-obsidian text-corsair">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      {footer.distributor_statement ||
                        'Authorized Distributor of Corsair, BLUETTI & Hiksemi in Bangladesh'}
                    </p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {footer.company_name || 'Smart Technologies (BD) Ltd.'} ·{' '}
                      {footer.location || 'Dhaka, Bangladesh'}
                    </p>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2.5 border-t border-slate-200/80 pt-5 text-xs font-semibold dark:border-white/10">
                  <Link
                    to="/brands/corsair"
                    className="flex items-center justify-between rounded-xl bg-obsidian px-3 py-2.5 text-corsair transition-colors hover:bg-charcoal-soft dark:border dark:border-corsair/30"
                  >
                    <span>Corsair</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/brands/bluetti"
                    className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-bluetti-ink transition-colors hover:bg-sky-100 dark:border-bluetti/30 dark:bg-bluetti/15 dark:text-bluetti"
                  >
                    <span>BLUETTI</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/brands/hiksemi"
                    className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-hiksemi-ink transition-colors hover:bg-red-100 dark:border-hiksemi/35 dark:bg-hiksemi/15 dark:text-hiksemi"
                  >
                    <span>Hiksemi</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/brands/idcooling"
                    className="flex items-center justify-between rounded-xl border border-orange-200 bg-orange-50 px-3 py-2.5 text-idcooling-ink transition-colors hover:bg-orange-100 dark:border-idcooling/35 dark:bg-idcooling/15 dark:text-idcooling"
                  >
                    <span>IDCOOLING</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </RgbBorder>
          </div>
        </div>
      </section>

      <RgbDivider variant="team" />

      {error && (
        <div className="container-page pt-10">
          <ErrorBanner message={error} onRetry={refetch} />
        </div>
      )}

      {loading ? (
        <Spinner label="Loading Team S portfolio…" className="py-24" />
      ) : (
        <>
          {/* 3. CORSAIR, BLUETTI & HIKSEMI BRAND ECOSYSTEMS */}
          {brands.length > 0 && (
            <section className="bg-section-soft py-16 sm:py-24 dark:bg-charcoal/40 dark:bg-none">
              <div className="container-page">
                <SectionHeader
                  eyebrow="Brand Portfolios"
                  title="Flagship Technology Ecosystems"
                  description="Dedicated brand stewardship driving authorized channel coverage, technical enablement, and community growth across Bangladesh."
                />

                <div className="mt-10 grid gap-7 md:grid-cols-2 xl:grid-cols-4">
                  {brands.map((brand) => {
                    const theme = brand.theme || 'team'
                    const isCorsair = theme === 'corsair'
                    const isHiksemi = theme === 'hiksemi'
                    const isIdcooling = theme === 'idcooling'
                    const isDarkCard = isCorsair || isHiksemi || isIdcooling
                    const pillars = Array.isArray(brand.key_pillars) ? brand.key_pillars : []
                    const bgPhoto =
                      getPublicMediaUrl(brand.hero_image_path) || BRAND_FALLBACK_HERO[theme]

                    const cardBg = isCorsair
                      ? 'bg-gradient-to-br from-obsidian via-charcoal to-obsidian text-white'
                      : isHiksemi
                        ? 'bg-gradient-to-br from-[#1b080c] via-obsidian to-charcoal text-white'
                        : isIdcooling
                          ? 'bg-gradient-to-br from-[#1e1005] via-obsidian to-charcoal text-white'
                          : 'bg-gradient-to-br from-white via-sky-50/75 to-white text-slate-900 dark:bg-gradient-to-br dark:from-charcoal dark:via-obsidian dark:to-charcoal dark:text-white'

                    return (
                      <RgbBorder
                        key={brand.id}
                        variant={theme}
                        mode="always"
                        rounded="rounded-3xl"
                        className="h-full shadow-lg"
                      >
                        <div
                          className={`relative flex h-full flex-col justify-between overflow-hidden rounded-[22.5px] p-7 ${cardBg}`}
                        >
                          {/* Subtle high-end product backdrop watermark */}
                          {bgPhoto && (
                            <img
                              src={bgPhoto}
                              alt=""
                              aria-hidden="true"
                              loading="lazy"
                              className={`pointer-events-none absolute -bottom-8 -right-8 h-56 w-56 object-contain transition-transform duration-500 ${
                                isDarkCard ? 'opacity-20' : 'opacity-15 dark:opacity-20'
                              }`}
                            />
                          )}

                          <div className="relative">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span
                                className={`text-[11px] font-bold uppercase tracking-widest ${
                                  isCorsair
                                    ? 'text-corsair'
                                    : isHiksemi
                                      ? 'text-hiksemi'
                                      : isIdcooling
                                        ? 'text-idcooling'
                                        : 'text-bluetti-ink dark:text-bluetti'
                                }`}
                              >
                                {brand.category_label}
                              </span>
                              <Badge
                                variant={
                                  isCorsair
                                    ? 'corsair'
                                    : isHiksemi
                                      ? 'hiksemi-dark'
                                      : isIdcooling
                                        ? 'idcooling-dark'
                                        : 'bluetti'
                                }
                              >
                                {isCorsair
                                  ? 'Team Corsair'
                                  : isHiksemi
                                    ? 'Team Hiksemi'
                                    : isIdcooling
                                      ? 'Team IDCOOLING'
                                      : 'Team BLUETTI'}
                              </Badge>
                            </div>

                            <h3
                              className={`mt-3 font-display text-2xl font-extrabold ${
                                isDarkCard ? 'text-white' : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {brand.name}
                            </h3>
                            <p
                              className={`mt-3 text-sm leading-relaxed ${
                                isDarkCard ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {brand.introduction}
                            </p>

                            {pillars.length > 0 && (
                              <ul className="mt-5 space-y-2.5">
                                {pillars.slice(0, 3).map((pillar) => (
                                  <li key={pillar.title} className="flex items-start gap-2 text-xs leading-relaxed">
                                    <CheckCircle2
                                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                                        isCorsair
                                          ? 'text-corsair'
                                          : isHiksemi
                                            ? 'text-hiksemi'
                                            : isIdcooling
                                              ? 'text-idcooling'
                                              : 'text-bluetti-ink dark:text-bluetti'
                                      }`}
                                      aria-hidden="true"
                                    />
                                    <span
                                      className={
                                        isDarkCard
                                          ? 'text-slate-300'
                                          : 'text-slate-700 dark:text-slate-300'
                                      }
                                    >
                                      <strong
                                        className={
                                          isDarkCard ? 'text-white' : 'text-slate-900 dark:text-white'
                                        }
                                      >
                                        {pillar.title}
                                      </strong>
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div
                            className={`relative mt-7 border-t pt-5 ${
                              isDarkCard ? 'border-white/10' : 'border-sky-200/70 dark:border-white/10'
                            }`}
                          >
                            <Link
                              to={`/brands/${brand.slug}`}
                              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold transition-colors ${
                                isCorsair
                                  ? 'bg-corsair text-obsidian hover:bg-amber-300'
                                  : isHiksemi
                                    ? 'bg-hiksemi text-white hover:bg-red-500'
                                    : isIdcooling
                                      ? 'bg-idcooling text-white hover:bg-orange-500'
                                      : 'bg-bluetti text-obsidian hover:bg-sky-400'
                              }`}
                            >
                              <span>Explore Brand Value</span>
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </RgbBorder>
                    )
                  })}
                </div>
              </div>
            </section>
          )}

          <RgbDivider variant="team" />

          {/* 4. ORGANIZATION CHART */}
          {teamMembers.length > 0 && (
            <section className="bg-section-tint py-16 sm:py-24 dark:bg-obsidian dark:bg-none">
              <div className="container-page">
                <SectionHeader
                  eyebrow="Organizational Structure"
                  title="Team S Hierarchy"
                  description="Unified division leadership overseeing dedicated Corsair, BLUETTI, Hiksemi, and IDCOOLING product management squads."
                  align="center"
                />
                <div className="mt-12">
                  <OrgChart members={teamMembers} />
                </div>
              </div>
            </section>
          )}

          {/* 5. TEAM S MEMBER PREVIEWS */}
          {teamMembers.length > 0 && (
            <section className="bg-section-soft border-t border-slate-200/80 py-16 sm:py-24 dark:border-white/10 dark:bg-charcoal/40 dark:bg-none">
              <div className="container-page">
                <SectionHeader
                  eyebrow="Our People"
                  title="Meet Team S"
                  description="Explore individual profiles, roles, and cross-brand responsibilities across Smart Technologies (BD) Ltd."
                  action={
                    <Link
                      to="/team"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-bluetti-ink hover:text-obsidian dark:text-bluetti dark:hover:text-white"
                    >
                      <span>Full team directory</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  }
                />

                <div className="mt-10 space-y-6">
                  {teamLead && <MemberCard member={teamLead} variant="lead" />}
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {teamOthers.map((member) => (
                      <MemberCard key={member.id} member={member} />
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          <RgbDivider variant="corsair" />

          {/* 6. PRINCIPAL SECTION TEASER (Corsair, BLUETTI, Hiksemi) */}
          <section className="bg-section-tint py-16 sm:py-24 dark:bg-obsidian dark:bg-none">
            <div className="container-page">
              <SectionHeader
                eyebrow="Brand Principal Partners"
                title="Principal Representatives"
                description="Company-side brand representatives from Corsair, BLUETTI, Hiksemi, and IDCOOLING collaborating with Team S in Bangladesh."
                action={
                  <Link
                    to="/principals"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-bluetti-ink hover:text-obsidian dark:text-bluetti dark:hover:text-white"
                  >
                    <span>All principal brands</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                }
              />

              <div className="mt-10 space-y-6">
                {principals.length > 0 && (
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {principals.map((member) => (
                      <MemberCard key={member.id} member={member} />
                    ))}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-3">
                  {[
                    { name: 'BLUETTI Principal', theme: 'bluetti' },
                    { name: 'Hiksemi Principal', theme: 'hiksemi' },
                    { name: 'IDCOOLING Principal', theme: 'idcooling' },
                  ].map((item) => (
                    <RgbBorder key={item.name} variant={item.theme} mode="hover" rounded="rounded-2xl">
                      <div className="flex items-center justify-between gap-4 rounded-[14.5px] bg-white/90 p-5 dark:bg-charcoal/90">
                        <div className="flex items-center gap-3">
                          <Handshake
                            className={`h-5 w-5 ${
                              item.theme === 'bluetti'
                                ? 'text-bluetti-ink dark:text-bluetti'
                                : item.theme === 'idcooling'
                                  ? 'text-idcooling-ink dark:text-idcooling'
                                  : 'text-hiksemi-ink dark:text-hiksemi'
                            }`}
                            aria-hidden="true"
                          />
                          <div>
                            <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                              {item.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Representatives to be announced
                            </p>
                          </div>
                        </div>
                        <Link
                          to="/principals"
                          className="text-xs font-semibold text-bluetti-ink hover:underline dark:text-bluetti"
                        >
                          Details →
                        </Link>
                      </div>
                    </RgbBorder>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <RgbDivider variant="bluetti" />

          {/* 7. BRAND ACHIEVEMENT HIGHLIGHTS */}
          <section className="bg-section-soft py-16 sm:py-20 dark:bg-charcoal/40 dark:bg-none">
            <div className="container-page">
              <SectionHeader
                eyebrow="Milestones"
                title="Verified Achievements"
                description="Published commercial, operational, and brand milestones—only verified achievements are displayed."
                action={
                  <Link
                    to="/achievements"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-bluetti-ink hover:text-obsidian dark:text-bluetti dark:hover:text-white"
                  >
                    <span>Achievements page</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                }
              />

              {achievements.length > 0 ? (
                <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {achievements.slice(0, 3).map((item) => (
                    <AchievementCard key={item.id} achievement={item} />
                  ))}
                </div>
              ) : (
                <div className="mt-8 flex items-start gap-4 rounded-2xl border border-sky-200/80 bg-white/85 p-6 shadow-xs backdrop-blur-xs dark:border-white/10 dark:bg-charcoal/90">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-bluetti-ink dark:bg-white/10 dark:text-bluetti">
                    <Award className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Achievements Archive Ready
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      Verified brand and team achievements will appear here as they are approved and
                      published by Team S administration.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 8. FEATURED PROJECTS & INITIATIVES */}
          {projects.length > 0 && (
            <section className="bg-section-tint border-t border-slate-200/80 py-16 sm:py-24 dark:border-white/10 dark:bg-obsidian dark:bg-none">
              <div className="container-page">
                <SectionHeader
                  eyebrow="Execution"
                  title="Featured Projects & Initiatives"
                  description="Localized digital tools, campaigns, and operational initiatives built for the Bangladesh market."
                  action={
                    <Link
                      to="/initiatives"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-bluetti-ink hover:text-obsidian dark:text-bluetti dark:hover:text-white"
                    >
                      <span>All initiatives</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  }
                />
                <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {projects.slice(0, 3).map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              </div>
            </section>
          )}

          <RgbDivider variant="team" />

          {/* 9. FUTURE VISION */}
          <section className="relative overflow-hidden bg-obsidian py-16 text-white sm:py-24">
            <div className="pointer-events-none absolute inset-0 bg-grid" />
            <div className="container-page relative">
              <SectionHeader
                eyebrow="Looking Ahead"
                title="Future Vision & Strategic Direction"
                description={
                  visionItems.length > 0
                    ? 'Published objectives guiding Team S across Corsair, BLUETTI, Hiksemi, and IDCOOLING.'
                    : 'Proposed organizational focus areas guiding our ongoing planning (subject to management confirmation).'
                }
                tone="dark"
                action={
                  <Link
                    to="/vision"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-bluetti hover:text-white"
                  >
                    <span>Explore vision</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                }
              />

              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {visionItems.length > 0
                  ? visionItems.slice(0, 4).map((item) => {
                      const imgUrl = getPublicMediaUrl(item.image_path)
                      return (
                      <div
                        key={item.id}
                        className="overflow-hidden rounded-2xl border border-white/10 bg-charcoal/90 transition-colors hover:border-bluetti/40"
                      >
                        {imgUrl && (
                          <div className="aspect-[16/9] w-full overflow-hidden bg-obsidian">
                            <img
                              src={imgUrl}
                              alt={item.title}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                        <div className="p-6">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-bluetti">
                          {VISION_PILLAR_LABELS[item.pillar] || item.pillar}
                        </span>
                        <h3 className="mt-2 font-display text-lg font-bold text-white">
                          {item.title}
                        </h3>
                        {item.description && (
                          <p className="mt-2 text-sm leading-relaxed text-slate-400">
                            {item.description}
                          </p>
                        )}
                        </div>
                      </div>
                      )
                    })
                  : PROPOSED_PILLARS.map((pillar) => (
                      <div
                        key={pillar.key}
                        className="rounded-2xl border border-white/10 bg-charcoal/90 p-6 transition-colors hover:border-bluetti/40"
                      >
                        <Compass className="h-5 w-5 text-bluetti" aria-hidden="true" />
                        <h3 className="mt-3 font-display text-lg font-bold text-white">
                          {pillar.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-slate-400">
                          {pillar.description}
                        </p>
                      </div>
                    ))}
              </div>
            </div>
          </section>

          {/* 10. CONTACT CTA */}
          <section className="bg-section-tint py-16 sm:py-20 dark:bg-obsidian dark:bg-none">
            <div className="container-page">
              <RgbBorder variant="team" mode="always" rounded="rounded-3xl" className="shadow-sm">
                <div className="flex flex-col items-start justify-between gap-6 rounded-[22.5px] bg-white/95 p-8 backdrop-blur-sm sm:p-10 lg:flex-row lg:items-center dark:bg-charcoal/95">
                  <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-bluetti-ink dark:text-bluetti">
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>Connect with Team S</span>
                    </div>
                    <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                      Interested in Corsair, BLUETTI, Hiksemi, or IDCOOLING in Bangladesh?
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                      Reach out through our official channels at Smart Technologies (BD) Ltd. for
                      authorized dealer, partnership, or brand inquiries.
                    </p>
                  </div>
                  <Link
                    to="/contact"
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-obsidian px-6 py-3.5 font-display text-sm font-bold text-white transition-colors hover:bg-charcoal-soft dark:bg-bluetti dark:text-obsidian dark:hover:bg-sky-400"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>Contact Team S</span>
                  </Link>
                </div>
              </RgbBorder>
            </div>
          </section>
        </>
      )}
    </>
  )
}
