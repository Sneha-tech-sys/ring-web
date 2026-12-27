import { useEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Thin gold line across the top that fills as the page is read.
export default function ScrollProgress() {
  const bar = useRef(null)
  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`
      },
    })
    return () => trigger.kill()
  }, [])
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-0.5" aria-hidden="true">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-gradient-to-r from-gold-soft via-glow to-gold" />
    </div>
  )
}
