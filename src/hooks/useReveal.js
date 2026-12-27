import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from './useReducedMotion.js'

gsap.registerPlugin(ScrollTrigger)

// Fades up every [data-reveal] element inside `ref` when it scrolls into view.
export function useReveal(ref, { start = 'top 72%', stagger = 0.12 } = {}) {
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced || !ref.current) return
    const ctx = gsap.context(() => {
      gsap.from('[data-reveal]', {
        opacity: 0,
        y: 28,
        duration: 1,
        ease: 'power3.out',
        stagger,
        scrollTrigger: { trigger: ref.current, start, once: true },
      })
    }, ref)
    return () => ctx.revert()
  }, [ref, reduced, start, stagger])
}
