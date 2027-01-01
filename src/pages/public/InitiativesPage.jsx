import { useMemo, useState } from 'react'
import { FolderKanban } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import { getPublishedProjects } from '../../services/projectService'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import EmptyState from '../../components/ui/EmptyState'
import FilterTabs from '../../components/public/FilterTabs'
import ProjectCard from '../../components/public/ProjectCard'

export default function InitiativesPage() {
  useDocumentTitle('Initiatives & Projects')
  const [filter, setFilter] = useState('all')
  const { data, loading, error, refetch } = useQuery(() => getPublishedProjects(), [])

  const projects = useMemo(() => data ?? [], [data])

  const counts = useMemo(() => {
    let corsair = 0
    let bluetti = 0
    let hiksemi = 0
    let idcooling = 0
    let teamWide = 0
    for (const p of projects) {
      if (p.brand?.theme === 'corsair') corsair++
      else if (p.brand?.theme === 'bluetti') bluetti++
      else if (p.brand?.theme === 'hiksemi') hiksemi++
      else if (p.brand?.theme === 'idcooling') idcooling++
      else teamWide++
    }
    return { corsair, bluetti, hiksemi, idcooling, teamWide }
  }, [projects])

  const filterOptions = [
    { value: 'all', label: 'All Initiatives', count: projects.length },
    { value: 'bluetti', label: 'BLUETTI', count: counts.bluetti },
    { value: 'corsair', label: 'Corsair', count: counts.corsair },
    { value: 'hiksemi', label: 'Hiksemi', count: counts.hiksemi },
    { value: 'idcooling', label: 'IDCOOLING', count: counts.idcooling },
    { value: 'team', label: 'Team-Wide', count: counts.teamWide },
  ]

  const filtered = useMemo(() => {
    if (filter === 'all') return projects
    if (filter === 'team') return projects.filter((p) => !p.brand)
    return projects.filter((p) => p.brand?.theme === filter)
  }, [projects, filter])

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div className="glow-corsair pointer-events-none absolute -left-32 -top-28 h-[26rem] w-[26rem]" />
        <div className="glow-bluetti pointer-events-none absolute -right-32 top-0 h-[28rem] w-[28rem]" />
        <div className="container-page relative py-16 sm:py-24">
          <p className="text-xs font-bold uppercase tracking-widest text-bluetti">Execution</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">
            Initiatives &amp; Projects
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Digital tools, localized market initiatives, campaigns, and service workflows built by
            Team S for Bangladesh customers and channel partners.
          </p>
        </div>
        <div className="h-1 w-full bg-gradient-to-r from-corsair via-sky-300 to-bluetti" />
      </section>

      <section className="bg-section-tint min-h-[50vh] py-14 sm:py-20 dark:bg-obsidian dark:bg-none">
        <div className="container-page">
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              Published Projects
            </h2>
            <FilterTabs
              options={filterOptions}
              value={filter}
              onChange={setFilter}
              label="Filter projects by brand"
            />
          </div>

          {error && <ErrorBanner message={error} onRetry={refetch} />}

          {loading ? (
            <Spinner label="Loading initiatives…" />
          ) : filtered.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={FolderKanban}
              title="No published initiatives in this category"
              description="Additional projects and initiatives will appear here once confirmed and published by administration."
            />
          )}
        </div>
      </section>
    </>
  )
}
