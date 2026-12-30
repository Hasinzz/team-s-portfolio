import { Link } from 'react-router'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import useSiteSettings from '../../hooks/useSiteSettings'
import { getPublishedBrands } from '../../services/brandService'
import { getPublishedTeamMembers } from '../../services/teamService'
import { getPublishedProducts } from '../../services/productService'
import { getPublishedProjects } from '../../services/projectService'
import { getPublishedAchievements } from '../../services/achievementService'
import { getPublishedVisionItems } from '../../services/visionService'
import { getPublicStats } from '../../services/statsService'
import { VISION_PILLAR_LABELS } from '../../lib/constants'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import SectionHeader from '../../components/ui/SectionHeader'
import Badge from '../../components/ui/Badge'
import OrgChart from '../../components/public/OrgChart'
import MemberCard from '../../components/public/MemberCard'
import ProductCard from '../../components/public/ProductCard'
import ProjectCard from '../../components/public/ProjectCard'
import AchievementCard from '../../components/public/AchievementCard'

async function fetchHomeData() {
  const [stats, brands, members, highlightedProducts, projects, achievements, visionItems] =
    await Promise.all([
      getPublicStats(),
      getPublishedBrands(),
      getPublishedTeamMembers(),
      getPublishedProducts({ highlightsOnly: true }),
      getPublishedProjects({ featuredOnly: true }),
      getPublishedAchievements({ featuredOnly: true }),
      getPublishedVisionItems(),
    ])

  return { stats, brands, members, highlightedProducts, projects, achievements, visionItems }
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

export default function HomePage() {
  useDocumentTitle('')
  const { settings } = useSiteSettings()
  const { data, loading, error, refetch } = useQuery(fetchHomeData, [])

  const hero = settings.hero ?? {}
  const intro = settings.intro ?? {}
  const footer = settings.footer ?? {}

  const stats = data?.stats
  const brands = data?.brands ?? []
  const members = data?.members ?? []
  const highlightedProducts = data?.highlightedProducts ?? []
  const projects = data?.projects ?? []
  const achievements = data?.achievements ?? []
  const visionItems = data?.visionItems ?? []

  const teamLead = members.find((m) => !m.manager_id)
  const teamOthers = members.filter((m) => m.manager_id)

  const heroCounters = stats
    ? [
        { value: stats.brands, label: 'Global Brands', tone: 'text-white' },
        { value: stats.teamMembers, label: 'Team Members', tone: 'text-bluetti' },
        { value: stats.products, label: 'Product Lineups', tone: 'text-corsair' },
        {
          value: stats.achievements > 0 ? stats.achievements : stats.projects,
          label: stats.achievements > 0 ? 'Verified Achievements' : 'Active Initiatives',
          tone: 'text-white',
        },
      ]
    : []

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div className="glow-corsair pointer-events-none absolute -left-32 -top-32 h-[30rem] w-[30rem]" />
        <div className="glow-bluetti pointer-events-none absolute -right-32 top-8 h-[32rem] w-[32rem]" />

        <div className="container-page relative py-20 sm:py-28 lg:py-32">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-slate-200 sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-corsair" />
              <span>{hero.eyebrow || 'Smart Technologies (BD) Ltd.'}</span>
              <span className="h-2 w-2 rounded-full bg-bluetti" />
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {hero.headline ? (
                hero.headline.includes('Corsair & BLUETTI') ? (
                  <>
                    {hero.headline.split('Corsair & BLUETTI')[0]}
                    <span className="text-dual-gradient">Corsair &amp; BLUETTI</span>
                    {hero.headline.split('Corsair & BLUETTI')[1]}
                  </>
                ) : (
                  hero.headline
                )
              ) : (
                <>
                  Team S — Driving <span className="text-dual-gradient">Corsair &amp; BLUETTI</span> in
                  Bangladesh
                </>
              )}
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {hero.subheadline ||
                'End-to-end product management, market expansion, dealer enablement, and brand growth across high-performance PC hardware and portable energy storage.'}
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
                <span>{hero.secondary_cta_label || 'Explore Portfolios'}</span>
              </Link>
            </div>

            {heroCounters.length > 0 && (
              <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
                {heroCounters.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-white/10 bg-charcoal/80 px-4 py-5 backdrop-blur-sm"
                  >
                    <p className={`font-display text-3xl font-extrabold sm:text-4xl ${item.tone}`}>
                      {item.value}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        {/* Delicate dual-brand divider stripe */}
        <div className="h-1 w-full bg-gradient-to-r from-corsair via-sky-300 to-bluetti" />
      </section>

      {/* 2. SHORT COMPANY / TEAM INTRODUCTION */}
      <section className="bg-section-tint border-b border-slate-200/80 py-16 sm:py-20 dark:border-white/10 dark:bg-obsidian dark:bg-none">
        <div className="container-page grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-widest text-bluetti-ink dark:text-bluetti">
              {intro.eyebrow || 'About Team S'}
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
              {intro.heading || 'Dedicated Product Management for Two Global Technology Brands'}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {intro.body ||
                'Operating within Smart Technologies (BD) Ltd., Team S manages the Bangladesh portfolios of Corsair and BLUETTI—combining commercial strategy, channel enablement, technical product support, and localized marketing execution.'}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-sky-200/80 bg-white/85 p-6 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-charcoal/90">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-corsair via-sky-400 to-bluetti" />
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-obsidian text-corsair">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {footer.distributor_statement ||
                      'Authorized Distributor of Corsair & BLUETTI in Bangladesh'}
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {footer.company_name || 'Smart Technologies (BD) Ltd.'} ·{' '}
                    {footer.location || 'Dhaka, Bangladesh'}
                  </p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-200/80 pt-5 text-xs font-semibold dark:border-white/10">
                <Link
                  to="/brands/corsair"
                  className="flex items-center justify-between rounded-xl bg-obsidian px-4 py-3 text-corsair transition-colors hover:bg-charcoal-soft dark:border dark:border-corsair/30"
                >
                  <span>Corsair</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/brands/bluetti"
                  className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-bluetti-ink transition-colors hover:bg-sky-100 dark:border-bluetti/30 dark:bg-bluetti/15 dark:text-bluetti dark:hover:bg-bluetti/25"
                >
                  <span>BLUETTI</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="container-page pt-10">
          <ErrorBanner message={error} onRetry={refetch} />
        </div>
      )}

      {loading ? (
        <Spinner label="Loading Team S portfolio…" className="py-24" />
      ) : (
        <>
          {/* 3. CORSAIR & BLUETTI HIGHLIGHTS */}
          {brands.length > 0 && (
            <section className="bg-section-soft py-16 sm:py-24 dark:bg-charcoal/40 dark:bg-none">
              <div className="container-page">
                <SectionHeader
                  eyebrow="Brand Portfolios"
                  title="Two Flagship Technology Ecosystems"
                  description="Dedicated product teams driving channel expansion, technical enablement, and localized brand growth in Bangladesh."
                />

                <div className="mt-10 grid gap-8 lg:grid-cols-2">
                  {brands.map((brand) => {
                    const isCorsair = brand.theme === 'corsair'
                    const pillars = Array.isArray(brand.key_pillars) ? brand.key_pillars : []

                    return (
                      <div
                        key={brand.id}
                        className={`relative flex flex-col justify-between overflow-hidden rounded-3xl border p-7 sm:p-9 ${
                          isCorsair
                            ? 'border-slate-800 bg-gradient-to-br from-obsidian via-charcoal to-obsidian text-white shadow-lg dark:border-corsair/25'
                            : 'border-sky-200/90 bg-gradient-to-br from-white via-sky-50/70 to-white text-slate-900 shadow-sm dark:border-bluetti/25 dark:bg-gradient-to-br dark:from-charcoal dark:via-obsidian dark:to-charcoal dark:text-white'
                        }`}
                      >
                        <div
                          className={`absolute inset-x-0 top-0 h-1.5 ${
                            isCorsair ? 'bg-corsair' : 'bg-bluetti'
                          }`}
                        />
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`text-xs font-bold uppercase tracking-widest ${
                                isCorsair ? 'text-corsair' : 'text-bluetti-ink dark:text-bluetti'
                              }`}
                            >
                              {brand.category_label}
                            </span>
                            <Badge variant={isCorsair ? 'corsair' : 'bluetti'}>
                              {isCorsair ? 'Team Corsair' : 'Team BLUETTI'}
                            </Badge>
                          </div>

                          <h3
                            className={`mt-3 font-display text-2xl font-extrabold sm:text-3xl ${
                              isCorsair ? 'text-white' : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {brand.name}
                          </h3>
                          <p
                            className={`mt-3 text-sm leading-relaxed sm:text-base ${
                              isCorsair ? 'text-slate-300' : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {brand.introduction}
                          </p>

                          {pillars.length > 0 && (
                            <ul className="mt-6 space-y-3">
                              {pillars.map((pillar) => (
                                <li key={pillar.title} className="flex items-start gap-2.5 text-sm">
                                  <CheckCircle2
                                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                                      isCorsair ? 'text-corsair' : 'text-bluetti-ink dark:text-bluetti'
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span>
                                    <strong
                                      className={
                                        isCorsair ? 'text-white' : 'text-slate-900 dark:text-white'
                                      }
                                    >
                                      {pillar.title}:
                                    </strong>{' '}
                                    <span
                                      className={
                                        isCorsair ? 'text-slate-400' : 'text-slate-600 dark:text-slate-400'
                                      }
                                    >
                                      {pillar.description}
                                    </span>
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <div
                          className={`mt-8 border-t pt-6 ${
                            isCorsair ? 'border-white/10' : 'border-sky-200/70 dark:border-white/10'
                          }`}
                        >
                          <Link
                            to={`/brands/${brand.slug}`}
                            className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 font-display text-sm font-bold transition-colors ${
                              isCorsair
                                ? 'bg-corsair text-obsidian hover:bg-amber-300'
                                : 'bg-bluetti text-obsidian hover:bg-sky-400'
                            }`}
                          >
                            <span>Explore {brand.name}</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </section>
          )}

          {/* 4. BRAND PORTFOLIO HIGHLIGHTS (PRODUCTS) */}
          {highlightedProducts.length > 0 && (
            <section className="bg-section-tint border-t border-slate-200/80 py-16 sm:py-24 dark:border-white/10 dark:bg-obsidian dark:bg-none">
              <div className="container-page">
                <SectionHeader
                  eyebrow="Product Highlights"
                  title="Featured Lineup Across Both Brands"
                  description="Core PC hardware, gaming peripherals, and portable energy storage solutions managed by Team S."
                  action={
                    <div className="flex flex-wrap gap-2">
                      <Link
                        to="/brands/corsair"
                        className="rounded-xl border border-amber-300/80 bg-amber-50/90 px-4 py-2 text-xs font-semibold text-corsair-ink transition-colors hover:bg-amber-100 dark:border-corsair/35 dark:bg-corsair/15 dark:text-corsair dark:hover:bg-corsair/25"
                      >
                        All Corsair →
                      </Link>
                      <Link
                        to="/brands/bluetti"
                        className="rounded-xl border border-sky-200 bg-sky-50/90 px-4 py-2 text-xs font-semibold text-bluetti-ink transition-colors hover:bg-sky-100 dark:border-bluetti/35 dark:bg-bluetti/15 dark:text-bluetti dark:hover:bg-bluetti/25"
                      >
                        All BLUETTI →
                      </Link>
                    </div>
                  }
                />

                <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {highlightedProducts.slice(0, 6).map((product) => (
                    <ProductCard key={product.id} product={product} showBrand />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 5. ORGANIZATION CHART */}
          {members.length > 0 && (
            <section className="bg-section-soft border-t border-slate-200/80 py-16 sm:py-24 dark:border-white/10 dark:bg-charcoal/40 dark:bg-none">
              <div className="container-page">
                <SectionHeader
                  eyebrow="Organizational Structure"
                  title="Team S Hierarchy"
                  description="Unified division leadership overseeing dedicated Corsair and BLUETTI product management teams."
                  align="center"
                />
                <div className="mt-12">
                  <OrgChart members={members} />
                </div>
              </div>
            </section>
          )}

          {/* 6. TEAM MEMBER PREVIEWS */}
          {members.length > 0 && (
            <section className="bg-section-tint border-t border-slate-200/80 py-16 sm:py-24 dark:border-white/10 dark:bg-obsidian dark:bg-none">
              <div className="container-page">
                <SectionHeader
                  eyebrow="Our People"
                  title="Meet the Team"
                  description="Explore individual profiles, roles, and brand responsibilities across Team S."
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

          {/* 7. BRAND ACHIEVEMENT HIGHLIGHTS */}
          <section className="bg-section-soft border-t border-slate-200/80 py-16 sm:py-20 dark:border-white/10 dark:bg-charcoal/40 dark:bg-none">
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

          {/* 9. FUTURE VISION */}
          <section className="relative overflow-hidden border-t border-white/10 bg-obsidian py-16 text-white sm:py-24">
            <div className="pointer-events-none absolute inset-0 bg-grid" />
            <div className="container-page relative">
              <SectionHeader
                eyebrow="Looking Ahead"
                title="Future Vision & Strategic Direction"
                description={
                  visionItems.length > 0
                    ? 'Published objectives guiding Team S across Corsair and BLUETTI.'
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
                  ? visionItems.slice(0, 4).map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-white/10 bg-charcoal/90 p-6 transition-colors hover:border-bluetti/40"
                      >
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
                    ))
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
              <div className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl border border-sky-200/80 bg-white/90 p-8 shadow-sm backdrop-blur-sm sm:p-10 lg:flex-row lg:items-center dark:border-white/10 dark:bg-charcoal/90">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-corsair via-sky-400 to-bluetti" />
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-bluetti-ink dark:text-bluetti">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>Connect with Team S</span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                    Interested in Corsair or BLUETTI in Bangladesh?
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
            </div>
          </section>
        </>
      )}
    </>
  )
}
