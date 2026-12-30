import { Link } from 'react-router'
import { Lock } from 'lucide-react'
import useAuth from './useAuth'

export default function RequireSuperAdmin({ children }) {
  const { isSuperAdmin } = useAuth()

  if (!isSuperAdmin) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-display text-xl font-bold text-slate-900">Super Admin access required</h1>
        <p className="mt-2 text-sm text-slate-600">
          This section is restricted to Team S Super Administrators. You can manage your own profile
          and view submission status from My Profile.
        </p>
        <Link
          to="/admin/my-profile"
          className="mt-6 inline-block rounded-xl bg-obsidian px-5 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft"
        >
          Go to My Profile
        </Link>
      </div>
    )
  }

  return children
}
