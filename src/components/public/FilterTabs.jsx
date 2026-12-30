/**
 * Accessible filter pill bar used on Team, Brand, Achievements, and Initiatives pages.
 */
export default function FilterTabs({ options = [], value, onChange, label = 'Filter items' }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => {
        const active = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-all ${
              active
                ? 'border-obsidian bg-obsidian text-white shadow-xs dark:border-bluetti dark:bg-bluetti dark:text-obsidian'
                : 'border-slate-200 bg-white/90 text-slate-700 hover:border-slate-300 hover:bg-white dark:border-white/10 dark:bg-charcoal dark:text-slate-300 dark:hover:border-white/25 dark:hover:text-white'
            }`}
          >
            <span>{option.label}</span>
            {typeof option.count === 'number' && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  active
                    ? 'bg-white/20 text-white dark:bg-obsidian/20 dark:text-obsidian'
                    : 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400'
                }`}
              >
                {option.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
