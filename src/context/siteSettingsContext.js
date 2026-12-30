import { createContext } from 'react'

export const SiteSettingsContext = createContext({
  settings: {},
  loading: true,
  error: null,
  refetch: () => {},
})
