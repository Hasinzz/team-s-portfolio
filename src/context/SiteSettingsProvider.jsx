import useQuery from '../hooks/useQuery'
import { getPublicSettings } from '../services/settingsService'
import { SiteSettingsContext } from './siteSettingsContext'

export function SiteSettingsProvider({ children }) {
  const { data, loading, error, refetch } = useQuery(getPublicSettings, [])

  return (
    <SiteSettingsContext.Provider
      value={{
        settings: data ?? {},
        loading,
        error,
        refetch,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  )
}
