import { useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Menu, Moon, Sun, X } from 'lucide-react'
import Logo from '../ui/Logo'
import { RgbDivider } from '../ui/RgbBorder'
import useTheme from '../../hooks/useTheme'
import { CONTACT_NAV, PUBLIC_NAV } from './navigation'

const linkClass = ({ isActive }) =>
  `rounded-lg px-2.5 py-2 text-xs font-medium transition-colors xl:text-sm ${
    isActive ? 'text-white bg-white/10' : 'text-slate-300 hover:text-white hover:bg-white/5'
  }`

export default function Navbar() {
  const { pathname } = useLocation()
  const { theme, toggleTheme } = useTheme()
  const [openOn, setOpenOn] = useState(null)
  const open = openOn === pathname
  const close = () => setOpenOn(null)

  const isDark = theme === 'dark'

  return (
    <header className="sticky top-0 z-50 bg-obsidian/92 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between sm:h-20">
        <Logo tone="dark" />

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
          {PUBLIC_NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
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

          <NavLink
            to={CONTACT_NAV.to}
            className="ml-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 xl:text-sm"
          >
            {CONTACT_NAV.label}
          </NavLink>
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

      {/* Moving RGB hairline under navbar */}
      <RgbDivider variant="team" />

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="space-y-1 border-b border-white/10 bg-charcoal px-4 py-4 xl:hidden"
        >
          {[...PUBLIC_NAV, CONTACT_NAV].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={close}
              className={({ isActive }) =>
                `block rounded-xl px-4 py-3 font-medium ${
                  isActive ? 'bg-white/10 text-white' : 'text-slate-200 hover:bg-white/5'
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
