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
  Handshake,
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
import RgbBorder, { RgbDivider } from '../../components/ui/RgbBorder'

function PlaceholderNote({ text }) {
  return (
    <p className="rounded-xl border border-dashed border-slate-300/90 bg-slate-50/70 px-4 py-3 text-sm italic text-slate-500 dark:border-white/15 dark:bg-obsidian/50 dark:text-slate-400">
      {text}
    </p>
  )
}

function brandShortName(b) {
  if (b.theme === 'corsair') return 'Corsair'
  if (b.theme === 'bluetti') return 'BLUETTI'
  if (b.theme === 'hiksemi') return 'Hiksemi'
  if (b.theme === 'idcooling') return 'IDCOOLING'
  return b.name
}

function darkBrandBadge(theme) {
  if (theme === 'corsair') return 'corsair'
  if (theme === 'hiksemi') return 'hiksemi-dark'
  if (theme === 'idcooling') return 'idcooling-dark'
  return 'bluetti-dark'
}

export default function ProfilePage() {
  const { slug } = useParams()
  const { data: member, loading, error, refetch } = useQuery(() => getTeamMemberBySlug(slug), [slug])

  useDocumentTitle(member ? member.full_name : 'Profile')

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
            This profile does not exist or has not been published yet.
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

  const brands = Array.isArray(member.brands) && member.brands.length > 0 ? member.brands : []
  const primaryTheme = brands[0]?.theme
  const isPrincipal = member.affiliation === 'principal'
  const isLead = !isPrincipal && !member.manager_id
  const rgbVariant = isLead || brands.length > 1 ? 'team' : primaryTheme || 'team'
  const avatarTone = isLead ? 'lead' : primaryTheme || 'neutral'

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
        {(isLead || brands.some((b) => b.theme === 'corsair')) && (
          <div className="glow-corsair pointer-events-none absolute -left-32 -top-28 h-[26rem] w-[26rem]" />
        )}
        {(isLead || brands.some((b) => b.theme === 'bluetti')) && (
          <div className="glow-bluetti pointer-events-none absolute -right-32 top-0 h-[28rem] w-[28rem]" />
        )}
        {(isLead || brands.some((b) => b.theme === 'hiksemi')) && (
          <div className="glow-hiksemi pointer-events-none absolute -bottom-24 left-1/2 h-[22rem] w-[22rem] -translate-x-1/2" />
        )}
        {(isLead || brands.some((b) => b.theme === 'idcooling')) && (
          <div className="glow-idcooling pointer-events-none absolute -bottom-24 right-1/4 h-[22rem] w-[22rem]" />
        )}

        <div className="container-page relative py-12 sm:py-20">
          <Link
            to={isPrincipal ? '/principals' : '/team'}
            className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{isPrincipal ? 'Back to Principal Representatives' : 'Back to Team Directory'}</span>
          </Link>

          <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:gap-8">
            <RgbBorder variant={rgbVariant} mode="always" rounded="rounded-3xl" className="shrink-0 shadow-2xl">
              <div className="rounded-[22.5px] bg-obsidian p-1">
                <Avatar
                  name={member.full_name}
                  photoPath={member.photo_path}
                  tone={avatarTone}
                  size="xl"
                  className="border-0"
                />
              </div>
            </RgbBorder>

            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {isPrincipal ? (
                  <Badge variant="principal">{member.role_label || 'Principal Representative'}</Badge>
                ) : (
                  member.role_label && <Badge variant="lead">{member.role_label}</Badge>
                )}

                {brands.length > 0 ? (
                  brands.map((b) => (
                    <Link key={b.id} to={`/brands/${b.slug}`}>
                      <Badge variant={darkBrandBadge(b.theme)}>
                        {isPrincipal ? `${brandShortName(b)} Principal` : `Team ${brandShortName(b)}`}
                      </Badge>
                    </Link>
                  ))
                ) : (
                  <>
                    <Link to="/brands/corsair">
                      <Badge variant="corsair">Corsair</Badge>
                    </Link>
                    <Link to="/brands/bluetti">
                      <Badge variant="bluetti-dark">BLUETTI</Badge>
                    </Link>
                    <Link to="/brands/hiksemi">
                      <Badge variant="hiksemi-dark">Hiksemi</Badge>
                    </Link>
                    <Link to="/brands/idcooling">
                      <Badge variant="idcooling-dark">IDCOOLING</Badge>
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
                  {isPrincipal ? (
                    <>
                      <Handshake className="h-4 w-4 text-corsair" aria-hidden="true" />
                      <span>
                        {brands[0] ? `${brandShortName(brands[0])} Principal Side` : 'Brand Principal'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Building2 className="h-4 w-4 text-bluetti" aria-hidden="true" />
                      <span>Smart Technologies (BD) Ltd.</span>
                    </>
                  )}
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
        <RgbDivider variant={rgbVariant} />
      </section>

      {/* Profile Content */}
      <section className="bg-section-tint py-12 sm:py-16 dark:bg-obsidian dark:bg-none">
        <div className="container-page grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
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
                          primaryTheme === 'corsair'
                            ? 'text-corsair-ink dark:text-corsair'
                            : primaryTheme === 'hiksemi'
                              ? 'text-hiksemi-ink dark:text-hiksemi'
                              : primaryTheme === 'idcooling'
                                ? 'text-idcooling-ink dark:text-idcooling'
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
                          <Badge
                            variant={
                              proj.brand.theme === 'corsair'
                                ? 'corsair-light'
                                : proj.brand.theme === 'hiksemi'
                                  ? 'hiksemi'
                                  : proj.brand.theme === 'idcooling'
                                    ? 'idcooling'
                                    : 'bluetti'
                            }
                          >
                            {brandShortName(proj.brand)}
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
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                          {ach.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <PlaceholderNote text="Verified achievements associated with this profile will appear here once published." />
              )}
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-4">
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

            <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs dark:border-white/10 dark:bg-charcoal/90">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {isPrincipal ? 'Principal Brand' : 'Brand Portfolios'}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {isPrincipal
                  ? `${member.full_name} represents the ${brands[0] ? brandShortName(brands[0]) : 'brand'} principal side collaborating with Team S.`
                  : brands.length > 0
                    ? `${member.full_name} manages ${brands.map(brandShortName).join(' & ')} within Team S at Smart Technologies (BD) Ltd.`
                    : `${member.full_name} leads Corsair, BLUETTI, Hiksemi, and IDCOOLING teams within Team S at Smart Technologies (BD) Ltd.`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {brands.length > 0 ? (
                  brands.map((b) => (
                    <Link
                      key={b.id}
                      to={`/brands/${b.slug}`}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                        b.theme === 'corsair'
                          ? 'bg-obsidian text-corsair hover:bg-charcoal-soft'
                          : b.theme === 'hiksemi'
                            ? 'bg-hiksemi text-white hover:bg-red-500'
                            : b.theme === 'idcooling'
                              ? 'bg-idcooling text-white hover:bg-orange-500'
                              : 'bg-bluetti text-obsidian hover:bg-sky-400'
                      }`}
                    >
                      <span>{brandShortName(b)}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  ))
                ) : (
                  <>
                    <Link
                      to="/brands/corsair"
                      className="rounded-xl bg-obsidian px-3.5 py-2 text-xs font-bold text-corsair"
                    >
                      Corsair →
                    </Link>
                    <Link
                      to="/brands/bluetti"
                      className="rounded-xl bg-bluetti px-3.5 py-2 text-xs font-bold text-obsidian"
                    >
                      BLUETTI →
                    </Link>
                    <Link
                      to="/brands/hiksemi"
                      className="rounded-xl bg-hiksemi px-3.5 py-2 text-xs font-bold text-white"
                    >
                      Hiksemi →
                    </Link>
                    <Link
                      to="/brands/idcooling"
                      className="rounded-xl bg-idcooling px-3.5 py-2 text-xs font-bold text-white"
                    >
                      IDCOOLING →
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
