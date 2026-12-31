import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, ExternalLink, Plus, Trash2 } from 'lucide-react'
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
import ImageUploader from '../../components/admin/ImageUploader'
import ManagementApprovalPanel from '../../components/admin/ManagementApprovalPanel'
import HistoryDrawer from '../../components/admin/HistoryDrawer'

const EMPTY = {
  title: '',
  slug: '',
  summary: '',
  description: '',
  brand_id: '',
  project_type: 'initiative',
  progress: 'planned',
  start_date: '',
  end_date: '',
  external_url: '',
  partner_name: '',
  cover_image_path: '',
  gallery_paths: [],
  is_featured: false,
  sort_order: 1,
  status: 'draft',
}

async function fetchData() {
  const [projects, brands] = await Promise.all([
    listAll('projects', {
      orderBy: 'sort_order',
      select: '*, brand:brands(id, name)',
    }),
    listAll('brands', { orderBy: 'sort_order', select: 'id, name' }),
  ])
  return { projects, brands }
}

export default function ProjectsAdminPage() {
  useDocumentTitle('Admin · Projects & Initiatives')
  const { data, loading, error, refetch } = useQuery(fetchData, [])
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saveOk, setSaveOk] = useState('')

  const projects = useMemo(() => data?.projects ?? [], [data])
  const brands = useMemo(() => data?.brands ?? [], [data])

  async function handleSave(e) {
    e.preventDefault()
    setSaveError('')
    setSaveOk('')
    setSaving(true)

    const payload = {
      title: editing.title.trim(),
      slug: (editing.slug.trim() || slugify(editing.title)).toLowerCase(),
      summary: editing.summary?.trim() || null,
      description: editing.description?.trim() || null,
      brand_id: editing.brand_id || null,
      project_type: editing.project_type,
      progress: editing.progress,
      start_date: editing.start_date || null,
      end_date: editing.end_date || null,
      external_url: editing.external_url?.trim() || null,
      partner_name: editing.partner_name?.trim() || null,
      cover_image_path: editing.cover_image_path || null,
      gallery_paths: Array.isArray(editing.gallery_paths) ? editing.gallery_paths : [],
      is_featured: Boolean(editing.is_featured),
      sort_order: Number(editing.sort_order) || 0,
      status: editing.status,
    }

    try {
      const saved = editing.id
        ? await updateRecord('projects', editing.id, payload)
        : await insertRecord('projects', payload)
      setEditing({
        ...saved,
        brand_id: saved.brand_id || '',
        start_date: saved.start_date || '',
        end_date: saved.end_date || '',
        gallery_paths: Array.isArray(saved.gallery_paths) ? saved.gallery_paths : [],
      })
      setSaveOk('Project saved.')
      refetch()
    } catch (err) {
      setSaveError(err?.message || 'Unable to save project.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id, title) {
    if (!window.confirm(`Delete project "${title}"?`)) return
    try {
      await deleteRecord('projects', id)
      setEditing(null)
      refetch()
    } catch (err) {
      setSaveError(err?.message || 'Unable to delete project.')
    }
  }

  if (editing) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Projects</span>
          </button>
          {editing.id && editing.slug && (
            <Link
              to={`/initiatives/${editing.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-bluetti-ink hover:underline"
            >
              <span>Preview project</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h1 className="font-display text-xl font-bold text-slate-900">
              {editing.id ? `Edit: ${editing.title}` : 'Add Project / Initiative'}
            </h1>
            <StatusBadge status={editing.status} />
          </div>

          {saveError && <ErrorBanner message={saveError} />}
          {saveOk && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
              {saveOk}
            </div>
          )}

          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4">
            <ImageUploader
              label="Initiative / Project Cover Picture"
              folder="projects"
              value={editing.cover_image_path || ''}
              onChange={(cover_image_path) =>
                setEditing((prev) => ({ ...prev, cover_image_path }))
              }
              helper="Main picture shown on initiative cards and project details (JPEG, PNG, or WebP, max 3 MB)."
            />

            <div className="border-t border-slate-200 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Additional Gallery Pictures (optional)
                </label>
                <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  <span>+ Add gallery photo</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      setSaveError('')
                      try {
                        const path = await uploadPublicMedia('projects', file)
                        setEditing((prev) => ({
                          ...prev,
                          gallery_paths: [...(prev.gallery_paths || []), path],
                        }))
                      } catch (err) {
                        setSaveError(err?.message || 'Gallery upload failed.')
                      } finally {
                        e.target.value = ''
                      }
                    }}
                  />
                </label>
              </div>
              {Array.isArray(editing.gallery_paths) && editing.gallery_paths.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-3">
                  {editing.gallery_paths.map((path, idx) => (
                    <div key={`${path}-${idx}`} className="relative">
                      <img
                        src={getPublicMediaUrl(path)}
                        alt=""
                        className="h-16 w-24 rounded-lg border border-slate-200 object-cover"
                      />
                      <button
                        type="button"
                        aria-label="Remove gallery photo"
                        onClick={() =>
                          setEditing((prev) => ({
                            ...prev,
                            gallery_paths: prev.gallery_paths.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute -right-1.5 -top-1.5 rounded-full bg-red-600 p-1 text-white shadow hover:bg-red-700"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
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
              <label className="block text-xs font-semibold uppercase text-slate-600">Type</label>
              <select
                value={editing.project_type}
                onChange={(e) => setEditing((prev) => ({ ...prev, project_type: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                <option value="initiative">Initiative</option>
                <option value="digital_tool">Digital Tool</option>
                <option value="campaign">Campaign</option>
                <option value="project">Project</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Progress</label>
              <select
                value={editing.progress}
                onChange={(e) => setEditing((prev) => ({ ...prev, progress: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                <option value="planned">Planned</option>
                <option value="in_progress">In Progress</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Publishing Status
              </label>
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
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Short Summary</label>
            <textarea
              rows={2}
              value={editing.summary || ''}
              onChange={(e) => setEditing((prev) => ({ ...prev, summary: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Full Description
            </label>
            <textarea
              rows={4}
              value={editing.description || ''}
              onChange={(e) => setEditing((prev) => ({ ...prev, description: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                External Tool / Launch URL
              </label>
              <input
                type="url"
                value={editing.external_url || ''}
                onChange={(e) => setEditing((prev) => ({ ...prev, external_url: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Partner Organization (if any)
              </label>
              <input
                type="text"
                value={editing.partner_name || ''}
                onChange={(e) => setEditing((prev) => ({ ...prev, partner_name: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Start Date</label>
              <input
                type="date"
                value={editing.start_date || ''}
                onChange={(e) => setEditing((prev) => ({ ...prev, start_date: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">End Date</label>
              <input
                type="date"
                value={editing.end_date || ''}
                onChange={(e) => setEditing((prev) => ({ ...prev, end_date: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={Boolean(editing.is_featured)}
              onChange={(e) => setEditing((prev) => ({ ...prev, is_featured: e.target.checked }))}
            />
            <span>Feature on Homepage</span>
          </label>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-obsidian px-6 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save Project'}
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

        <ManagementApprovalPanel entityTable="projects" entityId={editing.id} />
        <HistoryDrawer tableName="projects" recordId={editing.id} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Projects &amp; Initiatives</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage digital tools, campaigns, and initiatives. Confirm Sabbir Karim&apos;s approval
            below any gated draft before publishing.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setSaveError('')
            setSaveOk('')
            setEditing({ ...EMPTY, sort_order: projects.length + 1 })
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-obsidian px-4 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft"
        >
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {loading ? (
        <Spinner label="Loading projects…" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Project</th>
                <th className="px-5 py-3">Brand</th>
                <th className="px-5 py-3">Progress</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projects.map((p) => {
                const thumbUrl = getPublicMediaUrl(p.cover_image_path)
                return (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      {thumbUrl && (
                        <img
                          src={thumbUrl}
                          alt=""
                          className="h-10 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                        />
                      )}
                      <div>
                        <p className="font-semibold text-slate-900">{p.title}</p>
                        {p.partner_name && (
                          <p className="text-xs text-slate-500">Partner: {p.partner_name}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">{p.brand?.name || 'Team-Wide'}</td>
                  <td className="px-5 py-3.5 text-xs capitalize text-slate-600">
                    {p.progress.replace(/_/g, ' ')}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSaveError('')
                        setSaveOk('')
                        setEditing({
                          ...p,
                          brand_id: p.brand_id || '',
                          start_date: p.start_date || '',
                          end_date: p.end_date || '',
                          gallery_paths: Array.isArray(p.gallery_paths) ? p.gallery_paths : [],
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
