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
  updateRecord,
} from '../../services/adminService'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import StatusBadge from '../../components/admin/StatusBadge'
import ImageUploader from '../../components/admin/ImageUploader'
import ManagementApprovalPanel from '../../components/admin/ManagementApprovalPanel'
import HistoryDrawer from '../../components/admin/HistoryDrawer'

async function fetchBrandsAndProducts() {
  const [brands, products] = await Promise.all([
    listAll('brands', { orderBy: 'sort_order' }),
    listAll('products', {
      orderBy: 'sort_order',
      select: '*, brand:brands(id, slug, name, theme)',
    }),
  ])
  return { brands, products }
}

const EMPTY_PRODUCT = {
  brand_id: '',
  name: '',
  slug: '',
  category: '',
  key_specs: '',
  description: '',
  image_path: '',
  product_url: '',
  is_highlight: false,
  sort_order: 1,
  status: 'draft',
}

export default function BrandsPage() {
  useDocumentTitle('Admin · Brands & Products')
  const { data, loading, error, refetch } = useQuery(fetchBrandsAndProducts, [])
  const [tab, setTab] = useState('brands')
  const [editingBrand, setEditingBrand] = useState(null)
  const [editingProduct, setEditingProduct] = useState(null)
  const [productSearch, setProductSearch] = useState('')
  const [productBrandFilter, setProductBrandFilter] = useState('all')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saveOk, setSaveOk] = useState('')

  const brands = useMemo(() => data?.brands ?? [], [data])
  const products = useMemo(() => data?.products ?? [], [data])

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase()
    return products.filter((p) => {
      if (productBrandFilter !== 'all' && p.brand_id !== productBrandFilter) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.key_specs || '').toLowerCase().includes(q)
      )
    })
  }, [products, productSearch, productBrandFilter])

  function openBrandEditor(b) {
    const socials = b.social_links && typeof b.social_links === 'object' ? b.social_links : {}
    setSaveError('')
    setSaveOk('')
    setEditingBrand({
      ...b,
      key_pillars: Array.isArray(b.key_pillars) ? b.key_pillars : [],
      value_points: Array.isArray(b.value_points) ? b.value_points : [],
      facebook: socials.facebook || '',
      instagram: socials.instagram || '',
      youtube: socials.youtube || '',
    })
  }

  async function saveBrand(e) {
    e.preventDefault()
    setSaveError('')
    setSaveOk('')
    setSaving(true)

    const social_links = {}
    if (editingBrand.facebook?.trim()) social_links.facebook = editingBrand.facebook.trim()
    if (editingBrand.instagram?.trim()) social_links.instagram = editingBrand.instagram.trim()
    if (editingBrand.youtube?.trim()) social_links.youtube = editingBrand.youtube.trim()

    try {
      const saved = await updateRecord('brands', editingBrand.id, {
        name: editingBrand.name.trim(),
        tagline: editingBrand.tagline?.trim() || null,
        category_label: editingBrand.category_label?.trim() || null,
        introduction: editingBrand.introduction?.trim() || null,
        focus_statement: editingBrand.focus_statement?.trim() || null,
        key_pillars: editingBrand.key_pillars.filter((p) => p.title?.trim()),
        value_points: (editingBrand.value_points || []).filter((v) => v.title?.trim()),
        hero_image_path: editingBrand.hero_image_path || null,
        website_url: editingBrand.website_url?.trim() || null,
        social_links,
        status: editingBrand.status,
      })
      openBrandEditor(saved)
      setSaveOk('Brand updated.')
      refetch()
    } catch (err) {
      setSaveError(err?.message || 'Unable to save brand.')
    } finally {
      setSaving(false)
    }
  }

  async function saveProduct(e) {
    e.preventDefault()
    setSaveError('')
    setSaveOk('')
    setSaving(true)

    const payload = {
      brand_id: editingProduct.brand_id,
      name: editingProduct.name.trim(),
      slug: (editingProduct.slug.trim() || slugify(editingProduct.name)).toLowerCase(),
      category: editingProduct.category.trim(),
      key_specs: editingProduct.key_specs?.trim() || null,
      description: editingProduct.description?.trim() || null,
      image_path: editingProduct.image_path || null,
      product_url: editingProduct.product_url?.trim() || null,
      is_highlight: Boolean(editingProduct.is_highlight),
      sort_order: Number(editingProduct.sort_order) || 0,
      status: editingProduct.status,
    }

    try {
      const saved = editingProduct.id
        ? await updateRecord('products', editingProduct.id, payload)
        : await insertRecord('products', payload)
      setEditingProduct(saved)
      setSaveOk('Product saved.')
      refetch()
    } catch (err) {
      setSaveError(err?.message || 'Unable to save product.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteProduct(id, name) {
    if (!window.confirm(`Delete product "${name}"?`)) return
    try {
      await deleteRecord('products', id)
      setEditingProduct(null)
      refetch()
    } catch (err) {
      setSaveError(err?.message || 'Unable to delete product.')
    }
  }

  if (editingBrand) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setEditingBrand(null)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Brands</span>
          </button>
          <Link
            to={`/brands/${editingBrand.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-bluetti-ink hover:underline"
          >
            <span>Preview brand page</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        <form
          onSubmit={saveBrand}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h1 className="font-display text-xl font-bold text-slate-900">
              Edit Brand: {editingBrand.name}
            </h1>
            <StatusBadge status={editingBrand.status} />
          </div>

          {saveError && <ErrorBanner message={saveError} />}
          {saveOk && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
              {saveOk}
            </div>
          )}

          <ImageUploader
            label="Brand Hero Banner (optional)"
            folder="brands"
            value={editingBrand.hero_image_path || ''}
            onChange={(hero_image_path) =>
              setEditingBrand((prev) => ({ ...prev, hero_image_path }))
            }
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Brand Name</label>
              <input
                type="text"
                required
                value={editingBrand.name}
                onChange={(e) => setEditingBrand((prev) => ({ ...prev, name: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Category Label</label>
              <input
                type="text"
                value={editingBrand.category_label || ''}
                onChange={(e) =>
                  setEditingBrand((prev) => ({ ...prev, category_label: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Official Website</label>
              <input
                type="url"
                value={editingBrand.website_url || ''}
                onChange={(e) =>
                  setEditingBrand((prev) => ({ ...prev, website_url: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Status</label>
              <select
                value={editingBrand.status}
                onChange={(e) => setEditingBrand((prev) => ({ ...prev, status: e.target.value }))}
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
            <label className="block text-xs font-semibold uppercase text-slate-600">Tagline</label>
            <input
              type="text"
              value={editingBrand.tagline || ''}
              onChange={(e) => setEditingBrand((prev) => ({ ...prev, tagline: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Introduction</label>
            <textarea
              rows={3}
              value={editingBrand.introduction || ''}
              onChange={(e) =>
                setEditingBrand((prev) => ({ ...prev, introduction: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Focus Statement
            </label>
            <textarea
              rows={2}
              value={editingBrand.focus_statement || ''}
              onChange={(e) =>
                setEditingBrand((prev) => ({ ...prev, focus_statement: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          {/* Brand Value Propositions (shown on public brand pages) */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase text-slate-600">
                Brand Value Propositions (shown on Brand Page)
              </label>
              <button
                type="button"
                onClick={() =>
                  setEditingBrand((prev) => ({
                    ...prev,
                    value_points: [
                      ...(prev.value_points || []),
                      { icon: 'shield', title: '', description: '' },
                    ],
                  }))
                }
                className="text-xs font-semibold text-bluetti-ink hover:underline"
              >
                + Add value point
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {(editingBrand.value_points || []).map((vp, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-12">
                  <select
                    value={vp.icon || 'shield'}
                    onChange={(e) => {
                      const next = [...editingBrand.value_points]
                      next[idx] = { ...next[idx], icon: e.target.value }
                      setEditingBrand((prev) => ({ ...prev, value_points: next }))
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-2"
                  >
                    <option value="shield">Shield</option>
                    <option value="cpu">Hardware / CPU</option>
                    <option value="zap">Power / Zap</option>
                    <option value="award">Award</option>
                    <option value="users">Community</option>
                    <option value="compass">Advisory</option>
                    <option value="layers">Ecosystem</option>
                    <option value="headphones">Support</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Value title"
                    value={vp.title || ''}
                    onChange={(e) => {
                      const next = [...editingBrand.value_points]
                      next[idx] = { ...next[idx], title: e.target.value }
                      setEditingBrand((prev) => ({ ...prev, value_points: next }))
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs sm:col-span-4"
                  />
                  <input
                    type="text"
                    placeholder="Description"
                    value={vp.description || ''}
                    onChange={(e) => {
                      const next = [...editingBrand.value_points]
                      next[idx] = { ...next[idx], description: e.target.value }
                      setEditingBrand((prev) => ({ ...prev, value_points: next }))
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs sm:col-span-5"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditingBrand((prev) => ({
                        ...prev,
                        value_points: prev.value_points.filter((_, i) => i !== idx),
                      }))
                    }
                    className="flex items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Key pillars */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase text-slate-600">Key Pillars</label>
              <button
                type="button"
                onClick={() =>
                  setEditingBrand((prev) => ({
                    ...prev,
                    key_pillars: [...prev.key_pillars, { title: '', description: '' }],
                  }))
                }
                className="text-xs font-semibold text-bluetti-ink hover:underline"
              >
                + Add pillar
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {editingBrand.key_pillars.map((pillar, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-12">
                  <input
                    type="text"
                    placeholder="Pillar title"
                    value={pillar.title || ''}
                    onChange={(e) => {
                      const next = [...editingBrand.key_pillars]
                      next[idx] = { ...next[idx], title: e.target.value }
                      setEditingBrand((prev) => ({ ...prev, key_pillars: next }))
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs sm:col-span-4"
                  />
                  <input
                    type="text"
                    placeholder="Description"
                    value={pillar.description || ''}
                    onChange={(e) => {
                      const next = [...editingBrand.key_pillars]
                      next[idx] = { ...next[idx], description: e.target.value }
                      setEditingBrand((prev) => ({ ...prev, key_pillars: next }))
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs sm:col-span-7"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditingBrand((prev) => ({
                        ...prev,
                        key_pillars: prev.key_pillars.filter((_, i) => i !== idx),
                      }))
                    }
                    className="flex items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 sm:col-span-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Facebook URL</label>
              <input
                type="url"
                value={editingBrand.facebook}
                onChange={(e) => setEditingBrand((prev) => ({ ...prev, facebook: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Instagram URL</label>
              <input
                type="url"
                value={editingBrand.instagram}
                onChange={(e) => setEditingBrand((prev) => ({ ...prev, instagram: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">YouTube URL</label>
              <input
                type="url"
                value={editingBrand.youtube}
                onChange={(e) => setEditingBrand((prev) => ({ ...prev, youtube: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-obsidian px-6 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save Brand'}
            </button>
            <button
              type="button"
              onClick={() => setEditingBrand(null)}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>

        <ManagementApprovalPanel entityTable="brands" entityId={editingBrand.id} />
        <HistoryDrawer tableName="brands" recordId={editingBrand.id} />
      </div>
    )
  }

  if (editingProduct) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <button
          type="button"
          onClick={() => setEditingProduct(null)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Products</span>
        </button>

        <form
          onSubmit={saveProduct}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
        >
          <h1 className="font-display text-xl font-bold text-slate-900">
            {editingProduct.id ? `Edit Product: ${editingProduct.name}` : 'Add Product'}
          </h1>

          {saveError && <ErrorBanner message={saveError} />}
          {saveOk && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
              {saveOk}
            </div>
          )}

          <ImageUploader
            label="Product Image"
            folder="products"
            value={editingProduct.image_path || ''}
            onChange={(image_path) => setEditingProduct((prev) => ({ ...prev, image_path }))}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Brand *</label>
              <select
                required
                value={editingProduct.brand_id}
                onChange={(e) => setEditingProduct((prev) => ({ ...prev, brand_id: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                <option value="">Select brand…</option>
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Category *</label>
              <input
                type="text"
                required
                placeholder="Power Supply (PSU), Keyboard, Portable Power Station…"
                value={editingProduct.category}
                onChange={(e) => setEditingProduct((prev) => ({ ...prev, category: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Product Name *</label>
              <input
                type="text"
                required
                value={editingProduct.name}
                onChange={(e) => {
                  const name = e.target.value
                  setEditingProduct((prev) => ({
                    ...prev,
                    name,
                    slug: prev.id ? prev.slug : slugify(name),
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
                value={editingProduct.slug}
                onChange={(e) =>
                  setEditingProduct((prev) => ({ ...prev, slug: e.target.value.toLowerCase() }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Key Specs</label>
            <input
              type="text"
              value={editingProduct.key_specs || ''}
              onChange={(e) => setEditingProduct((prev) => ({ ...prev, key_specs: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Description</label>
            <textarea
              rows={3}
              value={editingProduct.description || ''}
              onChange={(e) =>
                setEditingProduct((prev) => ({ ...prev, description: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Official URL</label>
              <input
                type="url"
                value={editingProduct.product_url || ''}
                onChange={(e) =>
                  setEditingProduct((prev) => ({ ...prev, product_url: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-600">Status</label>
              <select
                value={editingProduct.status}
                onChange={(e) => setEditingProduct((prev) => ({ ...prev, status: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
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
                value={editingProduct.sort_order}
                onChange={(e) =>
                  setEditingProduct((prev) => ({ ...prev, sort_order: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={Boolean(editingProduct.is_highlight)}
              onChange={(e) =>
                setEditingProduct((prev) => ({ ...prev, is_highlight: e.target.checked }))
              }
              className="h-4 w-4 rounded border-slate-300"
            />
            <span>Feature in Homepage Product Highlights</span>
          </label>

          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-obsidian px-6 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save Product'}
              </button>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
            {editingProduct.id && (
              <button
                type="button"
                onClick={() => handleDeleteProduct(editingProduct.id, editingProduct.name)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete product</span>
              </button>
            )}
          </div>
        </form>

        <ManagementApprovalPanel entityTable="products" entityId={editingProduct.id} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Brand Management</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage Corsair, BLUETTI, Hiksemi &amp; IDCOOLING brand pages, Brand Value points, and stored products.
          </p>
        </div>
        {tab === 'products' && (
          <button
            type="button"
            onClick={() => {
              setSaveError('')
              setSaveOk('')
              setEditingProduct({
                ...EMPTY_PRODUCT,
                brand_id: brands[0]?.id || '',
                sort_order: products.length + 1,
              })
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-obsidian px-4 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft"
          >
            <Plus className="h-4 w-4" />
            <span>Add Product</span>
          </button>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        {[
          { id: 'brands', label: `Brands (${brands.length})` },
          { id: 'products', label: `Stored Products (${products.length} · hidden publicly)` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
              tab === t.id
                ? 'border-obsidian text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <ErrorBanner message={error} onRetry={refetch} />}

      {loading ? (
        <Spinner label="Loading brands & products…" />
      ) : tab === 'brands' ? (
        <div className="grid gap-6 md:grid-cols-2">
          {brands.map((b) => (
            <div
              key={b.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-slate-900">{b.name}</h2>
                  <StatusBadge status={b.status} />
                </div>
                <p className="mt-1 text-xs font-medium text-slate-500">{b.category_label}</p>
                <p className="mt-3 text-sm text-slate-600">{b.introduction}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                <Link
                  to={`/brands/${b.slug}`}
                  target="_blank"
                  className="text-xs font-semibold text-bluetti-ink hover:underline"
                >
                  Preview page →
                </Link>
                <button
                  type="button"
                  onClick={() => openBrandEditor(b)}
                  className="rounded-lg bg-obsidian px-4 py-2 text-xs font-semibold text-white hover:bg-charcoal-soft"
                >
                  Edit Brand
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search products or specs…"
                className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <select
              value={productBrandFilter}
              onChange={(e) => setProductBrandFilter(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
            >
              <option value="all">All Brands</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-5 py-3">Brand</th>
                    <th className="px-5 py-3">Category</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-slate-900">{p.name}</p>
                        {p.is_highlight && (
                          <span className="text-[11px] font-semibold text-bluetti-ink">
                            ★ Homepage Highlight
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-600">{p.brand?.name}</td>
                      <td className="px-5 py-3 text-xs text-slate-600">{p.category}</td>
                      <td className="px-5 py-3">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSaveError('')
                            setSaveOk('')
                            setEditingProduct(p)
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
