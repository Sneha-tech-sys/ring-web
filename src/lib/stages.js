import { ScrollTrigger } from 'gsap/ScrollTrigger'

// One entry per resting place of the ring. Each stage after the first blends
// in while its trigger scrolls between `start` and `end`.
//   anchor : the [data-ring-anchor] element the ring sits in (it follows the
//            element, so the layout stays correct at every screen size)
//   fit    : ring height as a fraction of the anchor's height
//   rx/ry/rz : tilt in radians      spin : auto-rotation speed (rad/s)
//   follow : how strongly the ring turns to follow the cursor (0 to 1)
//   focus  : 0 = centre on the whole ring, 1 = centre on the diamond
export const STAGES = [
  { anchor: 'hero', fit: 0.84, rx: 0.3, ry: -0.5, rz: 0, spin: 0.3, follow: 1, focus: 0 },
  { anchor: 'about', fit: 0.82, rx: 0.68, ry: 0.7, rz: -0.34, spin: 0, follow: 0, focus: 0,
    trigger: '#about', start: 'top 85%', end: 'top 25%' },
  { anchor: 'craft', fit: 2.7, rx: 0.9, ry: 0.5, rz: 0, spin: 0, follow: 0, focus: 1,
    trigger: '#craftsmanship', start: 'top 85%', end: 'top top' },
  { anchor: 'craft', fit: 3.3, rx: 0.3, ry: -0.6, rz: 0.05, spin: 0, follow: 0, focus: 1,
    trigger: '#craftsmanship', start: '18% top', end: '32% top' },
  { anchor: 'craft', fit: 2.3, rx: 1.4, ry: 0.35, rz: 0, spin: 0, follow: 0, focus: 1,
    trigger: '#craftsmanship', start: '43% top', end: '57% top' },
  { anchor: 'collections', fit: 0.8, rx: 0.3, ry: -0.45, rz: 0, spin: 0.22, follow: 0, focus: 0,
    trigger: '#collections', start: 'top 85%', end: 'top 20%' },
  // Shop: the ring rests above the title and scrolls away with it, leaving
  // the product grid clear.
  { anchor: 'shop', fit: 0.95, rx: 0.36, ry: 0.5, rz: 0.12, spin: 0.2, follow: 0, focus: 0,
    trigger: '#shop', start: 'top 85%', end: 'top 25%' },
  { anchor: 'enquiry', fit: 0.95, rx: 0.32, ry: -0.5, rz: 0, spin: 0.25, follow: 0, focus: 0,
    trigger: '#enquiry', start: 'top 90%', end: 'top 30%' },
]

// Used by the photo studio (src/Studio.jsx) to pose the ring for a still.
export function setBasePose(pose) {
  Object.assign(STAGES[0], pose)
}

const KEYS = ['cx', 'cy', 'h', 'rx', 'ry', 'rz', 'spin', 'follow', 'focus']
const target = new Float32Array(STAGES.length)
const current = new Float32Array(STAGES.length)
target[0] = current[0] = 1

// Index of the stage the ring is currently heading for.
export function activeStage() {
  let index = 0
  for (let i = 1; i < STAGES.length; i++) if (target[i] >= 0.5) index = i
  return index
}

const anchors = new Map()
const raw = {}
const ease = (t) => t * t * (3 - 2 * t)
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

export function createStageTriggers() {
  const triggers = []
  STAGES.forEach((stage, index) => {
    if (!stage.trigger) return
    const update = (self) => {
      target[index] = self.progress
    }
    triggers.push(
      ScrollTrigger.create({
        trigger: stage.trigger,
        start: stage.start,
        end: stage.end,
        onUpdate: update,
        onRefresh: update,
      }),
    )
  })
  return () => triggers.forEach((trigger) => trigger.kill())
}

function anchorElement(name) {
  let el = anchors.get(name)
  if (!el || !el.isConnected) {
    el = document.querySelector(`[data-ring-anchor="${name}"]`)
    anchors.set(name, el)
  }
  return el
}

function resolveStage(stage, width, height) {
  raw.cx = width / 2
  raw.cy = height / 2
  raw.h = height * 0.4
  if (stage.viewport) {
    raw.cx = width * stage.viewport.x
    raw.cy = height * stage.viewport.y
    raw.h = height * stage.viewport.h
  } else {
    const rect = anchorElement(stage.anchor)?.getBoundingClientRect()
    if (rect && rect.height > 0) {
      raw.cx = rect.left + rect.width / 2
      // Keep far-away anchors just outside the screen so glides stay short.
      raw.cy = clamp(rect.top + rect.height / 2, -0.6 * height, 1.6 * height)
      raw.h = Math.min(rect.height, rect.width * 1.15) * stage.fit
    }
  }
  for (let i = 3; i < KEYS.length; i++) raw[KEYS[i]] = stage[KEYS[i]]
}

// Writes the ring's pose for this frame into `out` (screen px + radians).
export function resolvePose(out, width, height, dt, reduced) {
  for (let i = 1; i < STAGES.length; i++) {
    if (reduced) current[i] = target[i] >= 0.5 ? 1 : 0
    else current[i] += (target[i] - current[i]) * (1 - Math.exp(-9 * dt))
  }
  resolveStage(STAGES[0], width, height)
  for (const key of KEYS) out[key] = raw[key]
  for (let i = 1; i < STAGES.length; i++) {
    const t = ease(clamp(current[i], 0, 1))
    if (t <= 0.0001) continue
    resolveStage(STAGES[i], width, height)
    for (const key of KEYS) out[key] += (raw[key] - out[key]) * t
  }
  return out
}

// Development only: this module holds live state shared across the page, so
// when it is edited the page reloads instead of hot-swapping half of it.
if (import.meta.hot) import.meta.hot.accept(() => window.location.reload())
