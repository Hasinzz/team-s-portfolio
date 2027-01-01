import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { ArrowRight, ChevronDown, Menu, Moon, Sun, X } from 'lucide-react'
import Logo from '../ui/Logo'
import RgbBorder, { RgbDivider } from '../ui/RgbBorder'
import useTheme from '../../hooks/useTheme'
import { BRAND_NAV, CONTACT_NAV, PUBLIC_NAV } from './navigation'

function getRouteVariant(pathname) {
  if (pathname.startsWith('/brands/corsair')) return 'corsair'
  if (pathname.startsWith('/brands/bluetti')) return 'bluetti'
  if (pathname.startsWith('/brands/hiksemi')) return 'hiksemi'
  if (pathname.startsWith('/brands/idcooling')) return 'idcooling'
  return 'team'
}

function getNavItemStyle(to, isActive) {
  const base =
    'relative rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200'

  if (to === '/principals') {
    return `${base} ${
      isActive
        ? 'bg-violet-500/20 text-violet-200 ring-1 ring-violet-400/45'
        : 'text-slate-300 hover:bg-violet-500/10 hover:text-violet-200'
    }`
  }

  return `${base} ${
    isActive
      ? 'bg-white/12 text-white ring-1 ring-white/25'
      : 'text-slate-300 hover:bg-white/8 hover:text-white'
  }`
}

function brandDotClass(theme) {
  if (theme === 'corsair') return 'bg-corsair'
  if (theme === 'hiksemi') return 'bg-hiksemi'
  if (theme === 'idcooling') return 'bg-idcooling'
  return 'bg-bluetti'
}

export default function Navbar() {
  const { pathname } = useLocation()
  const { theme, toggleTheme } = useTheme()
  const [openOn, setOpenOn] = useState(null)
  const [brandsOpen, setBrandsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const open = openOn === pathname
  const close = () => setOpenOn(null)
  const isDark = theme === 'dark'
  const variant = getRouteVariant(pathname)
  const isBrandRoute = pathname.startsWith('/brands/')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const auroraClass =
    variant === 'corsair'
      ? 'nav-aurora-corsair'
      : variant === 'bluetti'
        ? 'nav-aurora-bluetti'
        : variant === 'hiksemi'
          ? 'nav-aurora-hiksemi'
          : variant === 'idcooling'
            ? 'nav-aurora-idcooling'
            : 'nav-aurora-team'

  const frameClass =
    variant === 'corsair'
      ? 'rgb-frame-corsair'
      : variant === 'bluetti'
        ? 'rgb-frame-bluetti'
        : variant === 'hiksemi'
          ? 'rgb-frame-hiksemi'
          : variant === 'idcooling'
            ? 'rgb-frame-idcooling'
            : 'rgb-frame-team'

  const brandsActiveStyle =
    variant === 'corsair'
      ? 'bg-corsair/15 text-corsair ring-1 ring-corsair/45'
      : variant === 'bluetti'
        ? 'bg-bluetti/15 text-bluetti ring-1 ring-bluetti/45'
        : variant === 'hiksemi'
          ? 'bg-hiksemi/15 text-red-400 ring-1 ring-hiksemi/45'
          : variant === 'idcooling'
            ? 'bg-idcooling/15 text-orange-400 ring-1 ring-idcooling/45'
            : 'bg-white/12 text-white ring-1 ring-white/25'

  const navBeforeBrands = PUBLIC_NAV.slice(0, 3) // Home, Team, Principal
  const navAfterBrands = PUBLIC_NAV.slice(3) // Achievements, Initiatives, Vision

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'px-3 pt-2.5 sm:px-6' : ''
      }`}
    >
      <div
        className={`relative mx-auto transition-all duration-300 ${
          scrolled
            ? `rgb-frame ${frameClass} max-w-7xl rounded-2xl shadow-2xl shadow-black/40`
            : 'w-full'
        }`}
      >
        <div
          className={`relative bg-obsidian/92 backdrop-blur-xl transition-all duration-300 ${
            scrolled ? 'rounded-[14.5px]' : ''
          }`}
        >
          {/* Clipped aurora background layer so dropdown menus can extend cleanly below */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 overflow-hidden ${
              scrolled ? 'rounded-[14.5px]' : ''
            }`}
          >
            <div className={`nav-aurora ${auroraClass} h-full w-full transition-opacity duration-500`} />
          </div>

          <div
            className={`relative flex items-center justify-between transition-all duration-300 ${
              scrolled
                ? 'h-14 px-4 sm:h-16 sm:px-6'
                : 'container-page h-16 sm:h-20'
            }`}
          >
            <Logo tone="dark" />

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
              {navBeforeBrands.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => getNavItemStyle(item.to, isActive)}
                >
                  {item.label}
                </NavLink>
              ))}

              {/* Brand Dropdown Menu */}
              <div
                className="relative"
                onMouseEnter={() => setBrandsOpen(true)}
                onMouseLeave={() => setBrandsOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={brandsOpen}
                  aria-haspopup="true"
                  onClick={() => setBrandsOpen((v) => !v)}
                  className={`nav-btn-subtle inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 ${
                    isBrandRoute
                      ? brandsActiveStyle
                      : 'text-slate-300 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <span>Brand</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      brandsOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <div
                  className={`absolute left-1/2 top-full w-60 -translate-x-1/2 pt-2.5 transition-all duration-200 ${
                    brandsOpen
                      ? 'pointer-events-auto translate-y-0 opacity-100'
                      : 'pointer-events-none -translate-y-2 opacity-0'
                  }`}
                >
                  <RgbBorder variant={variant} mode="always" rounded="rounded-2xl" className="shadow-2xl">
                    <div className="rounded-[14.5px] bg-obsidian/96 p-2 backdrop-blur-xl">
                      <ul className="space-y-0.5">
                        {BRAND_NAV.map((b) => (
                          <li key={b.to}>
                            <Link
                              to={b.to}
                              onClick={() => setBrandsOpen(false)}
                              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/10 ${
                                pathname === b.to ? 'bg-white/10' : ''
                              }`}
                            >
                              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${brandDotClass(b.theme)}`} />
                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-semibold text-white">{b.label}</span>
                                <span className="block text-[11px] text-slate-400">{b.sub}</span>
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </RgbBorder>
                </div>
              </div>

              {navAfterBrands.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => getNavItemStyle(item.to, isActive)}
                >
                  {item.label}
                </NavLink>
              ))}

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="nav-btn-subtle ml-2 inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
              >
                {isDark ? (
                  <>
                    <Sun className="h-4 w-4 text-corsair" aria-hidden="true" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-bluetti" aria-hidden="true" />
                    <span>Dark</span>
                  </>
                )}
              </button>

              <RgbBorder variant={variant} mode="hover" rounded="rounded-xl" className="ml-2">
                <NavLink
                  to={CONTACT_NAV.to}
                  className={({ isActive }) =>
                    `nav-btn-subtle block rounded-[10.5px] px-4 py-2 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'bg-white text-obsidian'
                        : 'bg-obsidian/90 text-white hover:bg-charcoal'
                    }`
                  }
                >
                  {CONTACT_NAV.label}
                </NavLink>
              </RgbBorder>
            </nav>

            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="nav-btn-subtle rounded-xl border border-white/12 bg-white/5 p-2.5 text-slate-200 transition-colors hover:bg-white/10"
              >
                {isDark ? (
                  <Sun className="h-5 w-5 text-corsair" aria-hidden="true" />
                ) : (
                  <Moon className="h-5 w-5 text-bluetti" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setOpenOn(open ? null : pathname)}
                aria-label="Toggle navigation menu"
                aria-expanded={open}
                aria-controls="mobile-menu"
                className="nav-btn-subtle rounded-xl border border-white/12 bg-white/5 p-2.5 text-slate-200 transition-colors hover:bg-white/10"
              >
                {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          {!scrolled && <RgbDivider variant={variant} />}
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className={`mx-auto space-y-1 border border-white/10 bg-charcoal/98 px-4 py-4 shadow-2xl backdrop-blur-xl lg:hidden ${
            scrolled ? 'mt-2 max-w-7xl rounded-2xl' : 'border-x-0 border-t-0'
          }`}
        >
          {navBeforeBrands.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={close}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-3 font-medium transition-colors ${
                  isActive ? 'bg-white/12 text-white' : 'text-slate-200 hover:bg-white/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {/* Mobile Brands Group */}
          <div className="rounded-xl bg-white/5 px-3 py-2">
            <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Brand
            </p>
            <div className="space-y-0.5">
              {BRAND_NAV.map((b) => (
                <NavLink
                  key={b.to}
                  to={b.to}
                  onClick={close}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium ${
                      isActive ? 'bg-white/12 text-white' : 'text-slate-200 hover:bg-white/5'
                    }`
                  }
                >
                  <span className={`h-2 w-2 rounded-full ${brandDotClass(b.theme)}`} />
                  <span>{b.label}</span>
                </NavLink>
              ))}
            </div>
          </div>

          {[...navAfterBrands, CONTACT_NAV].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={close}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-3 font-medium transition-colors ${
                  isActive ? 'bg-white/12 text-white' : 'text-slate-200 hover:bg-white/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}
