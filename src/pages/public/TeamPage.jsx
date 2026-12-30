import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, Users } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import { getPublishedTeamMembers } from '../../services/teamService'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import EmptyState from '../../components/ui/EmptyState'
import SectionHeader from '../../components/ui/SectionHeader'
import OrgChart from '../../components/public/OrgChart'
import MemberCard from '../../components/public/MemberCard'
import FilterTabs from '../../components/public/FilterTabs'

export default function TeamPage() {
  useDocumentTitle('Team')
  const [filter, setFilter] = useState('all')
  const { data: members, loading, error, refetch } = useQuery(getPublishedTeamMembers, [])

  const list = members ?? []
  const lead = list.find((m) => !m.manager_id)
  const corsairMembers = list.filter((m) => m.brand?.theme === 'corsair')
  const bluettiMembers = list.filter((m) => m.brand?.theme === 'bluetti')

  const filterOptions = [
    { value: 'all', label: 'All Members', count: list.length },
    { value: 'leadership', label: 'Leadership', count: lead ? 1 : 0 },
    { value: 'corsair', label: 'Team Corsair', count: corsairMembers.length },
    { value: 'bluetti', label: 'Team BLUETTI', count: bluettiMembers.length },
  ]

  return (
    <>
      {/* Page Hero */}
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div className="glow-corsair pointer-events-none absolute -left-32 -top-28 h-[26rem] w-[26rem]" />
        <div className="glow-bluetti pointer-events-none absolute -right-32 top-0 h-[28rem] w-[28rem]" />
        <div className="container-page relative py-16 sm:py-24">
          <p className="text-xs font-bold uppercase tracking-widest text-bluetti">
            Smart Technologies (BD) Ltd.
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">
            Team S Structure &amp; People
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Meet the division leadership and dedicated product management specialists driving Corsair
            and BLUETTI across Bangladesh.
          </p>
        </div>
        <div className="h-1 w-full bg-gradient-to-r from-corsair via-sky-300 to-bluetti" />
      </section>

      {error && (
        <div className="container-page pt-10">
          <ErrorBanner message={error} onRetry={refetch} />
        </div>
      )}

      {loading ? (
        <Spinner label="Loading team directory…" className="py-24" />
      ) : list.length === 0 ? (
        <section className="bg-section-tint py-16 dark:bg-obsidian dark:bg-none">
          <div className="container-page">
            <EmptyState
              icon={Users}
              title="No published team profiles yet"
              description="Team member profiles will appear here once published by administration."
            />
          </div>
        </section>
      ) : (
        <>
          {/* Organization Chart */}
          <section className="bg-section-soft border-b border-slate-200/80 py-16 sm:py-20 dark:border-white/10 dark:bg-charcoal/40 dark:bg-none">
            <div className="container-page">
              <SectionHeader
                eyebrow="Reporting Hierarchy"
                title="Organization Chart"
                description="Click any member to view their full profile, responsibilities, and brand contributions."
                align="center"
              />
              <div className="mt-10">
                <OrgChart members={list} />
              </div>
            </div>
          </section>

          {/* Filterable Directory */}
          <section className="bg-section-tint py-16 sm:py-24 dark:bg-obsidian dark:bg-none">
            <div className="container-page">
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-bluetti-ink dark:text-bluetti">
                    Directory
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
                    Individual Profiles
                  </h2>
                </div>
                <FilterTabs
                  options={filterOptions}
                  value={filter}
                  onChange={setFilter}
                  label="Filter team members by brand"
                />
              </div>

              <div className="mt-10 space-y-12">
                {/* Team Lead Spotlight */}
                {(filter === 'all' || filter === 'leadership') && lead && (
                  <div>
                    <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                      Division Leadership
                    </h3>
                    <MemberCard member={lead} variant="lead" />
                  </div>
                )}

                {/* Team Corsair */}
                {(filter === 'all' || filter === 'corsair') && corsairMembers.length > 0 && (
                  <div>
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="h-3 w-3 rounded-full bg-corsair ring-2 ring-obsidian/20 dark:ring-corsair/30" />
                        <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                          Team Corsair
                        </h3>
                      </div>
                      <Link
                        to="/brands/corsair"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-corsair-ink hover:underline dark:text-corsair"
                      >
                        <span>Corsair portfolio</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {corsairMembers.map((member) => (
                        <MemberCard key={member.id} member={member} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Team BLUETTI */}
                {(filter === 'all' || filter === 'bluetti') && bluettiMembers.length > 0 && (
                  <div>
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="h-3 w-3 rounded-full bg-bluetti ring-2 ring-bluetti/25" />
                        <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                          Team BLUETTI
                        </h3>
                      </div>
                      <Link
                        to="/brands/bluetti"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-bluetti-ink hover:underline dark:text-bluetti"
                      >
                        <span>BLUETTI portfolio</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {bluettiMembers.map((member) => (
                        <MemberCard key={member.id} member={member} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </>
  )
}
