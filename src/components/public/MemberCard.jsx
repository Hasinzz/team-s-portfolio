import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'
import RgbBorder from '../ui/RgbBorder'

function brandLabel(brand) {
  if (!brand) return ''
  if (brand.theme === 'corsair') return 'Corsair'
  if (brand.theme === 'bluetti') return 'BLUETTI'
  if (brand.theme === 'hiksemi') return 'Hiksemi'
  if (brand.theme === 'idcooling') return 'IDCOOLING'
  return brand.name
}

function brandBadgeVariant(theme, onDark = false) {
  if (theme === 'corsair') return onDark ? 'corsair' : 'corsair-light'
  if (theme === 'bluetti') return onDark ? 'bluetti-dark' : 'bluetti'
  if (theme === 'hiksemi') return onDark ? 'hiksemi-dark' : 'hiksemi'
  if (theme === 'idcooling') return onDark ? 'idcooling-dark' : 'idcooling'
  return 'neutral'
}

export default function MemberCard({ member, variant = 'standard' }) {
  const brands = Array.isArray(member.brands) && member.brands.length > 0
    ? member.brands
    : member.brand
      ? [member.brand]
      : []

  const primaryTheme = brands[0]?.theme
  const isMultiBrand = brands.length > 1
  const isPrincipal = member.affiliation === 'principal'
  const isLead = variant === 'lead' || (!isPrincipal && !member.manager_id)

  const rgbVariant = isLead || isMultiBrand ? 'team' : primaryTheme || 'team'
  const avatarTone = isLead ? 'lead' : primaryTheme || 'neutral'

  if (isLead && variant === 'lead') {
    return (
      <RgbBorder variant="team" mode="always" rounded="rounded-2xl" className="neon-pulse-lead">
        <Link
          to={`/team/${member.slug}`}
          className="group relative block overflow-hidden rounded-[14.5px] bg-gradient-to-br from-obsidian via-charcoal to-obsidian p-6 text-white transition-all duration-200 sm:p-8"
        >
          <div className="flex flex-col items-start gap-6 md:flex-row md:items-center">
            <Avatar
              name={member.full_name}
              photoPath={member.photo_path}
              tone="lead"
              size="lg"
              className="ring-2 ring-white/20"
            />
            <div className="min-w-0 flex-1">
              <div className="mb-2.5 flex flex-wrap items-center gap-2">
                <Badge variant="lead">{member.role_label || 'Team Lead'}</Badge>
                <Badge variant="corsair">Corsair</Badge>
                <Badge variant="bluetti-dark">BLUETTI</Badge>
                <Badge variant="hiksemi-dark">Hiksemi</Badge>
                <Badge variant="idcooling-dark">IDCOOLING</Badge>
              </div>
              <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                {member.full_name}
              </h3>
              <p className="mt-1 text-sm font-medium text-slate-300">{member.designation}</p>
              {member.short_intro && (
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400">
                  {member.short_intro}
                </p>
              )}
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-bluetti transition-transform group-hover:translate-x-1">
              View profile <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </RgbBorder>
    )
  }

  return (
    <RgbBorder
      variant={rgbVariant}
      mode={isPrincipal ? 'always' : 'hover'}
      rounded="rounded-2xl"
      className="h-full transition-transform duration-200 hover:-translate-y-1"
    >
      <Link
        to={`/team/${member.slug}`}
        className="group flex h-full flex-col justify-between overflow-hidden rounded-[14.5px] bg-white/95 p-6 shadow-xs backdrop-blur-xs dark:bg-charcoal/95"
      >
        <div>
          <div className="mb-5 flex items-start justify-between gap-3">
            <Avatar name={member.full_name} photoPath={member.photo_path} tone={avatarTone} size="md" />
            <div className="flex flex-wrap justify-end gap-1.5">
              {isPrincipal && <Badge variant="principal">Principal</Badge>}
              {brands.length > 0 ? (
                brands.map((b) => (
                  <Badge key={b.id} variant={brandBadgeVariant(b.theme)}>
                    {brandLabel(b)}
                  </Badge>
                ))
              ) : (
                <Badge variant="lead">{member.role_label || 'Leadership'}</Badge>
              )}
            </div>
          </div>

          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {member.full_name}
          </h3>
          <p className="mt-0.5 text-sm font-medium text-slate-600 dark:text-slate-300">
            {member.designation}
          </p>
          {member.short_intro && (
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {member.short_intro}
            </p>
          )}
        </div>

        <div className="mt-5 flex items-center gap-1.5 border-t border-slate-100 pt-4 text-xs font-semibold text-bluetti-ink dark:border-white/10 dark:text-bluetti">
          <span>View profile</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </div>
      </Link>
    </RgbBorder>
  )
}
