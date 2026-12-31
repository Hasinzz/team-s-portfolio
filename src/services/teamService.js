import { supabase } from '../lib/supabase'

const MEMBER_WITH_BRANDS = `
  id, slug, full_name, designation, role_label, affiliation, brand_id, manager_id,
  short_intro, biography, responsibilities, skills, education, social_links,
  photo_path, sort_order, status,
  brand:brands!team_members_brand_id_fkey ( id, slug, name, theme ),
  member_brands:team_member_brands (
    is_primary,
    brand:brands ( id, slug, name, theme )
  )
`

/**
 * Normalize a member record so `member.brands` always contains every assigned brand
 * (primary brand first), falling back to `[member.brand]` when needed.
 */
export function normalizeMember(row) {
  if (!row) return null
  const linked = (row.member_brands ?? [])
    .filter((mb) => mb.brand)
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary))
    .map((mb) => mb.brand)

  const brands = linked.length > 0 ? linked : row.brand ? [row.brand] : []
  return {
    ...row,
    affiliation: row.affiliation || 'team_s',
    brands,
    brand: brands[0] || row.brand || null,
  }
}

export async function getPublishedTeamMembers({ affiliation = null } = {}) {
  let query = supabase
    .from('team_members')
    .select(MEMBER_WITH_BRANDS)
    .eq('status', 'published')
    .order('sort_order', { ascending: true })

  if (affiliation) {
    query = query.eq('affiliation', affiliation)
  }

  const { data, error } = await query
  if (error) throw error
  return (data ?? []).map(normalizeMember)
}

export async function getPublishedPrincipals() {
  return getPublishedTeamMembers({ affiliation: 'principal' })
}

export async function getTeamMemberBySlug(slug) {
  const { data: rawMember, error } = await supabase
    .from('team_members')
    .select(MEMBER_WITH_BRANDS)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()

  if (error) throw error
  if (!rawMember) return null

  const member = normalizeMember(rawMember)

  const [managerRes, achievementsRes, projectsRes] = await Promise.all([
    member.manager_id
      ? supabase
          .from('team_members')
          .select('id, slug, full_name, designation, role_label')
          .eq('id', member.manager_id)
          .eq('status', 'published')
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    supabase
      .from('achievement_members')
      .select(
        'achievement:achievements(id, slug, title, description, achieved_on, measurable_outcome, outcome_verified, brand:brands(id, slug, name, theme))',
      )
      .eq('team_member_id', member.id),
    supabase
      .from('project_members')
      .select(
        'contribution, project:projects(id, slug, title, summary, project_type, progress, external_url, brand:brands(id, slug, name, theme))',
      )
      .eq('team_member_id', member.id),
  ])

  if (managerRes.error) throw managerRes.error
  if (achievementsRes.error) throw achievementsRes.error
  if (projectsRes.error) throw projectsRes.error

  return {
    ...member,
    manager: managerRes.data ?? null,
    achievements: (achievementsRes.data ?? []).map((row) => row.achievement).filter(Boolean),
    projects: (projectsRes.data ?? [])
      .filter((row) => row.project)
      .map((row) => ({ ...row.project, contribution: row.contribution })),
  }
}
