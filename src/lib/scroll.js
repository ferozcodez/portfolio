import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

let lenis = null
const NAV = 64

// Smooth scrolling makes the camera flights feel continuous. Skipped when the visitor asks for reduced motion.
export function startSmoothScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  lenis = new Lenis({ autoRaf: true, lerp: 0.085, anchors: { offset: -NAV } })
  return () => { lenis?.destroy(); lenis = null }
}

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: -NAV })
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - NAV })
}
