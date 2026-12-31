import { supabase } from '../lib/supabase'

export async function getPublishedVisionItems({ brandId = null } = {}) {
  let query = supabase
    .from('vision_items')
    .select(
      'id, title, description, pillar, brand_id, target_period, progress, image_path, sort_order, brand:brands(id, slug, name, theme)',
    )
    .eq('status', 'published')
    .order('sort_order', { ascending: true })

  if (brandId) query = query.eq('brand_id', brandId)

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}
