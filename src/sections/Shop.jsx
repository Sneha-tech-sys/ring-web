import { useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { HeartIcon } from '../components/icons.jsx'
import RingAnchor from '../components/RingAnchor.jsx'
import { CATEGORIES, METALS, RINGS, SHAPES, SIZES, photoSrc } from '../data/rings.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { formatPrice } from '../lib/format.js'
import { scrollToId } from '../lib/scroll.js'
import { selectRing, store, toggleWishlist, useStore } from '../lib/store.js'

const PRICES = RINGS.map((ring) => ring.price)
const PRICE_MIN = Math.floor(Math.min(...PRICES) / 10000) * 10000
const PRICE_MAX = Math.ceil(Math.max(...PRICES) / 10000) * 10000

const SORTS = {
  featured: ['Featured', (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))],
  newest: ['Newest', (a, b) => b.added.localeCompare(a.added)],
  'price-asc': ['Price: low to high', (a, b) => a.price - b.price],
  'price-desc': ['Price: high to low', (a, b) => b.price - a.price],
  name: ['Name: A to Z', (a, b) => a.name.localeCompare(b.name)],
}

const EMPTY = { category: '', metal: '', shape: '', size: '', maxPrice: PRICE_MAX }

function Select({ label, value, onChange, options, allLabel }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.62rem] tracking-[0.26em] text-fg/50 uppercase">{label}</span>
      <select className="field py-2.5 text-sm" value={value} onChange={(event) => onChange(event.target.value)}>
        {allLabel && <option value="">{allLabel}</option>}
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}

function ProductCard({ ring, wished, theme }) {
  // The card leans toward the pointer; a soft highlight follows it.
  const onPointerMove = (event) => {
    if (event.pointerType !== 'mouse') return
    const el = event.currentTarget
    const rect = el.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    el.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`)
    el.style.setProperty('--rx', `${((0.5 - py) * 9).toFixed(2)}deg`)
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
  }
  const onPointerLeave = (event) => {
    event.currentTarget.style.setProperty('--rx', '0deg')
    event.currentTarget.style.setProperty('--ry', '0deg')
  }

  const view = () => {
    selectRing(ring.id)
    scrollToId('collections')
  }
  const enquire = () => {
    store.set({ enquiryRingId: ring.id })
    scrollToId('enquiry')
  }

  return (
    <li className="group relative" data-card>
      <article
        className="card tilt relative overflow-hidden rounded-2xl"
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-ink-soft">
          <img
            src={photoSrc(ring.photos[0], theme)}
            alt={`${ring.name}, ${SHAPES[ring.shape]} ${CATEGORIES[ring.category]} ring in ${METALS[ring.metal].label}`}
            width="800"
            height="1000"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105 group-hover:opacity-0"
          />
          {ring.photos[1] && (
            <img
              src={photoSrc(ring.photos[1], theme)}
              alt=""
              width="800"
              height="1000"
              loading="lazy"
              decoding="async"
              className="absolute inset-0 size-full scale-105 object-cover opacity-0 transition duration-700 group-hover:scale-100 group-hover:opacity-100"
            />
          )}
          {ring.added >= '2026-11-01' && (
            <span className="absolute left-3 top-3 rounded-full bg-cherry px-3 py-1 text-[0.58rem] text-white tracking-[0.24em] uppercase">
              New
            </span>
          )}
          <div className="absolute inset-x-3 bottom-3 flex translate-y-3 gap-2 opacity-0 transition duration-500 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100">
            <button type="button" onClick={view} className="btn btn-ghost flex-1 px-3 py-2.5 text-[0.6rem]">
              View in 3D
            </button>
            <button type="button" onClick={enquire} className="btn btn-primary flex-1 px-3 py-2.5 text-[0.6rem]">
              Enquire
            </button>
          </div>
        </div>

        <div className="flex items-start justify-between gap-3 p-4">
          <div>
            <h3 className="text-2xl leading-none">{ring.name}</h3>
            <p className="mt-1.5 text-xs text-fg/55">
              {CATEGORIES[ring.category]} · {SHAPES[ring.shape]} · {METALS[ring.metal].label}
            </p>
          </div>
          <p className="text-foil shrink-0 font-serif text-lg">{formatPrice(ring.price)}</p>
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(ring.id)}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${ring.name} from wishlist` : `Add ${ring.name} to wishlist`}
          className={`absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-ink/60 backdrop-blur transition hover:scale-110 active:scale-90 ${
            wished ? 'text-cherry-bright' : 'text-fg/80 hover:text-fg'
          }`}
        >
          <HeartIcon filled={wished} />
        </button>
      </article>
    </li>
  )
}

// 5. Shop: product grid with filters, sorting and a wishlist.
export default function Shop() {
  const ref = useRef(null)
  const wishlist = useStore((s) => s.wishlist)
  const wishOnly = useStore((s) => s.wishOnly)
  const theme = useStore((s) => s.theme)
  const reduced = useReducedMotion()
  const [filters, setFilters] = useState(EMPTY)
  const [sort, setSort] = useState('featured')
  const set = (key) => (value) => setFilters((current) => ({ ...current, [key]: value }))

  const results = useMemo(() => {
    const size = filters.size === '' ? null : Number(filters.size)
    return RINGS.filter(
      (ring) =>
        (!filters.category || ring.category === filters.category) &&
        (!filters.metal || ring.metals.includes(filters.metal)) &&
        (!filters.shape || ring.shapes.includes(filters.shape)) &&
        (size === null || ring.sizes.includes(size)) &&
        ring.price <= filters.maxPrice &&
        (!wishOnly || wishlist.includes(ring.id)),
    ).sort(SORTS[sort][1])
  }, [filters, sort, wishOnly, wishlist])

  // Cards rise in one after another whenever the result list changes.
  const resultKey = results.map((ring) => ring.id).join(',')
  useEffect(() => {
    if (reduced || !ref.current) return
    const cards = ref.current.querySelectorAll('[data-card]')
    if (!cards.length) return
    const tween = gsap.fromTo(
      cards,
      { opacity: 0, y: 26 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.05, clearProps: 'transform,opacity' },
    )
    return () => tween.kill()
  }, [resultKey, reduced])

  const filtered = wishOnly || Object.keys(EMPTY).some((key) => filters[key] !== EMPTY[key])
  const reset = () => {
    setFilters(EMPTY)
    store.set({ wishOnly: false })
  }

  return (
    <div ref={ref} className="relative mx-auto max-w-7xl px-6 pb-24 pt-28 md:px-10">
      <header className="relative text-center">
        {/* The ring rests here, above the title, and scrolls away with it. */}
        <RingAnchor name="shop" className="mx-auto mb-5 h-28 w-full md:h-36" />
        <p className="eyebrow">Shop</p>
        <h2 className="mt-4 text-4xl sm:text-5xl">Engagement rings</h2>
        <p className="mx-auto mt-4 max-w-lg text-fg/65">
          Every design can be made in your choice of metal, stone shape and size.
        </p>
      </header>

      <form
        className="panel mt-10 grid grid-cols-2 items-end gap-4 rounded-2xl p-5 md:grid-cols-3 lg:grid-cols-6"
        aria-label="Filter rings"
        onSubmit={(event) => event.preventDefault()}
      >
        <Select label="Category" value={filters.category} onChange={set('category')} allLabel="All categories" options={Object.entries(CATEGORIES)} />
        <Select
          label="Material"
          value={filters.metal}
          onChange={set('metal')}
          allLabel="All metals"
          options={Object.entries(METALS).map(([key, metal]) => [key, metal.label])}
        />
        <Select label="Stone shape" value={filters.shape} onChange={set('shape')} allLabel="All shapes" options={Object.entries(SHAPES)} />
        <Select label="Size" value={filters.size} onChange={set('size')} allLabel="All sizes" options={SIZES.map((size) => [String(size), String(size)])} />
        <label className="block">
          <span className="mb-1.5 flex justify-between text-[0.62rem] tracking-[0.26em] text-fg/50 uppercase">
            Max price <span className="tracking-normal text-gold">{formatPrice(filters.maxPrice)}</span>
          </span>
          <input
            type="range"
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={10000}
            value={filters.maxPrice}
            onChange={(event) => set('maxPrice')(Number(event.target.value))}
            className="h-10 w-full accent-cherry-bright"
          />
        </label>
        <Select label="Sort by" value={sort} onChange={setSort} options={Object.entries(SORTS).map(([key, [text]]) => [key, text])} />
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-fg/60">
        <p aria-live="polite">
          {results.length} {results.length === 1 ? 'ring' : 'rings'}
        </p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-pressed={wishOnly}
            onClick={() => store.set({ wishOnly: !wishOnly })}
            className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs tracking-wide transition ${
              wishOnly ? 'border-cherry-bright bg-cherry/40 text-fg' : 'border-ink-line hover:border-gold/50 hover:text-fg'
            }`}
          >
            <HeartIcon filled={wishOnly} width={15} height={15} />
            Wishlist ({wishlist.length})
          </button>
          {filtered && (
            <button type="button" onClick={reset} className="text-xs tracking-wide text-gold underline-offset-4 hover:underline">
              Clear filters
            </button>
          )}
        </div>
      </div>

      {results.length > 0 ? (
        <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((ring) => (
            <ProductCard key={ring.id} ring={ring} wished={wishlist.includes(ring.id)} theme={theme} />
          ))}
        </ul>
      ) : (
        <div className="panel mt-8 rounded-2xl px-6 py-16 text-center">
          <p className="font-serif text-3xl">{wishOnly && wishlist.length === 0 ? 'Your wishlist is empty' : 'No rings match those filters'}</p>
          <p className="mt-3 text-fg/60">
            {wishOnly && wishlist.length === 0 ? 'Tap the heart on any ring to save it here.' : 'Try widening the price or removing a filter.'}
          </p>
          <button type="button" onClick={reset} className="btn btn-ghost mt-7">
            Show all rings
          </button>
        </div>
      )}
    </div>
  )
}
