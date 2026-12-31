import { Link } from 'react-router'

/** Team S monogram + wordmark. `tone` switches text colour for dark or light backgrounds. */
export default function Logo({ tone = 'dark', subtitle = true }) {
  const onDark = tone === 'dark'

  return (
    <Link to="/" className="group flex items-center gap-3" aria-label="Team S home">
      <span className="rgb-frame rgb-frame-team rounded-xl shadow-sm">
        <span className="flex h-10 w-10 items-center justify-center rounded-[10.5px] bg-obsidian">
          <span className="font-display text-lg font-extrabold text-white transition-transform duration-200 group-hover:scale-110">
            S
          </span>
        </span>
      </span>
      <span className="flex flex-col leading-tight">
        <span className={`font-display text-lg font-bold ${onDark ? 'text-white' : 'text-obsidian'}`}>
          Team <span className={onDark ? 'text-bluetti' : 'text-bluetti-ink'}>S</span>
        </span>
        {subtitle && (
          <span
            className={`text-[11px] font-medium uppercase tracking-wide ${onDark ? 'text-slate-400' : 'text-slate-500'}`}
          >
            Smart Technologies (BD)
          </span>
        )}
      </span>
    </Link>
  )
}
