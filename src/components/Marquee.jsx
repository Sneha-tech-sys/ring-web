// Slow, endless band of words between sections. The list is rendered twice so
// the loop has no visible seam; the second copy is hidden from screen readers.
export default function Marquee({ words, reverse = false }) {
  const row = (hidden) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {words.map((word) => (
        <li key={word} className="flex items-center font-serif text-3xl italic text-fg/25 sm:text-5xl">
          <span className="px-6 sm:px-10">{word}</span>
          <span className="text-base text-gold not-italic">✦</span>
        </li>
      ))}
    </ul>
  )
  return (
    <div className="relative z-10 overflow-hidden border-y border-ink-line/70 py-5 sm:py-7">
      <div className={`marquee-track ${reverse ? 'reverse' : ''}`}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
