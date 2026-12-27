import { BRAND } from '../config/brand.js'

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-gold/15 bg-ink-soft px-6 py-12 md:px-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
        <div>
          <p className="font-serif text-2xl tracking-[0.28em] uppercase">{BRAND.name}</p>
          <p className="mt-2 text-sm text-mist">{BRAND.tagline}</p>
        </div>
        <div className="text-sm text-mist">
          <a href={`mailto:${BRAND.email}`} className="transition-colors hover:text-gold">
            {BRAND.email}
          </a>
          <p className="mt-2 text-xs text-mist/70">
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
