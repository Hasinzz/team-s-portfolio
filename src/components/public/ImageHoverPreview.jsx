import { useEffect, useRef, useState } from 'react'

/**
 * Global hover-to-enlarge image preview for pointer (mouse) devices.
 * Hovering steadily over any real content photo inside <main> smoothly displays
 * a larger floating preview without intercepting pointer events or causing flicker.
 */
export default function ImageHoverPreview() {
  const [preview, setPreview] = useState(null)
  const timerRef = useRef(null)
  const activeImgRef = useRef(null)

  useEffect(() => {
    // Only activate on fine-pointer devices that support hover (desktop/laptop mice)
    if (typeof window === 'undefined' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return undefined
    }

    function clearTimer() {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }

    function hidePreview() {
      clearTimer()
      activeImgRef.current = null
      setPreview(null)
    }

    function handleMouseOver(e) {
      const target = e.target
      if (!(target instanceof HTMLImageElement)) return
      if (!target.closest('main')) return
      if (target.getAttribute('aria-hidden') === 'true') return
      if (target.dataset.noHoverPreview === 'true') return
      if (!target.src) return
      // Skip if a full-screen lightbox dialog is already open
      if (document.querySelector('[role="dialog"]')) return

      if (activeImgRef.current === target) return
      clearTimer()
      activeImgRef.current = target

      timerRef.current = setTimeout(() => {
        if (activeImgRef.current !== target) return
        setPreview({
          src: target.currentSrc || target.src,
          alt: target.alt || '',
        })
      }, 180)
    }

    function handleMouseOut(e) {
      if (activeImgRef.current && e.target === activeImgRef.current) {
        hidePreview()
      }
    }

    document.addEventListener('mouseover', handleMouseOver)
    document.addEventListener('mouseout', handleMouseOut)
    window.addEventListener('scroll', hidePreview, { passive: true })
    window.addEventListener('click', hidePreview)

    return () => {
      clearTimer()
      document.removeEventListener('mouseover', handleMouseOver)
      document.removeEventListener('mouseout', handleMouseOut)
      window.removeEventListener('scroll', hidePreview)
      window.removeEventListener('click', hidePreview)
    }
  }, [])

  if (!preview) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-6 backdrop-blur-[2px] transition-opacity duration-200"
    >
      <div className="rgb-frame rgb-frame-team max-w-3xl rounded-3xl shadow-2xl">
        <div className="flex flex-col items-center overflow-hidden rounded-[22.5px] bg-obsidian/95 p-3 sm:p-4">
          <img
            src={preview.src}
            alt=""
            className="max-h-[72vh] max-w-[82vw] rounded-2xl object-contain"
          />
          {preview.alt && (
            <p className="mt-2.5 max-w-xl truncate px-2 text-center text-xs font-semibold text-slate-200">
              {preview.alt}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
