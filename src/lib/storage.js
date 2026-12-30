import { supabase } from './supabase'

const MAX_IMAGE_BYTES = 3 * 1024 * 1024 // 3 MB (matches Supabase bucket limit)
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']

/**
 * Resolve a `public-media` storage path (e.g. `team/hasin-saleh.webp`) to its
 * public URL. Returns null if empty, or the value as-is if already an HTTP URL.
 */
export function getPublicMediaUrl(path) {
  if (!path) return null
  if (/^https?:\/\//i.test(path)) return path
  const { data } = supabase.storage.from('public-media').getPublicUrl(path)
  return data?.publicUrl ?? null
}

/** Generate a temporary signed URL for a private file in the `submissions` bucket. */
export async function getSubmissionSignedUrl(path, expiresIn = 3600) {
  if (!path) return null
  const { data, error } = await supabase.storage
    .from('submissions')
    .createSignedUrl(path, expiresIn)
  if (error) throw error
  return data?.signedUrl ?? null
}

function validateImageFile(file) {
  if (!file) throw new Error('No file selected.')
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new Error('Only JPEG, PNG, and WebP images are supported.')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image must be 3 MB or smaller.')
  }
}

function buildSafeFilename(originalName) {
  const ext = (originalName.split('.').pop() || 'webp').toLowerCase().replace(/[^a-z0-9]/g, '')
  const base = originalName
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48)
  return `${Date.now()}-${base || 'image'}.${ext || 'webp'}`
}

/** Upload an image to `public-media/<folder>/...` (Super Admin only via Storage RLS). */
export async function uploadPublicMedia(folder, file) {
  validateImageFile(file)
  const safeFolder = folder.replace(/^\/+|\/+$/g, '')
  const objectPath = `${safeFolder}/${buildSafeFilename(file.name)}`
  const { error } = await supabase.storage.from('public-media').upload(objectPath, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type,
  })
  if (error) throw error
  return objectPath
}

/** Upload a member submission image to `submissions/<userId>/...`. */
export async function uploadSubmissionFile(userId, file) {
  validateImageFile(file)
  if (!userId) throw new Error('User ID is required to upload submission files.')
  const objectPath = `${userId}/${buildSafeFilename(file.name)}`
  const { error } = await supabase.storage.from('submissions').upload(objectPath, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type,
  })
  if (error) throw error
  return objectPath
}
