import { Link } from 'react-router'
import {
  Award,
  Building2,
  ClipboardCheck,
  FolderKanban,
  Package,
  ShieldCheck,
  Telescope,
  UserCircle,
  Users,
} from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useAuth from '../../auth/useAuth'
import useQuery from '../../hooks/useQuery'
import { supabase } from '../../lib/supabase'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'

async function countRows(table, filter = null) {
  let query = supabase.from(table).select('*', { count: 'exact', head: true })
  if (filter) {
    for (const [col, val] of Object.entries(filter)) {
      query = query.eq(col, val)
    }
  }
  const { count, error } = await query
  if (error) throw error
  return count ?? 0
}

async function fetchAdminOverview(isSuperAdmin) {
  if (!isSuperAdmin) {
    const myPending = await countRows('profile_submissions', { review_status: 'pending' })
    const myTotal = await countRows('profile_submissions')
    return { myPending, myTotal }
  }

  const [
    membersTotal,
    brandsTotal,
    productsTotal,
    achievementsTotal,
    projectsTotal,
    projectsDraft,
    visionTotal,
    pendingSubmissions,
    pendingMgmtApprovals,
  ] = await Promise.all([
    countRows('team_members'),
    countRows('brands'),
    countRows('products'),
    countRows('achievements'),
    countRows('projects'),
    countRows('projects', { status: 'draft' }),
    countRows('vision_items'),
    countRows('profile_submissions', { review_status: 'pending' }),
    countRows('management_approvals', { approval_required: true, approval_status: 'pending' }),
  ])

  return {
    membersTotal,
    brandsTotal,
    productsTotal,
    achievementsTotal,
    projectsTotal,
    projectsDraft,
    visionTotal,
    pendingSubmissions,
    pendingMgmtApprovals,
  }
}

export default function OverviewPage() {
  useDocumentTitle('Admin · Overview')
  const { isSuperAdmin, memberProfile, user } = useAuth()
  const { data, loading, error, refetch } = useQuery(
    () => fetchAdminOverview(isSuperAdmin),
    [isSuperAdmin],
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Welcome, {memberProfile?.full_name || user?.email}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {isSuperAdmin
            ? 'Super Administrator overview — manage Team S profiles, brands, products, projects, and approvals.'
            : 'Member portal — view your profile and submit updates for Super Admin review.'}
        </p>
      </div>

      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {loading ? (
        <Spinner label="Loading portal statistics…" />
      ) : isSuperAdmin && data ? (
        <>
          {/* Action-needed banners */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              to="/admin/approvals"
              className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 p-5 transition-colors hover:border-amber-300"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Member Submissions Queue
                </p>
                <p className="mt-1 font-display text-3xl font-extrabold text-amber-950">
                  {data.pendingSubmissions}
                </p>
                <p className="mt-0.5 text-xs text-amber-800">Pending review</p>
              </div>
              <ClipboardCheck className="h-8 w-8 text-amber-600" aria-hidden="true" />
            </Link>

            <Link
              to="/admin/projects"
              className="flex items-center justify-between rounded-2xl border border-sky-200 bg-sky-50 p-5 transition-colors hover:border-sky-300"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-bluetti-ink">
                  Sabbir Karim Management Approvals
                </p>
                <p className="mt-1 font-display text-3xl font-extrabold text-slate-900">
                  {data.pendingMgmtApprovals}
                </p>
                <p className="mt-0.5 text-xs text-slate-600">Pending face-to-face confirmation</p>
              </div>
              <ShieldCheck className="h-8 w-8 text-bluetti-ink" aria-hidden="true" />
            </Link>
          </div>

          {/* Content cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: 'Team Members', value: data.membersTotal, to: '/admin/team', icon: Users },
              { label: 'Brands', value: data.brandsTotal, to: '/admin/brands', icon: Building2 },
              { label: 'Products', value: data.productsTotal, to: '/admin/brands', icon: Package },
              {
                label: 'Projects & Initiatives',
                value: `${data.projectsTotal} (${data.projectsDraft} draft)`,
                to: '/admin/projects',
                icon: FolderKanban,
              },
              { label: 'Achievements', value: data.achievementsTotal, to: '/admin/achievements', icon: Award },
              { label: 'Vision Items', value: data.visionTotal, to: '/admin/vision', icon: Telescope },
            ].map(({ label, value, to, icon: Icon }) => (
              <Link
                key={label}
                to={to}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-sm"
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {label}
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-slate-900">{value}</p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </>
      ) : data ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            to="/admin/my-profile"
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-slate-300"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-bluetti-ink">My Profile</p>
              <p className="mt-1 font-display text-lg font-bold text-slate-900">
                {memberProfile?.full_name || 'View & Submit Updates'}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Submit biography, photo, skills, or project updates for Super Admin approval.
              </p>
            </div>
            <UserCircle className="h-8 w-8 text-slate-400" aria-hidden="true" />
          </Link>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">My Submissions</p>
            <p className="mt-1 font-display text-3xl font-extrabold text-slate-900">
              {data.myPending}{' '}
              <span className="text-sm font-medium text-slate-500">pending / {data.myTotal} total</span>
            </p>
          </div>
        </div>
      ) : null}
    </div>
  )
}
