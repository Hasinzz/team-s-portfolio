import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Navbar from '../components/public/Navbar'
import Footer from '../components/public/Footer'
import ImageHoverPreview from '../components/public/ImageHoverPreview'

export default function PublicLayout() {
  const { pathname } = useLocation()

  // Start each new page at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-obsidian"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <ImageHoverPreview />
      <Footer />
    </div>
  )
}
