import { supabase } from '../lib/supabase'

async function countPublished(table) {
  const { count, error } = await supabase
    .from(table)
    .select('*', { count: 'exact', head: true })
    .eq('status', 'published')

  if (error) throw error
  return count ?? 0
}

/** Dynamic homepage counters derived strictly from published database rows. */
export async function getPublicStats() {
  const [brands, teamMembers, products, projects, achievements] = await Promise.all([
    countPublished('brands'),
    countPublished('team_members'),
    countPublished('products'),
    countPublished('projects'),
    countPublished('achievements'),
  ])

  return { brands, teamMembers, products, projects, achievements }
}
