const VARIANTS = {
  corsair: 'bg-obsidian text-corsair border-corsair/40',
  'corsair-light':
    'bg-amber-50 text-corsair-ink border-amber-300 dark:bg-corsair/15 dark:text-corsair dark:border-corsair/35',
  bluetti:
    'bg-sky-50 text-bluetti-ink border-sky-200 dark:bg-bluetti/15 dark:text-bluetti dark:border-bluetti/35',
  'bluetti-dark': 'bg-bluetti/15 text-bluetti border-bluetti/30',
  lead: 'bg-slate-900 text-white border-slate-700 dark:bg-white/10 dark:border-white/20',
  neutral:
    'bg-slate-100 text-slate-700 border-slate-200 dark:bg-white/10 dark:text-slate-300 dark:border-white/15',
  success:
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  warning:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
}

export default function Badge({ children, variant = 'neutral', className = '' }) {
  const style = VARIANTS[variant] || VARIANTS.neutral
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${style} ${className}`}
    >
      {children}
    </span>
  )
}
