import { Suspense, lazy, useEffect } from 'react'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import Footer from './components/Footer.jsx'
import Loader from './components/Loader.jsx'
import Marquee from './components/Marquee.jsx'
import Navbar from './components/Navbar.jsx'
import ScrollProgress from './components/ScrollProgress.jsx'
import { useIsMobile } from './hooks/useIsMobile.js'
import { useReducedMotion } from './hooks/useReducedMotion.js'
import { initMagnetic } from './lib/magnetic.js'
import { initScroll } from './lib/scroll.js'
import { initSound } from './lib/sound.js'
import { store, useStore } from './lib/store.js'
import About from './sections/About.jsx'
import Collections from './sections/Collections.jsx'
import Craftsmanship from './sections/Craftsmanship.jsx'
import Hero from './sections/Hero.jsx'

// Heavy or below-the-fold code is split out and fetched after first paint.
const Experience = lazy(() => import('./three/Experience.jsx'))
const Shop = lazy(() => import('./sections/Shop.jsx'))
const Enquiry = lazy(() => import('./sections/Enquiry.jsx'))

const disableWebGL = () => store.set({ webgl: false })

export default function App() {
  const reduced = useReducedMotion()
  const mobile = useIsMobile()
  const webgl = useStore((s) => s.webgl)

  useEffect(() => initScroll(reduced), [reduced])
  useEffect(() => initMagnetic(reduced), [reduced])
  useEffect(() => initSound(), [])

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-cherry focus:text-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      {webgl ? (
        <ErrorBoundary onError={disableWebGL} fallback={null}>
          <Suspense fallback={null}>
            <Experience reduced={reduced} mobile={mobile} />
          </Suspense>
        </ErrorBoundary>
      ) : null}

      <div className="grain pointer-events-none fixed inset-0 z-[1]" aria-hidden="true" />
      <Loader />
      <ScrollProgress />
      <Navbar />

      <main id="main" className="relative z-10">
        <Hero />
        <About />
        <Craftsmanship />
        <Collections />
        <Marquee words={['Round', 'Oval', 'Cushion', 'Princess', 'Emerald', 'Pear']} />
        {/* Section shells render immediately so scroll triggers can find them. */}
        <section id="shop" className="relative min-h-svh scroll-mt-0">
          <Suspense fallback={null}>
            <Shop />
          </Suspense>
        </section>
        <Marquee reverse words={['Platinum', 'Yellow gold', 'Rose gold', 'White gold', 'Made to order']} />
        <section id="enquiry" className="relative min-h-svh">
          <Suspense fallback={null}>
            <Enquiry />
          </Suspense>
        </section>
      </main>

      <Footer />
    </>
  )
}
