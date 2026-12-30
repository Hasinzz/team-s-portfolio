import { supabase } from '../lib/supabase'

export async function getPublishedProducts({ brandId = null, highlightsOnly = false } = {}) {
  let query = supabase
    .from('products')
    .select('id, brand_id, slug, name, category, key_specs, description, image_path, product_url, is_highlight, sort_order, brand:brands(id, slug, name, theme)')
    .eq('status', 'published')
    .order('sort_order', { ascending: true })

  if (brandId) query = query.eq('brand_id', brandId)
  if (highlightsOnly) query = query.eq('is_highlight', true)

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}
