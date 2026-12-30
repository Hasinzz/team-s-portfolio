import { useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router'
import { ExternalLink, LogOut, Menu, X } from 'lucide-react'
import Logo from '../components/ui/Logo'
import AdminSidebar from '../components/admin/AdminSidebar'
import useAuth from '../auth/useAuth'

export default function AdminLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, isSuperAdmin, memberProfile, signOut } = useAuth()

  const [openOn, setOpenOn] = useState(null)
  const drawerOpen = openOn === pathname
  const setDrawerOpen = (value) => setOpenOn(value ? pathname : null)

  async function handleSignOut() {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-obsidian lg:flex">
        <div className="flex h-16 items-center border-b border-white/10 px-5">
          <Logo tone="dark" subtitle={false} />
          <span className="ml-2 rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-bluetti">
            {isSuperAdmin ? 'Admin' : 'Member'}
          </span>
        </div>
        <div className="flex-1 overflow-y-auto">
          <AdminSidebar />
        </div>
        <div className="border-t border-white/10 p-4 text-xs text-slate-400">
          <p className="truncate font-semibold text-white">
            {memberProfile?.full_name || user?.email}
          </p>
          <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
        </div>
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative flex h-full w-72 max-w-[85%] flex-col overflow-y-auto bg-obsidian">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
              <Logo tone="dark" subtitle={false} />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-2 text-slate-300 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1">
              <AdminSidebar onNavigate={() => setDrawerOpen(false)} />
            </div>
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-slate-700">Team S Content Portal</span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
            >
              <span>View site</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
