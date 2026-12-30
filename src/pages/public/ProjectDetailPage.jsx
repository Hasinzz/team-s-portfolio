import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowUpRight, Calendar, FolderKanban, Handshake, Users } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import { getProjectBySlug } from '../../services/projectService'
import { getPublicMediaUrl } from '../../lib/storage'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import Badge from '../../components/ui/Badge'
import Avatar from '../../components/ui/Avatar'

const PROGRESS_LABELS = {
  planned: 'Planned',
  in_progress: 'In Progress',
  ongoing: 'Active / Ongoing',
  completed: 'Completed',
}

const TYPE_LABELS = {
  initiative: 'Initiative',
  campaign: 'Campaign',
  digital_tool: 'Digital Tool',
  project: 'Project',
}

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const { data: project, loading, error, refetch } = useQuery(() => getProjectBySlug(slug), [slug])

  useDocumentTitle(project ? project.title : 'Initiative Details')

  if (loading) {
    return (
      <div className="bg-section-tint min-h-[60vh] dark:bg-obsidian dark:bg-none">
        <Spinner label="Loading project…" className="py-28" />
      </div>
    )
  }

  if (error) {
    return (
      <section className="bg-section-tint py-20 dark:bg-obsidian dark:bg-none">
        <div className="container-page max-w-3xl">
          <ErrorBanner message={error} onRetry={refetch} />
        </div>
      </section>
    )
  }

  if (!project) {
    return (
      <section className="bg-section-tint py-24 dark:bg-obsidian dark:bg-none">
        <div className="container-page max-w-xl text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-200/80 text-slate-600 dark:bg-white/10 dark:text-slate-300">
            <FolderKanban className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            Initiative not found
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            This project does not exist or has not been published yet.
          </p>
          <Link
            to="/initiatives"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-obsidian px-6 py-3 text-sm font-semibold text-white hover:bg-charcoal-soft dark:bg-bluetti dark:text-obsidian"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Initiatives</span>
          </Link>
        </div>
      </section>
    )
  }

  const theme = project.brand?.theme
  const coverUrl = getPublicMediaUrl(project.cover_image_path)
  const galleryUrls = (Array.isArray(project.gallery_paths) ? project.gallery_paths : [])
    .map((p) => getPublicMediaUrl(p))
    .filter(Boolean)

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div
          className={`pointer-events-none absolute -top-28 h-[28rem] w-[28rem] ${
            theme === 'corsair' ? 'glow-corsair -left-24' : 'glow-bluetti -right-24'
          }`}
        />
        <div className="container-page relative py-14 sm:py-20">
          <Link
            to="/initiatives"
            className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Initiatives</span>
          </Link>

          <div className="mb-4 flex flex-wrap items-center gap-2">
            {project.brand ? (
              <Link to={`/brands/${project.brand.slug}`}>
                <Badge variant={theme === 'corsair' ? 'corsair' : 'bluetti-dark'}>
                  {theme === 'corsair' ? 'Corsair' : 'BLUETTI'}
                </Badge>
              </Link>
            ) : (
              <Badge variant="lead">Team S</Badge>
            )}
            <Badge variant="neutral">{TYPE_LABELS[project.project_type] || project.project_type}</Badge>
            <Badge variant={project.progress === 'ongoing' || project.progress === 'completed' ? 'success' : 'warning'}>
              {PROGRESS_LABELS[project.progress] || project.progress}
            </Badge>
          </div>

          <h1 className="max-w-3xl font-display text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
            {project.title}
          </h1>
          {project.summary && (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {project.summary}
            </p>
          )}

          {project.external_url && (
            <div className="mt-7">
              <a
                href={project.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-bluetti px-6 py-3 font-display text-sm font-bold text-obsidian transition-colors hover:bg-sky-400"
              >
                <span>Launch {project.title}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
        <div
          className={`h-1.5 w-full ${
            theme === 'corsair'
              ? 'bg-corsair'
              : theme === 'bluetti'
                ? 'bg-bluetti'
                : 'bg-gradient-to-r from-corsair to-bluetti'
          }`}
        />
      </section>

      <section className="bg-section-tint py-14 sm:py-20 dark:bg-obsidian dark:bg-none">
        <div className="container-page grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {coverUrl && (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-charcoal">
                <img src={coverUrl} alt={project.title} className="w-full object-cover" />
              </div>
            )}

            <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs sm:p-8 dark:border-white/10 dark:bg-charcoal/90">
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Overview
              </h2>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
                {project.description || project.summary || 'Detailed project description coming soon.'}
              </p>
            </div>

            {galleryUrls.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {galleryUrls.map((url, i) => (
                  <div
                    key={url}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-charcoal"
                  >
                    <img
                      src={url}
                      alt={`${project.title} preview ${i + 1}`}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs dark:border-white/10 dark:bg-charcoal/90">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Project Metadata
              </h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Status</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    {PROGRESS_LABELS[project.progress] || project.progress}
                  </dd>
                </div>
                {project.partner_name && (
                  <div className="flex items-start gap-2">
                    <Handshake className="mt-0.5 h-4 w-4 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">Partner</dt>
                      <dd className="font-semibold text-slate-900 dark:text-white">{project.partner_name}</dd>
                    </div>
                  </div>
                )}
                {(project.start_date || project.end_date) && (
                  <div className="flex items-start gap-2">
                    <Calendar className="mt-0.5 h-4 w-4 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
                    <div>
                      <dt className="text-xs text-slate-500 dark:text-slate-400">Timeline</dt>
                      <dd className="font-semibold text-slate-900 dark:text-white">
                        {project.start_date || 'TBD'} — {project.end_date || 'Ongoing'}
                      </dd>
                    </div>
                  </div>
                )}
              </dl>
            </div>

            {project.contributors?.length > 0 && (
              <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs dark:border-white/10 dark:bg-charcoal/90">
                <div className="mb-4 flex items-center gap-2">
                  <Users className="h-4 w-4 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
                  <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Contributors
                  </h2>
                </div>
                <div className="space-y-3">
                  {project.contributors.map((c) => (
                    <Link
                      key={c.id}
                      to={`/team/${c.slug}`}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-surface/70 p-3 transition-colors hover:border-bluetti/60 dark:border-white/10 dark:bg-obsidian/60"
                    >
                      <Avatar name={c.full_name} photoPath={c.photo_path} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-slate-900 dark:text-white">
                          {c.full_name}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {c.contribution || c.designation}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  )
}
