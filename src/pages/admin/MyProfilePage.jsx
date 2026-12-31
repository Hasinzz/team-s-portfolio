import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { CheckCircle2, ExternalLink, Trash2, Upload } from 'lucide-react'
import useDocumentTitle from '../../hooks/useDocumentTitle'
import useAuth from '../../auth/useAuth'
import useQuery from '../../hooks/useQuery'
import { uploadSubmissionFile } from '../../lib/storage'
import {
  createSubmission,
  deleteOwnSubmission,
  getMySubmissions,
  getMyTeamProfile,
} from '../../services/submissionService'
import Spinner from '../../components/ui/Spinner'
import ErrorBanner from '../../components/ui/ErrorBanner'
import Avatar from '../../components/ui/Avatar'
import StatusBadge from '../../components/admin/StatusBadge'

const TYPE_LABELS = {
  profile_update: 'Profile Update',
  photo: 'Profile Photo',
  achievement: 'Achievement',
  project_contribution: 'Project Contribution',
}

export default function MyProfilePage() {
  useDocumentTitle('Admin · My Profile')
  const { user, memberProfile } = useAuth()
  const memberId = memberProfile?.id || null

  const { data, loading, error, refetch } = useQuery(
    async () => {
      const [profile, submissions] = await Promise.all([
        getMyTeamProfile(memberId),
        getMySubmissions(user?.id),
      ])
      return { profile, submissions }
    },
    [memberId, user?.id],
  )

  const [tab, setTab] = useState('profile')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [formOk, setFormOk] = useState('')

  // Profile update form state (draft overrides)
  const [profileDraft, setProfileDraft] = useState(null)
  // Photo upload ref
  const photoInputRef = useRef(null)
  const [photoUploading, setPhotoUploading] = useState(false)
  // Contribution / achievement form
  const [contribType, setContribType] = useState('achievement')
  const [contribTitle, setContribTitle] = useState('')
  const [contribDesc, setContribDesc] = useState('')
  const [contribOutcome, setContribOutcome] = useState('')
  const [contribPhotoPath, setContribPhotoPath] = useState('')
  const [contribPhotoUploading, setContribPhotoUploading] = useState(false)
  const contribPhotoRef = useRef(null)

  const profile = data?.profile
  const submissions = data?.submissions ?? []

  const formValues = profileDraft ?? {
    short_intro: profile?.short_intro || '',
    biography: profile?.biography || '',
    responsibilities_text: (profile?.responsibilities || []).join('\n'),
    skills_text: (profile?.skills || []).join(', '),
    linkedin: profile?.social_links?.linkedin || '',
    email: profile?.social_links?.email || '',
  }

  function updateDraft(patch) {
    setProfileDraft((prev) => ({ ...(prev ?? formValues), ...patch }))
  }

  async function handleSubmitProfile(e) {
    e.preventDefault()
    if (!memberId || !user?.id) return
    setFormError('')
    setFormOk('')
    setSubmitting(true)

    const social_links = {}
    if (formValues.linkedin.trim()) social_links.linkedin = formValues.linkedin.trim()
    if (formValues.email.trim()) social_links.email = formValues.email.trim()

    try {
      await createSubmission({
        teamMemberId: memberId,
        submittedBy: user.id,
        submissionType: 'profile_update',
        payload: {
          short_intro: formValues.short_intro.trim() || null,
          biography: formValues.biography.trim() || null,
          responsibilities: formValues.responsibilities_text
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          skills: formValues.skills_text
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          social_links,
        },
      })
      setFormOk('Profile update submitted for Super Admin review.')
      setProfileDraft(null)
      refetch()
    } catch (err) {
      setFormError(err?.message || 'Unable to submit profile update.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0]
    if (!file || !memberId || !user?.id) return
    setFormError('')
    setFormOk('')
    setPhotoUploading(true)
    try {
      const path = await uploadSubmissionFile(user.id, file)
      await createSubmission({
        teamMemberId: memberId,
        submittedBy: user.id,
        submissionType: 'photo',
        payload: { filename: file.name },
        attachmentPath: path,
      })
      setFormOk('New profile photo uploaded and submitted for Super Admin review.')
      refetch()
    } catch (err) {
      setFormError(err?.message || 'Unable to upload photo.')
    } finally {
      setPhotoUploading(false)
      if (photoInputRef.current) photoInputRef.current.value = ''
    }
  }

  async function handleSubmitContribution(e) {
    e.preventDefault()
    if (!memberId || !user?.id) return
    setFormError('')
    setFormOk('')
    setSubmitting(true)
    try {
      await createSubmission({
        teamMemberId: memberId,
        submittedBy: user.id,
        submissionType: contribType,
        payload:
          contribType === 'achievement'
            ? {
                title: contribTitle.trim(),
                description: contribDesc.trim(),
                measurable_outcome: contribOutcome.trim() || null,
              }
            : {
                title: contribTitle.trim(),
                summary: contribDesc.trim(),
                contribution: contribOutcome.trim() || null,
              },
        attachmentPath: contribPhotoPath || null,
      })
      setContribTitle('')
      setContribDesc('')
      setContribOutcome('')
      setContribPhotoPath('')
      setFormOk('Submission sent to Super Admins for review.')
      refetch()
    } catch (err) {
      setFormError(err?.message || 'Unable to submit entry.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleWithdraw(id) {
    if (!window.confirm('Withdraw this pending submission?')) return
    try {
      await deleteOwnSubmission(id)
      refetch()
    } catch (err) {
      setFormError(err?.message || 'Unable to withdraw submission.')
    }
  }

  if (loading) return <Spinner label="Loading your profile…" />

  if (!memberId || !profile) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
        <h1 className="font-display text-xl font-bold text-slate-900">Profile Not Linked Yet</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your login account (<strong>{user?.email}</strong>) is not yet linked to one of the 7 Team
          S profiles. Ask a Super Admin to link your account in <strong>User Management</strong>.
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-4">
          <Avatar
            name={profile.full_name}
            photoPath={profile.photo_path}
            tone={profile.brand?.theme || 'lead'}
            size="lg"
          />
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">{profile.full_name}</h1>
            <p className="text-sm text-slate-600">{profile.designation}</p>
            <p className="mt-0.5 text-xs text-slate-500">
              All changes submitted here enter the approval queue for Super Admin review.
            </p>
          </div>
        </div>
        <Link
          to={`/team/${profile.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <span>View public profile</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {error && <ErrorBanner message={error} onRetry={refetch} />}
      {formError && <ErrorBanner message={formError} />}
      {formOk && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{formOk}</span>
        </div>
      )}

      {/* Submission form tabs */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap gap-2 border-b border-slate-200 px-6 pt-3">
          {[
            { id: 'profile', label: 'Update Biography & Info' },
            { id: 'photo', label: 'Upload Profile Photo' },
            { id: 'contribution', label: 'Submit Achievement / Project' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id)
                setFormError('')
                setFormOk('')
              }}
              className={`border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                tab === t.id
                  ? 'border-obsidian text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {tab === 'profile' && (
            <form onSubmit={handleSubmitProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Short Introduction
                </label>
                <textarea
                  rows={2}
                  value={formValues.short_intro}
                  onChange={(e) => updateDraft({ short_intro: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Professional Biography
                </label>
                <textarea
                  rows={4}
                  value={formValues.biography}
                  onChange={(e) => updateDraft({ biography: e.target.value })}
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
                    value={formValues.responsibilities_text}
                    onChange={(e) => updateDraft({ responsibilities_text: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    Skills &amp; Expertise (comma separated)
                  </label>
                  <textarea
                    rows={4}
                    value={formValues.skills_text}
                    onChange={(e) => updateDraft({ skills_text: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={formValues.linkedin}
                    onChange={(e) => updateDraft({ linkedin: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-600">
                    Work Email (optional public display)
                  </label>
                  <input
                    type="email"
                    value={formValues.email}
                    onChange={(e) => updateDraft({ email: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-obsidian px-6 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60"
              >
                {submitting ? 'Submitting…' : 'Submit Profile Update for Review'}
              </button>
            </form>
          )}

          {tab === 'photo' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Upload a clear, square corporate headshot (JPEG, PNG, or WebP, max 3 MB). It will be
                stored privately until a Super Admin approves and publishes it to your profile.
              </p>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={photoUploading}
                onClick={() => photoInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl bg-obsidian px-5 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60"
              >
                <Upload className="h-4 w-4" />
                <span>{photoUploading ? 'Uploading…' : 'Choose & Submit Photo'}</span>
              </button>
            </div>
          )}

          {tab === 'contribution' && (
            <form onSubmit={handleSubmitContribution} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Submission Type
                </label>
                <select
                  value={contribType}
                  onChange={(e) => setContribType(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm sm:max-w-xs"
                >
                  <option value="achievement">Achievement</option>
                  <option value="project_contribution">Project Contribution</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">Title *</label>
                <input
                  type="text"
                  required
                  value={contribTitle}
                  onChange={(e) => setContribTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={contribDesc}
                  onChange={(e) => setContribDesc(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  {contribType === 'achievement'
                    ? 'Verified Measurable Outcome (optional)'
                    : 'Your Specific Contribution (optional)'}
                </label>
                <input
                  type="text"
                  value={contribOutcome}
                  onChange={(e) => setContribOutcome(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <label className="block text-xs font-semibold uppercase text-slate-600">
                  Supporting Picture (optional)
                </label>
                <p className="mt-1 text-xs text-slate-500">
                  Attach a photo for this {contribType === 'achievement' ? 'achievement' : 'initiative'} (JPEG, PNG, or WebP, max 3 MB).
                </p>
                <input
                  ref={contribPhotoRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file || !user?.id) return
                    setFormError('')
                    setContribPhotoUploading(true)
                    try {
                      const path = await uploadSubmissionFile(user.id, file)
                      setContribPhotoPath(path)
                    } catch (err) {
                      setFormError(err?.message || 'Unable to upload picture.')
                    } finally {
                      setContribPhotoUploading(false)
                      if (contribPhotoRef.current) contribPhotoRef.current.value = ''
                    }
                  }}
                />
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={contribPhotoUploading}
                    onClick={() => contribPhotoRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>
                      {contribPhotoUploading
                        ? 'Uploading…'
                        : contribPhotoPath
                          ? 'Replace picture'
                          : 'Upload picture'}
                    </span>
                  </button>
                  {contribPhotoPath && (
                    <>
                      <span className="text-xs font-semibold text-emerald-700">Picture attached</span>
                      <button
                        type="button"
                        onClick={() => setContribPhotoPath('')}
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-obsidian px-6 py-2.5 text-sm font-semibold text-white hover:bg-charcoal-soft disabled:opacity-60"
              >
                {submitting ? 'Submitting…' : 'Submit for Review'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Submission History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="font-display text-lg font-bold text-slate-900">My Submissions</h2>
        {submissions.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">You have not submitted any changes yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {submissions.map((sub) => {
              const isOpen =
                sub.review_status === 'pending' || sub.review_status === 'changes_requested'
              return (
                <div
                  key={sub.id}
                  className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {TYPE_LABELS[sub.submission_type] || sub.submission_type}
                      </span>
                      <StatusBadge status={sub.review_status} />
                      <span className="text-xs text-slate-500">
                        {new Date(sub.created_at).toLocaleString()}
                      </span>
                    </div>
                    {sub.review_comment && (
                      <p className="text-xs text-slate-700">
                        <strong>Reviewer note:</strong> {sub.review_comment}
                      </p>
                    )}
                  </div>
                  {isOpen && (
                    <button
                      type="button"
                      onClick={() => handleWithdraw(sub.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Withdraw</span>
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
