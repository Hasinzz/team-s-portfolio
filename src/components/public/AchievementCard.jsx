import { useState } from 'react'
import { Calendar, CheckCircle2, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { getPublicMediaUrl } from '../../lib/storage'
import Badge from '../ui/Badge'

export default function AchievementCard({ achievement }) {
  const theme = achievement.brand?.theme

  const rawPaths = Array.from(
    new Set([
      ...(achievement.image_path ? [achievement.image_path] : []),
      ...(Array.isArray(achievement.gallery_paths) ? achievement.gallery_paths : []),
    ]),
  )
  const photos = rawPaths.map((p) => getPublicMediaUrl(p)).filter(Boolean)

  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const safeIndex = activeIndex < photos.length ? activeIndex : 0
  const currentPhoto = photos[safeIndex] || null
  const hasMultiple = photos.length > 1

  const prevPhoto = () => setActiveIndex((i) => (i - 1 + photos.length) % photos.length)
  const nextPhoto = () => setActiveIndex((i) => (i + 1) % photos.length)

  return (
    <>
      <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-sm backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-charcoal/95">
        <div>
          {currentPhoto && (
            <div className="relative bg-slate-100 dark:bg-obsidian">
              {/* Post-sized landscape photo container */}
              <div className="group relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src={currentPhoto}
                  alt={`${achievement.title} — photo ${safeIndex + 1}`}
                  loading="lazy"
                  onClick={() => setLightboxOpen(true)}
                  className="h-full w-full cursor-zoom-in object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="View full-size photo"
                  className="absolute right-3 top-3 rounded-lg bg-obsidian/70 p-2 text-white opacity-90 backdrop-blur-xs transition-opacity hover:bg-obsidian"
                >
                  <Expand className="h-4 w-4" aria-hidden="true" />
                </button>

                {hasMultiple && (
                  <>
                    <button
                      type="button"
                      onClick={prevPhoto}
                      aria-label="Previous photo"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-obsidian/70 p-1.5 text-white backdrop-blur-xs hover:bg-obsidian"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={nextPhoto}
                      aria-label="Next photo"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-obsidian/70 p-1.5 text-white backdrop-blur-xs hover:bg-obsidian"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="absolute bottom-2.5 right-3 rounded-full bg-obsidian/75 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                      {safeIndex + 1} / {photos.length}
                    </span>
                  </>
                )}
              </div>

              {/* Thumbnail strip for multi-photo posts */}
              {hasMultiple && (
                <div className="flex gap-1.5 overflow-x-auto border-t border-slate-200/80 bg-slate-50/90 p-2 dark:border-white/10 dark:bg-obsidian/80">
                  {photos.map((url, idx) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Show photo ${idx + 1}`}
                      className={`h-11 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                        idx === safeIndex
                          ? 'border-bluetti opacity-100'
                          : 'border-transparent opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img src={url} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <Badge
                variant={
                  theme === 'corsair'
                    ? 'corsair-light'
                    : theme === 'hiksemi'
                      ? 'hiksemi'
                      : theme === 'idcooling'
                        ? 'idcooling'
                        : theme === 'bluetti'
                          ? 'bluetti'
                          : 'lead'
                }
              >
                {achievement.brand
                  ? theme === 'corsair'
                    ? 'Corsair'
                    : theme === 'hiksemi'
                      ? 'Hiksemi'
                      : theme === 'idcooling'
                        ? 'IDCOOLING'
                        : 'BLUETTI'
                  : 'Team-Wide'}
              </Badge>
              {achievement.achieved_on && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  {new Date(achievement.achieved_on).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                  })}
                </span>
              )}
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {achievement.title}
            </h3>
            {achievement.description && (
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {achievement.description}
              </p>
            )}
            {achievement.measurable_outcome && achievement.outcome_verified && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>{achievement.measurable_outcome}</span>
              </div>
            )}
          </div>
        </div>

        {achievement.contributors?.length > 0 && (
          <div className="border-t border-slate-100 px-6 py-3.5 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
            Contributors:{' '}
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {achievement.contributors.map((c) => c.full_name).join(', ')}
            </span>
          </div>
        )}
      </article>

      {/* Full-screen Lightbox for viewing group/event photos clearly */}
      {lightboxOpen && currentPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={achievement.title}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close photo viewer"
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>

          {hasMultiple && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                prevPhoto()
              }}
              aria-label="Previous photo"
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] max-w-5xl flex-col items-center gap-3"
          >
            <img
              src={currentPhoto}
              alt={`${achievement.title} — photo ${safeIndex + 1}`}
              className="max-h-[80vh] max-w-full rounded-xl object-contain shadow-2xl"
            />
            <p className="text-xs font-medium text-slate-300">
              {achievement.title}
              {hasMultiple ? ` · Photo ${safeIndex + 1} of ${photos.length}` : ''}
            </p>
          </div>

          {hasMultiple && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                nextPhoto()
              }}
              aria-label="Next photo"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}
        </div>
      )}
    </>
  )
}
