import { supabase } from '../lib/supabase'

async function countPublished(table, extraEq = null) {
  let query = supabase
    .from(table)
    .select('*', { count: 'exact', head: true })
    .eq('status', 'published')

  if (extraEq) {
    for (const [col, val] of Object.entries(extraEq)) {
      query = query.eq(col, val)
    }
  }

  const { count, error } = await query
  if (error) throw error
  return count ?? 0
}

/** Dynamic homepage counters derived strictly from published database rows. */
export async function getPublicStats() {
  const [brands, teamMembers, principals, projects, achievements] = await Promise.all([
    countPublished('brands'),
    countPublished('team_members', { affiliation: 'team_s' }),
    countPublished('team_members', { affiliation: 'principal' }),
    countPublished('projects'),
    countPublished('achievements'),
  ])

  return { brands, teamMembers, principals, projects, achievements }
}
