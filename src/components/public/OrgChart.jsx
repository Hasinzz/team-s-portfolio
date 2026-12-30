import { Link } from 'react-router'
import Avatar from '../ui/Avatar'
import Badge from '../ui/Badge'

/**
 * Dynamically renders the Team S reporting structure from `team_members.manager_id`.
 * Root node(s) have `manager_id === null`; direct reports are grouped by brand.
 */
export default function OrgChart({ members = [] }) {
  if (!members.length) return null

  const leads = members.filter((m) => !m.manager_id)
  const leadIds = new Set(leads.map((l) => l.id))
  const reports = members.filter((m) => m.manager_id && leadIds.has(m.manager_id))

  const brandGroups = []
  const groupMap = new Map()

  for (const member of reports) {
    const key = member.brand?.slug || 'general'
    if (!groupMap.has(key)) {
      const group = {
        key,
        name:
          member.brand?.theme === 'corsair'
            ? 'Team Corsair'
            : member.brand?.theme === 'bluetti'
              ? 'Team BLUETTI'
              : member.brand?.name || 'Cross-Brand',
        theme: member.brand?.theme || 'neutral',
        members: [],
      }
      groupMap.set(key, group)
      brandGroups.push(group)
    }
    groupMap.get(key).members.push(member)
  }

  return (
    <div className="flex flex-col items-center">
      {/* Top Tier: Team Lead(s) */}
      <div className="flex w-full max-w-md flex-col items-center gap-4">
        {leads.map((lead) => (
          <Link
            key={lead.id}
            to={`/team/${lead.slug}`}
            className="group relative w-full overflow-hidden rounded-2xl border border-slate-700 bg-obsidian p-5 text-white shadow-md transition-all hover:-translate-y-0.5 hover:border-bluetti/50 hover:shadow-xl dark:border-white/15 dark:bg-charcoal"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-corsair via-white to-bluetti" />
            <div className="flex items-center gap-4">
              <Avatar name={lead.full_name} photoPath={lead.photo_path} tone="lead" size="md" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="lead">{lead.role_label || 'Team Lead'}</Badge>
                  <span className="text-[11px] font-medium text-slate-400">Corsair &amp; BLUETTI</span>
                </div>
                <p className="mt-1 font-display text-lg font-bold text-white group-hover:text-bluetti">
                  {lead.full_name}
                </p>
                <p className="text-xs text-slate-300">{lead.designation}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Vertical trunk connector */}
      {brandGroups.length > 0 && (
        <div className="flex w-full flex-col items-center">
          <div className="h-8 w-0.5 bg-slate-300 dark:bg-white/20" aria-hidden="true" />
          {brandGroups.length > 1 && (
            <div className="hidden h-0.5 w-1/2 bg-slate-300 md:block dark:bg-white/20" aria-hidden="true" />
          )}

          {/* Brand Columns */}
          <div className="grid w-full gap-8 md:grid-cols-2">
            {brandGroups.map((group) => {
              const isCorsair = group.theme === 'corsair'
              const isBluetti = group.theme === 'bluetti'

              return (
                <div key={group.key} className="flex flex-col items-center">
                  <div className="hidden h-6 w-0.5 bg-slate-300 md:block dark:bg-white/20" aria-hidden="true" />
                  <div
                    className={`w-full rounded-2xl border p-5 sm:p-6 ${
                      isCorsair
                        ? 'border-slate-800 bg-obsidian text-white shadow-md dark:border-corsair/25 dark:bg-charcoal'
                        : isBluetti
                          ? 'border-sky-200 bg-gradient-to-br from-white via-sky-50/50 to-white text-slate-900 shadow-sm dark:border-bluetti/25 dark:bg-charcoal dark:bg-none dark:text-white'
                          : 'border-slate-200 bg-white text-slate-900 dark:border-white/10 dark:bg-charcoal dark:text-white'
                    }`}
                  >
                    <div className="mb-4 flex items-center justify-between border-b border-current/10 pb-3">
                      <h3
                        className={`font-display text-base font-bold ${
                          isCorsair
                            ? 'text-corsair'
                            : isBluetti
                              ? 'text-bluetti-ink dark:text-bluetti'
                              : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {group.name}
                      </h3>
                      <span
                        className={`text-xs font-medium ${
                          isCorsair ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {group.members.length} {group.members.length === 1 ? 'Member' : 'Members'}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {group.members.map((member) => (
                        <Link
                          key={member.id}
                          to={`/team/${member.slug}`}
                          className={`flex items-center gap-3.5 rounded-xl border p-3 transition-all ${
                            isCorsair
                              ? 'border-white/10 bg-charcoal hover:border-corsair/50 dark:bg-obsidian/70'
                              : 'border-slate-200/80 bg-white/90 hover:border-bluetti/60 hover:bg-sky-50/50 dark:border-white/10 dark:bg-obsidian/70 dark:hover:border-bluetti/50'
                          }`}
                        >
                          <Avatar
                            name={member.full_name}
                            photoPath={member.photo_path}
                            tone={isCorsair ? 'corsair' : isBluetti ? 'bluetti' : 'neutral'}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <p
                              className={`truncate font-display text-sm font-bold ${
                                isCorsair ? 'text-white' : 'text-slate-900 dark:text-white'
                              }`}
                            >
                              {member.full_name}
                            </p>
                            <p
                              className={`truncate text-xs ${
                                isCorsair ? 'text-slate-400' : 'text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {member.designation}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
