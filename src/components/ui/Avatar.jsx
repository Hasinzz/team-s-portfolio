import { getPublicMediaUrl } from '../../lib/storage'

const SIZES = {
  sm: 'h-10 w-10 text-sm rounded-xl',
  md: 'h-14 w-14 text-lg rounded-2xl',
  lg: 'h-20 w-20 text-2xl rounded-2xl',
  xl: 'h-28 w-28 text-3xl rounded-3xl',
}

const TONES = {
  corsair: 'bg-obsidian text-corsair border-corsair/40',
  bluetti: 'bg-sky-50 text-bluetti-ink border-bluetti/35',
  lead: 'bg-gradient-to-br from-obsidian via-charcoal to-obsidian text-white border-white/20',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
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
        className={`shrink-0 border border-slate-200 object-cover ${sizeClass} ${className}`}
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center border font-display font-extrabold ${sizeClass} ${toneClass} ${className}`}
    >
      {getInitials(name)}
    </div>
  )
}
