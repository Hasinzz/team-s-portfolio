import { supabase } from '../lib/supabase'

const PROJECT_SELECT = `
  id, slug, title, summary, description, brand_id, project_type, progress,
  start_date, end_date, external_url, partner_name, cover_image_path,
  gallery_paths, is_featured, sort_order,
  brand:brands ( id, slug, name, theme ),
  contributors:project_members (
    contribution,
    member:team_members ( id, slug, full_name, designation, photo_path )
  )
`

function normalizeProject(row) {
  return {
    ...row,
    contributors: (row.contributors ?? [])
      .filter((c) => c.member)
      .map((c) => ({ ...c.member, contribution: c.contribution })),
  }
}

export async function getPublishedProjects({ brandId = null, featuredOnly = false } = {}) {
  let query = supabase
    .from('projects')
    .select(PROJECT_SELECT)
    .eq('status', 'published')
    .order('sort_order', { ascending: true })

  if (brandId) query = query.eq('brand_id', brandId)
  if (featuredOnly) query = query.eq('is_featured', true)

  const { data, error } = await query
  if (error) throw error
  return (data ?? []).map(normalizeProject)
}

export async function getProjectBySlug(slug) {
  const { data, error } = await supabase
    .from('projects')
    .select(PROJECT_SELECT)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()

  if (error) throw error
  return data ? normalizeProject(data) : null
}
