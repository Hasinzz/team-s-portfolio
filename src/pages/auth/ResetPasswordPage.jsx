import { useState } from 'react'
import { Link } from 'react-router'
import { AlertCircle, CheckCircle2, Mail } from 'lucide-react'
import Logo from '../../components/ui/Logo'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import { supabase } from '../../lib/supabase'

export default function ResetPasswordPage() {
  useDocumentTitle('Reset Password')
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/set-password`,
      })
      if (resetError) throw resetError
      setSent(true)
    } catch (err) {
      setError(err?.message || 'Unable to send reset email.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian bg-grid px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-charcoal p-8 shadow-2xl">
        <Logo tone="dark" />

        <div className="mt-8 flex items-center gap-2.5 text-white">
          <Mail className="h-5 w-5 text-bluetti" aria-hidden="true" />
          <h1 className="font-display text-xl font-bold">Reset password</h1>
        </div>
        <p className="mt-1.5 text-sm text-slate-400">
          Enter your invited work email and we&apos;ll send a secure link to set a new password.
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

        {sent ? (
          <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
              <p>
                If an invited account exists for <strong>{email}</strong>, a password reset link has
                been sent. Check your inbox and spam folder.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="reset-email"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Work Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@smart-bd.com"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-obsidian px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-bluetti focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-bluetti px-5 py-3 font-display text-sm font-bold text-obsidian transition-colors hover:bg-sky-400 disabled:opacity-60"
            >
              {submitting ? 'Sending link…' : 'Send reset link'}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-white/10 pt-5 text-xs">
          <Link to="/login" className="font-medium text-bluetti hover:underline">
            ← Back to sign-in
          </Link>
        </div>
      </div>
    </div>
  )
}
