import { getPublicMediaUrl } from '../../lib/storage'

const SIZES = {
  sm: 'h-14 w-14 text-base rounded-2xl',
  md: 'h-20 w-20 text-xl rounded-2xl',
  lg: 'h-28 w-28 text-3xl rounded-2xl',
  xl: 'h-40 w-40 text-4xl rounded-3xl',
}

const TONES = {
  corsair: 'bg-obsidian text-corsair border-corsair/45',
  bluetti: 'bg-sky-50 text-bluetti-ink border-bluetti/40 dark:bg-bluetti/15 dark:text-bluetti',
  hiksemi: 'bg-red-50 text-hiksemi-ink border-hiksemi/40 dark:bg-hiksemi/15 dark:text-hiksemi',
  idcooling:
    'bg-orange-50 text-idcooling-ink border-idcooling/40 dark:bg-idcooling/15 dark:text-idcooling',
  lead: 'bg-gradient-to-br from-obsidian via-charcoal to-obsidian text-white border-white/25',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-white/10 dark:text-slate-200 dark:border-white/15',
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'TS'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export default function Avatar({ name, photoPath, tone = 'neutral', size = 'md', className = '' }) {
  const url = getPublicMediaUrl(photoPath)
  const sizeClass = SIZES[size] || SIZES.md
  const toneClass = TONES[tone] || TONES.neutral

  if (url) {
    return (
      <img
        src={url}
        alt={name}
        loading="lazy"
        className={`shrink-0 border border-slate-200/90 object-cover object-top shadow-sm dark:border-white/15 ${sizeClass} ${className}`}
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center border font-display font-extrabold shadow-xs ${sizeClass} ${toneClass} ${className}`}
    >
      {getInitials(name)}
    </div>
  )
}
