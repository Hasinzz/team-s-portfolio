import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { AlertCircle, LockKeyhole } from 'lucide-react'
import Logo from '../../components/ui/Logo'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useAuth from '../../auth/useAuth'

export default function LoginPage() {
  useDocumentTitle('Team Sign-In')
  const { user, isActive, loading, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/admin'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!loading && user && isActive) {
    return <Navigate to={redirectTo} replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err?.message || 'Invalid email or password.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian bg-grid px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-charcoal p-8 shadow-2xl">
        <Logo tone="dark" />

        <div className="mt-8 flex items-center gap-2.5 text-white">
          <LockKeyhole className="h-5 w-5 text-bluetti" aria-hidden="true" />
          <h1 className="font-display text-xl font-bold">Team S Content Portal</h1>
        </div>
        <p className="mt-1.5 text-sm text-slate-400">
          Invite-only sign-in for authorized Team S members and administrators.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Work Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@smart-bd.com"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-bluetti focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Password
              </label>
              <Link to="/reset-password" className="text-xs font-medium text-bluetti hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-bluetti focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-bluetti px-5 py-3 font-display text-sm font-bold text-obsidian transition-colors hover:bg-sky-400 disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
          <Link to="/" className="font-medium text-slate-300 hover:text-white">
            ← Back to website
          </Link>
          <span>No public registration</span>
        </div>
      </div>
    </div>
  )
}
