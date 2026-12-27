import { useSyncExternalStore } from 'react'
import { FEATURED, RING_BY_ID } from '../data/rings.js'
import { hasWebGL } from './webgl.js'

const THEME_KEY = 'theme:v1'

function initialTheme() {
  let theme = 'dark'
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark' || saved === 'light') theme = saved
  } catch {
    // Storage unavailable: keep the default.
  }
  // Set before first paint so the page never flashes the wrong theme.
  document.documentElement.dataset.theme = theme
  return theme
}

const WISHLIST_KEY = 'wishlist:v1'

// Stored data is untrusted: accept only an array of ids we know about.
function readWishlist() {
  try {
    const parsed = JSON.parse(localStorage.getItem(WISHLIST_KEY) ?? '[]')
    if (!Array.isArray(parsed)) return []
    return [...new Set(parsed.filter((id) => typeof id === 'string' && RING_BY_ID[id]))]
  } catch {
    return []
  }
}

function initialSound() {
  try {
    return localStorage.getItem('sound:v1') !== 'off'
  } catch {
    return true
  }
}

const first = FEATURED[0]

let state = {
  theme: initialTheme(),
  sound: initialSound(),
  webgl: hasWebGL(),
  loaded: false,
  // True while the ring is parked off-screen (Shop): the canvas stops drawing.
  canvasIdle: false,
  sceneReady: false,
  progress: 0,
  // Ring shown on the 3D canvas.
  ringId: first.id,
  metal: first.metal,
  shape: first.shape,
  stone: 'pink',
  wishlist: readWishlist(),
  wishOnly: false,
  enquiryRingId: '',
}

const listeners = new Set()

export const store = {
  get: () => state,
  set(patch) {
    state = { ...state, ...patch }
    listeners.forEach((listener) => listener())
  },
  subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

export function useStore(selector) {
  return useSyncExternalStore(store.subscribe, () => selector(state))
}

export function selectRing(id) {
  const ring = RING_BY_ID[id]
  if (!ring || id === state.ringId) return
  store.set({ ringId: id, metal: ring.metal, shape: ring.shape })
}

export function toggleWishlist(id) {
  if (!RING_BY_ID[id]) return
  const wishlist = state.wishlist.includes(id)
    ? state.wishlist.filter((item) => item !== id)
    : [...state.wishlist, id]
  store.set({ wishlist })
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist))
  } catch {
    // Private mode or full storage: the wishlist still works for this visit.
  }
}

// Development only: this module holds live state shared across the page, so
// when it is edited the page reloads instead of hot-swapping half of it.
if (import.meta.hot) import.meta.hot.accept(() => window.location.reload())
