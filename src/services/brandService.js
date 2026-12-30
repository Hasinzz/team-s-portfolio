import { supabase } from '../lib/supabase'

export async function getPublishedBrands() {
  const { data, error } = await supabase
    .from('brands')
    .select('*')
    .eq('status', 'published')
    .order('sort_order', { ascending: true })

  if (error) throw error
  return data ?? []
}

export async function getBrandBySlug(slug) {
  const { data, error } = await supabase
    .from('brands')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()

  if (error) throw error
  return data
}
