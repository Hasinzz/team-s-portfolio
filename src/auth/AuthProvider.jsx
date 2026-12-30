import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { AuthContext } from './authContext'

async function fetchUserRole(userId) {
  if (!userId) return null
  const { data, error } = await supabase
    .from('user_roles')
    .select(`
      user_id, role, team_member_id, is_active,
      team_member:team_members ( id, slug, full_name, designation, photo_path )
    `)
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    console.error('Failed to load user role:', error.message)
    return null
  }
  return data
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [roleRow, setRoleRow] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadSessionAndRole = useCallback(async (nextSession) => {
    setSession(nextSession)
    if (nextSession?.user?.id) {
      const row = await fetchUserRole(nextSession.user.id)
      setRoleRow(row)
    } else {
      setRoleRow(null)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (active) loadSessionAndRole(data.session ?? null)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) loadSessionAndRole(nextSession ?? null)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [loadSessionAndRole])

  const signIn = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  }, [])

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    setSession(null)
    setRoleRow(null)
  }, [])

  const refreshRole = useCallback(async () => {
    const uid = session?.user?.id
    if (uid) {
      const row = await fetchUserRole(uid)
      setRoleRow(row)
    }
  }, [session])

  const isActive = Boolean(roleRow?.is_active)
  const role = isActive ? roleRow.role : null
  const isSuperAdmin = role === 'super_admin'

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        role,
        isSuperAdmin,
        isActive,
        memberProfile: roleRow?.team_member ?? null,
        loading,
        signIn,
        signOut,
        refreshRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
