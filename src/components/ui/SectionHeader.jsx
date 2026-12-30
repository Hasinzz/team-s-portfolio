export default function SectionHeader({
  eyebrow,
  title,
  description,
  action = null,
  align = 'left',
  tone = 'light',
}) {
  const onDark = tone === 'dark'
  const centered = align === 'center'

  return (
    <div
      className={`flex flex-col gap-4 ${
        centered ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between'
      }`}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <p
            className={`text-xs font-bold uppercase tracking-widest ${
              onDark ? 'text-bluetti' : 'text-bluetti-ink dark:text-bluetti'
            }`}
          >
            {eyebrow}
          </p>
        )}
        <h2
          className={`mt-2 font-display text-3xl font-bold sm:text-4xl ${
            onDark ? 'text-white' : 'text-slate-900 dark:text-white'
          }`}
        >
          {title}
        </h2>
        {description && (
          <p
            className={`mt-3 text-base leading-relaxed ${
              onDark ? 'text-slate-400' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
