import { RING_BY_ID, photoSrc } from '../data/rings.js'
import { useStore } from '../lib/store.js'

// Marks where the 3D ring should sit in a section. The canvas reads this
// element's position every frame. Without WebGL it shows the ring's photo.
export default function RingAnchor({ name, className = '' }) {
  const webgl = useStore((s) => s.webgl)
  const theme = useStore((s) => s.theme)
  const ring = RING_BY_ID[useStore((s) => s.ringId)]
  return (
    <div data-ring-anchor={name} className={`pointer-events-none ${className}`} aria-hidden={webgl ? 'true' : undefined}>
      {!webgl && ring.photos[0] && (
        <img
          src={photoSrc(ring.photos[0], theme)}
          alt={`${ring.name} engagement ring`}
          loading="lazy"
          decoding="async"
          className="mx-auto h-full w-auto max-w-full rounded-2xl object-contain"
        />
      )}
    </div>
  )
}
