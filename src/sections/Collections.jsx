import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ArrowIcon } from '../components/icons.jsx'
import RingAnchor from '../components/RingAnchor.jsx'
import { CATEGORIES, FEATURED, METALS, RING_BY_ID, SHAPES, STONES, photoSrc } from '../data/rings.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { useReveal } from '../hooks/useReveal.js'
import { formatPrice } from '../lib/format.js'
import { ringInput } from '../lib/ringInput.js'
import { scrollToId } from '../lib/scroll.js'
import { selectRing, store, useStore } from '../lib/store.js'

// 4. Collections: the ring returns to the centre. Arrows and thumbnails swap
// rings with a spin; metal and stone shape update the 3D ring live.
export default function Collections() {
  const ref = useRef(null)
  useReveal(ref, { start: 'top 60%' })

  const ringId = useStore((s) => s.ringId)
  const metal = useStore((s) => s.metal)
  const shape = useStore((s) => s.shape)
  const stone = useStore((s) => s.stone)
  const theme = useStore((s) => s.theme)
  const webgl = useStore((s) => s.webgl)
  const reduced = useReducedMotion()
  const ring = RING_BY_ID[ringId]

  // The price counts to its new value whenever the ring changes.
  const priceRef = useRef(null)
  const shownPrice = useRef(ring.price)
  useEffect(() => {
    const el = priceRef.current
    if (!el) return
    if (reduced) {
      shownPrice.current = ring.price
      el.textContent = formatPrice(ring.price)
      return
    }
    const counter = { value: shownPrice.current }
    const tween = gsap.to(counter, {
      value: ring.price,
      duration: 0.9,
      ease: 'power2.out',
      onUpdate: () => {
        shownPrice.current = counter.value
        el.textContent = formatPrice(Math.round(counter.value / 1000) * 1000)
      },
      onComplete: () => {
        el.textContent = formatPrice(ring.price)
      },
    })
    return () => tween.kill()
  }, [ring.price, reduced])

  // Drag across the stage to turn the ring (horizontal on touch, so the page
  // can still be scrolled vertically).
  const drag = useRef(null)
  const onPointerDown = (event) => {
    if (!webgl || event.target.closest('button')) return
    drag.current = { x: event.clientX, y: event.clientY, touch: event.pointerType === 'touch' }
    ringInput.active = true
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event) => {
    if (!drag.current) return
    ringInput.yaw += (event.clientX - drag.current.x) * 0.012
    if (!drag.current.touch) {
      ringInput.pitch = Math.max(-0.7, Math.min(0.7, ringInput.pitch + (event.clientY - drag.current.y) * 0.006))
    }
    drag.current.x = event.clientX
    drag.current.y = event.clientY
  }
  const onPointerUp = () => {
    drag.current = null
    ringInput.active = false
  }

  // Arrows cycle the featured rings; a ring opened from the shop joins the list.
  const list = FEATURED.some((item) => item.id === ringId) ? FEATURED : [ring, ...FEATURED]
  const index = list.findIndex((item) => item.id === ringId)
  const step = (delta) => selectRing(list[(index + delta + list.length) % list.length].id)

  const onKeyDown = (event) => {
    if (event.target.closest('input, select, textarea')) return
    if (event.key === 'ArrowLeft') step(-1)
    if (event.key === 'ArrowRight') step(1)
  }

  const enquire = () => {
    store.set({ enquiryRingId: ringId })
    scrollToId('enquiry')
  }

  return (
    <section
      id="collections"
      ref={ref}
      onKeyDown={onKeyDown}
      className="relative flex min-h-svh flex-col px-6 pb-16 pt-24 md:px-10"
    >
      <header className="relative text-center">
        <p data-reveal className="eyebrow">
          Collections
        </p>
        <h2 data-reveal className="mt-4 text-4xl sm:text-5xl">
          Find the one
        </h2>
      </header>

      <div className="mx-auto mt-6 grid w-full max-w-7xl flex-1 items-center gap-8 lg:grid-cols-[1fr_minmax(0,1.25fr)_1fr]">
        {/* Ring details */}
        <div data-reveal className="order-2 text-center lg:order-1 lg:text-left" aria-live="polite">
          <div key={ring.id} className="rise">
            <p className="eyebrow">{CATEGORIES[ring.category]}</p>
            <h3 className="mt-3 text-5xl lg:text-6xl">{ring.name}</h3>
            <p className="mx-auto mt-4 max-w-sm leading-snug text-fg/70 lg:mx-0">{ring.description}</p>
          </div>
          <p ref={priceRef} className="text-foil mt-5 inline-block font-serif text-3xl tabular-nums">
            {formatPrice(ring.price)}
          </p>
          <p className="mt-1 text-xs text-fg/50">
            {METALS[metal].label} · {SHAPES[shape]} · {STONES[stone].label}
          </p>
          <button type="button" className="btn btn-primary mt-7" onClick={enquire}>
            Enquire about this ring
          </button>
        </div>

        {/* 3D stage */}
        <div
          className={`relative order-1 touch-pan-y select-none lg:order-2 ${webgl ? 'cursor-grab active:cursor-grabbing' : ''}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <RingAnchor name="collections" className="h-[38svh] w-full md:h-[50svh]" />
          <button
            type="button"
            aria-label="Previous ring"
            onClick={() => step(-1)}
            className="absolute left-0 top-1/2 grid size-12 -translate-y-1/2 place-items-center glass rounded-full text-fg transition hover:-translate-x-1 hover:border-gold hover:text-gold"
          >
            <ArrowIcon direction="left" />
          </button>
          <button
            type="button"
            aria-label="Next ring"
            onClick={() => step(1)}
            className="absolute right-0 top-1/2 grid size-12 -translate-y-1/2 place-items-center glass rounded-full text-fg transition hover:translate-x-1 hover:border-gold hover:text-gold"
          >
            <ArrowIcon direction="right" />
          </button>
          <p className="mt-2 text-center text-xs tracking-[0.3em] text-fg/45 tabular-nums">
            {String(index + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}
            {webgl && <span className="ml-4 tracking-[0.2em] uppercase">· Drag to rotate</span>}
          </p>
        </div>

        {/* Options */}
        <div data-reveal className="order-3 space-y-7">
          <fieldset>
            <legend className="eyebrow mx-auto lg:mx-0">Metal</legend>
            <div className="mt-4 flex flex-wrap justify-center gap-3 lg:justify-start">
              {ring.metals.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={metal === key}
                  onClick={() => store.set({ metal: key })}
                  className={`flex items-center gap-2.5 rounded-full border py-1.5 pl-1.5 pr-4 text-xs tracking-wide transition ${
                    metal === key ? 'border-gold text-fg' : 'border-ink-line text-fg/60 hover:border-gold/50 hover:text-fg'
                  }`}
                >
                  <span
                    className="size-6 rounded-full ring-1 ring-fg/20"
                    style={{ background: `linear-gradient(135deg, #fff, ${METALS[key].swatch} 45%, #2a2622 140%)` }}
                  />
                  {METALS[key].label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="eyebrow mx-auto lg:mx-0">Stone shape</legend>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5 lg:justify-start">
              {ring.shapes.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={shape === key}
                  onClick={() => store.set({ shape: key })}
                  className={`rounded-full border px-4 py-2 text-xs tracking-wide transition ${
                    shape === key
                      ? 'border-cherry-bright bg-cherry/40 text-fg'
                      : 'border-ink-line text-fg/60 hover:border-gold/50 hover:text-fg'
                  }`}
                >
                  {SHAPES[key]}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="eyebrow mx-auto lg:mx-0">Stone colour</legend>
            <div className="mt-4 flex flex-wrap justify-center gap-3 lg:justify-start">
              {Object.entries(STONES).map(([key, option]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={stone === key}
                  aria-label={option.label}
                  title={option.label}
                  onClick={() => store.set({ stone: key })}
                  className={`grid size-10 place-items-center rounded-full border transition hover:scale-110 ${
                    stone === key ? 'border-gold' : 'border-ink-line hover:border-gold/50'
                  }`}
                >
                  <span
                    className="size-6 rotate-45 rounded-[5px] ring-1 ring-fg/20"
                    style={{ background: `linear-gradient(135deg, #fff, ${option.swatch} 55%, #fff 130%)` }}
                  />
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      {/* Thumbnails */}
      <ul data-reveal className="mx-auto mt-10 flex max-w-full gap-3 overflow-x-auto px-1 pb-2">
        {list.map((item) => (
          <li key={item.id} className="shrink-0">
            <button
              type="button"
              onClick={() => selectRing(item.id)}
              aria-label={`Show ${item.name}`}
              aria-current={item.id === ringId}
              className={`group block w-20 overflow-hidden rounded-lg border transition sm:w-24 ${
                item.id === ringId ? 'border-gold' : 'border-ink-line opacity-60 hover:opacity-100'
              }`}
            >
              <img
                src={photoSrc(item.photos[0], theme)}
                alt=""
                width="160"
                height="200"
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <span className="block bg-ink-soft py-1.5 text-[0.62rem] tracking-[0.18em] uppercase">{item.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
