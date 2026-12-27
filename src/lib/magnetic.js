import { gsap } from 'gsap'

const SELECTOR = '.btn-primary, [data-magnetic]'

// Primary buttons lean toward the pointer and spring back when it leaves.
// Mouse only, and skipped when the visitor prefers reduced motion.
export function initMagnetic(reduced) {
  if (reduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {}
  let current = null

  const release = () => {
    if (!current) return
    gsap.to(current, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)', overwrite: true })
    current = null
  }
  const onMove = (event) => {
    const el = event.target instanceof Element ? event.target.closest(SELECTOR) : null
    if (el !== current) release()
    if (!el || el.disabled) return
    current = el
    const rect = el.getBoundingClientRect()
    const dx = event.clientX - (rect.left + rect.width / 2)
    const dy = event.clientY - (rect.top + rect.height / 2)
    gsap.to(el, { x: dx * 0.22, y: dy * 0.32, duration: 0.35, ease: 'power3.out', overwrite: true })
  }

  document.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerleave', release)
  return () => {
    release()
    document.removeEventListener('pointermove', onMove)
    document.removeEventListener('pointerleave', release)
  }
}
