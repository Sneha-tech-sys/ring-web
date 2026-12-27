import { flushSync } from 'react-dom'
import { store } from './store.js'

export const THEME_KEY = 'theme:v1'
const META_COLORS = { dark: '#05060A', light: '#EDEAE2' }

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLORS[theme])
}

function setTheme(theme) {
  applyTheme(theme)
  store.set({ theme })
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // The theme still applies for this visit.
  }
}

// Switches theme. Where the browser supports view transitions, the new theme
// spreads out in a circle from the point that was clicked.
export function toggleTheme(event) {
  const next = store.get().theme === 'dark' ? 'light' : 'dark'
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduced) {
    setTheme(next)
    return
  }
  const x = event?.clientX ?? window.innerWidth / 2
  const y = event?.clientY ?? 0
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  const transition = document.startViewTransition(() => flushSync(() => setTheme(next)))
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
    .catch(() => {})
}
