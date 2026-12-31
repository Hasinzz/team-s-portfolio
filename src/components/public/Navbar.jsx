import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Menu, Moon, Sun, X } from 'lucide-react'
import Logo from '../ui/Logo'
import RgbBorder, { RgbDivider } from '../ui/RgbBorder'
import useTheme from '../../hooks/useTheme'
import { CONTACT_NAV, PUBLIC_NAV } from './navigation'

function getRouteVariant(pathname) {
  if (pathname.startsWith('/brands/corsair')) return 'corsair'
  if (pathname.startsWith('/brands/bluetti')) return 'bluetti'
  if (pathname.startsWith('/brands/hiksemi')) return 'hiksemi'
  return 'team'
}

function getNavItemStyle(to, isActive) {
  const base =
    'relative rounded-xl px-2.5 py-2 text-xs font-semibold transition-all duration-200 xl:text-sm'

  if (to === '/brands/corsair') {
    return `${base} ${
      isActive
        ? 'bg-corsair/15 text-corsair ring-1 ring-corsair/45 shadow-xs'
        : 'text-slate-300 hover:bg-corsair/10 hover:text-corsair'
    }`
  }
  if (to === '/brands/bluetti') {
    return `${base} ${
      isActive
        ? 'bg-bluetti/15 text-bluetti ring-1 ring-bluetti/45 shadow-xs'
        : 'text-slate-300 hover:bg-bluetti/10 hover:text-bluetti'
    }`
  }
  if (to === '/brands/hiksemi') {
    return `${base} ${
      isActive
        ? 'bg-hiksemi/15 text-red-400 ring-1 ring-hiksemi/45 shadow-xs'
        : 'text-slate-300 hover:bg-hiksemi/10 hover:text-red-400'
    }`
  }
  if (to === '/principals') {
    return `${base} ${
      isActive
        ? 'bg-violet-500/20 text-violet-200 ring-1 ring-violet-400/45 shadow-xs'
        : 'text-slate-300 hover:bg-violet-500/10 hover:text-violet-200'
    }`
  }

  return `${base} ${
    isActive
      ? 'bg-white/12 text-white ring-1 ring-white/25 shadow-xs'
      : 'text-slate-300 hover:bg-white/8 hover:text-white'
  }`
}

export default function Navbar() {
  const { pathname } = useLocation()
  const { theme, toggleTheme } = useTheme()
  const [openOn, setOpenOn] = useState(null)
  const [scrolled, setScrolled] = useState(false)

  const open = openOn === pathname
  const close = () => setOpenOn(null)
  const isDark = theme === 'dark'
  const variant = getRouteVariant(pathname)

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
          : 'nav-aurora-team'

  const frameClass =
    variant === 'corsair'
      ? 'rgb-frame-corsair'
      : variant === 'bluetti'
        ? 'rgb-frame-bluetti'
        : variant === 'hiksemi'
          ? 'rgb-frame-hiksemi'
          : 'rgb-frame-team'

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
          className={`relative overflow-hidden bg-obsidian/92 backdrop-blur-xl transition-all duration-300 ${
            scrolled ? 'rounded-[14.5px]' : ''
          }`}
        >
          {/* Slow drifting route-matched aurora wash */}
          <div
            aria-hidden="true"
            className={`nav-aurora ${auroraClass} pointer-events-none absolute inset-0 transition-opacity duration-500`}
          />

          <div
            className={`relative flex items-center justify-between transition-all duration-300 ${
              scrolled
                ? 'h-14 px-4 sm:h-16 sm:px-6'
                : 'container-page h-16 sm:h-20'
            }`}
          >
            <Logo tone="dark" />

            <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
              {PUBLIC_NAV.map((item) => (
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
                className="ml-2 inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-bluetti/50 hover:bg-white/10 hover:text-white"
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
                    `block rounded-[10.5px] px-4 py-2 text-xs font-semibold transition-colors xl:text-sm ${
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

            <div className="flex items-center gap-2 xl:hidden">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-200 transition-colors hover:bg-white/10"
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
                className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-200 transition-colors hover:bg-white/10"
              >
                {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          {/* Moving route-matched RGB hairline when docked at top */}
          {!scrolled && <RgbDivider variant={variant} />}
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className={`mx-auto space-y-1 border border-white/10 bg-charcoal/98 px-4 py-4 shadow-2xl backdrop-blur-xl xl:hidden ${
            scrolled ? 'mt-2 max-w-7xl rounded-2xl' : 'border-x-0 border-t-0'
          }`}
        >
          {[...PUBLIC_NAV, CONTACT_NAV].map((item) => (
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
