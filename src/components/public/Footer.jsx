import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import Logo from '../ui/Logo'
import useSiteSettings from '../../hooks/useSiteSettings'
import { BRAND_NAV, CONTACT_NAV, PUBLIC_NAV } from './navigation'

export default function Footer() {
  const { settings } = useSiteSettings()
  const footer = settings.footer ?? {}
  const contact = settings.contact ?? {}
  const rawOfficialLinks = Array.isArray(contact.official_links) ? contact.official_links : []
  const hasIdcoolingLink = rawOfficialLinks.some(
    (l) => l.url?.toLowerCase().includes('idcooling') || l.label?.toLowerCase().includes('id-cooling') || l.label?.toLowerCase().includes('idcooling'),
  )
  const officialLinks = hasIdcoolingLink
    ? rawOfficialLinks
    : [...rawOfficialLinks, { label: 'ID-COOLING Official Website', url: 'https://www.idcooling.com/' }]

  return (
    <footer className="border-t border-white/10 bg-obsidian text-slate-400">
      <div className="container-page grid gap-10 py-12 sm:py-16 md:grid-cols-12">
        <div className="space-y-4 md:col-span-4">
          <Logo tone="dark" />
          <p className="text-sm leading-relaxed text-slate-400">
            {footer.company_name || 'Smart Technologies (BD) Ltd.'}
            {footer.location ? (
              <>
                <br />
                {footer.location}
              </>
            ) : null}
          </p>
          {footer.distributor_statement && (
            <p className="inline-block rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300">
              {footer.distributor_statement}
            </p>
          )}
        </div>

        <div className="md:col-span-4">
          <h2 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">Explore</h2>
          <ul className="grid grid-cols-2 gap-2.5 text-sm">
            {[...PUBLIC_NAV, ...BRAND_NAV, CONTACT_NAV].map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="transition-colors hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4">
          <h2 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">
            Official Channels &amp; Access
          </h2>
          {officialLinks.length > 0 && (
            <ul className="mb-5 space-y-2 text-sm">
              {officialLinks.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-slate-300 transition-colors hover:text-bluetti"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
          <div className="border-t border-white/10 pt-4">
            <Link to="/login" className="text-xs font-medium text-slate-400 transition-colors hover:text-white">
              Team member sign-in →
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {footer.copyright_holder || 'Team S — Smart Technologies (BD) Ltd.'}
          </p>
          {footer.distributor_statement && <p>{footer.distributor_statement}</p>}
        </div>
      </div>
    </footer>
  )
}
