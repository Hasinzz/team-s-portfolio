import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react'
import Logo from '../../components/ui/Logo'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useAuth from '../../auth/useAuth'
import { supabase } from '../../lib/supabase'

export default function SetPasswordPage() {
  useDocumentTitle('Set Password')
  const { user, loading } = useAuth()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError
      setDone(true)
      setTimeout(() => navigate('/admin', { replace: true }), 1200)
    } catch (err) {
      setError(err?.message || 'Unable to set password.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian bg-grid px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-charcoal p-8 shadow-2xl">
        <Logo tone="dark" />

        <div className="mt-8 flex items-center gap-2.5 text-white">
          <KeyRound className="h-5 w-5 text-bluetti" aria-hidden="true" />
          <h1 className="font-display text-xl font-bold">Set your password</h1>
        </div>

        {loading ? (
          <p className="mt-4 text-sm text-slate-400">Verifying your invitation or reset link…</p>
        ) : !user ? (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-slate-300">
              This link is invalid or has expired. Request a fresh password link or return to
              sign-in.
            </p>
            <div className="flex flex-wrap gap-3 text-xs font-semibold">
              <Link
                to="/reset-password"
                className="rounded-xl bg-bluetti px-4 py-2.5 text-obsidian hover:bg-sky-400"
              >
                Request reset link
              </Link>
              <Link
                to="/login"
                className="rounded-xl border border-white/15 px-4 py-2.5 text-slate-200 hover:bg-white/10"
              >
                Sign in
              </Link>
            </div>
          </div>
        ) : done ? (
          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>Password saved! Redirecting you to the Team S dashboard…</span>
          </div>
        ) : (
          <>
            <p className="mt-1.5 text-sm text-slate-400">
              Setting password for <strong className="text-white">{user.email}</strong>.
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
                <label
                  htmlFor="new-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  New Password (min. 8 characters)
                </label>
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-2.5 text-sm text-white focus:border-bluetti focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  Confirm Password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  required
                  minLength={8}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-2.5 text-sm text-white focus:border-bluetti focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-bluetti px-5 py-3 font-display text-sm font-bold text-obsidian transition-colors hover:bg-sky-400 disabled:opacity-60"
              >
                {submitting ? 'Saving password…' : 'Save password & continue'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
