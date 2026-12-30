import { Link, useParams } from 'react-router'
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  FolderKanban,
  GraduationCap,
  Mail,
  Sparkles,
  UserRound,
} from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import { getTeamMemberBySlug } from '../../services/teamService'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import Avatar from '../../components/ui/Avatar'
import Badge from '../../components/ui/Badge'

function PlaceholderNote({ text }) {
  return (
    <p className="rounded-xl border border-dashed border-slate-300/90 bg-slate-50/70 px-4 py-3 text-sm italic text-slate-500 dark:border-white/15 dark:bg-obsidian/50 dark:text-slate-400">
      {text}
    </p>
  )
}

export default function ProfilePage() {
  const { slug } = useParams()
  const { data: member, loading, error, refetch } = useQuery(() => getTeamMemberBySlug(slug), [slug])

  useDocumentTitle(member ? member.full_name : 'Team Member Profile')

  if (loading) {
    return (
      <div className="bg-section-tint min-h-[60vh] dark:bg-obsidian dark:bg-none">
        <Spinner label="Loading profile…" className="py-28" />
      </div>
    )
  }

  if (error) {
    return (
      <section className="bg-section-tint py-20 dark:bg-obsidian dark:bg-none">
        <div className="container-page max-w-3xl">
          <ErrorBanner message={error} onRetry={refetch} />
          <Link
            to="/team"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-bluetti-ink hover:underline dark:text-bluetti"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Team Directory</span>
          </Link>
        </div>
      </section>
    )
  }

  if (!member) {
    return (
      <section className="bg-section-tint py-24 dark:bg-obsidian dark:bg-none">
        <div className="container-page max-w-xl text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-200/80 text-slate-600 dark:bg-white/10 dark:text-slate-300">
            <UserRound className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
            Profile not found
          </h1>
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            This team member profile does not exist or has not been published yet.
          </p>
          <Link
            to="/team"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-obsidian px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-charcoal-soft dark:bg-bluetti dark:text-obsidian"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Team S</span>
          </Link>
        </div>
      </section>
    )
  }

  const theme = member.brand?.theme
  const isLead = !member.manager_id
  const avatarTone = theme === 'corsair' ? 'corsair' : theme === 'bluetti' ? 'bluetti' : 'lead'
  const accentStrip =
    theme === 'corsair'
      ? 'bg-corsair'
      : theme === 'bluetti'
        ? 'bg-bluetti'
        : 'bg-gradient-to-r from-corsair via-sky-300 to-bluetti'

  const responsibilities = Array.isArray(member.responsibilities) ? member.responsibilities : []
  const skills = Array.isArray(member.skills) ? member.skills : []
  const education = Array.isArray(member.education) ? member.education : []
  const socials = member.social_links && typeof member.social_links === 'object' ? member.social_links : {}
  const socialEntries = Object.entries(socials).filter(([, url]) => Boolean(url))

  return (
    <>
      {/* Profile Hero */}
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        {(isLead || theme === 'corsair') && (
          <div className="glow-corsair pointer-events-none absolute -left-32 -top-28 h-[26rem] w-[26rem]" />
        )}
        {(isLead || theme === 'bluetti') && (
          <div className="glow-bluetti pointer-events-none absolute -right-32 top-0 h-[28rem] w-[28rem]" />
        )}

        <div className="container-page relative py-12 sm:py-20">
          <Link
            to="/team"
            className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Team Directory</span>
          </Link>

          <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:gap-8">
            <Avatar
              name={member.full_name}
              photoPath={member.photo_path}
              tone={avatarTone}
              size="xl"
              className="ring-4 ring-white/10"
            />
            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {member.role_label && <Badge variant="lead">{member.role_label}</Badge>}
                {member.brand ? (
                  <Link to={`/brands/${member.brand.slug}`}>
                    <Badge variant={theme === 'corsair' ? 'corsair' : 'bluetti-dark'}>
                      {theme === 'corsair' ? 'Team Corsair' : 'Team BLUETTI'}
                    </Badge>
                  </Link>
                ) : (
                  <>
                    <Link to="/brands/corsair">
                      <Badge variant="corsair">Corsair</Badge>
                    </Link>
                    <Link to="/brands/bluetti">
                      <Badge variant="bluetti-dark">BLUETTI</Badge>
                    </Link>
                  </>
                )}
              </div>

              <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
                {member.full_name}
              </h1>
              <p className="mt-2 text-base font-medium text-slate-300 sm:text-lg">
                {member.designation}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400 sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-bluetti" aria-hidden="true" />
                  <span>Smart Technologies (BD) Ltd.</span>
                </span>
                {member.manager && (
                  <span>
                    Reports to{' '}
                    <Link
                      to={`/team/${member.manager.slug}`}
                      className="font-semibold text-white underline-offset-4 hover:text-bluetti hover:underline"
                    >
                      {member.manager.full_name}
                    </Link>
                  </span>
                )}
              </div>

              {socialEntries.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {socialEntries.map(([platform, url]) => {
                    const isEmail = platform.toLowerCase() === 'email'
                    const href = isEmail && !url.startsWith('mailto:') ? `mailto:${url}` : url
                    return (
                      <a
                        key={platform}
                        href={href}
                        target={isEmail ? undefined : '_blank'}
                        rel={isEmail ? undefined : 'noopener noreferrer'}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold capitalize text-slate-200 transition-colors hover:border-bluetti/60 hover:bg-white/10 hover:text-white"
                      >
                        {isEmail ? (
                          <Mail className="h-3.5 w-3.5 text-corsair" aria-hidden="true" />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5 text-bluetti" aria-hidden="true" />
                        )}
                        <span>{platform}</span>
                      </a>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className={`h-1.5 w-full ${accentStrip}`} />
      </section>

      {/* Profile Content */}
      <section className="bg-section-tint py-12 sm:py-16 dark:bg-obsidian dark:bg-none">
        <div className="container-page grid gap-8 lg:grid-cols-12">
          {/* Main Column */}
          <div className="space-y-8 lg:col-span-8">
            {/* Biography */}
            <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs sm:p-8 dark:border-white/10 dark:bg-charcoal/90">
              <div className="mb-4 flex items-center gap-2.5">
                <UserRound className="h-5 w-5 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Professional Biography
                </h2>
              </div>
              {member.biography ? (
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
                  {member.biography}
                </p>
              ) : (
                <div className="space-y-4">
                  {member.short_intro && (
                    <p className="text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
                      {member.short_intro}
                    </p>
                  )}
                  <PlaceholderNote text="Extended professional biography has not been added yet and can be updated from the Team S portal." />
                </div>
              )}
            </div>

            {/* Responsibilities */}
            <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs sm:p-8 dark:border-white/10 dark:bg-charcoal/90">
              <div className="mb-4 flex items-center gap-2.5">
                <Briefcase className="h-5 w-5 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Key Responsibilities
                </h2>
              </div>
              {responsibilities.length > 0 ? (
                <ul className="space-y-3">
                  {responsibilities.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300"
                    >
                      <CheckCircle2
                        className={`mt-1 h-4 w-4 shrink-0 ${
                          theme === 'corsair'
                            ? 'text-corsair-ink dark:text-corsair'
                            : 'text-bluetti-ink dark:text-bluetti'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <PlaceholderNote text="Role responsibilities will be added once confirmed via the Team S portal." />
              )}
            </div>

            {/* Projects & Contributions */}
            <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs sm:p-8 dark:border-white/10 dark:bg-charcoal/90">
              <div className="mb-4 flex items-center gap-2.5">
                <FolderKanban className="h-5 w-5 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Projects &amp; Contributions
                </h2>
              </div>
              {member.projects?.length > 0 ? (
                <div className="space-y-4">
                  {member.projects.map((proj) => (
                    <Link
                      key={proj.id}
                      to={`/initiatives/${proj.slug}`}
                      className="block rounded-xl border border-slate-200 bg-surface/70 p-4 transition-colors hover:border-bluetti/60 dark:border-white/10 dark:bg-obsidian/60"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {proj.title}
                        </h3>
                        {proj.brand && (
                          <Badge variant={proj.brand.theme === 'corsair' ? 'corsair-light' : 'bluetti'}>
                            {proj.brand.theme === 'corsair' ? 'Corsair' : 'BLUETTI'}
                          </Badge>
                        )}
                      </div>
                      {proj.contribution && (
                        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                          {proj.contribution}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              ) : (
                <PlaceholderNote text="Published project contributions linked to this profile will appear here." />
              )}
            </div>

            {/* Achievements */}
            <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs sm:p-8 dark:border-white/10 dark:bg-charcoal/90">
              <div className="mb-4 flex items-center gap-2.5">
                <Award className="h-5 w-5 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Achievements
                </h2>
              </div>
              {member.achievements?.length > 0 ? (
                <div className="space-y-4">
                  {member.achievements.map((ach) => (
                    <div
                      key={ach.id}
                      className="rounded-xl border border-slate-200 bg-surface/70 p-4 dark:border-white/10 dark:bg-obsidian/60"
                    >
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {ach.title}
                      </h3>
                      {ach.description && (
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{ach.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <PlaceholderNote text="Verified achievements associated with this profile will appear here once published." />
              )}
            </div>
          </div>

          {/* Sidebar Column */}
          <aside className="space-y-6 lg:col-span-4">
            {/* Skills & Expertise */}
            <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs dark:border-white/10 dark:bg-charcoal/90">
              <div className="mb-4 flex items-center gap-2.5">
                <Sparkles className="h-5 w-5 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Skills &amp; Expertise
                </h2>
              </div>
              {skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <Badge key={skill} variant="neutral">
                      {skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <PlaceholderNote text="Skills and areas of expertise can be added from the Team S portal." />
              )}
            </div>

            {/* Education */}
            <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs dark:border-white/10 dark:bg-charcoal/90">
              <div className="mb-4 flex items-center gap-2.5">
                <GraduationCap className="h-5 w-5 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Education
                </h2>
              </div>
              {education.length > 0 ? (
                <ul className="space-y-4">
                  {education.map((edu, idx) => (
                    <li
                      key={`${edu.institution}-${idx}`}
                      className="border-l-2 border-bluetti/60 pl-3.5 text-sm"
                    >
                      <p className="font-semibold text-slate-900 dark:text-white">{edu.degree}</p>
                      <p className="text-slate-600 dark:text-slate-400">{edu.institution}</p>
                      {edu.year && (
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-500">{edu.year}</p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <PlaceholderNote text="Educational background has not been added yet." />
              )}
            </div>

            {/* Brand Assignment Card */}
            <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs dark:border-white/10 dark:bg-charcoal/90">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Brand Portfolio
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {member.brand
                  ? `${member.full_name} is part of ${theme === 'corsair' ? 'Team Corsair' : 'Team BLUETTI'} at Smart Technologies (BD) Ltd.`
                  : `${member.full_name} leads both Corsair and BLUETTI teams within Team S at Smart Technologies (BD) Ltd.`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {member.brand ? (
                  <Link
                    to={`/brands/${member.brand.slug}`}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                      theme === 'corsair'
                        ? 'bg-obsidian text-corsair hover:bg-charcoal-soft'
                        : 'bg-bluetti text-obsidian hover:bg-sky-400'
                    }`}
                  >
                    <span>Explore {member.brand.name}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/brands/corsair"
                      className="rounded-xl bg-obsidian px-4 py-2 text-xs font-bold text-corsair hover:bg-charcoal-soft"
                    >
                      Corsair →
                    </Link>
                    <Link
                      to="/brands/bluetti"
                      className="rounded-xl bg-bluetti px-4 py-2 text-xs font-bold text-obsidian hover:bg-sky-400"
                    >
                      BLUETTI →
                    </Link>
                  </>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
