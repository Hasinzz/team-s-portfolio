import { Link, useParams } from 'react-router'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Compass,
  FolderKanban,
  Handshake,
  Images,
} from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import { getBrandBySlug, getPublishedBrands } from '../../services/brandService'
import { getPublishedTeamMembers } from '../../services/teamService'
import { getPublishedProjects } from '../../services/projectService'
import { getPublishedAchievements } from '../../services/achievementService'
import { getPublishedVisionItems } from '../../services/visionService'
import { getPublicMediaUrl } from '../../lib/storage'
import { BRAND_FALLBACK_HERO, VISION_PILLAR_LABELS } from '../../lib/constants'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import SectionHeader from '../../components/ui/SectionHeader'
import Badge from '../../components/ui/Badge'
import RgbBorder, { RgbDivider } from '../../components/ui/RgbBorder'
import MemberCard from '../../components/public/MemberCard'
import ProjectCard from '../../components/public/ProjectCard'
import AchievementCard from '../../components/public/AchievementCard'
import BrandValueSection from '../../components/public/BrandValueSection'
import SpecularLogoOrbit from '../../components/public/SpecularLogoOrbit'

async function fetchBrandPageData(slug) {
  const [brand, allBrands] = await Promise.all([getBrandBySlug(slug), getPublishedBrands()])
  if (!brand) return null

  const [allMembers, projects, achievements, visionItems] = await Promise.all([
    getPublishedTeamMembers(),
    getPublishedProjects({ brandId: brand.id }),
    getPublishedAchievements({ brandId: brand.id }),
    getPublishedVisionItems({ brandId: brand.id }),
  ])

  const teamLead =
    allMembers.find((m) => m.affiliation === 'team_s' && !m.manager_id) || null
  const brandMembers = allMembers.filter(
    (m) => m.affiliation === 'team_s' && (m.brands || []).some((b) => b.id === brand.id),
  )
  const principalMembers = allMembers.filter(
    (m) => m.affiliation === 'principal' && (m.brands || []).some((b) => b.id === brand.id),
  )
  const siblingBrands = allBrands.filter((b) => b.slug !== brand.slug)

  return {
    brand,
    siblingBrands,
    teamLead,
    brandMembers,
    principalMembers,
    projects,
    achievements,
    visionItems,
  }
}

export default function BrandPage() {
  const { slug } = useParams()
  const { data, loading, error, refetch } = useQuery(() => fetchBrandPageData(slug), [slug])

  const brand = data?.brand
  useDocumentTitle(brand ? brand.name : 'Brand Portfolio')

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

  const theme = brand.theme || 'team'
  const isCorsair = theme === 'corsair'
  const isHiksemi = theme === 'hiksemi'
  const isIdcooling = theme === 'idcooling'
  const isBluetti = theme === 'bluetti'
  const brandShort = isCorsair
    ? 'Corsair'
    : isHiksemi
      ? 'Hiksemi'
      : isIdcooling
        ? 'IDCOOLING'
        : isBluetti
          ? 'BLUETTI'
          : brand.name

  const pillars = Array.isArray(brand.key_pillars) ? brand.key_pillars : []
  const socials = brand.social_links && typeof brand.social_links === 'object' ? brand.social_links : {}
  const socialEntries = Object.entries(socials).filter(([, url]) => Boolean(url))
  const heroImageUrl = getPublicMediaUrl(brand.hero_image_path) || BRAND_FALLBACK_HERO[theme]
  const galleryUrls = (Array.isArray(brand.gallery_paths) ? brand.gallery_paths : [])
    .map((path) => getPublicMediaUrl(path))
    .filter(Boolean)

  const { siblingBrands, teamLead, brandMembers, principalMembers, projects, achievements, visionItems } =
    data

  const heroGradient = isCorsair
    ? 'bg-gradient-to-br from-obsidian via-[#17160f] to-obsidian'
    : isHiksemi
      ? 'bg-gradient-to-br from-[#1b080c] via-obsidian to-[#180b10]'
      : isIdcooling
        ? 'bg-gradient-to-br from-[#1e1005] via-obsidian to-[#1a0d06]'
        : 'bg-gradient-to-br from-obsidian via-[#0b1f3a] to-obsidian'

  return (
    <>
      {/* 1. BRAND HERO WITH HIGH-END PRODUCT VISUAL BACKDROP */}
      <section className={`relative overflow-hidden text-white ${heroGradient}`}>
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        {/* Atmospheric product image backdrop */}
        {heroImageUrl && (
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 overflow-hidden lg:block">
            <img
              src={heroImageUrl}
              alt=""
              aria-hidden="true"
              className="h-full w-full scale-110 object-cover object-center opacity-20 blur-[1px]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/70 to-transparent" />
          </div>
        )}
        <div
          className={`pointer-events-none absolute -top-28 h-[30rem] w-[30rem] ${
            isCorsair
              ? 'glow-corsair -left-24'
              : isHiksemi
                ? 'glow-hiksemi -right-24'
                : isIdcooling
                  ? 'glow-idcooling -right-24'
                  : 'glow-bluetti -right-24'
          }`}
        />
        <SpecularLogoOrbit mode="brand" brand={theme} />

        <div className="container-page relative py-16 sm:py-24">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Team S Home</span>
            </Link>
            <div className="flex flex-wrap gap-2">
              {siblingBrands.map((other) => (
                <Link
                  key={other.id}
                  to={`/brands/${other.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-white/30 hover:bg-white/10"
                >
                  <span>{other.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center gap-2.5">
                <Badge
                  variant={
                    isCorsair
                      ? 'corsair'
                      : isHiksemi
                        ? 'hiksemi-dark'
                        : isIdcooling
                          ? 'idcooling-dark'
                          : 'bluetti-dark'
                  }
                >
                  {brand.category_label || brandShort}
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
                    isCorsair
                      ? 'text-corsair/95'
                      : isHiksemi
                        ? 'text-red-400'
                        : isIdcooling
                          ? 'text-orange-400'
                          : 'text-bluetti'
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
                        : isHiksemi
                          ? 'bg-hiksemi text-white hover:bg-red-500'
                          : isIdcooling
                            ? 'bg-idcooling text-white hover:bg-orange-500'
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

              {/* Brand Footprint Summary Card — placed directly below Official Website CTA */}
              <div className="mt-7 max-w-md">
                <RgbBorder variant={theme} mode="always" rounded="rounded-2xl" className="shadow-xl">
                  <div className="relative overflow-hidden rounded-[14.5px] bg-charcoal/85 px-5 py-4 backdrop-blur-md">
                    <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                        {brandShort} Footprint
                      </span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isCorsair
                            ? 'bg-corsair'
                            : isHiksemi
                              ? 'bg-hiksemi'
                              : isIdcooling
                                ? 'bg-idcooling'
                                : 'bg-bluetti'
                        }`}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div>
                        <p
                          className={`font-display text-2xl font-extrabold ${
                            isCorsair
                              ? 'text-corsair'
                              : isHiksemi
                                ? 'text-hiksemi'
                                : isIdcooling
                                  ? 'text-idcooling'
                                  : 'text-bluetti'
                          }`}
                        >
                          {brandMembers.length}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">Team S Squad</p>
                      </div>
                      <div>
                        <p className="font-display text-2xl font-extrabold text-white">
                          {principalMembers.length}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">Principal Reps</p>
                      </div>
                      <div>
                        <p className="font-display text-2xl font-extrabold text-white">
                          {projects.length}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">Initiatives</p>
                      </div>
                    </div>
                  </div>
                </RgbBorder>
              </div>
            </div>
          </div>
        </div>
        <RgbDivider variant={theme} />
      </section>

      {/* 2. BRAND VALUE PROPOSITION (REPLACES PRODUCT PORTFOLIO) */}
      <BrandValueSection brand={brand} />

      <RgbDivider variant={theme} />

      {/* 3. STRATEGIC EXECUTION PILLARS */}
      {pillars.length > 0 && (
        <section className="bg-section-tint py-14 sm:py-20 dark:bg-obsidian dark:bg-none">
          <div className="container-page">
            <SectionHeader
              eyebrow="Strategic Focus"
              title={`How Team S Drives ${brandShort}`}
              description={`Core market execution pillars for ${brand.name} across Bangladesh.`}
            />
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {pillars.map((pillar, idx) => (
                <RgbBorder key={pillar.title} variant={theme} mode="hover" rounded="rounded-2xl">
                  <div className="h-full rounded-[14.5px] bg-white/95 p-6 shadow-xs backdrop-blur-xs dark:bg-charcoal/95">
                    <div
                      className={`mb-4 inline-flex h-9 w-9 items-center justify-center rounded-xl font-display text-xs font-extrabold ${
                        isCorsair
                          ? 'bg-obsidian text-corsair'
                          : isHiksemi
                            ? 'bg-red-50 text-hiksemi-ink dark:bg-hiksemi/15 dark:text-hiksemi'
                            : isIdcooling
                              ? 'bg-orange-50 text-idcooling-ink dark:bg-idcooling/15 dark:text-idcooling'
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
                </RgbBorder>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. TEAM S BRAND SQUAD + PRINCIPAL REPRESENTATIVES */}
      <section className="bg-section-soft border-t border-slate-200/80 py-16 sm:py-24 dark:border-white/10 dark:bg-charcoal/40 dark:bg-none">
        <div className="container-page space-y-14">
          <div>
            <SectionHeader
              eyebrow="Dedicated Squad"
              title={`Team ${brandShort}`}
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

          {principalMembers.length > 0 && (
            <div className="border-t border-slate-200/80 pt-12 dark:border-white/10">
              <SectionHeader
                eyebrow="Brand Principal Side"
                title={`${brandShort} Principal Representatives`}
                description={`Brand-side representatives collaborating with Team S for ${brand.name}.`}
                action={
                  <Link
                    to="/principals"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-bluetti-ink hover:underline dark:text-bluetti"
                  >
                    <Handshake className="h-4 w-4" aria-hidden="true" />
                    <span>All Principals</span>
                  </Link>
                }
              />
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {principalMembers.map((member) => (
                  <MemberCard key={member.id} member={member} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. INITIATIVES, CAMPAIGNS & PROJECTS */}
      <section className="bg-section-tint border-t border-slate-200/80 py-16 sm:py-20 dark:border-white/10 dark:bg-obsidian dark:bg-none">
        <div className="container-page">
          <SectionHeader
            eyebrow="Initiatives & Campaigns"
            title={`${brandShort} Projects`}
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
      <section className="bg-section-soft border-t border-slate-200/80 py-16 sm:py-20 dark:border-white/10 dark:bg-charcoal/40 dark:bg-none">
        <div className="container-page grid gap-10 lg:grid-cols-2">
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

          <div>
            <div className="mb-5 flex items-center gap-2.5">
              <Compass className="h-5 w-5 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Future Objectives
              </h2>
            </div>
            {visionItems.length > 0 ? (
              <div className="space-y-4">
                {visionItems.map((item) => {
                  const imgUrl = getPublicMediaUrl(item.image_path)
                  return (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white/90 shadow-xs dark:border-white/10 dark:bg-charcoal/90"
                  >
                    {imgUrl && (
                      <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-obsidian">
                        <img
                          src={imgUrl}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5">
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
                  </div>
                  )
                })}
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

      {/* 7. OPTIONAL GALLERY */}
      {galleryUrls.length > 0 && (
        <section className="bg-section-tint border-t border-slate-200/80 py-16 dark:border-white/10 dark:bg-obsidian dark:bg-none">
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
