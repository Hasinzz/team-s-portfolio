import { createContext } from 'react'

export const AuthContext = createContext({
  session: null,
  user: null,
  role: null,
  isSuperAdmin: false,
  isActive: false,
  memberProfile: null,
  loading: true,
  signIn: async () => {},
  signOut: async () => {},
  refreshRole: async () => {},
})
