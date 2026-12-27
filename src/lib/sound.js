import { store } from './store.js'

// Sounds for the ring's movement, synthesised with the Web Audio API: there
// are no audio files to download or license. Browsers only allow sound after
// the visitor has interacted with the page, so the audio engine starts on the
// first tap, click or key press, and the speaker button in the nav mutes it.

export const SOUND_KEY = 'sound:v1'

let ctx = null
let master = null
let noiseBuffer = null
let lastGlide = -1
let unlocked = false

// Returns the audio context when sound may play, creating it on first use.
// Nothing is created before the visitor has interacted with the page.
function engine() {
  if (!store.get().sound || !unlocked) return null
  if (!ctx) {
    const AudioContextClass = window.AudioContext ?? window.webkitAudioContext
    if (!AudioContextClass) return null
    ctx = new AudioContextClass({ latencyHint: 'playback' })
    master = ctx.createGain()
    master.gain.value = 0.5
    master.connect(ctx.destination)
    // One second of soft noise, reused by every whoosh.
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  // Only play on a running context: sounds queued on a sleeping one would
  // all fire together the moment it wakes.
  return ctx.state === 'running' ? ctx : null
}

// Runs `play` now, or as soon as the context has woken up. Used for sounds
// that answer a click, which may be the very interaction that starts audio.
function whenReady(play) {
  if (engine()) play()
  else if (ctx && ctx.state === 'suspended' && store.get().sound) ctx.resume().then(play).catch(() => {})
}

// Starts the audio engine on the first click, tap or key press. Swipes and
// drags are deliberately ignored: starting audio can take a moment, and that
// must never land in the middle of a scroll.
export function initSound() {
  const unlock = () => {
    unlocked = true
    engine()
  }
  window.addEventListener('click', unlock, { passive: true, capture: true })
  window.addEventListener('keydown', unlock)
  return () => {
    window.removeEventListener('click', unlock, { capture: true })
    window.removeEventListener('keydown', unlock)
  }
}

export function setSound(on) {
  store.set({ sound: on })
  try {
    localStorage.setItem(SOUND_KEY, on ? 'on' : 'off')
  } catch {
    // The choice still applies for this visit.
  }
  if (on) {
    unlocked = true // the toggle itself is an interaction
    engine()
    whenReady(() => playChime())
  } else if (ctx?.state === 'running') {
    ctx.suspend().catch(() => {})
  }
}

// Airy whoosh: filtered noise that sweeps up and back down.
// `strength` 0..1 scales the loudness; `duration` is in seconds.
export function playGlide(strength = 1, duration = 0.7) {
  const audio = engine()
  if (!audio) return
  const now = audio.currentTime
  if (now - lastGlide < 0.22) return
  lastGlide = now

  const source = audio.createBufferSource()
  source.buffer = noiseBuffer
  source.loop = true
  const filter = audio.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 1.1
  filter.frequency.setValueAtTime(320, now)
  filter.frequency.exponentialRampToValueAtTime(1900, now + duration * 0.45)
  filter.frequency.exponentialRampToValueAtTime(420, now + duration)
  const gain = audio.createGain()
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.07 * strength, now + duration * 0.4)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  source.connect(filter).connect(gain).connect(master)
  source.start(now)
  source.stop(now + duration + 0.05)
}

// Small crystal chime: a few high sine partials that ring out.
export function playChime(delay = 0) {
  const audio = engine()
  if (!audio) return
  const start = audio.currentTime + delay
  const root = 1320 * (1 + (Math.random() - 0.5) * 0.06)
  ;[1, 1.5, 2.01, 2.99].forEach((ratio, index) => {
    const osc = audio.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = root * ratio
    const gain = audio.createGain()
    const peak = 0.05 / (index + 1)
    const length = 1.3 - index * 0.2
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    osc.connect(gain).connect(master)
    osc.start(start)
    osc.stop(start + length + 0.05)
  })
}

// Ring swap in Collections: a whoosh for the spin, a chime as it lands.
export function playSwap() {
  whenReady(() => {
    playGlide(1, 0.9)
    playChime(0.55)
  })
}

// Metal or stone-shape change: a shorter, lighter version of the swap.
export function playOption() {
  whenReady(() => {
    playGlide(0.6, 0.6)
    playChime(0.35)
  })
}
