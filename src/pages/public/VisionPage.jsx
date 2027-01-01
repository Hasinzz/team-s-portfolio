import { Compass, Info, Layers, Sparkles, TrendingUp, Users } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import { getPublishedVisionItems } from '../../services/visionService'
import { VISION_PILLAR_LABELS } from '../../lib/constants'
import { getPublicMediaUrl } from '../../lib/storage'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import Badge from '../../components/ui/Badge'

const PILLAR_META = [
  {
    key: 'market_expansion',
    title: 'Market Expansion',
    icon: TrendingUp,
    summary:
      'Proposed direction: strengthen authorized dealer coverage, retail visibility, and nationwide availability for Corsair and BLUETTI.',
  },
  {
    key: 'customer_experience',
    title: 'Customer Experience',
    icon: Users,
    summary:
      'Proposed direction: streamline pre-purchase sizing guidance, installation onboarding, and responsive after-sales workflows.',
  },
  {
    key: 'digital_transformation',
    title: 'Digital Transformation',
    icon: Layers,
    summary:
      'Proposed direction: develop practical web utilities and digital workflows that support dealers and end-customers.',
  },
  {
    key: 'brand_community',
    title: 'Brand Awareness & Community',
    icon: Sparkles,
    summary:
      'Proposed direction: foster sustained local engagement with PC builders, creators, and portable-energy adopters across Bangladesh.',
  },
]

const PROGRESS_LABELS = {
  proposed: 'Proposed',
  planned: 'Planned',
  in_progress: 'In Progress',
  achieved: 'Achieved',
  on_hold: 'On Hold',
}

export default function VisionPage() {
  useDocumentTitle('Future Vision')
  const { data, loading, error, refetch } = useQuery(() => getPublishedVisionItems(), [])

  const items = data ?? []

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div className="glow-corsair pointer-events-none absolute -left-32 -top-28 h-[26rem] w-[26rem]" />
        <div className="glow-bluetti pointer-events-none absolute -right-32 top-0 h-[28rem] w-[28rem]" />
        <div className="container-page relative py-16 sm:py-24">
          <p className="text-xs font-bold uppercase tracking-widest text-bluetti">Strategic Direction</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">
            Future Vision &amp; Roadmap
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Strategic pillars and planned objectives shaping the next phase of Corsair and BLUETTI
            operations within Smart Technologies (BD) Ltd.
          </p>
        </div>
        <div className="h-1 w-full bg-gradient-to-r from-corsair via-sky-300 to-bluetti" />
      </section>

      <section className="bg-section-tint py-14 sm:py-20 dark:bg-obsidian dark:bg-none">
        <div className="container-page space-y-12">
          {/* Disclaimer Banner */}
          <div className="flex items-start gap-3.5 rounded-2xl border border-sky-200/80 bg-white/90 p-5 text-sm text-slate-700 shadow-xs backdrop-blur-xs dark:border-bluetti/30 dark:bg-charcoal/90 dark:text-slate-300">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
            <p>
              The strategic pillars below represent <strong>proposed organizational directions</strong>{' '}
              for Team S planning, not binding company commitments. Specific roadmap milestones are
              published as they are approved by management.
            </p>
          </div>

          {/* 4 Strategic Pillars */}
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              Core Strategic Pillars
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {PILLAR_META.map(({ key, title, icon: Icon, summary }) => (
                <div
                  key={key}
                  className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs dark:border-white/10 dark:bg-charcoal/90"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-bluetti-ink dark:bg-bluetti/15 dark:text-bluetti">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Published Roadmap Objectives */}
          <div>
            <div className="mb-6 flex items-center gap-2.5">
              <Compass className="h-5 w-5 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                Published Roadmap Objectives
              </h2>
            </div>

            {error && <ErrorBanner message={error} onRetry={refetch} />}

            {loading ? (
              <Spinner label="Loading roadmap…" />
            ) : items.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2">
                {items.map((item) => {
                  const imgUrl = getPublicMediaUrl(item.image_path)
                  return (
                  <article
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white/90 shadow-xs backdrop-blur-xs dark:border-white/10 dark:bg-charcoal/90"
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
                    <div className="p-6">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <Badge variant="bluetti">{VISION_PILLAR_LABELS[item.pillar] || item.pillar}</Badge>
                      {item.brand && (
                        <Badge
                          variant={
                            item.brand.theme === 'corsair'
                              ? 'corsair-light'
                              : item.brand.theme === 'hiksemi'
                                ? 'hiksemi'
                                : item.brand.theme === 'idcooling'
                                  ? 'idcooling'
                                  : 'bluetti'
                          }
                        >
                          {item.brand.theme === 'corsair'
                            ? 'Corsair'
                            : item.brand.theme === 'hiksemi'
                              ? 'Hiksemi'
                              : item.brand.theme === 'idcooling'
                                ? 'IDCOOLING'
                                : 'BLUETTI'}
                        </Badge>
                      )}
                      {item.target_period && <Badge variant="neutral">{item.target_period}</Badge>}
                      <Badge variant={item.progress === 'achieved' ? 'success' : 'warning'}>
                        {PROGRESS_LABELS[item.progress] || item.progress}
                      </Badge>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {item.description}
                      </p>
                    )}
                    </div>
                  </article>
                  )
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-8 text-center text-sm text-slate-600 dark:border-white/15 dark:bg-charcoal/80 dark:text-slate-400">
                Specific roadmap objectives are currently in draft review and will be published here
                once confirmed by Team S leadership.
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
