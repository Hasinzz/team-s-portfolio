import { Navigate, useLocation } from 'react-router'
import { ShieldAlert } from 'lucide-react'
import useAuth from './useAuth'
import Spinner from '../components/ui/Spinner'

export default function RequireAuth({ children }) {
  const { user, isActive, loading, signOut } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <Spinner label="Checking session…" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (!isActive) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-xl font-bold text-slate-900">Account pending activation</h1>
          <p className="mt-2 text-sm text-slate-600">
            You are signed in as <strong>{user.email}</strong>, but your Team S portal role has not
            been activated yet. Please contact a Super Admin (Hasin Saleh or Shoeb Mahmood).
          </p>
          <button
            type="button"
            onClick={() => signOut()}
            className="mt-6 rounded-xl bg-obsidian px-5 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft"
          >
            Sign out
          </button>
        </div>
      </div>
    )
  }

  return children
}
