import {
  Award,
  Compass,
  Cpu,
  Headphones,
  Layers,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react'
import RgbBorder from '../ui/RgbBorder'
import SectionHeader from '../ui/SectionHeader'

const ICON_MAP = {
  shield: ShieldCheck,
  cpu: Cpu,
  award: Award,
  users: Users,
  zap: Zap,
  compass: Compass,
  headphones: Headphones,
  layers: Layers,
  sparkles: Sparkles,
}

/**
 * Editable Brand Value section replacing the product catalog on public brand pages.
 * Reads `brand.value_points` from Supabase (managed via /admin/brands).
 */
export default function BrandValueSection({ brand }) {
  const theme = brand.theme || 'team'
  const points = Array.isArray(brand.value_points) ? brand.value_points : []

  const iconStyle =
    theme === 'corsair'
      ? 'bg-obsidian text-corsair dark:bg-corsair/15 dark:text-corsair'
      : theme === 'bluetti'
        ? 'bg-sky-50 text-bluetti-ink dark:bg-bluetti/15 dark:text-bluetti'
        : theme === 'hiksemi'
          ? 'bg-red-50 text-hiksemi-ink dark:bg-hiksemi/15 dark:text-hiksemi'
          : theme === 'idcooling'
            ? 'bg-orange-50 text-idcooling-ink dark:bg-idcooling/15 dark:text-idcooling'
            : 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-white'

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
    <section className="bg-section-soft py-16 sm:py-24 dark:bg-charcoal/40 dark:bg-none">
      <div className="container-page">
        <SectionHeader
          eyebrow="Brand Value & Stewardship"
          title={`Why ${brandShort} with Team S`}
          description={
            brand.focus_statement ||
            `How Team S at Smart Technologies (BD) Ltd. delivers authentic brand value, partner enablement, and customer confidence for ${brandShort} in Bangladesh.`
          }
        />

        {points.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {points.map((point, idx) => {
              const Icon = ICON_MAP[point.icon] || Sparkles
              return (
                <RgbBorder key={point.title || idx} variant={theme} mode="hover" rounded="rounded-2xl">
                  <article className="flex h-full flex-col rounded-[14.5px] bg-white/95 p-6 shadow-xs backdrop-blur-xs sm:p-7 dark:bg-charcoal/95">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconStyle}`}
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <span className="font-display text-xs font-bold uppercase tracking-widest text-slate-400">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {point.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {point.description}
                    </p>
                  </article>
                </RgbBorder>
              )
            })}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white/80 p-8 text-sm text-slate-600 dark:border-white/15 dark:bg-charcoal/80 dark:text-slate-400">
            Brand value highlights for {brand.name} can be configured in the Admin Dashboard under{' '}
            <strong>Brand Management</strong>.
          </div>
        )}
      </div>
    </section>
  )
}
