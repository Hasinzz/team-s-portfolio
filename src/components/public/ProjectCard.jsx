import { Link } from 'react-router'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { getPublicMediaUrl } from '../../lib/storage'
import Badge from '../ui/Badge'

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

export default function ProjectCard({ project }) {
  const coverUrl = getPublicMediaUrl(project.cover_image_path)
  const theme = project.brand?.theme

  return (
    <article className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white/90 shadow-sm backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-white/10 dark:bg-charcoal/90 dark:hover:border-bluetti/50">
      <div
        className={`h-1 w-full ${
          theme === 'corsair'
            ? 'bg-corsair'
            : theme === 'hiksemi'
              ? 'bg-hiksemi'
              : theme === 'idcooling'
                ? 'bg-idcooling'
                : theme === 'bluetti'
                  ? 'bg-bluetti'
                  : 'bg-slate-400'
        }`}
      />
      <div className="flex-1">
        {coverUrl && (
          <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-obsidian">
            <img src={coverUrl} alt={project.title} loading="lazy" className="h-full w-full object-cover" />
          </div>
        )}
        <div className="p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {project.brand ? (
              <Badge
                variant={
                  theme === 'corsair'
                    ? 'corsair-light'
                    : theme === 'hiksemi'
                      ? 'hiksemi'
                      : theme === 'idcooling'
                        ? 'idcooling'
                        : 'bluetti'
                }
              >
                {theme === 'corsair'
                  ? 'Corsair'
                  : theme === 'hiksemi'
                    ? 'Hiksemi'
                    : theme === 'idcooling'
                      ? 'IDCOOLING'
                      : 'BLUETTI'}
              </Badge>
            ) : (
              <Badge variant="neutral">Team S</Badge>
            )}
            <Badge variant="neutral">{TYPE_LABELS[project.project_type] || project.project_type}</Badge>
            <Badge variant={project.progress === 'ongoing' || project.progress === 'completed' ? 'success' : 'warning'}>
              {PROGRESS_LABELS[project.progress] || project.progress}
            </Badge>
          </div>
          <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">{project.title}</h3>
          {project.summary && (
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{project.summary}</p>
          )}
          {project.partner_name && (
            <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
              Partner: <span className="text-slate-800 dark:text-slate-200">{project.partner_name}</span>
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 dark:border-white/10">
        <Link
          to={`/initiatives/${project.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-bluetti-ink dark:text-white dark:hover:text-bluetti"
        >
          <span>View details</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        {project.external_url && (
          <a
            href={project.external_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-bluetti/15 px-3 py-1.5 text-xs font-semibold text-bluetti-ink transition-colors hover:bg-bluetti hover:text-obsidian dark:text-bluetti dark:hover:text-obsidian"
          >
            <span>Open tool</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  )
}
