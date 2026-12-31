import { supabase } from '../lib/supabase'
import { uploadPublicMedia } from '../lib/storage'

export async function getMyTeamProfile(memberId) {
  if (!memberId) return null
  const { data, error } = await supabase
    .from('team_members')
    .select('*, brand:brands!team_members_brand_id_fkey(id, slug, name, theme)')
    .eq('id', memberId)
    .maybeSingle()

  if (error) throw error
  return data
}

export async function getMySubmissions(userId) {
  if (!userId) return []
  const { data, error } = await supabase
    .from('profile_submissions')
    .select('*')
    .eq('submitted_by', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function createSubmission({
  teamMemberId,
  submittedBy,
  submissionType,
  payload = {},
  attachmentPath = null,
}) {
  const { data, error } = await supabase
    .from('profile_submissions')
    .insert({
      team_member_id: teamMemberId,
      submitted_by: submittedBy,
      submission_type: submissionType,
      payload,
      attachment_path: attachmentPath,
      review_status: 'pending',
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteOwnSubmission(id) {
  const { error } = await supabase.from('profile_submissions').delete().eq('id', id)
  if (error) throw error
}

export async function listAllSubmissions() {
  const { data, error } = await supabase
    .from('profile_submissions')
    .select(`
      *,
      member:team_members ( id, slug, full_name, designation, photo_path )
    `)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

/**
 * Approve a submission via the atomic `approve_submission` RPC.
 * If the submission is a profile photo stored in the private `submissions` bucket,
 * copy it into `public-media/team/` first so it becomes publicly viewable.
 */
export async function approveSubmission(submission, comment = '') {
  let publishedPhotoPath = null

  if (submission.attachment_path) {
    const { data: blob, error: downloadError } = await supabase.storage
      .from('submissions')
      .download(submission.attachment_path)
    if (downloadError) throw downloadError

    const folder =
      submission.submission_type === 'achievement'
        ? 'achievements'
        : submission.submission_type === 'project_contribution'
          ? 'projects'
          : 'team'
    const originalName = submission.attachment_path.split('/').pop() || 'upload.webp'
    const file = new File([blob], originalName, { type: blob.type || 'image/webp' })
    publishedPhotoPath = await uploadPublicMedia(folder, file)
  }

  const { data, error } = await supabase.rpc('approve_submission', {
    p_submission_id: submission.id,
    p_comment: comment.trim() || null,
    p_published_photo_path: publishedPhotoPath,
  })
  if (error) throw error
  return data
}

export async function rejectSubmission(submissionId, comment) {
  const { error } = await supabase.rpc('reject_submission', {
    p_submission_id: submissionId,
    p_comment: comment.trim(),
  })
  if (error) throw error
}

export async function requestSubmissionChanges(submissionId, comment) {
  const { error } = await supabase.rpc('request_submission_changes', {
    p_submission_id: submissionId,
    p_comment: comment.trim(),
  })
  if (error) throw error
}
