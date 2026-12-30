import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'

export default function MemberCard({ member, variant = 'standard' }) {
  const theme = member.brand?.theme
  const isLead = variant === 'lead' || !member.manager_id

  if (isLead && variant === 'lead') {
    return (
      <Link
        to={`/team/${member.slug}`}
        className="group relative block overflow-hidden rounded-2xl border border-slate-700/80 bg-gradient-to-br from-obsidian via-charcoal to-obsidian p-6 text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:border-bluetti/40 hover:shadow-xl sm:p-8 dark:border-white/15"
      >
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-corsair via-white to-bluetti" />
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-center">
          <Avatar name={member.full_name} photoPath={member.photo_path} tone="lead" size="lg" />
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge variant="lead">{member.role_label || 'Team Lead'}</Badge>
              <Badge variant="corsair">Corsair</Badge>
              <Badge variant="bluetti-dark">BLUETTI</Badge>
            </div>
            <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">{member.full_name}</h3>
            <p className="mt-1 text-sm font-medium text-slate-300">{member.designation}</p>
            {member.short_intro && (
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400">{member.short_intro}</p>
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-bluetti transition-transform group-hover:translate-x-1">
            View profile <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </Link>
    )
  }

  const accentBar =
    theme === 'corsair'
      ? 'bg-corsair'
      : theme === 'bluetti'
        ? 'bg-bluetti'
        : 'bg-gradient-to-r from-corsair to-bluetti'

  const avatarTone = theme === 'corsair' ? 'corsair' : theme === 'bluetti' ? 'bluetti' : 'lead'
  const badgeVariant = theme === 'corsair' ? 'corsair-light' : theme === 'bluetti' ? 'bluetti' : 'lead'
  const hoverBorder =
    theme === 'corsair'
      ? 'hover:border-amber-400/70 dark:hover:border-corsair/50'
      : theme === 'bluetti'
        ? 'hover:border-sky-400/70 dark:hover:border-bluetti/50'
        : 'hover:border-slate-300 dark:hover:border-white/25'

  return (
    <Link
      to={`/team/${member.slug}`}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-sm backdrop-blur-xs transition-all duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-charcoal/90 ${hoverBorder}`}
    >
      <div className={`absolute inset-x-0 top-0 h-1 ${accentBar}`} />
      <div>
        <div className="mb-5 flex items-start justify-between gap-3">
          <Avatar name={member.full_name} photoPath={member.photo_path} tone={avatarTone} size="md" />
          <Badge variant={badgeVariant}>
            {member.brand ? (theme === 'corsair' ? 'Corsair' : 'BLUETTI') : member.role_label || 'Leadership'}
          </Badge>
        </div>
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          {member.full_name}
        </h3>
        <p className="mt-0.5 text-sm font-medium text-slate-600 dark:text-slate-300">{member.designation}</p>
        {member.short_intro && (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {member.short_intro}
          </p>
        )}
      </div>
      <div className="mt-5 flex items-center gap-1.5 border-t border-slate-100 pt-4 text-xs font-semibold text-bluetti-ink dark:border-white/10 dark:text-bluetti">
        <span>View profile</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </div>
    </Link>
  )
}
