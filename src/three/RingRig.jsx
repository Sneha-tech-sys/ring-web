import { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import { gsap } from 'gsap'
import { RING_BY_ID } from '../data/rings.js'
import { ringInput } from '../lib/ringInput.js'
import { playGlide, playOption, playSwap } from '../lib/sound.js'
import { activeStage, resolvePose } from '../lib/stages.js'
import { useStore } from '../lib/store.js'
import Diamond from './Diamond.jsx'
import { createGemGeometry } from './gemGeometry.js'
import PlaceholderRing, { PLACEHOLDER_LAYOUT, accentMaterial } from './PlaceholderRing.jsx'
import RingModel from './RingModel.jsx'

const TAU = Math.PI * 2

// Speck-sized stones that are always mounted. They keep the compiled diamond
// and accent-stone shaders alive, so swapping rings never has to build them
// (which stalls for most of a second on integrated graphics).
const KEEP_ALIVE_GEM = createGemGeometry('round', 1, 8)

// If a .glb is missing or broken, show the placeholder instead of a blank canvas.
class ModelBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error) {
    console.warn('Ring model failed to load, using the placeholder.', error)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

// The one ring that travels through the whole page. Each frame it reads the
// pose for the current scroll position and places itself on the canvas.
export default function RingRig({ env, reduced, mobile, theme }) {
  const ringId = useStore((s) => s.ringId)
  const metal = useStore((s) => s.metal)
  const shape = useStore((s) => s.shape)
  const stone = useStore((s) => s.stone)

  const [shown, setShown] = useState({ ringId, metal, shape, stone })
  const shownRef = useRef(shown)
  shownRef.current = shown

  const rig = useRef()
  const tilt = useRef()
  const inner = useRef()
  const pose = useRef({})
  const motion = useRef({ scale: 1, spin: 0, angle: 0, pointerX: 0, pointerY: 0, px: 0, py: 0, moved: -1e9, steer: 0 })
  const layout = useRef(PLACEHOLDER_LAYOUT)
  const stage = useRef(-1)

  // Swap rings and options with a spin: turn half-way, change, finish the turn.
  useEffect(() => {
    const current = shownRef.current
    if (current.ringId === ringId && current.metal === metal && current.shape === shape && current.stone === stone) return
    const next = { ringId, metal, shape, stone }
    if (current.ringId !== ringId) playSwap()
    else playOption()
    if (reduced) {
      setShown(next)
      return
    }
    const m = motion.current
    const base = Math.round(m.spin / TAU) * TAU
    const ringChanged = current.ringId !== ringId
    const tl = gsap.timeline()
    tl.to(m, { scale: ringChanged ? 0.001 : 0.86, spin: base + Math.PI, duration: 0.36, ease: 'power2.in' })
      .add(() => setShown(next))
      .to(m, { scale: 1, spin: base + TAU, duration: 0.7, ease: 'power3.out' })
    return () => tl.kill()
  }, [ringId, metal, shape, stone, reduced])

  useEffect(() => {
    if (reduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const onMove = (event) => {
      motion.current.moved = performance.now()
      motion.current.px = (event.clientX / window.innerWidth) * 2 - 1
      motion.current.py = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduced])

  const ring = RING_BY_ID[shown.ringId]
  const onLayout = useCallback((value) => {
    layout.current = { ...PLACEHOLDER_LAYOUT, ...value }
  }, [])
  useEffect(() => {
    if (!ring.model) layout.current = PLACEHOLDER_LAYOUT
  }, [ring.model])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1)

    // A soft whoosh each time the ring sets off for a new place on the page.
    const heading = activeStage()
    if (heading !== stage.current) {
      if (stage.current !== -1) playGlide(0.8, 0.8)
      stage.current = heading
    }
    const { width, height } = state.size
    const p = resolvePose(pose.current, width, height, dt, reduced)
    const m = motion.current
    const camera = state.camera
    const worldPerPx = (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z) / height

    const x = (p.cx - width / 2) * worldPerPx
    const y = -(p.cy - height / 2) * worldPerPx
    rig.current.position.set(x, y, 0)
    rig.current.scale.setScalar(Math.max(1e-4, ((p.h * worldPerPx) / layout.current.height) * m.scale))

    // Continuous spin where the stage asks for it; elsewhere ease back to a
    // whole turn so each section shows its designed angle.
    // Where a stage asks for it (the hero), the ring turns left and right to
    // follow the cursor; the idle spin takes over again a few seconds after
    // the cursor stops, and on touch screens.
    let wobble = 0
    let steer = 0
    if (!reduced) {
      const following = performance.now() - m.moved < 4000 ? 1 : 0
      m.steer += (following - m.steer) * (1 - Math.exp(-2.5 * dt))
      steer = p.follow * m.steer
      const spin = p.spin * (1 - steer)
      m.angle += spin * dt
      const settle = 1 - Math.min(1, spin / 0.12)
      if (settle > 0) {
        const rest = Math.round(m.angle / TAU) * TAU
        m.angle += (rest - m.angle) * (1 - Math.exp(-3 * settle * dt))
      }
      m.pointerX += (m.px - m.pointerX) * (1 - Math.exp(-4 * dt))
      m.pointerY += (m.py - m.pointerY) * (1 - Math.exp(-4 * dt))
      wobble = Math.sin(state.clock.elapsedTime * 0.6) * 0.035
    }
    // Drag input from the Collections stage; it eases home once released.
    if (!ringInput.active) {
      const home = Math.round(ringInput.yaw / TAU) * TAU
      const k = reduced ? 1 : 1 - Math.exp(-2.2 * dt)
      ringInput.yaw += (home - ringInput.yaw) * k
      ringInput.pitch += (0 - ringInput.pitch) * k
    }
    tilt.current.rotation.set(
      p.rx + wobble + m.pointerY * (0.08 + 0.2 * steer) + ringInput.pitch,
      // While following the cursor the ring faces forward and turns equally
      // far to either side.
      p.ry * (1 - steer) + m.angle + m.spin + m.pointerX * (0.14 + 0.75 * steer) + ringInput.yaw,
      p.rz + wobble * 0.5,
    )

    const { centreY, stoneY } = layout.current
    inner.current.position.y = -(centreY + (stoneY - centreY) * p.focus)
  })

  const placeholder = (
    <PlaceholderRing style={ring.style} shape={shown.shape} metal={shown.metal} stone={shown.stone} env={env} mobile={mobile} />
  )

  return (
    <group ref={rig}>
        <group ref={tilt}>
          <group ref={inner}>
            {ring.model ? (
              <ModelBoundary key={ring.model} fallback={placeholder}>
                <Suspense fallback={placeholder}>
                  <RingModel ring={ring} metal={shown.metal} stone={shown.stone} env={env} mobile={mobile} onLayout={onLayout} />
                </Suspense>
              </ModelBoundary>
            ) : (
              placeholder
            )}
            <Diamond geometry={KEEP_ALIVE_GEM} env={env} mobile={mobile} scale={0.0005} />
            <mesh geometry={KEEP_ALIVE_GEM} material={accentMaterial} scale={0.0005} />
            <Sparkles
              position={[0, layout.current.stoneY + 0.05, 0]}
              count={mobile ? 14 : 28}
              scale={[1.5, 1.1, 1.5]}
              size={mobile ? 1.6 : 2.2}
              speed={reduced ? 0 : 0.35}
              opacity={0.9}
              color={theme === 'light' ? '#C29A3C' : '#FFF4DC'}
            />
          </group>
        </group>
    </group>
  )
}
