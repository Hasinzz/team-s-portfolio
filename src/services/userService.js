import { supabase } from '../lib/supabase'

/**
 * Fetch all Supabase Auth accounts (via Super Admin-only RPC), user_roles,
 * and team_members so Super Admins can link accounts and manage roles safely.
 */
export async function listAdminUsers() {
  const [accountsRes, rolesRes, membersRes] = await Promise.all([
    supabase.rpc('admin_list_accounts'),
    supabase.from('user_roles').select('user_id, role, team_member_id, is_active'),
    supabase
      .from('team_members')
      .select('id, full_name, designation, slug')
      .order('sort_order', { ascending: true }),
  ])

  if (accountsRes.error) throw accountsRes.error
  if (rolesRes.error) throw rolesRes.error
  if (membersRes.error) throw membersRes.error

  const roleMap = new Map((rolesRes.data ?? []).map((r) => [r.user_id, r]))
  const accounts = (accountsRes.data ?? []).map((acc) => {
    const roleRow = roleMap.get(acc.user_id)
    return {
      ...acc,
      role: roleRow?.role || 'member',
      team_member_id: roleRow?.team_member_id || '',
      is_active: roleRow ? Boolean(roleRow.is_active) : false,
      has_role_row: Boolean(roleRow),
    }
  })

  return {
    accounts,
    members: membersRes.data ?? [],
  }
}

export async function saveUserRole({ userId, role, teamMemberId, isActive }) {
  const { data, error } = await supabase
    .from('user_roles')
    .upsert(
      {
        user_id: userId,
        role,
        team_member_id: teamMemberId || null,
        is_active: Boolean(isActive),
      },
      { onConflict: 'user_id' },
    )
    .select()
    .single()

  if (error) throw error
  return data
}
