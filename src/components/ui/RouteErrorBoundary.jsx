import { Link, useRouteError } from 'react-router'

export default function RouteErrorBoundary() {
  const error = useRouteError()
  const message = error?.message || error?.statusText || 'An unexpected error occurred.'

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-4 text-center">
      <p className="text-xs font-bold uppercase tracking-widest text-bluetti-ink">Team S</p>
      <h1 className="mt-3 font-display text-3xl font-bold text-slate-900">Something went wrong</h1>
      <p className="mt-3 max-w-md text-sm text-slate-600">{message}</p>
      <div className="mt-8 flex items-center gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-xl bg-obsidian px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-charcoal-soft"
        >
          Reload page
        </button>
        <Link
          to="/"
          className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
        >
          Go home
        </Link>
      </div>
    </div>
  )
}
