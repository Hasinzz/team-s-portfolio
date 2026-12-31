import { supabase } from '../lib/supabase'

/** Generate a URL-safe slug matching `^[a-z0-9]+(?:-[a-z0-9]+)*$`. */
export function slugify(text = '') {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function listAll(table, { orderBy = 'sort_order', ascending = true, select = '*' } = {}) {
  const { data, error } = await supabase
    .from(table)
    .select(select)
    .order(orderBy, { ascending, nullsFirst: false })

  if (error) throw error
  return data ?? []
}

export async function insertRecord(table, payload) {
  const { data, error } = await supabase.from(table).insert(payload).select().single()
  if (error) throw error
  return data
}

export async function updateRecord(table, id, payload) {
  const { data, error } = await supabase.from(table).update(payload).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function deleteRecord(table, id) {
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) throw error
}

export async function getManagementApproval(entityTable, entityId) {
  if (!entityId) return null
  const { data, error } = await supabase
    .from('management_approvals')
    .select('*')
    .eq('entity_table', entityTable)
    .eq('entity_id', String(entityId))
    .maybeSingle()

  if (error) throw error
  return data
}

export async function saveManagementApproval({
  entityTable,
  entityId,
  approvalRequired,
  approvalStatus,
  confirmedOn,
  confirmedBy,
  internalRemarks,
}) {
  const isConfirmed = approvalStatus === 'confirmed'
  const payload = {
    entity_table: entityTable,
    entity_id: String(entityId),
    approval_required: Boolean(approvalRequired),
    approval_status: approvalStatus,
    confirmed_on: isConfirmed ? confirmedOn || new Date().toISOString().slice(0, 10) : null,
    confirmed_by: isConfirmed ? confirmedBy : null,
    internal_remarks: internalRemarks || null,
  }

  const { data, error } = await supabase
    .from('management_approvals')
    .upsert(payload, { onConflict: 'entity_table,entity_id' })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function getContentHistory(tableName, recordId, limit = 15) {
  if (!recordId) return []
  const { data, error } = await supabase
    .from('content_history')
    .select('id, action, changed_by, changed_at, old_data, new_data')
    .eq('table_name', tableName)
    .eq('record_id', String(recordId))
    .order('changed_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data ?? []
}

export async function upsertSiteSetting(key, value, isPublic = true) {
  const { data, error } = await supabase
    .from('site_settings')
    .upsert({ key, value, is_public: isPublic }, { onConflict: 'key' })
    .select()
    .single()

  if (error) throw error
  return data
}

/** Replace all brand assignments for a member in `team_member_brands`. */
export async function syncMemberBrands(teamMemberId, brandIds = []) {
  const uniqueIds = Array.from(new Set(brandIds.filter(Boolean)))

  const { error: delError } = await supabase
    .from('team_member_brands')
    .delete()
    .eq('team_member_id', teamMemberId)
  if (delError) throw delError

  if (uniqueIds.length === 0) return []

  const rows = uniqueIds.map((brand_id, index) => ({
    team_member_id: teamMemberId,
    brand_id,
    is_primary: index === 0,
  }))

  const { data, error: insError } = await supabase
    .from('team_member_brands')
    .insert(rows)
    .select()

  if (insError) throw insError
  return data ?? []
}
