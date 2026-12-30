import { useState } from 'react'
import { CheckCircle2, Info, ShieldCheck } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useAuth from '../../auth/useAuth'
import useQuery from '../../hooks/useQuery'
import { listAdminUsers, saveUserRole } from '../../services/userService'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import StatusBadge from '../../components/admin/StatusBadge'

export default function UsersPage() {
  useDocumentTitle('Admin · User Management')
  const { user: currentUser, refreshRole } = useAuth()
  const { data, loading, error, refetch } = useQuery(listAdminUsers, [])

  const [edits, setEdits] = useState({})
  const [savingId, setSavingId] = useState(null)
  const [actionError, setActionError] = useState('')
  const [actionOk, setActionOk] = useState('')

  const accounts = data?.accounts ?? []
  const members = data?.members ?? []

  function getRowValues(acc) {
    return (
      edits[acc.user_id] ?? {
        role: acc.role,
        team_member_id: acc.team_member_id,
        is_active: acc.is_active,
      }
    )
  }

  function updateRow(acc, patch) {
    const current = getRowValues(acc)
    setEdits((prev) => ({
      ...prev,
      [acc.user_id]: { ...current, ...patch },
    }))
  }

  async function handleSave(acc) {
    const values = getRowValues(acc)
    setActionError('')
    setActionOk('')
    setSavingId(acc.user_id)

    try {
      await saveUserRole({
        userId: acc.user_id,
        role: values.role,
        teamMemberId: values.team_member_id || null,
        isActive: values.is_active,
      })
      setEdits((prev) => {
        const next = { ...prev }
        delete next[acc.user_id]
        return next
      })
      setActionOk(`Updated permissions for ${acc.email}.`)
      refetch()
      if (acc.user_id === currentUser?.id) {
        refreshRole()
      }
    } catch (err) {
      setActionError(err?.message || 'Unable to update user role.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">User Management</h1>
        <p className="mt-1 text-sm text-slate-600">
          Assign roles, link invited accounts to Team S profiles, and activate or suspend access.
        </p>
      </div>

      {/* Invite guidance */}
      <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50/70 p-5 text-xs text-slate-700">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-bluetti-ink" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-900">How to add a new team member account</p>
          <p>
            Public sign-up is disabled. To onboard a team member, create or invite their email in{' '}
            <strong>Supabase Dashboard → Authentication → Users</strong>, then return here to link
            them to their profile, choose <strong>Team Member</strong> (or <strong>Super Admin</strong>),
            check <strong>Active</strong>, and click <strong>Save</strong>.
          </p>
          <p className="text-slate-500">
            Note: Sabbir Karim (Team Lead) does not require a dashboard login; his business approvals
            are recorded inside each content item&apos;s Management Approval panel.
          </p>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={refetch} />}
      {actionError && <ErrorBanner message={actionError} />}
      {actionOk && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{actionOk}</span>
        </div>
      )}

      {loading ? (
        <Spinner label="Loading user accounts…" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Account</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Linked Profile</th>
                  <th className="px-5 py-3">Access</th>
                  <th className="px-5 py-3 text-right">Save</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accounts.map((acc) => {
                  const vals = getRowValues(acc)
                  const dirty = Boolean(edits[acc.user_id])
                  const isSelf = acc.user_id === currentUser?.id

                  return (
                    <tr key={acc.user_id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{acc.email}</span>
                          {isSelf && (
                            <span className="rounded-md bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                              You
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <StatusBadge status={acc.email_confirmed_at ? 'confirmed' : 'pending'} />
                          <span>
                            {acc.last_sign_in_at
                              ? `Last sign-in ${new Date(acc.last_sign_in_at).toLocaleDateString()}`
                              : 'Never signed in'}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={vals.role}
                          onChange={(e) => updateRow(acc, { role: e.target.value })}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                        >
                          <option value="super_admin">Super Admin</option>
                          <option value="member">Team Member</option>
                        </select>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={vals.team_member_id}
                          onChange={(e) => updateRow(acc, { team_member_id: e.target.value })}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                        >
                          <option value="">Unlinked</option>
                          {members.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.full_name}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-5 py-4">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                          <input
                            type="checkbox"
                            checked={vals.is_active}
                            onChange={(e) => updateRow(acc, { is_active: e.target.checked })}
                            className="h-4 w-4 rounded border-slate-300"
                          />
                          <span>{vals.is_active ? 'Active' : 'Inactive'}</span>
                        </label>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          disabled={savingId === acc.user_id}
                          onClick={() => handleSave(acc)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60 ${
                            dirty || !acc.has_role_row
                              ? 'bg-obsidian text-white hover:bg-charcoal-soft'
                              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{savingId === acc.user_id ? 'Saving…' : 'Save'}</span>
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
