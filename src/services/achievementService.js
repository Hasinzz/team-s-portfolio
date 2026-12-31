import { supabase } from '../lib/supabase'

export async function getPublishedAchievements({ brandId = null, featuredOnly = false } = {}) {
  let query = supabase
    .from('achievements')
    .select(`
      id, slug, title, description, brand_id, achieved_on, image_path, gallery_paths,
      measurable_outcome, outcome_verified, is_featured, sort_order,
      brand:brands ( id, slug, name, theme ),
      contributors:achievement_members (
        member:team_members ( id, slug, full_name, designation, photo_path )
      )
    `)
    .eq('status', 'published')
    .order('achieved_on', { ascending: false, nullsFirst: false })
    .order('sort_order', { ascending: true })

  if (brandId) query = query.eq('brand_id', brandId)
  if (featuredOnly) query = query.eq('is_featured', true)

  const { data, error } = await query
  if (error) throw error

  return (data ?? []).map((item) => ({
    ...item,
    contributors: (item.contributors ?? []).map((c) => c.member).filter(Boolean),
  }))
}
