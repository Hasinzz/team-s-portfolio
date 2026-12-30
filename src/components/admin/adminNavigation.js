import {
  Award,
  Building2,
  ClipboardCheck,
  FolderKanban,
  LayoutDashboard,
  Settings,
  Telescope,
  UserCircle,
  UserCog,
  Users,
} from 'lucide-react'

/**
 * Dashboard navigation. `superAdminOnly` items will be hidden from normal members
 * once authentication is added (Stage 10). Hiding is for convenience only —
 * the database (RLS) is what actually blocks unauthorised access.
 */
export const ADMIN_NAV = [
  { path: '', label: 'Overview', icon: LayoutDashboard, end: true },
  { path: 'my-profile', label: 'My Profile', icon: UserCircle },
  { path: 'team', label: 'Team Members', icon: Users, superAdminOnly: true },
  { path: 'brands', label: 'Brand Management', icon: Building2, superAdminOnly: true },
  { path: 'achievements', label: 'Achievements', icon: Award, superAdminOnly: true },
  { path: 'projects', label: 'Projects & Initiatives', icon: FolderKanban, superAdminOnly: true },
  { path: 'vision', label: 'Future Vision', icon: Telescope, superAdminOnly: true },
  { path: 'approvals', label: 'Pending Approvals', icon: ClipboardCheck, superAdminOnly: true },
  { path: 'users', label: 'User Management', icon: UserCog, superAdminOnly: true },
  { path: 'settings', label: 'Website Settings', icon: Settings, superAdminOnly: true },
]
