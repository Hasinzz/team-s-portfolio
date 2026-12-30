import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Compass,
  FolderKanban,
  Images,
  Package,
} from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import { getBrandBySlug } from '../../services/brandService'
import { getPublishedTeamMembers } from '../../services/teamService'
import { getPublishedProducts } from '../../services/productService'
import { getPublishedProjects } from '../../services/projectService'
import { getPublishedAchievements } from '../../services/achievementService'
import { getPublishedVisionItems } from '../../services/visionService'
import { getPublicMediaUrl } from '../../lib/storage'
import { VISION_PILLAR_LABELS } from '../../lib/constants'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import SectionHeader from '../../components/ui/SectionHeader'
import Badge from '../../components/ui/Badge'
import MemberCard from '../../components/public/MemberCard'
import ProductCard from '../../components/public/ProductCard'
import ProjectCard from '../../components/public/ProjectCard'
import AchievementCard from '../../components/public/AchievementCard'
import FilterTabs from '../../components/public/FilterTabs'

async function fetchBrandPageData(slug) {
  const brand = await getBrandBySlug(slug)
  if (!brand) return null

  const [allMembers, products, projects, achievements, visionItems] = await Promise.all([
    getPublishedTeamMembers(),
    getPublishedProducts({ brandId: brand.id }),
    getPublishedProjects({ brandId: brand.id }),
    getPublishedAchievements({ brandId: brand.id }),
    getPublishedVisionItems({ brandId: brand.id }),
  ])

  const teamLead = allMembers.find((m) => !m.manager_id) || null
  const brandMembers = allMembers.filter((m) => m.brand_id === brand.id)

  return { brand, teamLead, brandMembers, products, projects, achievements, visionItems }
}

export default function BrandPage() {
  const { slug } = useParams()
  const [categoryState, setCategoryState] = useState({ slug, value: 'all' })
  const activeCategory = categoryState.slug === slug ? categoryState.value : 'all'
  const setActiveCategory = (value) => setCategoryState({ slug, value })

  const { data, loading, error, refetch } = useQuery(() => fetchBrandPageData(slug), [slug])

  const brand = data?.brand
  useDocumentTitle(brand ? brand.name : 'Brand Portfolio')

  const products = useMemo(() => data?.products ?? [], [data])

  const categoryOptions = useMemo(() => {
    const counts = new Map()
    for (const item of products) {
      counts.set(item.category, (counts.get(item.category) || 0) + 1)
    }
    return [
      { value: 'all', label: 'All Products', count: products.length },
      ...Array.from(counts.entries()).map(([cat, count]) => ({
        value: cat,
        label: cat,
        count,
      })),
    ]
  }, [products])

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') return products
    return products.filter((p) => p.category === activeCategory)
  }, [products, activeCategory])

  if (loading) {
    return (
      <div className="bg-section-tint min-h-[60vh] dark:bg-obsidian dark:bg-none">
        <Spinner label="Loading brand portfolio…" className="py-28" />
      </div>
    )
  }

  if (error) {
    return (
      <section className="bg-section-tint py-20 dark:bg-obsidian dark:bg-none">
        <div className="container-page max-w-3xl">
          <ErrorBanner message={error} onRetry={refetch} />
        </div>
      </section>
    )
  }

  if (!brand) {
    return (
      <section className="bg-section-tint py-24 dark:bg-obsidian dark:bg-none">
        <div className="container-page max-w-xl text-center">
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            Brand portfolio not found
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            This brand page does not exist or is not currently published.
          </p>
          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-obsidian px-6 py-3 text-sm font-semibold text-white hover:bg-charcoal-soft dark:bg-bluetti dark:text-obsidian"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </section>
    )
  }

  const isCorsair = brand.theme === 'corsair'
  const otherBrand = isCorsair
    ? { slug: 'bluetti', label: 'BLUETTI Bangladesh' }
    : { slug: 'corsair', label: 'Corsair Bangladesh' }

  const pillars = Array.isArray(brand.key_pillars) ? brand.key_pillars : []
  const socials = brand.social_links && typeof brand.social_links === 'object' ? brand.social_links : {}
  const socialEntries = Object.entries(socials).filter(([, url]) => Boolean(url))
  const heroImageUrl = getPublicMediaUrl(brand.hero_image_path)
  const galleryUrls = (Array.isArray(brand.gallery_paths) ? brand.gallery_paths : [])
    .map((path) => getPublicMediaUrl(path))
    .filter(Boolean)

  const { teamLead, brandMembers, projects, achievements, visionItems } = data

  return (
    <>
      {/* 1. BRAND HERO */}
      <section
        className={`relative overflow-hidden text-white ${
          isCorsair
            ? 'bg-obsidian'
            : 'bg-gradient-to-br from-obsidian via-[#0b1f3a] to-obsidian'
        }`}
      >
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div
          className={`pointer-events-none absolute -top-28 h-[30rem] w-[30rem] ${
            isCorsair ? 'glow-corsair -left-24' : 'glow-bluetti -right-24'
          }`}
        />

        <div className="container-page relative py-16 sm:py-24">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Team S Home</span>
            </Link>
            <Link
              to={`/brands/${otherBrand.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-white/30 hover:bg-white/10"
            >
              <span>Switch to {otherBrand.label}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="mb-4 flex flex-wrap items-center gap-2.5">
                <Badge variant={isCorsair ? 'corsair' : 'bluetti-dark'}>
                  {brand.category_label || (isCorsair ? 'PC Hardware' : 'Energy Storage')}
                </Badge>
                <span className="text-xs font-medium text-slate-400">
                  Authorized Distributor: Smart Technologies (BD) Ltd.
                </span>
              </div>

              <h1 className="font-display text-4xl font-extrabold leading-tight text-white sm:text-5xl">
                {brand.name}
              </h1>
              {brand.tagline && (
                <p
                  className={`mt-3 text-lg font-medium sm:text-xl ${
                    isCorsair ? 'text-corsair/95' : 'text-bluetti'
                  }`}
                >
                  {brand.tagline}
                </p>
              )}
              {brand.introduction && (
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                  {brand.introduction}
                </p>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {brand.website_url && (
                  <a
                    href={brand.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold transition-colors ${
                      isCorsair
                        ? 'bg-corsair text-obsidian hover:bg-amber-300'
                        : 'bg-bluetti text-obsidian hover:bg-sky-400'
                    }`}
                  >
                    <span>Official Website</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                {socialEntries.map(([platform, url]) => (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold capitalize text-slate-200 transition-colors hover:border-white/30 hover:bg-white/10"
                  >
                    <span>{platform}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4">
              {heroImageUrl ? (
                <div className="overflow-hidden rounded-2xl border border-white/15 bg-charcoal shadow-xl">
                  <img src={heroImageUrl} alt={brand.name} className="h-64 w-full object-cover" />
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-charcoal/80 p-6 backdrop-blur-sm">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Portfolio Snapshot
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <p
                        className={`font-display text-3xl font-extrabold ${
                          isCorsair ? 'text-corsair' : 'text-bluetti'
                        }`}
                      >
                        {products.length}
                      </p>
                      <p className="text-xs text-slate-400">Product Lineups</p>
                    </div>
                    <div>
                      <p className="font-display text-3xl font-extrabold text-white">
                        {brandMembers.length}
                      </p>
                      <p className="text-xs text-slate-400">Dedicated Specialists</p>
                    </div>
                    <div>
                      <p className="font-display text-3xl font-extrabold text-white">
                        {projects.length}
                      </p>
                      <p className="text-xs text-slate-400">Published Initiatives</p>
                    </div>
                    <div>
                      <p className="font-display text-3xl font-extrabold text-white">
                        {achievements.length}
                      </p>
                      <p className="text-xs text-slate-400">Verified Achievements</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className={`h-1.5 w-full ${isCorsair ? 'bg-corsair' : 'bg-bluetti'}`} />
      </section>

      {/* 2. FOCUS & KEY PILLARS */}
      {pillars.length > 0 && (
        <section className="bg-section-tint border-b border-slate-200/80 py-14 sm:py-20 dark:border-white/10 dark:bg-obsidian dark:bg-none">
          <div className="container-page">
            <SectionHeader
              eyebrow="Strategic Focus"
              title={`How Team S Drives ${isCorsair ? 'Corsair' : 'BLUETTI'}`}
              description={brand.focus_statement}
            />
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {pillars.map((pillar, idx) => (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs dark:border-white/10 dark:bg-charcoal/90"
                >
                  <div
                    className={`mb-4 inline-flex h-9 w-9 items-center justify-center rounded-xl font-display text-xs font-extrabold ${
                      isCorsair
                        ? 'bg-obsidian text-corsair'
                        : 'bg-sky-50 text-bluetti-ink dark:bg-bluetti/15 dark:text-bluetti'
                    }`}
                  >
                    0{idx + 1}
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. PRODUCT PORTFOLIO */}
      <section className="bg-section-soft border-b border-slate-200/80 py-16 sm:py-24 dark:border-white/10 dark:bg-charcoal/40 dark:bg-none">
        <div className="container-page">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-bluetti-ink dark:text-bluetti">
                Product Portfolio
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
                {isCorsair ? 'Corsair Product Lineup' : 'BLUETTI Product Lineup'}
              </h2>
            </div>
            {categoryOptions.length > 2 && (
              <FilterTabs
                options={categoryOptions}
                value={activeCategory}
                onChange={setActiveCategory}
                label="Filter products by category"
              />
            )}
          </div>

          {filteredProducts.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-8 flex items-start gap-4 rounded-2xl border border-slate-200 bg-white/85 p-6 dark:border-white/10 dark:bg-charcoal/90">
              <Package className="mt-0.5 h-5 w-5 text-slate-500" aria-hidden="true" />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No published products in this category yet.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 4. BRAND TEAM MEMBERS */}
      <section className="bg-section-tint border-b border-slate-200/80 py-16 sm:py-24 dark:border-white/10 dark:bg-obsidian dark:bg-none">
        <div className="container-page">
          <SectionHeader
            eyebrow="Dedicated Squad"
            title={isCorsair ? 'Team Corsair' : 'Team BLUETTI'}
            description={
              teamLead
                ? `Led by Division Team Lead ${teamLead.full_name} (${teamLead.designation}).`
                : 'Product management specialists dedicated to this brand.'
            }
            action={
              <Link
                to="/team"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-bluetti-ink hover:underline dark:text-bluetti"
              >
                <span>Full organization chart</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {brandMembers.map((member) => (
              <MemberCard key={member.id} member={member} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. INITIATIVES, CAMPAIGNS & PROJECTS */}
      <section className="bg-section-soft border-b border-slate-200/80 py-16 sm:py-20 dark:border-white/10 dark:bg-charcoal/40 dark:bg-none">
        <div className="container-page">
          <SectionHeader
            eyebrow="Initiatives & Campaigns"
            title={`${isCorsair ? 'Corsair' : 'BLUETTI'} Projects`}
            description="Digital tools, campaigns, and go-to-market initiatives managed by the team."
            action={
              <Link
                to="/initiatives"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-bluetti-ink hover:underline dark:text-bluetti"
              >
                <span>All initiatives</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
          {projects.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <div className="mt-8 flex items-start gap-4 rounded-2xl border border-slate-200/90 bg-white/85 p-6 dark:border-white/10 dark:bg-charcoal/90">
              <FolderKanban className="mt-0.5 h-5 w-5 shrink-0 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Published campaigns and initiatives for {brand.name} will appear here as they are added
                from the Team S admin portal.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 6. ACHIEVEMENTS & FUTURE OBJECTIVES */}
      <section className="bg-section-tint py-16 sm:py-20 dark:bg-obsidian dark:bg-none">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          {/* Achievements */}
          <div>
            <div className="mb-5 flex items-center gap-2.5">
              <Award className="h-5 w-5 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Brand Achievements
              </h2>
            </div>
            {achievements.length > 0 ? (
              <div className="space-y-4">
                {achievements.map((item) => (
                  <AchievementCard key={item.id} achievement={item} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200/90 bg-white/85 p-6 text-sm text-slate-600 dark:border-white/10 dark:bg-charcoal/90 dark:text-slate-400">
                Verified achievements for {brand.name} will be published here once approved by
                administration.
              </div>
            )}
          </div>

          {/* Future Objectives */}
          <div>
            <div className="mb-5 flex items-center gap-2.5">
              <Compass className="h-5 w-5 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Future Objectives
              </h2>
            </div>
            {visionItems.length > 0 ? (
              <div className="space-y-4">
                {visionItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200/90 bg-white/90 p-5 shadow-xs dark:border-white/10 dark:bg-charcoal/90"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-bluetti-ink dark:text-bluetti">
                        {VISION_PILLAR_LABELS[item.pillar] || item.pillar}
                      </span>
                      {item.target_period && <Badge variant="neutral">{item.target_period}</Badge>}
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                        {item.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200/90 bg-white/85 p-6 text-sm text-slate-600 dark:border-white/10 dark:bg-charcoal/90 dark:text-slate-400">
                Brand-specific roadmap objectives will appear here once confirmed. View Team S&apos;s
                overall strategic direction on the{' '}
                <Link to="/vision" className="font-semibold text-bluetti-ink hover:underline dark:text-bluetti">
                  Future Vision page
                </Link>
                .
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 7. OPTIONAL GALLERY (auto-renders when images are uploaded in /admin/brands) */}
      {galleryUrls.length > 0 && (
        <section className="bg-section-soft border-t border-slate-200/80 py-16 dark:border-white/10 dark:bg-charcoal/40 dark:bg-none">
          <div className="container-page">
            <div className="mb-8 flex items-center gap-2.5">
              <Images className="h-5 w-5 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Brand Gallery
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {galleryUrls.map((url, idx) => (
                <div
                  key={url}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-charcoal"
                >
                  <img
                    src={url}
                    alt={`${brand.name} gallery ${idx + 1}`}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
