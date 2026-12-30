import { useContext } from 'react'
import { SiteSettingsContext } from '../context/siteSettingsContext'

export default function useSiteSettings() {
  return useContext(SiteSettingsContext)
}
