import { useRef } from 'react'
import RingAnchor from '../components/RingAnchor.jsx'
import { useReveal } from '../hooks/useReveal.js'

const FACTS = [
  ['One', 'ring made at a time'],
  ['By hand', 'drawn, set and polished'],
  ['Yours', 'sized and finished to order'],
]

// 2. About: the ring glides to the left and tilts; the text fades in on the right.
export default function About() {
  const ref = useRef(null)
  useReveal(ref, { start: 'top 55%' })

  return (
    <section id="about" ref={ref} className="relative flex min-h-svh items-center px-6 py-24 md:px-10">
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 md:grid-cols-2 md:gap-16">
        <RingAnchor name="about" className="h-[38svh] w-full md:h-[62svh]" />

        <div className="max-w-xl">
          <p data-reveal className="eyebrow">
            Our house
          </p>
          <h2 data-reveal className="mt-5 text-4xl leading-none sm:text-5xl lg:text-6xl">
            Made slowly, for a moment that happens once
          </h2>
          <p data-reveal className="mt-7 text-lg leading-snug text-fg/75">
            Every ring begins as a conversation and a pencil sketch. We choose each stone for the way it
            handles light, then build the setting around it, never the other way round.
          </p>
          <p data-reveal className="mt-5 leading-snug text-fg/60">
            The result is a ring with nothing unnecessary in it: a clear stone, a quiet band, and the
            proportions that let both speak.
          </p>
          <div data-reveal className="hairline mt-10" />
          <dl data-reveal className="mt-8 grid grid-cols-3 gap-4">
            {FACTS.map(([value, label]) => (
              <div key={value}>
                <dt className="text-foil inline-block font-serif text-2xl sm:text-3xl">{value}</dt>
                <dd className="mt-1 text-xs leading-snug text-fg/55 sm:text-sm">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
