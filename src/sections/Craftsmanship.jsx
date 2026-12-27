import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import RingAnchor from '../components/RingAnchor.jsx'

const CAPTIONS = [
  {
    title: 'The cut',
    text: 'Each facet is angled to send the light that enters straight back to the eye. Proportion, not size, is what makes a diamond bright.',
    place: 'md:bottom-auto md:left-10 md:top-1/2 md:-translate-y-1/2 md:text-left',
  },
  {
    title: 'The setting',
    text: 'Fine claws lift the stone clear of the band, so light reaches it from every side and the metal all but disappears.',
    place: 'md:bottom-auto md:right-10 md:top-1/2 md:-translate-y-1/2 md:text-right',
  },
  {
    title: 'The finish',
    text: 'The last polish is done by eye under magnification, until every surface is clean enough to mirror the next.',
    place: 'md:bottom-16 md:left-1/2 md:-translate-x-1/2 md:text-center',
  },
]

// 3. Craftsmanship: the section is tall and its content sticks to the screen
// while the camera zooms into the diamond and three captions take turns.
export default function Craftsmanship() {
  const ref = useRef(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      trigger: ref.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => setActive(Math.min(CAPTIONS.length - 1, Math.floor(self.progress * CAPTIONS.length))),
    })
    return () => trigger.kill()
  }, [])

  return (
    <section id="craftsmanship" ref={ref} className="relative h-[400svh]" aria-label="Craftsmanship">
      <div className="sticky top-0 flex h-svh flex-col items-center overflow-hidden px-6 pt-24">
        <p className="eyebrow">Craftsmanship</p>
        <h2 className="mt-3 text-center text-3xl sm:text-4xl">Look closer</h2>

        <RingAnchor name="craft" className="absolute left-1/2 top-[42%] size-[min(40svh,64vw)] -translate-x-1/2 -translate-y-1/2 md:top-1/2" />

        {CAPTIONS.map((caption, index) => (
          <div
            key={caption.title}
            aria-hidden={active !== index}
            className={`absolute inset-x-6 bottom-20 mx-auto max-w-sm text-center transition-all duration-700 md:inset-x-auto md:mx-0 md:max-w-xs ${caption.place} ${
              active === index ? 'opacity-100 blur-0' : 'pointer-events-none opacity-0 blur-sm'
            }`}
          >
            <p className="font-serif text-lg text-gold">0{index + 1}</p>
            <h3 className="mt-1 text-4xl md:text-5xl">{caption.title}</h3>
            <p className="mt-4 leading-snug text-fg/75">{caption.text}</p>
          </div>
        ))}

        <ol className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-3" aria-hidden="true">
          {CAPTIONS.map((caption, index) => (
            <li
              key={caption.title}
              className={`h-px w-10 transition-colors duration-500 ${active === index ? 'bg-gold' : 'bg-fg/20'}`}
            />
          ))}
        </ol>
      </div>
    </section>
  )
}
