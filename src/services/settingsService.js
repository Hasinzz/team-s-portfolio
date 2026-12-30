import { supabase } from '../lib/supabase'

/** Fetch all public site settings as a key-indexed object: { hero, intro, footer, contact }. */
export async function getPublicSettings() {
  const { data, error } = await supabase
    .from('site_settings')
    .select('key, value')
    .eq('is_public', true)

  if (error) throw error

  const map = {}
  for (const row of data ?? []) {
    map[row.key] = row.value
  }
  return map
}
