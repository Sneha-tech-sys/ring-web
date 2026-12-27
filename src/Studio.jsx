import { useEffect } from 'react'
import { RING_BY_ID } from './data/rings.js'
import { setBasePose } from './lib/stages.js'
import { store } from './lib/store.js'
import { applyTheme } from './lib/theme.js'
import Experience from './three/Experience.jsx'

// Development-only photo studio. scripts/render-photos.mjs opens /?studio,
// calls window.__studio() for each ring and saves a screenshot, so the shop
// photos always match the 3D rings.
const VIEWS = {
  // Three-quarter view of the whole ring.
  1: { fit: 0.6, rx: 0.42, ry: -0.62, rz: 0.1, spin: 0, follow: 0, focus: 0 },
  // Close-up on the stone.
  2: { fit: 1.75, rx: 0.95, ry: 0.55, rz: 0, spin: 0, follow: 0, focus: 1 },
}

export default function Studio() {
  useEffect(() => {
    setBasePose(VIEWS[1])
    window.__studio = ({ ring, view = 1, theme = 'dark' }) => {
      const item = RING_BY_ID[ring]
      if (!item) return false
      setBasePose(VIEWS[view] ?? VIEWS[1])
      applyTheme(theme)
      store.set({ ringId: item.id, metal: item.metal, shape: item.shape, theme })
      return true
    }
  }, [])

  return (
    <>
      <Experience reduced mobile={false} />
      <div data-ring-anchor="hero" className="fixed inset-0" />
    </>
  )
}
