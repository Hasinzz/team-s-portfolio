import { useMemo, useState } from 'react'
import { Award } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import { getPublishedAchievements } from '../../services/achievementService'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import EmptyState from '../../components/ui/EmptyState'
import FilterTabs from '../../components/public/FilterTabs'
import AchievementCard from '../../components/public/AchievementCard'

export default function AchievementsPage() {
  useDocumentTitle('Achievements')
  const [filter, setFilter] = useState('all')
  const { data, loading, error, refetch } = useQuery(() => getPublishedAchievements(), [])

  const items = useMemo(() => data ?? [], [data])

  const counts = useMemo(() => {
    let corsair = 0
    let bluetti = 0
    let hiksemi = 0
    let idcooling = 0
    let teamWide = 0
    for (const item of items) {
      if (item.brand?.theme === 'corsair') corsair++
      else if (item.brand?.theme === 'bluetti') bluetti++
      else if (item.brand?.theme === 'hiksemi') hiksemi++
      else if (item.brand?.theme === 'idcooling') idcooling++
      else teamWide++
    }
    return { corsair, bluetti, hiksemi, idcooling, teamWide }
  }, [items])

  const filterOptions = [
    { value: 'all', label: 'All', count: items.length },
    { value: 'corsair', label: 'Corsair', count: counts.corsair },
    { value: 'bluetti', label: 'BLUETTI', count: counts.bluetti },
    { value: 'hiksemi', label: 'Hiksemi', count: counts.hiksemi },
    { value: 'idcooling', label: 'IDCOOLING', count: counts.idcooling },
    { value: 'team', label: 'Team-Wide', count: counts.teamWide },
  ]

  const filtered = useMemo(() => {
    if (filter === 'all') return items
    if (filter === 'team') return items.filter((item) => !item.brand)
    return items.filter((item) => item.brand?.theme === filter)
  }, [items, filter])

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div className="glow-corsair pointer-events-none absolute -left-32 -top-28 h-[26rem] w-[26rem]" />
        <div className="glow-bluetti pointer-events-none absolute -right-32 top-0 h-[28rem] w-[28rem]" />
        <div className="container-page relative py-16 sm:py-24">
          <p className="text-xs font-bold uppercase tracking-widest text-bluetti">Milestones</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">
            Verified Achievements
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Recognized milestones across Corsair, BLUETTI, Hiksemi, IDCOOLING, and Team S operations. Only
            verified and management-approved achievements are published here.
          </p>
        </div>
        <div className="h-1 w-full bg-gradient-to-r from-corsair via-sky-300 to-bluetti" />
      </section>

      <section className="bg-section-tint min-h-[50vh] py-14 sm:py-20 dark:bg-obsidian dark:bg-none">
        <div className="container-page">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Achievement Showcase
            </h2>
            <FilterTabs
              options={filterOptions}
              value={filter}
              onChange={setFilter}
              label="Filter achievements by brand"
            />
          </div>

          {error && <ErrorBanner message={error} onRetry={refetch} />}

          {loading ? (
            <Spinner label="Loading achievements…" />
          ) : filtered.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <AchievementCard key={item.id} achievement={item} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Award}
              title={items.length === 0 ? 'No published achievements yet' : 'No achievements in this category'}
              description={
                items.length === 0
                  ? 'Verified commercial, operational, and brand achievements will appear here as they are added and published from the Team S admin dashboard.'
                  : 'Try switching to another filter to view published achievements.'
              }
            />
          )}
        </div>
      </section>
    </>
  )
}
