import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { SiteSettingsProvider } from './context/SiteSettingsProvider'
import { ThemeProvider } from './context/ThemeProvider'
import { AuthProvider } from './auth/AuthProvider'
import RequireAuth from './auth/RequireAuth'
import RequireSuperAdmin from './auth/RequireSuperAdmin'
import RouteErrorBoundary from './components/ui/RouteErrorBoundary'
import Spinner from './components/ui/Spinner'
import PublicLayout from './layouts/PublicLayout'
import HomePage from './pages/public/HomePage'
import TeamPage from './pages/public/TeamPage'
import PrincipalsPage from './pages/public/PrincipalsPage'
import ProfilePage from './pages/public/ProfilePage'
import BrandPage from './pages/public/BrandPage'
import AchievementsPage from './pages/public/AchievementsPage'
import InitiativesPage from './pages/public/InitiativesPage'
import ProjectDetailPage from './pages/public/ProjectDetailPage'
import VisionPage from './pages/public/VisionPage'
import ContactPage from './pages/public/ContactPage'
import NotFoundPage from './pages/public/NotFoundPage'

// Code-split auth & admin dashboard chunks so public visitors only load the public site.
const LoginPage = lazy(() => import('./pages/auth/LoginPage'))
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'))
const SetPasswordPage = lazy(() => import('./pages/auth/SetPasswordPage'))
const AdminLayout = lazy(() => import('./layouts/AdminLayout'))
const OverviewPage = lazy(() => import('./pages/admin/OverviewPage'))
const MyProfilePage = lazy(() => import('./pages/admin/MyProfilePage'))
const TeamMembersPage = lazy(() => import('./pages/admin/TeamMembersPage'))
const BrandsPage = lazy(() => import('./pages/admin/BrandsPage'))
const AchievementsAdminPage = lazy(() => import('./pages/admin/AchievementsAdminPage'))
const ProjectsAdminPage = lazy(() => import('./pages/admin/ProjectsAdminPage'))
const VisionAdminPage = lazy(() => import('./pages/admin/VisionAdminPage'))
const ApprovalsPage = lazy(() => import('./pages/admin/ApprovalsPage'))
const UsersPage = lazy(() => import('./pages/admin/UsersPage'))
const SettingsPage = lazy(() => import('./pages/admin/SettingsPage'))

function withSuspense(element) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <Spinner label="Loading…" />
        </div>
      }
    >
      {element}
    </Suspense>
  )
}

const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'team', element: <TeamPage /> },
      { path: 'principals', element: <PrincipalsPage /> },
      { path: 'team/:slug', element: <ProfilePage /> },
      { path: 'brands/:slug', element: <BrandPage /> },
      { path: 'achievements', element: <AchievementsPage /> },
      { path: 'initiatives', element: <InitiativesPage /> },
      { path: 'initiatives/:slug', element: <ProjectDetailPage /> },
      { path: 'vision', element: <VisionPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  { path: 'login', element: withSuspense(<LoginPage />), errorElement: <RouteErrorBoundary /> },
  {
    path: 'reset-password',
    element: withSuspense(<ResetPasswordPage />),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: 'set-password',
    element: withSuspense(<SetPasswordPage />),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: 'admin',
    element: (
      <RequireAuth>
        {withSuspense(<AdminLayout />)}
      </RequireAuth>
    ),
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: withSuspense(<OverviewPage />) },
      { path: 'my-profile', element: withSuspense(<MyProfilePage />) },
      {
        path: 'team',
        element: <RequireSuperAdmin>{withSuspense(<TeamMembersPage />)}</RequireSuperAdmin>,
      },
      {
        path: 'brands',
        element: <RequireSuperAdmin>{withSuspense(<BrandsPage />)}</RequireSuperAdmin>,
      },
      {
        path: 'achievements',
        element: <RequireSuperAdmin>{withSuspense(<AchievementsAdminPage />)}</RequireSuperAdmin>,
      },
      {
        path: 'projects',
        element: <RequireSuperAdmin>{withSuspense(<ProjectsAdminPage />)}</RequireSuperAdmin>,
      },
      {
        path: 'vision',
        element: <RequireSuperAdmin>{withSuspense(<VisionAdminPage />)}</RequireSuperAdmin>,
      },
      {
        path: 'approvals',
        element: <RequireSuperAdmin>{withSuspense(<ApprovalsPage />)}</RequireSuperAdmin>,
      },
      {
        path: 'users',
        element: <RequireSuperAdmin>{withSuspense(<UsersPage />)}</RequireSuperAdmin>,
      },
      {
        path: 'settings',
        element: <RequireSuperAdmin>{withSuspense(<SettingsPage />)}</RequireSuperAdmin>,
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SiteSettingsProvider>
          <RouterProvider router={router} />
        </SiteSettingsProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
