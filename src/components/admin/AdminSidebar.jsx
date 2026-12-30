import { NavLink } from 'react-router'
import useAuth from '../../auth/useAuth'
import { ADMIN_NAV } from './adminNavigation'

export default function AdminSidebar({ onNavigate }) {
  const { isSuperAdmin } = useAuth()
  const items = ADMIN_NAV.filter((item) => !item.superAdminOnly || isSuperAdmin)

  return (
    <nav aria-label="Dashboard" className="space-y-1 p-3">
      {items.map(({ path, label, icon: Icon, end }) => (
        <NavLink
          key={label}
          to={path ? `/admin/${path}` : '/admin'}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`
          }
        >
          <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
