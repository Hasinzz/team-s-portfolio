import { Link } from 'react-router'
import { ArrowRight, ArrowUpRight, Building2, Globe, Mail, MapPin, Phone } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useSiteSettings from '../../hooks/useSiteSettings'
import Badge from '../../components/ui/Badge'
import { RgbDivider } from '../../components/ui/RgbBorder'

export default function ContactPage() {
  useDocumentTitle('Contact')
  const { settings } = useSiteSettings()
  const contact = settings.contact ?? {}
  const footer = settings.footer ?? {}
  const rawOfficialLinks = Array.isArray(contact.official_links) ? contact.official_links : []
  const hasIdcoolingLink = rawOfficialLinks.some(
    (l) => l.url?.toLowerCase().includes('idcooling') || l.label?.toLowerCase().includes('id-cooling') || l.label?.toLowerCase().includes('idcooling'),
  )
  const officialLinks = hasIdcoolingLink
    ? rawOfficialLinks
    : [...rawOfficialLinks, { label: 'ID-COOLING Official Website', url: 'https://www.idcooling.com/' }]

  return (
    <>
      <section className="relative overflow-hidden bg-obsidian text-white">
        <div className="pointer-events-none absolute inset-0 bg-grid" />
        <div className="glow-corsair pointer-events-none absolute -left-32 -top-28 h-[26rem] w-[26rem]" />
        <div className="glow-bluetti pointer-events-none absolute -right-32 top-0 h-[28rem] w-[28rem]" />
        <div className="container-page relative py-16 sm:py-24">
          <p className="text-xs font-bold uppercase tracking-widest text-bluetti">Official Inquiries</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">
            Contact Team S
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {contact.business_note ||
              'For official partnership, dealer, or brand inquiries regarding Corsair and BLUETTI in Bangladesh, please reach out through our official channels.'}
          </p>
        </div>
        <RgbDivider variant="team" />
      </section>

      <section className="bg-section-tint py-14 sm:py-20 dark:bg-obsidian dark:bg-none">
        <div className="container-page grid gap-8 lg:grid-cols-12">
          {/* Corporate Contact Details */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs sm:p-8 dark:border-white/10 dark:bg-charcoal/90">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Corporate Information
                </h2>
                <Badge variant="bluetti">Authorized Distributor</Badge>
              </div>

              <dl className="space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Organization
                    </dt>
                    <dd className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                      {contact.company_name || 'Smart Technologies (BD) Ltd.'}
                    </dd>
                    <dd className="text-slate-600 dark:text-slate-400">
                      {contact.division || 'Team S (Corsair, BLUETTI, Hiksemi & IDCOOLING Division)'}
                    </dd>
                    {footer.distributor_statement && (
                      <dd className="mt-1 text-xs font-medium text-bluetti-ink dark:text-bluetti">
                        {footer.distributor_statement}
                      </dd>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Location
                    </dt>
                    <dd className="mt-0.5 text-slate-800 dark:text-slate-200">
                      {contact.office_address || contact.location || 'Dhaka, Bangladesh'}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Business Email
                    </dt>
                    <dd className="mt-0.5">
                      {contact.email ? (
                        <a
                          href={`mailto:${contact.email}`}
                          className="font-semibold text-bluetti-ink hover:underline dark:text-bluetti"
                        >
                          {contact.email}
                        </a>
                      ) : (
                        <span className="italic text-slate-500 dark:text-slate-400">
                          Official business email can be configured in Website Settings.
                        </span>
                      )}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Phone
                    </dt>
                    <dd className="mt-0.5">
                      {contact.phone ? (
                        <a
                          href={`tel:${contact.phone}`}
                          className="font-semibold text-bluetti-ink hover:underline dark:text-bluetti"
                        >
                          {contact.phone}
                        </a>
                      ) : (
                        <span className="italic text-slate-500 dark:text-slate-400">
                          Official contact number can be configured in Website Settings.
                        </span>
                      )}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>

          {/* Official Channels & Brand Links */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xs backdrop-blur-xs sm:p-8 dark:border-white/10 dark:bg-charcoal/90">
              <div className="mb-5 flex items-center gap-2.5">
                <Globe className="h-5 w-5 text-bluetti-ink dark:text-bluetti" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Official Brand Channels
                </h2>
              </div>

              {officialLinks.length > 0 ? (
                <div className="space-y-3">
                  {officialLinks.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-surface/80 px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-bluetti/60 hover:text-bluetti-ink dark:border-white/10 dark:bg-obsidian/70 dark:text-slate-200 dark:hover:border-bluetti/50 dark:hover:text-bluetti"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Official brand links will appear here once configured.
                </p>
              )}

              <div className="mt-6 border-t border-slate-200/80 pt-5 dark:border-white/10">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Explore Team S
                </p>
                <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
                  <Link
                    to="/team"
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 hover:border-slate-300 dark:border-white/10 dark:bg-obsidian dark:text-slate-200"
                  >
                    <span>Team Directory</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/brands/corsair"
                    className="flex items-center justify-between rounded-xl bg-obsidian px-3.5 py-2.5 text-corsair hover:bg-charcoal-soft dark:border dark:border-corsair/30"
                  >
                    <span>Corsair</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/brands/bluetti"
                    className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-bluetti-ink hover:bg-sky-100 dark:border-bluetti/30 dark:bg-bluetti/15 dark:text-bluetti"
                  >
                    <span>BLUETTI</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/brands/hiksemi"
                    className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-hiksemi-ink hover:bg-red-100 dark:border-hiksemi/35 dark:bg-hiksemi/15 dark:text-hiksemi"
                  >
                    <span>Hiksemi</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/brands/idcooling"
                    className="flex items-center justify-between rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-idcooling-ink hover:bg-orange-100 dark:border-idcooling/35 dark:bg-idcooling/15 dark:text-idcooling"
                  >
                    <span>IDCOOLING</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/principals"
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800 hover:border-slate-300 dark:border-white/10 dark:bg-obsidian dark:text-slate-200"
                  >
                    <span>Principal Team</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
