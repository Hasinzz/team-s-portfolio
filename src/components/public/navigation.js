/** Navigation for the public site. Structural only — page content comes from Supabase. */
export const BRAND_NAV = [
  { to: '/brands/corsair', label: 'Corsair', sub: 'PC Hardware & Gaming', theme: 'corsair' },
  { to: '/brands/bluetti', label: 'BLUETTI', sub: 'Portable Energy Storage', theme: 'bluetti' },
  { to: '/brands/hiksemi', label: 'Hiksemi', sub: 'Storage & Memory', theme: 'hiksemi' },
  { to: '/brands/idcooling', label: 'IDCOOLING', sub: 'PC Cooling & Thermal', theme: 'idcooling' },
]

export const PUBLIC_NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/team', label: 'Team' },
  { to: '/principals', label: 'Principal' },
  { to: '/achievements', label: 'Achievements' },
  { to: '/initiatives', label: 'Initiatives' },
  { to: '/vision', label: 'Vision' },
]

export const CONTACT_NAV = { to: '/contact', label: 'Contact' }
