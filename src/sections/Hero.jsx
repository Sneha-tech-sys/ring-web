import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import RingAnchor from '../components/RingAnchor.jsx'
import { METALS, RINGS, SHAPES } from '../data/rings.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { formatPrice } from '../lib/format.js'
import { scrollToId } from '../lib/scroll.js'
import { useStore } from '../lib/store.js'

// Facts shown beside the ring, taken straight from the catalogue.
const FROM_PRICE = Math.min(...RINGS.map((ring) => ring.price))
const CHIPS = [
  { value: String(RINGS.length), label: 'signature designs', place: 'left-[4%] top-[18%] xl:left-[10%]' },
  { value: String(Object.keys(SHAPES).length), label: 'stone shapes', place: 'left-[8%] bottom-[14%] xl:left-[15%]', late: true },
  { value: String(Object.keys(METALS).length), label: 'precious metals', place: 'right-[4%] top-[22%] xl:right-[10%]', late: true },
  { value: formatPrice(FROM_PRICE), label: 'starting from', place: 'right-[7%] bottom-[10%] xl:right-[14%]' },
]

// Each word sits in a clipped box and slides up into place.
function Words({ text, className = '' }) {
  return text.split(' ').map((word, index) => (
    <span key={index} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
      <span data-word className={`inline-block ${className}`}>
        {word}
        {'\u00A0'}
      </span>
    </span>
  ))
}

// 1. Hero: the ring is centred, rotating and sparkling on a clean background.
export default function Hero() {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const loaded = useStore((s) => s.loaded)

  // The intro waits for the loading screen to lift, then plays once.
  useEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.set('[data-word]', { yPercent: 115 })
      gsap.set('[data-reveal]', { opacity: 0, y: 24 })
      if (!loaded) return
      gsap
        .timeline({ delay: 0.15 })
        .to('[data-word]', { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.09 })
        .to('[data-reveal]', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }, '-=0.7')
    }, ref)
    return () => ctx.revert()
  }, [reduced, loaded])

  return (
    <section
      id="hero"
      ref={ref}
      className="relative flex min-h-svh flex-col items-center justify-between px-6 pb-10 pt-28 text-center"
    >
      <div>
        <p data-reveal className="eyebrow">
          Engagement rings · Made to order
        </p>
        <h1 className="mt-5 text-[2.6rem] leading-none sm:text-6xl md:text-7xl lg:text-[5.2rem]" aria-label="A promise, cut in light">
          <span aria-hidden="true">
            <Words text="A promise," />
            <Words text="cut in light" className="text-foil italic" />
          </span>
        </h1>
      </div>

      <div className="relative my-4 w-full max-w-6xl">
        <RingAnchor name="hero" className="mx-auto h-[42svh] w-full max-w-xl md:h-[46svh]" />
        {/* Glass chips floating either side of the ring (larger screens). */}
        {CHIPS.map((chip) => (
          <div key={chip.label} data-reveal className={`absolute hidden lg:block ${chip.place}`}>
            <div className={`glass float rounded-2xl px-5 py-3.5 text-left ${chip.late ? 'float-late' : ''}`}>
              <p className="text-foil inline-block font-serif text-2xl">{chip.value}</p>
              <p className="mt-0.5 text-[0.62rem] tracking-[0.24em] text-fg/60 uppercase">{chip.label}</p>
            </div>
          </div>
        ))}
        <p data-reveal className="mt-1 hidden text-[0.6rem] tracking-[0.34em] text-fg/40 uppercase pointer-fine:block">
          Move your cursor to turn the ring
        </p>
      </div>

      <div className="flex flex-col items-center">
        <p data-reveal className="max-w-md text-base leading-snug text-fg/75">
          Diamond rings drawn, set and finished one at a time, for the one question that matters.
        </p>
        <div data-reveal className="mt-7 flex flex-wrap justify-center gap-4">
          <button type="button" className="btn btn-primary" onClick={() => scrollToId('collections')}>
            Explore the collection
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => scrollToId('enquiry')}>
            Book a consultation
          </button>
        </div>
        <div data-reveal className="mt-8 flex flex-col items-center gap-2 text-fg/50" aria-hidden="true">
          <span className="text-[0.6rem] tracking-[0.4em] uppercase">Scroll</span>
          <span className="h-8 w-px bg-gradient-to-b from-gold to-transparent" />
        </div>
      </div>
    </section>
  )
}
