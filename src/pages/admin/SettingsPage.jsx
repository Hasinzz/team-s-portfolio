import { useState } from 'react'
import { CheckCircle2, Trash2 } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useSiteSettings from '../../hooks/useSiteSettings'
import { upsertSiteSetting } from '../../services/adminService'
import ErrorBanner from '../../components/ui/ErrorBanner'

export default function SettingsPage() {
  useDocumentTitle('Admin · Website Settings')
  const { settings, refetch } = useSiteSettings()

  const [drafts, setDrafts] = useState({})
  const [savingKey, setSavingKey] = useState('')
  const [savedMsg, setSavedMsg] = useState('')
  const [error, setError] = useState('')

  const hero = drafts.hero ?? settings.hero ?? {}
  const intro = drafts.intro ?? settings.intro ?? {}
  const footer = drafts.footer ?? settings.footer ?? {}
  const rawContact = drafts.contact ?? settings.contact ?? {}
  const contact = {
    ...rawContact,
    official_links: Array.isArray(rawContact.official_links) ? rawContact.official_links : [],
  }

  const setHero = (updater) =>
    setDrafts((d) => ({ ...d, hero: updater(d.hero ?? settings.hero ?? {}) }))
  const setIntro = (updater) =>
    setDrafts((d) => ({ ...d, intro: updater(d.intro ?? settings.intro ?? {}) }))
  const setFooter = (updater) =>
    setDrafts((d) => ({ ...d, footer: updater(d.footer ?? settings.footer ?? {}) }))
  const setContact = (updater) =>
    setDrafts((d) => {
      const base = d.contact ?? settings.contact ?? {}
      const normalized = {
        ...base,
        official_links: Array.isArray(base.official_links) ? base.official_links : [],
      }
      return { ...d, contact: updater(normalized) }
    })

  async function saveSection(key, value) {
    setError('')
    setSavedMsg('')
    setSavingKey(key)
    try {
      await upsertSiteSetting(key, value, true)
      refetch()
      setSavedMsg(`Saved "${key}" settings. Changes are live on the website.`)
    } catch (err) {
      setError(err?.message || 'Unable to save settings.')
    } finally {
      setSavingKey('')
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Website Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Update homepage hero text, team introduction, contact details, official channels, and
          footer information live without redeploying.
        </p>
      </div>

      {error && <ErrorBanner message={error} />}
      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* Hero Settings */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          saveSection('hero', hero)
        }}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <h2 className="font-display text-lg font-bold text-slate-900">Homepage Hero</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Eyebrow Badge</label>
            <input
              type="text"
              value={hero.eyebrow || ''}
              onChange={(e) => setHero((p) => ({ ...p, eyebrow: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Headline</label>
            <input
              type="text"
              value={hero.headline || ''}
              onChange={(e) => setHero((p) => ({ ...p, headline: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-600">Subheadline</label>
          <textarea
            rows={2}
            value={hero.subheadline || ''}
            onChange={(e) => setHero((p) => ({ ...p, subheadline: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={savingKey === 'hero'}
          className="rounded-xl bg-obsidian px-5 py-2 text-xs font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60"
        >
          {savingKey === 'hero' ? 'Saving…' : 'Save Hero'}
        </button>
      </form>

      {/* Intro Settings */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          saveSection('intro', intro)
        }}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <h2 className="font-display text-lg font-bold text-slate-900">Homepage Introduction</h2>
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-600">Heading</label>
          <input
            type="text"
            value={intro.heading || ''}
            onChange={(e) => setIntro((p) => ({ ...p, heading: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-600">Body</label>
          <textarea
            rows={3}
            value={intro.body || ''}
            onChange={(e) => setIntro((p) => ({ ...p, body: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={savingKey === 'intro'}
          className="rounded-xl bg-obsidian px-5 py-2 text-xs font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60"
        >
          {savingKey === 'intro' ? 'Saving…' : 'Save Introduction'}
        </button>
      </form>

      {/* Contact & Official Links */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          saveSection('contact', {
            ...contact,
            official_links: (contact.official_links || []).filter((l) => l.label?.trim() && l.url?.trim()),
          })
        }}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <h2 className="font-display text-lg font-bold text-slate-900">Contact &amp; Official Links</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Business Email</label>
            <input
              type="email"
              value={contact.email || ''}
              onChange={(e) => setContact((p) => ({ ...p, email: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Phone</label>
            <input
              type="text"
              value={contact.phone || ''}
              onChange={(e) => setContact((p) => ({ ...p, phone: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase text-slate-600">Office Address</label>
            <input
              type="text"
              value={contact.office_address || ''}
              onChange={(e) => setContact((p) => ({ ...p, office_address: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase text-slate-600">Official Links</label>
            <button
              type="button"
              onClick={() =>
                setContact((p) => ({
                  ...p,
                  official_links: [...(p.official_links || []), { label: '', url: '' }],
                }))
              }
              className="text-xs font-semibold text-bluetti-ink hover:underline"
            >
              + Add link
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {(contact.official_links || []).map((link, idx) => (
              <div key={idx} className="grid gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  placeholder="Label"
                  value={link.label || ''}
                  onChange={(e) => {
                    const next = [...contact.official_links]
                    next[idx] = { ...next[idx], label: e.target.value }
                    setContact((p) => ({ ...p, official_links: next }))
                  }}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs sm:col-span-5"
                />
                <input
                  type="url"
                  placeholder="https://..."
                  value={link.url || ''}
                  onChange={(e) => {
                    const next = [...contact.official_links]
                    next[idx] = { ...next[idx], url: e.target.value }
                    setContact((p) => ({ ...p, official_links: next }))
                  }}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs sm:col-span-6"
                />
                <button
                  type="button"
                  onClick={() =>
                    setContact((p) => ({
                      ...p,
                      official_links: p.official_links.filter((_, i) => i !== idx),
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

        <button
          type="submit"
          disabled={savingKey === 'contact'}
          className="rounded-xl bg-obsidian px-5 py-2 text-xs font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60"
        >
          {savingKey === 'contact' ? 'Saving…' : 'Save Contact'}
        </button>
      </form>

      {/* Footer Settings */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          saveSection('footer', footer)
        }}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <h2 className="font-display text-lg font-bold text-slate-900">Footer</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Company Name</label>
            <input
              type="text"
              value={footer.company_name || ''}
              onChange={(e) => setFooter((p) => ({ ...p, company_name: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-600">Location</label>
            <input
              type="text"
              value={footer.location || ''}
              onChange={(e) => setFooter((p) => ({ ...p, location: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase text-slate-600">
              Distributor Statement
            </label>
            <input
              type="text"
              value={footer.distributor_statement || ''}
              onChange={(e) => setFooter((p) => ({ ...p, distributor_statement: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={savingKey === 'footer'}
          className="rounded-xl bg-obsidian px-5 py-2 text-xs font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60"
        >
          {savingKey === 'footer' ? 'Saving…' : 'Save Footer'}
        </button>
      </form>
    </div>
  )
}
