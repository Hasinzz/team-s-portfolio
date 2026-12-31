import { useMemo, useState } from 'react'
import { ArrowLeft, Images, Plus, Star, Trash2, Upload } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import {
  deleteRecord,
  insertRecord,
  listAll,
  slugify,
  updateRecord,
} from '../../services/adminService'
import { getPublicMediaUrl, uploadPublicMedia } from '../../lib/storage'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import StatusBadge from '../../components/admin/StatusBadge'
import ManagementApprovalPanel from '../../components/admin/ManagementApprovalPanel'
import HistoryDrawer from '../../components/admin/HistoryDrawer'

const EMPTY = {
  title: '',
  slug: '',
  description: '',
  brand_id: '',
  achieved_on: '',
  image_path: '',
  gallery_paths: [],
  measurable_outcome: '',
  outcome_verified: false,
  is_featured: false,
  sort_order: 1,
  status: 'draft',
}

async function fetchData() {
  const [items, brands] = await Promise.all([
    listAll('achievements', {
      orderBy: 'achieved_on',
      ascending: false,
      select: '*, brand:brands(id, name)',
    }),
    listAll('brands', { orderBy: 'sort_order', select: 'id, name' }),
  ])
  return { items, brands }
}

export default function AchievementsAdminPage() {
  useDocumentTitle('Admin · Achievements')
  const { data, loading, error, refetch } = useQuery(fetchData, [])
  const [editing, setEditing] = useState(null)
  const [uploadingPhotos, setUploadingPhotos] = useState(false)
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
      slug: (editing.slug.trim() || slugify(editing.title)).toLowerCase(),
      description: editing.description?.trim() || null,
      brand_id: editing.brand_id || null,
      achieved_on: editing.achieved_on || null,
      image_path: editing.image_path || null,
      gallery_paths: Array.isArray(editing.gallery_paths) ? editing.gallery_paths : [],
      measurable_outcome: editing.measurable_outcome?.trim() || null,
      outcome_verified: Boolean(editing.outcome_verified),
      is_featured: Boolean(editing.is_featured),
      sort_order: Number(editing.sort_order) || 0,
      status: editing.status,
    }

    try {
      const saved = editing.id
        ? await updateRecord('achievements', editing.id, payload)
        : await insertRecord('achievements', payload)
      setEditing({
        ...saved,
        brand_id: saved.brand_id || '',
        achieved_on: saved.achieved_on || '',
        image_path: saved.image_path || '',
        gallery_paths: Array.isArray(saved.gallery_paths) ? saved.gallery_paths : [],
      })
      setSaveOk('Achievement saved.')
      refetch()
    } catch (err) {
      setSaveError(err?.message || 'Unable to save achievement.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id, title) {
    if (!window.confirm(`Delete achievement "${title}"?`)) return
    try {
      await deleteRecord('achievements', id)
      setEditing(null)
      refetch()
    } catch (err) {
      setSaveError(err?.message || 'Unable to delete achievement.')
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
          <span>Back to Achievements</span>
        </button>

        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <h1 className="font-display text-xl font-bold text-slate-900">
            {editing.id ? 'Edit Achievement' : 'Add Verified Achievement'}
          </h1>

          {saveError && <ErrorBanner message={saveError} />}
          {saveOk && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
              {saveOk}
            </div>
          )}

          {/* Multi-photo post uploader (group photos, event pictures, landscape post format) */}
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/80 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-700">
                  <Images className="h-4 w-4 text-bluetti-ink" aria-hidden="true" />
                  <span>Achievement Photos (Multiple Upload · Post / Group Photo Format)</span>
                </label>
                <p className="mt-1 text-xs text-slate-500">
                  Select one or multiple photos at once (JPEG, PNG, or WebP, max 3 MB each). Displayed
                  as widescreen post images with a full-size gallery viewer.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-obsidian px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-charcoal-soft">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{uploadingPhotos ? 'Uploading…' : 'Upload Photos'}</span>
                <input
                  type="file"
                  multiple
                  disabled={uploadingPhotos}
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || [])
                    if (files.length === 0) return
                    setSaveError('')
                    setUploadingPhotos(true)
                    try {
                      const uploaded = []
                      for (const file of files) {
                        const path = await uploadPublicMedia('achievements', file)
                        uploaded.push(path)
                      }
                      setEditing((prev) => {
                        const existing = [
                          ...(prev.image_path ? [prev.image_path] : []),
                          ...(Array.isArray(prev.gallery_paths) ? prev.gallery_paths : []),
                        ]
                        const combined = Array.from(new Set([...existing, ...uploaded]))
                        return {
                          ...prev,
                          image_path: combined[0] || '',
                          gallery_paths: combined.slice(1),
                        }
                      })
                    } catch (err) {
                      setSaveError(err?.message || 'Unable to upload photos.')
                    } finally {
                      setUploadingPhotos(false)
                      e.target.value = ''
                    }
                  }}
                />
              </label>
            </div>

            {(() => {
              const allPhotos = Array.from(
                new Set([
                  ...(editing.image_path ? [editing.image_path] : []),
                  ...(Array.isArray(editing.gallery_paths) ? editing.gallery_paths : []),
                ]),
              )
              if (allPhotos.length === 0) {
                return (
                  <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-xs text-slate-400">
                    No photos uploaded yet — click &ldquo;Upload Photos&rdquo; to add group or event pictures
                  </div>
                )
              }
              return (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {allPhotos.map((path, idx) => {
                    const isCover = idx === 0
                    return (
                      <div
                        key={path}
                        className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
                      >
                        <img
                          src={getPublicMediaUrl(path)}
                          alt={`Achievement photo ${idx + 1}`}
                          className="aspect-[16/10] w-full object-cover"
                        />
                        <div className="flex items-center justify-between gap-2 px-2.5 py-2 text-[11px]">
                          {isCover ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                              <Star className="h-3 w-3 fill-emerald-600" /> Cover Photo
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const rest = allPhotos.filter((p) => p !== path)
                                setEditing((prev) => ({
                                  ...prev,
                                  image_path: path,
                                  gallery_paths: rest,
                                }))
                              }}
                              className="font-semibold text-bluetti-ink hover:underline"
                            >
                              Set as cover
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              const remaining = allPhotos.filter((p) => p !== path)
                              setEditing((prev) => ({
                                ...prev,
                                image_path: remaining[0] || '',
                                gallery_paths: remaining.slice(1),
                              }))
                            }}
                            className="inline-flex items-center gap-1 font-semibold text-red-600 hover:underline"
                          >
                            <Trash2 className="h-3 w-3" /> Remove
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )
            })()}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Title *</label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => {
                  const title = e.target.value
                  setEditing((prev) => ({
                    ...prev,
                    title,
                    slug: prev.id ? prev.slug : slugify(title),
                  }))
                }}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Slug *</label>
              <input
                type="text"
                required
                value={editing.slug}
                onChange={(e) =>
                  setEditing((prev) => ({ ...prev, slug: e.target.value.toLowerCase() }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Brand / Scope</label>
              <select
                value={editing.brand_id}
                onChange={(e) => setEditing((prev) => ({ ...prev, brand_id: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                <option value="">Team-Wide (Both Brands)</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Date</label>
              <input
                type="date"
                value={editing.achieved_on || ''}
                onChange={(e) => setEditing((prev) => ({ ...prev, achieved_on: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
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

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Measurable Outcome (only when verified)
            </label>
            <input
              type="text"
              value={editing.measurable_outcome || ''}
              onChange={(e) =>
                setEditing((prev) => ({ ...prev, measurable_outcome: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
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
            <div className="flex flex-col justify-end gap-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(editing.outcome_verified)}
                  onChange={(e) =>
                    setEditing((prev) => ({ ...prev, outcome_verified: e.target.checked }))
                  }
                />
                <span>Outcome verified for public display</span>
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_featured)}
                  onChange={(e) =>
                    setEditing((prev) => ({ ...prev, is_featured: e.target.checked }))
                  }
                />
                <span>Feature on Homepage</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-obsidian px-6 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save Achievement'}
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

        <ManagementApprovalPanel entityTable="achievements" entityId={editing.id} />
        <HistoryDrawer tableName="achievements" recordId={editing.id} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Achievements</h1>
          <p className="mt-1 text-sm text-slate-600">
            Add, verify, publish, or archive Corsair, BLUETTI, and Team-Wide achievements.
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
          <span>Add Achievement</span>
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {loading ? (
        <Spinner label="Loading achievements…" />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-600">
          No achievements recorded yet. Click <strong>Add Achievement</strong> whenever you have a
          verified milestone ready to publish.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Title</th>
                <th className="px-5 py-3">Scope</th>
                <th className="px-5 py-3">Date</th>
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
                    {item.brand?.name || 'Team-Wide'}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">{item.achieved_on || '—'}</td>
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
                          achieved_on: item.achieved_on || '',
                          image_path: item.image_path || '',
                          gallery_paths: Array.isArray(item.gallery_paths) ? item.gallery_paths : [],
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
