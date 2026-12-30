import { Link } from 'react-router'
import useDocumentTitle from '../../hooks/useDocumentTitle'

export default function NotFoundPage() {
  useDocumentTitle('Page not found')

  return (
    <section className="container-page flex flex-col items-center py-28 text-center">
      <p className="font-display text-6xl font-extrabold text-slate-300">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-2 max-w-md text-slate-600">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        to="/"
        className="mt-8 rounded-xl bg-obsidian px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-charcoal-soft"
      >
        Back to home
      </Link>
    </section>
  )
}
