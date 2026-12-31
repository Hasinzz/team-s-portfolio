import { useMemo, useState } from 'react'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import { deleteRecord, insertRecord, listAll, updateRecord } from '../../services/adminService'
import { VISION_PILLAR_LABELS } from '../../lib/constants'
import { getPublicMediaUrl } from '../../lib/storage'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import StatusBadge from '../../components/admin/StatusBadge'
import ImageUploader from '../../components/admin/ImageUploader'
import ManagementApprovalPanel from '../../components/admin/ManagementApprovalPanel'

const EMPTY = {
  title: '',
  description: '',
  pillar: 'market_expansion',
  brand_id: '',
  target_period: '',
  progress: 'proposed',
  image_path: '',
  sort_order: 1,
  status: 'draft',
}

async function fetchData() {
  const [items, brands] = await Promise.all([
    listAll('vision_items', {
      orderBy: 'sort_order',
      select: '*, brand:brands(id, name)',
    }),
    listAll('brands', { orderBy: 'sort_order', select: 'id, name' }),
  ])
  return { items, brands }
}

export default function VisionAdminPage() {
  useDocumentTitle('Admin · Future Vision')
  const { data, loading, error, refetch } = useQuery(fetchData, [])
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saveOk, setSaveOk] = useState('')

  const items = useMemo(() => data?.items ?? [], [data])
  const brands = useMemo(() => data?.brands ?? [], [data])

  async function handleSave(e) {
    e.preventDefault()
    setSaveError('')
    setSaveOk('')
    setSaving(true)

    const payload = {
      title: editing.title.trim(),
      description: editing.description?.trim() || null,
      pillar: editing.pillar,
      brand_id: editing.brand_id || null,
      target_period: editing.target_period?.trim() || null,
      progress: editing.progress,
      image_path: editing.image_path || null,
      sort_order: Number(editing.sort_order) || 0,
      status: editing.status,
    }

    try {
      const saved = editing.id
        ? await updateRecord('vision_items', editing.id, payload)
        : await insertRecord('vision_items', payload)
      setEditing({ ...saved, brand_id: saved.brand_id || '' })
      setSaveOk('Vision objective saved.')
      refetch()
    } catch (err) {
      setSaveError(err?.message || 'Unable to save objective.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id, title) {
    if (!window.confirm(`Delete objective "${title}"?`)) return
    try {
      await deleteRecord('vision_items', id)
      setEditing(null)
      refetch()
    } catch (err) {
      setSaveError(err?.message || 'Unable to delete objective.')
    }
  }

  if (editing) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <button
          type="button"
          onClick={() => setEditing(null)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Future Vision</span>
        </button>

        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <h1 className="font-display text-xl font-bold text-slate-900">
            {editing.id ? 'Edit Strategic Objective' : 'Add Strategic Objective'}
          </h1>

          {saveError && <ErrorBanner message={saveError} />}
          {saveOk && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
              {saveOk}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
            <ImageUploader
              label="Vision / Objective Picture"
              folder="vision"
              value={editing.image_path || ''}
              onChange={(image_path) => setEditing((prev) => ({ ...prev, image_path }))}
              helper="Optional visual shown on the Future Vision page (JPEG, PNG, or WebP, max 3 MB)."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Title *</label>
            <input
              type="text"
              required
              value={editing.title}
              onChange={(e) => setEditing((prev) => ({ ...prev, title: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Description</label>
            <textarea
              rows={3}
              value={editing.description || ''}
              onChange={(e) => setEditing((prev) => ({ ...prev, description: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Strategic Pillar</label>
              <select
                value={editing.pillar}
                onChange={(e) => setEditing((prev) => ({ ...prev, pillar: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                {Object.entries(VISION_PILLAR_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Brand</label>
              <select
                value={editing.brand_id}
                onChange={(e) => setEditing((prev) => ({ ...prev, brand_id: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                <option value="">Team-Wide</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Target Period</label>
              <input
                type="text"
                placeholder="e.g. 2027 H1, Ongoing"
                value={editing.target_period || ''}
                onChange={(e) => setEditing((prev) => ({ ...prev, target_period: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Progress</label>
              <select
                value={editing.progress}
                onChange={(e) => setEditing((prev) => ({ ...prev, progress: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                <option value="proposed">Proposed</option>
                <option value="planned">Planned</option>
                <option value="in_progress">In Progress</option>
                <option value="achieved">Achieved</option>
                <option value="on_hold">On Hold</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Status</label>
              <select
                value={editing.status}
                onChange={(e) => setEditing((prev) => ({ ...prev, status: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                <option value="draft">Draft</option>
                <option value="in_review">In Review</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Sort Order</label>
              <input
                type="number"
                value={editing.sort_order}
                onChange={(e) => setEditing((prev) => ({ ...prev, sort_order: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-obsidian px-6 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save Objective'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
            {editing.id && (
              <button
                type="button"
                onClick={() => handleDelete(editing.id, editing.title)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            )}
          </div>
        </form>

        <ManagementApprovalPanel entityTable="vision_items" entityId={editing.id} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Future Vision</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage Team S strategic objectives and publish them once confirmed by leadership.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSaveError('')
            setSaveOk('')
            setEditing({ ...EMPTY, sort_order: items.length + 1 })
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-obsidian px-4 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft"
        >
          <Plus className="h-4 w-4" />
          <span>Add Objective</span>
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {loading ? (
        <Spinner label="Loading vision objectives…" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Objective</th>
                <th className="px-5 py-3">Pillar</th>
                <th className="px-5 py-3">Target</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => {
                const thumbUrl = getPublicMediaUrl(item.image_path)
                return (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      {thumbUrl && (
                        <img
                          src={thumbUrl}
                          alt=""
                          className="h-10 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                        />
                      )}
                      <span className="font-semibold text-slate-900">{item.title}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {VISION_PILLAR_LABELS[item.pillar] || item.pillar}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">{item.target_period || '—'}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSaveError('')
                        setSaveOk('')
                        setEditing({
                          ...item,
                          brand_id: item.brand_id || '',
                          image_path: item.image_path || '',
                        })
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
