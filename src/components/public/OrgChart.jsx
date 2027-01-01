import { Link } from 'react-router'
import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'
import RgbBorder from '../ui/RgbBorder'

const BRAND_ORDER = ['corsair', 'bluetti', 'hiksemi', 'idcooling']

function groupDisplayName(brand) {
  if (brand.theme === 'corsair') return 'Team Corsair'
  if (brand.theme === 'bluetti') return 'Team BLUETTI'
  if (brand.theme === 'hiksemi') return 'Team Hiksemi'
  if (brand.theme === 'idcooling') return 'Team IDCOOLING'
  return brand.name
}

/**
 * Dynamically renders the Team S reporting hierarchy from `team_members.manager_id`
 * and multi-brand `team_member_brands`. Principal-side reps are excluded automatically.
 */
export default function OrgChart({ members = [] }) {
  const teamOnly = members.filter((m) => (m.affiliation || 'team_s') === 'team_s')
  if (!teamOnly.length) return null

  const leads = teamOnly.filter((m) => !m.manager_id)
  const leadIds = new Set(leads.map((l) => l.id))
  const reports = teamOnly.filter((m) => m.manager_id && leadIds.has(m.manager_id))

  // Group direct reports under every brand they belong to (so multi-brand members appear in each)
  const groupMap = new Map()
  for (const member of reports) {
    const assigned =
      Array.isArray(member.brands) && member.brands.length > 0
        ? member.brands
        : member.brand
          ? [member.brand]
          : []

    for (const b of assigned) {
      if (!groupMap.has(b.slug)) {
        groupMap.set(b.slug, {
          key: b.slug,
          name: groupDisplayName(b),
          theme: b.theme || 'team',
          members: [],
        })
      }
      const list = groupMap.get(b.slug).members
      if (!list.some((existing) => existing.id === member.id)) {
        list.push(member)
      }
    }
  }

  const brandGroups = Array.from(groupMap.values()).sort((a, b) => {
    const ia = BRAND_ORDER.indexOf(a.theme)
    const ib = BRAND_ORDER.indexOf(b.theme)
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
  })

  const gridCols =
    brandGroups.length >= 4
      ? 'md:grid-cols-2 xl:grid-cols-4'
      : brandGroups.length === 3
        ? 'lg:grid-cols-3'
        : brandGroups.length === 2
          ? 'md:grid-cols-2'
          : 'grid-cols-1'

  return (
    <div className="flex flex-col items-center">
      {/* Top Tier: Division Team Lead */}
      <div className="flex w-full max-w-lg flex-col items-center gap-4">
        {leads.map((lead) => (
          <RgbBorder
            key={lead.id}
            variant="team"
            mode="always"
            rounded="rounded-2xl"
            className="neon-pulse-lead w-full"
          >
            <Link
              to={`/team/${lead.slug}`}
              className="group block w-full overflow-hidden rounded-[14.5px] bg-obsidian p-5 text-white transition-colors hover:bg-charcoal"
            >
              <div className="flex items-center gap-4">
                <Avatar name={lead.full_name} photoPath={lead.photo_path} tone="lead" size="md" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="lead">{lead.role_label || 'Team Lead'}</Badge>
                    <span className="text-[11px] font-semibold text-slate-400">
                      Corsair · BLUETTI · Hiksemi · IDCOOLING
                    </span>
                  </div>
                  <p className="mt-1 font-display text-xl font-bold text-white group-hover:text-bluetti">
                    {lead.full_name}
                  </p>
                  <p className="text-xs text-slate-300">{lead.designation}</p>
                </div>
              </div>
            </Link>
          </RgbBorder>
        ))}
      </div>

      {/* Connector trunk & Brand Columns */}
      {brandGroups.length > 0 && (
        <div className="flex w-full flex-col items-center">
          <div className="h-8 w-0.5 bg-slate-300 dark:bg-white/20" aria-hidden="true" />
          {brandGroups.length > 1 && (
            <div
              className="hidden h-0.5 w-2/3 bg-slate-300 lg:block dark:bg-white/20"
              aria-hidden="true"
            />
          )}

          <div className={`grid w-full gap-6 ${gridCols}`}>
            {brandGroups.map((group) => {
              const isCorsair = group.theme === 'corsair'
              const isBluetti = group.theme === 'bluetti'
              const isHiksemi = group.theme === 'hiksemi'
              const isIdcooling = group.theme === 'idcooling'

              const panelClass = isCorsair
                ? 'bg-obsidian text-white dark:bg-charcoal'
                : isHiksemi
                  ? 'bg-gradient-to-br from-[#19090c] via-obsidian to-charcoal text-white'
                  : isIdcooling
                    ? 'bg-gradient-to-br from-[#1c1006] via-obsidian to-charcoal text-white'
                    : isBluetti
                      ? 'bg-gradient-to-br from-white via-sky-50/70 to-white text-slate-900 dark:bg-charcoal dark:bg-none dark:text-white'
                      : 'bg-white text-slate-900 dark:bg-charcoal dark:text-white'

              const darkPanel = isCorsair || isHiksemi || isIdcooling

              return (
                <div key={group.key} className="flex flex-col items-center">
                  <div
                    className="hidden h-6 w-0.5 bg-slate-300 lg:block dark:bg-white/20"
                    aria-hidden="true"
                  />
                  <RgbBorder variant={group.theme} mode="always" rounded="rounded-2xl" className="w-full h-full shadow-md">
                    <div className={`h-full w-full rounded-[14.5px] p-5 ${panelClass}`}>
                      <div className="mb-4 flex items-center justify-between border-b border-current/10 pb-3">
                        <h3
                          className={`font-display text-base font-bold ${
                            isCorsair
                              ? 'text-corsair'
                              : isHiksemi
                                ? 'text-hiksemi'
                                : isIdcooling
                                  ? 'text-idcooling'
                                  : isBluetti
                                    ? 'text-bluetti-ink dark:text-bluetti'
                                    : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {group.name}
                        </h3>
                        <span
                          className={`text-xs font-medium ${
                            darkPanel ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {group.members.length} {group.members.length === 1 ? 'Member' : 'Members'}
                        </span>
                      </div>

                      <div className="space-y-3">
                        {group.members.map((member) => {
                          const dual = (member.brands?.length || 0) > 1
                          return (
                            <Link
                              key={`${group.key}-${member.id}`}
                              to={`/team/${member.slug}`}
                              className={`flex items-center gap-3.5 rounded-xl border p-3 transition-all ${
                                darkPanel
                                  ? 'border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10'
                                  : 'border-slate-200/90 bg-white/95 hover:border-bluetti/60 hover:bg-sky-50/50 dark:border-white/10 dark:bg-obsidian/70 dark:hover:border-bluetti/50'
                              }`}
                            >
                              <Avatar
                                name={member.full_name}
                                photoPath={member.photo_path}
                                tone={group.theme}
                                size="sm"
                              />
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`truncate font-display text-sm font-bold ${
                                    darkPanel ? 'text-white' : 'text-slate-900 dark:text-white'
                                  }`}
                                >
                                  {member.full_name}
                                </p>
                                <p
                                  className={`truncate text-xs ${
                                    darkPanel ? 'text-slate-400' : 'text-slate-600 dark:text-slate-400'
                                  }`}
                                >
                                  {member.designation}
                                </p>
                                {dual && (
                                  <span className="mt-1 inline-block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                    Cross-Brand (
                                    {member.brands
                                      .map((b) => b.name.replace(' Bangladesh', ''))
                                      .join(' & ')}
                                    )
                                  </span>
                                )}
                              </div>
                            </Link>
                          )
                        })}
                      </div>
                    </div>
                  </RgbBorder>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
