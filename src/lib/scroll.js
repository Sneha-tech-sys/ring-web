import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { createStageTriggers } from './stages.js'
import { store } from './store.js'

gsap.registerPlugin(ScrollTrigger)

let lenis = null
let locked = false

// Smooth scrolling (Lenis) driving GSAP ScrollTrigger. With reduced motion
// the page keeps native scrolling and ScrollTrigger just reads the position.
export function initScroll(reduced) {
  let onTick = null
  if (!reduced) {
    // Wheel and trackpad scrolling is eased; touch keeps the native momentum
    // of the phone or tablet, which is already smooth.
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    onTick = (time) => lenis?.raf(time * 1000)
    gsap.ticker.add(onTick)
    gsap.ticker.lagSmoothing(0)
    if (locked) lenis.stop()
  }
  const killStages = createStageTriggers()

  // While the Shop grid fills the screen the ring is parked out of view, so
  // the 3D canvas is paused and all the frame time goes to scrolling.
  const idle = ScrollTrigger.create({
    trigger: '#shop',
    start: 'top -30%',
    end: 'bottom 98%',
    onToggle: (self) => store.set({ canvasIdle: self.isActive }),
  })

  // Lazy sections and filters change the page height: keep triggers in sync.
  let frame = 0
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => ScrollTrigger.refresh())
  })
  observer.observe(document.body)

  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    killStages()
    idle.kill()
    store.set({ canvasIdle: false })
    if (onTick) gsap.ticker.remove(onTick)
    lenis?.destroy()
    lenis = null
  }
}

export function lockScroll(value) {
  locked = value
  document.documentElement.classList.toggle('is-locked', value)
  if (value) lenis?.stop()
  else lenis?.start()
}

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.4 })
  else el.scrollIntoView({ behavior: 'auto', block: 'start' })
}

// Development only: this module holds live state shared across the page, so
// when it is edited the page reloads instead of hot-swapping half of it.
if (import.meta.hot) import.meta.hot.accept(() => window.location.reload())
