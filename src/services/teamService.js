import { supabase } from '../lib/supabase'

const MEMBER_WITH_BRAND = `
  id, slug, full_name, designation, role_label, brand_id, manager_id,
  short_intro, biography, responsibilities, skills, education, social_links,
  photo_path, sort_order, status,
  brand:brands ( id, slug, name, theme )
`

export async function getPublishedTeamMembers() {
  const { data, error } = await supabase
    .from('team_members')
    .select(MEMBER_WITH_BRAND)
    .eq('status', 'published')
    .order('sort_order', { ascending: true })

  if (error) throw error
  return data ?? []
}

export async function getTeamMemberBySlug(slug) {
  const { data: member, error } = await supabase
    .from('team_members')
    .select(MEMBER_WITH_BRAND)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()

  if (error) throw error
  if (!member) return null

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
      .select('achievement:achievements(id, slug, title, description, achieved_on, measurable_outcome, outcome_verified, brand:brands(id, slug, name, theme))')
      .eq('team_member_id', member.id),
    supabase
      .from('project_members')
      .select('contribution, project:projects(id, slug, title, summary, project_type, progress, external_url, brand:brands(id, slug, name, theme))')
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
