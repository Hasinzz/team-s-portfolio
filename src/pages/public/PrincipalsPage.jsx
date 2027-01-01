import { Link } from 'react-router'
import { ArrowRight, Building2, Handshake, Users } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import { getPublishedBrands } from '../../services/brandService'
import { getPublishedPrincipals } from '../../services/teamService'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import RgbBorder, { RgbDivider } from '../../components/ui/RgbBorder'
import Badge from '../../components/ui/Badge'
import MemberCard from '../../components/public/MemberCard'

async function fetchPrincipalData() {
  const [brands, principals] = await Promise.all([
    getPublishedBrands(),
    getPublishedPrincipals(),
  ])
  return { brands, principals }
}

const BRAND_ORDER = ['corsair', 'bluetti', 'hiksemi', 'idcooling']

export default function PrincipalsPage() {
  useDocumentTitle('Principal Representatives')
  const { data, loading, error, refetch } = useQuery(fetchPrincipalData, [])

  const brands = [...(data?.brands ?? [])].sort((a, b) => {
    const ia = BRAND_ORDER.indexOf(a.theme)
    const ib = BRAND_ORDER.indexOf(b.theme)
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
  })
  const principals = data?.principals ?? []

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div className="glow-corsair pointer-events-none absolute -left-32 -top-28 h-[26rem] w-[26rem]" />
        <div className="glow-bluetti pointer-events-none absolute right-0 top-0 h-[26rem] w-[26rem]" />
        <div className="glow-hiksemi pointer-events-none absolute bottom-[-8rem] left-1/2 h-[22rem] w-[22rem] -translate-x-1/2" />
        <div className="container-page relative py-16 sm:py-24">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-semibold text-slate-200">
            <Handshake className="h-3.5 w-3.5 text-bluetti" aria-hidden="true" />
            <span>Brand Principal Partners</span>
          </div>
          <h1 className="max-w-3xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">
            Principal Representatives
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Dedicated representatives from our global brand principals—Corsair, BLUETTI, Hiksemi, and
            IDCOOLING—collaborating directly with Team S at Smart Technologies (BD) Ltd. to strengthen
            brand strategy and local market presence.
          </p>
        </div>
        <RgbDivider variant="team" />
      </section>

      <section className="bg-section-tint min-h-[55vh] py-14 sm:py-20 dark:bg-obsidian dark:bg-none">
        <div className="container-page space-y-12">
          {error && <ErrorBanner message={error} onRetry={refetch} />}

          {loading ? (
            <Spinner label="Loading principal brands…" />
          ) : (
            brands.map((brand) => {
              const theme = brand.theme || 'team'
              const members = principals.filter((m) =>
                (m.brands || []).some((b) => b.id === brand.id),
              )

              const badgeVariant =
                theme === 'corsair'
                  ? 'corsair'
                  : theme === 'bluetti'
                    ? 'bluetti'
                    : theme === 'idcooling'
                      ? 'idcooling'
                      : 'hiksemi'

              const brandShort =
                theme === 'corsair'
                  ? 'Corsair'
                  : theme === 'bluetti'
                    ? 'BLUETTI'
                    : theme === 'hiksemi'
                      ? 'Hiksemi'
                      : theme === 'idcooling'
                        ? 'IDCOOLING'
                        : brand.name

              return (
                <RgbBorder key={brand.id} variant={theme} mode="always" rounded="rounded-3xl" className="shadow-md">
                  <div className="rounded-[22.5px] bg-white/95 p-6 sm:p-8 dark:bg-charcoal/95">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5 dark:border-white/10">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <Badge variant={badgeVariant}>{brandShort} Principal</Badge>
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            {brand.category_label}
                          </span>
                        </div>
                        <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                          {brandShort} — Principal Team
                        </h2>
                      </div>

                      <Link
                        to={`/brands/${brand.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-surface px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-slate-300 dark:border-white/15 dark:bg-obsidian dark:text-slate-200 dark:hover:border-white/30"
                      >
                        <span>Explore {brandShort}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>

                    {members.length > 0 ? (
                      <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {members.map((member) => (
                          <MemberCard key={member.id} member={member} />
                        ))}
                      </div>
                    ) : (
                      <div className="mt-6 flex items-start gap-4 rounded-2xl border border-dashed border-slate-300/90 bg-slate-50/70 p-6 dark:border-white/15 dark:bg-obsidian/50">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-200/70 text-slate-600 dark:bg-white/10 dark:text-slate-300">
                          <Building2 className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                            {brandShort} Principal Representatives — Coming Soon
                          </p>
                          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                            Principal-side contacts for {brandShort} will be listed here once
                            announced and published via the Team S administration portal.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </RgbBorder>
              )
            })
          )}

          {/* Cross-link to Team S internal directory */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white/90 p-6 dark:border-white/10 dark:bg-charcoal/90">
            <div className="flex items-center gap-3">
              <Users className="h-5 w-5 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
              <p className="text-sm text-slate-700 dark:text-slate-300">
                Looking for Smart Technologies (BD) Ltd.&apos;s internal product management division?
              </p>
            </div>
            <Link
              to="/team"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-bluetti-ink hover:underline dark:text-bluetti"
            >
              <span>View Team S Organization</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
