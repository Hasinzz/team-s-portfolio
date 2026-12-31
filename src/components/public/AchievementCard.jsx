import { CheckCircle2, Calendar } from 'lucide-react'
import { getPublicMediaUrl } from '../../lib/storage'
import Badge from '../ui/Badge'

export default function AchievementCard({ achievement }) {
  const imageUrl = getPublicMediaUrl(achievement.image_path)
  const theme = achievement.brand?.theme

  return (
    <article className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white/90 shadow-sm backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-charcoal/90">
      <div>
        {imageUrl && (
          <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-obsidian">
            <img src={imageUrl} alt={achievement.title} loading="lazy" className="h-full w-full object-cover" />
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
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{achievement.title}</h3>
          {achievement.description && (
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{achievement.description}</p>
          )}
          {achievement.measurable_outcome && achievement.outcome_verified && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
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
  )
}
