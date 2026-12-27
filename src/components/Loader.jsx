import { useEffect, useState } from 'react'
import { BRAND } from '../config/brand.js'
import { lockScroll } from '../lib/scroll.js'
import { store, useStore } from '../lib/store.js'

const MIN_TIME = 700
const MAX_TIME = 15000

// Full-screen loading screen shown until the 3D scene has drawn its first
// frame (or straight away when WebGL is unavailable).
export default function Loader() {
  const webgl = useStore((s) => s.webgl)
  const sceneReady = useStore((s) => s.sceneReady)
  const progress = useStore((s) => s.progress)
  const [minElapsed, setMinElapsed] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const [gone, setGone] = useState(false)

  const done = minElapsed && (!webgl || sceneReady || timedOut)

  useEffect(() => {
    const min = setTimeout(() => setMinElapsed(true), MIN_TIME)
    const max = setTimeout(() => setTimedOut(true), MAX_TIME)
    return () => {
      clearTimeout(min)
      clearTimeout(max)
    }
  }, [])

  useEffect(() => {
    lockScroll(!done)
    if (!done) return
    store.set({ loaded: true })
    const timer = setTimeout(() => setGone(true), 900)
    return () => clearTimeout(timer)
  }, [done])

  if (gone) return null
  const shown = done ? 100 : Math.min(96, Math.round(webgl ? progress : 100))

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center bg-ink transition-opacity duration-700 ${
        done ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <p className="text-foil font-serif text-3xl tracking-[0.3em] uppercase">{BRAND.name}</p>
      <div className="mt-8 h-px w-48 overflow-hidden bg-fg/10">
        <div
          className="h-full origin-left bg-gradient-to-r from-cherry to-gold transition-transform duration-500"
          style={{ transform: `scaleX(${shown / 100})` }}
        />
      </div>
      <p className="eyebrow mt-5 tabular-nums">
        <span className="sr-only">Loading </span>
        {shown}%
      </p>
    </div>
  )
}
