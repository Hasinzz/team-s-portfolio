import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, ClipboardCheck, MessageSquareWarning, XCircle } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import { getSubmissionSignedUrl } from '../../lib/storage'
import {
  approveSubmission,
  listAllSubmissions,
  rejectSubmission,
  requestSubmissionChanges,
} from '../../services/submissionService'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import StatusBadge from '../../components/admin/StatusBadge'

const TYPE_LABELS = {
  profile_update: 'Profile Update',
  photo: 'Profile Photo',
  achievement: 'Achievement',
  project_contribution: 'Project Contribution',
}

function SubmissionPhotoPreview({ path }) {
  const [url, setUrl] = useState(null)

  useEffect(() => {
    if (!path) return
    let active = true
    getSubmissionSignedUrl(path)
      .then((signed) => {
        if (active) setUrl(signed)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [path])

  if (!url) return <p className="text-xs text-slate-500">Loading private photo preview…</p>
  return (
    <img
      src={url}
      alt="Submitted profile photo"
      className="h-32 w-32 rounded-2xl border border-slate-200 object-cover"
    />
  )
}

export default function ApprovalsPage() {
  useDocumentTitle('Admin · Pending Approvals')
  const { data, loading, error, refetch } = useQuery(listAllSubmissions, [])
  const [filter, setFilter] = useState('pending')
  const [comments, setComments] = useState({})
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')
  const [actionOk, setActionOk] = useState('')

  const submissions = useMemo(() => data ?? [], [data])

  const filtered = useMemo(() => {
    if (filter === 'all') return submissions
    return submissions.filter((s) => s.review_status === filter)
  }, [submissions, filter])

  async function runAction(sub, kind) {
    const comment = (comments[sub.id] || '').trim()
    if ((kind === 'reject' || kind === 'changes') && !comment) {
      setActionError('Please enter a short review comment explaining the rejection or requested changes.')
      return
    }
    setActionError('')
    setActionOk('')
    setBusyId(sub.id)

    try {
      if (kind === 'approve') {
        await approveSubmission(sub, comment)
        setActionOk(`Approved ${sub.member?.full_name || 'member'}'s submission and applied changes.`)
      } else if (kind === 'changes') {
        await requestSubmissionChanges(sub.id, comment)
        setActionOk('Requested modifications from the member.')
      } else {
        await rejectSubmission(sub.id, comment)
        setActionOk('Submission rejected.')
      }
      refetch()
    } catch (err) {
      setActionError(err?.message || 'Unable to process review action.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Pending Approvals</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review profile updates, photos, and contributions submitted by Team S members. Approved
          changes are applied automatically via database RPC.
        </p>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'pending', label: 'Pending' },
          { id: 'changes_requested', label: 'Changes Requested' },
          { id: 'approved', label: 'Approved' },
          { id: 'rejected', label: 'Rejected' },
          { id: 'all', label: 'All' },
        ].map((tab) => {
          const count =
            tab.id === 'all'
              ? submissions.length
              : submissions.filter((s) => s.review_status === tab.id).length
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? 'border-obsidian bg-obsidian text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.label} ({count})
            </button>
          )
        })}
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
        <Spinner label="Loading approval queue…" />
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <ClipboardCheck className="mb-3 h-8 w-8 text-slate-400" />
          <p className="font-display text-base font-bold text-slate-900">Queue is clear</p>
          <p className="mt-1 text-sm text-slate-500">
            No member submissions match the selected status filter.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((sub) => {
            const isOpen =
              sub.review_status === 'pending' || sub.review_status === 'changes_requested'
            const isBusy = busyId === sub.id

            return (
              <article
                key={sub.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-900">
                      {sub.member?.full_name || 'Team Member'}{' '}
                      <span className="font-normal text-slate-500">
                        · {TYPE_LABELS[sub.submission_type] || sub.submission_type}
                      </span>
                    </h2>
                    <p className="text-xs text-slate-500">
                      Submitted {new Date(sub.created_at).toLocaleString()}
                    </p>
                  </div>
                  <StatusBadge status={sub.review_status} />
                </div>

                <div className="mt-4 space-y-3">
                  {sub.submission_type === 'photo' && sub.attachment_path ? (
                    <SubmissionPhotoPreview path={sub.attachment_path} />
                  ) : (
                    <pre className="max-h-60 overflow-auto rounded-xl bg-slate-50 p-4 text-xs text-slate-700">
                      {JSON.stringify(sub.payload, null, 2)}
                    </pre>
                  )}

                  {sub.review_comment && !isOpen && (
                    <p className="text-xs text-slate-600">
                      <strong>Review note:</strong> {sub.review_comment}
                    </p>
                  )}

                  {isOpen && (
                    <div className="space-y-3 border-t border-slate-100 pt-4">
                      <textarea
                        rows={2}
                        placeholder="Optional comment for approval, or required reason for changes/rejection…"
                        value={comments[sub.id] || ''}
                        onChange={(e) =>
                          setComments((prev) => ({ ...prev, [sub.id]: e.target.value }))
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => runAction(sub, 'approve')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{isBusy ? 'Processing…' : 'Approve & Apply'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => runAction(sub, 'changes')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60"
                        >
                          <MessageSquareWarning className="h-3.5 w-3.5" />
                          <span>Request Modifications</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => runAction(sub, 'reject')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
