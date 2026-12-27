import { useEffect, useState } from 'react'
import { BRAND } from '../config/brand.js'
import { lockScroll, scrollToId } from '../lib/scroll.js'
import { store, useStore } from '../lib/store.js'
import { setSound } from '../lib/sound.js'
import { toggleTheme } from '../lib/theme.js'
import { CloseIcon, HeartIcon, MenuIcon, MoonIcon, SoundIcon, SunIcon } from './icons.jsx'

const LINKS = [
  ['about', 'About'],
  ['craftsmanship', 'Craftsmanship'],
  ['collections', 'Collections'],
  ['shop', 'Shop'],
  ['enquiry', 'Enquire'],
]

export default function Navbar() {
  const wishCount = useStore((s) => s.wishlist.length)
  const theme = useStore((s) => s.theme)
  const sound = useStore((s) => s.sound)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
      // The active section is the last one whose top has passed the middle
      // of the screen. Looked up each time because some sections load late.
      const middle = window.innerHeight / 2
      let current = ''
      for (const [id] of LINKS) {
        const section = document.getElementById(id)
        if (section && section.getBoundingClientRect().top <= middle) current = id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onKey = (event) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const go = (id) => (event) => {
    event.preventDefault()
    setOpen(false)
    // Wait a tick so the menu's scroll lock is released first.
    setTimeout(() => scrollToId(id), 0)
  }

  const openWishlist = (event) => {
    store.set({ wishOnly: true })
    go('shop')(event)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled || open ? 'border-b border-fg/10 bg-ink/55 backdrop-blur-xl backdrop-saturate-150' : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 md:px-10" aria-label="Main">
        <a href="#hero" onClick={go('hero')} className="font-serif text-xl tracking-[0.28em] uppercase">
          {BRAND.name}
        </a>

        <ul className="hidden items-center gap-3.5 md:flex lg:gap-9">
          {LINKS.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={go(id)}
                aria-current={active === id ? 'true' : undefined}
                className={`relative py-2 text-[0.65rem] font-normal tracking-[0.2em] uppercase lg:text-[0.7rem] lg:tracking-[0.26em] transition-colors duration-300 hover:text-gold after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-center after:bg-gold after:transition-transform after:duration-500 ${
                  active === id ? 'text-gold after:scale-x-100' : 'text-fg/80 after:scale-x-0'
                }`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <button
            type="button"
            onClick={() => setSound(!sound)}
            aria-pressed={sound}
            aria-label={sound ? 'Turn sound off' : 'Turn sound on'}
            className={`grid size-11 place-items-center rounded-full transition-colors hover:text-gold ${sound ? 'text-fg/85' : 'text-fg/45'}`}
          >
            <SoundIcon on={sound} />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="group grid size-11 place-items-center rounded-full text-fg/85 transition-colors hover:text-gold"
          >
            <span key={theme} className="rise block transition-transform duration-500 group-hover:rotate-45">
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </span>
          </button>
          <a
            href="#shop"
            onClick={openWishlist}
            aria-label={`Wishlist, ${wishCount} ${wishCount === 1 ? 'ring' : 'rings'}`}
            className="relative grid size-11 place-items-center rounded-full text-fg/85 transition-colors hover:text-gold"
          >
            <HeartIcon filled={wishCount > 0} className={wishCount > 0 ? 'text-cherry-bright' : ''} />
            {wishCount > 0 && (
              <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-gold text-[0.6rem] font-medium text-ink">
                {wishCount}
              </span>
            )}
          </a>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        hidden={!open}
        className="h-[calc(100svh-4.5rem)] border-t border-ink-line bg-ink/95 px-6 py-10 md:hidden"
      >
        <ul className="flex flex-col gap-7">
          {LINKS.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={go(id)}
                aria-current={active === id ? 'true' : undefined}
                className={`font-serif text-4xl transition-colors ${active === id ? 'text-gold' : ''}`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
