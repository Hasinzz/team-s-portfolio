import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, ExternalLink, Plus, Search, Trash2 } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useQuery from '../../hooks/useQuery'
import {
  deleteRecord,
  insertRecord,
  listAll,
  slugify,
  syncMemberBrands,
  updateRecord,
} from '../../services/adminService'
import { normalizeMember } from '../../services/teamService'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import Avatar from '../../components/ui/Avatar'
import StatusBadge from '../../components/admin/StatusBadge'
import ImageUploader from '../../components/admin/ImageUploader'
import ManagementApprovalPanel from '../../components/admin/ManagementApprovalPanel'
import HistoryDrawer from '../../components/admin/HistoryDrawer'

const EMPTY_MEMBER = {
  full_name: '',
  slug: '',
  designation: '',
  role_label: '',
  affiliation: 'team_s',
  brand_ids: [],
  manager_id: '',
  short_intro: '',
  biography: '',
  responsibilities_text: '',
  skills_text: '',
  education: [],
  linkedin: '',
  email: '',
  website: '',
  photo_path: '',
  sort_order: 10,
  status: 'draft',
}

function toForm(rawRow) {
  const row = normalizeMember(rawRow)
  const socials = row.social_links && typeof row.social_links === 'object' ? row.social_links : {}
  const brand_ids = (row.brands || []).map((b) => b.id)

  return {
    id: row.id,
    full_name: row.full_name || '',
    slug: row.slug || '',
    designation: row.designation || '',
    role_label: row.role_label || '',
    affiliation: row.affiliation || 'team_s',
    brand_ids,
    manager_id: row.manager_id || '',
    short_intro: row.short_intro || '',
    biography: row.biography || '',
    responsibilities_text: (row.responsibilities || []).join('\n'),
    skills_text: (row.skills || []).join(', '),
    education: Array.isArray(row.education) ? row.education : [],
    linkedin: socials.linkedin || '',
    email: socials.email || '',
    website: socials.website || '',
    photo_path: row.photo_path || '',
    sort_order: row.sort_order ?? 0,
    status: row.status || 'draft',
  }
}

async function fetchMembersAndBrands() {
  const [rawMembers, brands] = await Promise.all([
    listAll('team_members', {
      orderBy: 'sort_order',
      select: `
        *,
        brand:brands!team_members_brand_id_fkey ( id, slug, name, theme ),
        member_brands:team_member_brands (
          is_primary,
          brand:brands ( id, slug, name, theme )
        )
      `,
    }),
    listAll('brands', { orderBy: 'sort_order', select: 'id, slug, name, theme' }),
  ])
  return { members: rawMembers.map(normalizeMember), brands }
}

export default function TeamMembersPage() {
  useDocumentTitle('Admin · Team & Principal Members')
  const { data, loading, error, refetch } = useQuery(fetchMembersAndBrands, [])
  const [search, setSearch] = useState('')
  const [affiliationFilter, setAffiliationFilter] = useState('all')
  const [brandFilter, setBrandFilter] = useState('all')
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saveOk, setSaveOk] = useState('')

  const members = useMemo(() => data?.members ?? [], [data])
  const brands = useMemo(() => data?.brands ?? [], [data])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return members.filter((m) => {
      if (affiliationFilter !== 'all' && m.affiliation !== affiliationFilter) return false
      if (brandFilter === 'lead' && (m.brands?.length || 0) > 0) return false
      if (
        brandFilter !== 'all' &&
        brandFilter !== 'lead' &&
        !(m.brands || []).some((b) => b.id === brandFilter)
      ) {
        return false
      }
      if (!q) return true
      return (
        m.full_name.toLowerCase().includes(q) ||
        m.designation.toLowerCase().includes(q) ||
        m.slug.toLowerCase().includes(q)
      )
    })
  }, [members, search, affiliationFilter, brandFilter])

  function startCreate() {
    setSaveError('')
    setSaveOk('')
    setEditing({ ...EMPTY_MEMBER, sort_order: members.length + 1 })
  }

  function startEdit(row) {
    setSaveError('')
    setSaveOk('')
    setEditing(toForm(row))
  }

  function toggleBrandId(brandId) {
    setEditing((prev) => {
      const exists = prev.brand_ids.includes(brandId)
      const nextIds = exists
        ? prev.brand_ids.filter((id) => id !== brandId)
        : [...prev.brand_ids, brandId]
      return { ...prev, brand_ids: nextIds }
    })
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaveError('')
    setSaveOk('')
    setSaving(true)

    const social_links = {}
    if (editing.linkedin.trim()) social_links.linkedin = editing.linkedin.trim()
    if (editing.email.trim()) social_links.email = editing.email.trim()
    if (editing.website.trim()) social_links.website = editing.website.trim()

    const primaryBrandId = editing.brand_ids[0] || null

    const payload = {
      full_name: editing.full_name.trim(),
      slug: (editing.slug.trim() || slugify(editing.full_name)).toLowerCase(),
      designation: editing.designation.trim(),
      role_label: editing.role_label.trim() || null,
      affiliation: editing.affiliation || 'team_s',
      brand_id: primaryBrandId,
      manager_id: editing.affiliation === 'principal' ? null : editing.manager_id || null,
      short_intro: editing.short_intro.trim() || null,
      biography: editing.biography.trim() || null,
      responsibilities: editing.responsibilities_text
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      skills: editing.skills_text
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      education: (editing.education || []).filter(
        (ed) => ed.institution?.trim() || ed.degree?.trim(),
      ),
      social_links,
      photo_path: editing.photo_path || null,
      sort_order: Number(editing.sort_order) || 0,
      status: editing.status,
    }

    try {
      const saved = editing.id
        ? await updateRecord('team_members', editing.id, payload)
        : await insertRecord('team_members', payload)

      await syncMemberBrands(saved.id, editing.brand_ids)

      setEditing((prev) => ({ ...prev, id: saved.id, slug: saved.slug }))
      setSaveOk('Profile and brand assignments saved successfully.')
      refetch()
    } catch (err) {
      setSaveError(err?.message || 'Unable to save profile.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete "${name}" permanently? Consider archiving instead.`)) return
    try {
      await deleteRecord('team_members', id)
      setEditing(null)
      refetch()
    } catch (err) {
      setSaveError(err?.message || 'Unable to delete profile.')
    }
  }

  if (editing) {
    const managerOptions = members.filter(
      (m) => m.id !== editing.id && m.affiliation === 'team_s',
    )

    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Members</span>
          </button>
          {editing.id && editing.slug && (
            <Link
              to={`/team/${editing.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-bluetti-ink hover:underline"
            >
              <span>Preview public profile</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>

        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <h1 className="font-display text-xl font-bold text-slate-900">
              {editing.id ? `Edit: ${editing.full_name}` : 'Add Member / Principal'}
            </h1>
            <StatusBadge status={editing.status} />
          </div>

          {saveError && <ErrorBanner message={saveError} />}
          {saveOk && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
              {saveOk}
            </div>
          )}

          <ImageUploader
            label="Profile Photograph (Clear Headshot)"
            folder="team"
            value={editing.photo_path}
            onChange={(photo_path) => setEditing((prev) => ({ ...prev, photo_path }))}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Full Name *</label>
              <input
                type="text"
                required
                value={editing.full_name}
                onChange={(e) => {
                  const full_name = e.target.value
                  setEditing((prev) => ({
                    ...prev,
                    full_name,
                    slug: prev.id ? prev.slug : slugify(full_name),
                  }))
                }}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Profile URL Slug *
              </label>
              <input
                type="text"
                required
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                value={editing.slug}
                onChange={(e) => setEditing((prev) => ({ ...prev, slug: e.target.value.toLowerCase() }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Designation *</label>
              <input
                type="text"
                required
                value={editing.designation}
                onChange={(e) => setEditing((prev) => ({ ...prev, designation: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Role Label (e.g. Team Lead, Principal Representative)
              </label>
              <input
                type="text"
                value={editing.role_label}
                onChange={(e) => setEditing((prev) => ({ ...prev, role_label: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Group / Affiliation
              </label>
              <select
                value={editing.affiliation}
                onChange={(e) => setEditing((prev) => ({ ...prev, affiliation: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                <option value="team_s">Team S (Smart Technologies BD)</option>
                <option value="principal">Principal Representative (Brand Company Side)</option>
              </select>
            </div>

            {editing.affiliation === 'team_s' && (
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Reports To (Org Chart)
                </label>
                <select
                  value={editing.manager_id}
                  onChange={(e) => setEditing((prev) => ({ ...prev, manager_id: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                >
                  <option value="">None (Top of Organization Chart)</option>
                  {managerOptions.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.full_name} — {m.designation}
                    </option>
                  ))}
                </select>
              </div>
            )}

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

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Sort Order (lower appears first)
              </label>
              <input
                type="number"
                value={editing.sort_order}
                onChange={(e) => setEditing((prev) => ({ ...prev, sort_order: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          {/* Multi-Brand Assignment Checkboxes */}
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Assigned Brands (select one or more; leave all unchecked for Division Lead over all brands)
            </label>
            <div className="mt-2 flex flex-wrap gap-3">
              {brands.map((b) => {
                const checked = editing.brand_ids.includes(b.id)
                return (
                  <label
                    key={b.id}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                      checked
                        ? 'border-obsidian bg-obsidian text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleBrandId(b.id)}
                      className="h-3.5 w-3.5"
                    />
                    <span>{b.name}</span>
                  </label>
                )
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Short Introduction (shown on cards)
            </label>
            <textarea
              rows={2}
              value={editing.short_intro}
              onChange={(e) => setEditing((prev) => ({ ...prev, short_intro: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Full Professional Biography
            </label>
            <textarea
              rows={4}
              value={editing.biography}
              onChange={(e) => setEditing((prev) => ({ ...prev, biography: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Responsibilities (one per line)
              </label>
              <textarea
                rows={4}
                value={editing.responsibilities_text}
                onChange={(e) =>
                  setEditing((prev) => ({ ...prev, responsibilities_text: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">
                Skills &amp; Expertise (comma separated)
              </label>
              <textarea
                rows={4}
                placeholder="Product Management, Channel Sales, Technical Marketing"
                value={editing.skills_text}
                onChange={(e) => setEditing((prev) => ({ ...prev, skills_text: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold uppercase text-slate-600">Education</label>
              <button
                type="button"
                onClick={() =>
                  setEditing((prev) => ({
                    ...prev,
                    education: [...prev.education, { degree: '', institution: '', year: '' }],
                  }))
                }
                className="text-xs font-semibold text-bluetti-ink hover:underline"
              >
                + Add education
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {editing.education.map((edu, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    placeholder="Degree"
                    value={edu.degree || ''}
                    onChange={(e) => {
                      const next = [...editing.education]
                      next[idx] = { ...next[idx], degree: e.target.value }
                      setEditing((prev) => ({ ...prev, education: next }))
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs sm:col-span-5"
                  />
                  <input
                    type="text"
                    placeholder="Institution"
                    value={edu.institution || ''}
                    onChange={(e) => {
                      const next = [...editing.education]
                      next[idx] = { ...next[idx], institution: e.target.value }
                      setEditing((prev) => ({ ...prev, education: next }))
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs sm:col-span-5"
                  />
                  <div className="flex gap-1.5 sm:col-span-2">
                    <input
                      type="text"
                      placeholder="Year"
                      value={edu.year || ''}
                      onChange={(e) => {
                        const next = [...editing.education]
                        next[idx] = { ...next[idx], year: e.target.value }
                        setEditing((prev) => ({ ...prev, education: next }))
                      }}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditing((prev) => ({
                          ...prev,
                          education: prev.education.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Remove education row"
                      className="rounded-lg border border-red-200 px-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">LinkedIn URL</label>
              <input
                type="url"
                placeholder="https://linkedin.com/in/..."
                value={editing.linkedin}
                onChange={(e) => setEditing((prev) => ({ ...prev, linkedin: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Public Email</label>
              <input
                type="email"
                placeholder="name@smart-bd.com"
                value={editing.email}
                onChange={(e) => setEditing((prev) => ({ ...prev, email: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Website</label>
              <input
                type="url"
                placeholder="https://..."
                value={editing.website}
                onChange={(e) => setEditing((prev) => ({ ...prev, website: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-obsidian px-6 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save Profile'}
              </button>
              {editing.status !== 'published' && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setEditing((prev) => ({ ...prev, status: 'published' }))
                  }}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  Set to Published
                </button>
              )}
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
                onClick={() => handleDelete(editing.id, editing.full_name)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete profile</span>
              </button>
            )}
          </div>
        </form>

        <ManagementApprovalPanel entityTable="team_members" entityId={editing.id} />
        <HistoryDrawer tableName="team_members" recordId={editing.id} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Team &amp; Principal Members
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage Team S profiles, Principal Representatives (Faysal Khan, Abdur Rahman Munna),
            multi-brand assignments, and photos.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-obsidian px-4 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Member</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or designation…"
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={affiliationFilter}
          onChange={(e) => setAffiliationFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
        >
          <option value="all">All Groups</option>
          <option value="team_s">Team S</option>
          <option value="principal">Principal Representatives</option>
        </select>
        <select
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
        >
          <option value="all">All Brands</option>
          <option value="lead">Division Lead (All Brands)</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {loading ? (
        <Spinner label="Loading members…" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Member</th>
                  <th className="px-5 py-3">Group</th>
                  <th className="px-5 py-3">Brands</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar
                          name={m.full_name}
                          photoPath={m.photo_path}
                          tone={m.brand?.theme || 'lead'}
                          size="sm"
                        />
                        <div>
                          <p className="font-semibold text-slate-900">{m.full_name}</p>
                          <p className="text-xs text-slate-500">{m.designation}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold">
                      {m.affiliation === 'principal' ? (
                        <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-violet-800">
                          Principal
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
                          Team S
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                      {m.brands?.length > 0
                        ? m.brands.map((b) => b.name.replace(' Bangladesh', '')).join(' · ')
                        : 'All Brands (Team Lead)'}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={m.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-3">
                        <Link
                          to={`/team/${m.slug}`}
                          target="_blank"
                          className="text-xs font-medium text-slate-500 hover:text-slate-900"
                        >
                          Preview
                        </Link>
                        <button
                          type="button"
                          onClick={() => startEdit(m)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
