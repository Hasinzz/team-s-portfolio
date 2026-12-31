import { useEffect, useState } from 'react'
import { CheckCircle2, ShieldCheck } from 'lucide-react'
import useAuth from '../../auth/useAuth'
import { getManagementApproval, saveManagementApproval } from '../../services/adminService'
import StatusBadge from './StatusBadge'

/**
 * Internal tracking panel for Sabbir Karim's face-to-face management approvals.
 * Stored in the admin-only `management_approvals` table (never exposed publicly).
 */
export default function ManagementApprovalPanel({ entityTable, entityId, onSaved = null }) {
  const { user } = useAuth()
  const [loading, setLoading] = useState(Boolean(entityId))
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')

  const [approvalRequired, setApprovalRequired] = useState(false)
  const [approvalStatus, setApprovalStatus] = useState('pending')
  const [confirmedOn, setConfirmedOn] = useState('')
  const [internalRemarks, setInternalRemarks] = useState('')

  useEffect(() => {
    if (!entityId) return
    let active = true
    Promise.resolve()
      .then(() => {
        if (active) setLoading(true)
        return getManagementApproval(entityTable, entityId)
      })
      .then((row) => {
        if (!active) return
        if (row) {
          setApprovalRequired(Boolean(row.approval_required))
          setApprovalStatus(row.approval_status || 'pending')
          setConfirmedOn(row.confirmed_on || '')
          setInternalRemarks(row.internal_remarks || '')
        } else {
          setApprovalRequired(false)
          setApprovalStatus('pending')
          setConfirmedOn('')
          setInternalRemarks('')
        }
        setLoading(false)
      })
      .catch((err) => {
        if (active) {
          setError(err?.message || 'Unable to load management approval.')
          setLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [entityTable, entityId])

  if (!entityId) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs text-slate-500">
        Save this record first to track Sabbir Karim&apos;s management approval.
      </div>
    )
  }

  async function handleSave() {
    setError('')
    setFeedback('')
    setSaving(true)
    try {
      const today = new Date().toISOString().slice(0, 10)
      const saved = await saveManagementApproval({
        entityTable,
        entityId,
        approvalRequired,
        approvalStatus,
        confirmedOn: approvalStatus === 'confirmed' ? confirmedOn || today : null,
        confirmedBy: approvalStatus === 'confirmed' ? user?.id : null,
        internalRemarks,
      })
      if (saved.confirmed_on) setConfirmedOn(saved.confirmed_on)
      setFeedback('Management approval record saved.')
      if (onSaved) onSaved(saved)
    } catch (err) {
      setError(err?.message || 'Could not save approval.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4.5 w-4.5 text-bluetti-ink" aria-hidden="true" />
          <h3 className="font-display text-sm font-bold text-slate-900">
            Management Approval Tracking (Sabbir Karim)
          </h3>
        </div>
        {approvalRequired ? (
          <StatusBadge status={approvalStatus} />
        ) : (
          <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-600">
            Not Required
          </span>
        )}
      </div>
      <p className="mt-1 text-xs text-slate-600">
        Internal record only (not shown publicly). When approval is required and pending, the
        database prevents publishing this item until confirmed.
      </p>

      {loading ? (
        <p className="mt-3 text-xs text-slate-500">Loading approval record…</p>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={approvalRequired}
                onChange={(e) => setApprovalRequired(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300"
              />
              <span>Approval required</span>
            </label>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-slate-500">
                Approval Status
              </label>
              <select
                disabled={!approvalRequired}
                value={approvalStatus}
                onChange={(e) => {
                  const next = e.target.value
                  setApprovalStatus(next)
                  if (next === 'confirmed' && !confirmedOn) {
                    setConfirmedOn(new Date().toISOString().slice(0, 10))
                  }
                }}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 disabled:bg-slate-100 disabled:text-slate-400"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed (face-to-face)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-slate-500">
                Confirmation Date
              </label>
              <input
                type="date"
                disabled={approvalStatus !== 'confirmed'}
                value={confirmedOn}
                onChange={(e) => setConfirmedOn(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 disabled:bg-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-slate-500">
              Internal Remarks
            </label>
            <textarea
              rows={2}
              value={internalRemarks}
              onChange={(e) => setInternalRemarks(e.target.value)}
              placeholder="Notes from face-to-face discussion with Sabbir Karim…"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
            />
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}
          {feedback && (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{feedback}</span>
            </p>
          )}

          <div>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="rounded-lg bg-obsidian px-4 py-2 text-xs font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60"
            >
              {saving ? 'Saving approval…' : 'Save approval record'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
