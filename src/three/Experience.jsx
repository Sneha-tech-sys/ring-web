import { Suspense, useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { Environment, PerformanceMonitor, useEnvironment, useProgress } from '@react-three/drei'
import { Bloom, EffectComposer, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { BRAND } from '../config/brand.js'
import { store, useStore } from '../lib/store.js'
import BackgroundGems from './BackgroundGems.jsx'
import RingRig from './RingRig.jsx'

// Light theme background. Chosen so that, after tone mapping, it comes out as
// --color-ink in src/index.css (#EDEAE2).
const LIGHT_BACKGROUND = '#FBF7EE'

// Midnight theme background: black at the top deepening into midnight
// blue-black, as [position, [r, g, b]] stops in the colours seen on screen.
const MIDNIGHT_STOPS = [
  [0, [2, 2, 3]],
  [0.35, [5, 6, 10]],
  [1, [11, 17, 38]],
]

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
const toSRGB = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)

// Builds the gradient as a texture. Neutral tone mapping darkens very dark
// colours, so each row is brightened by exactly the amount it will lose.
function createMidnightTexture() {
  const height = 512
  const canvas = document.createElement('canvas')
  canvas.width = 4
  canvas.height = height
  const context = canvas.getContext('2d')
  const image = context.createImageData(4, height)
  for (let y = 0; y < height; y++) {
    const t = y / (height - 1)
    let i = 1
    while (i < MIDNIGHT_STOPS.length - 1 && t > MIDNIGHT_STOPS[i][0]) i++
    const [t0, a] = MIDNIGHT_STOPS[i - 1]
    const [t1, b] = MIDNIGHT_STOPS[i]
    const k = (t - t0) / (t1 - t0)
    const linear = a.map((value, c) => toLinear((value + (b[c] - value) * k) / 255))
    const lowest = Math.min(...linear)
    const lift = Math.sqrt(lowest / 6.25) - lowest
    for (let x = 0; x < 4; x++) {
      const p = (y * 4 + x) * 4
      for (let c = 0; c < 3; c++) image.data[p + c] = Math.round(toSRGB(linear[c] + lift) * 255)
      image.data[p + 3] = 255
    }
  }
  context.putImageData(image, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function Background({ theme }) {
  const midnight = useMemo(createMidnightTexture, [])
  useEffect(() => () => midnight.dispose(), [midnight])
  return theme === 'light' ? (
    <color attach="background" args={[LIGHT_BACKGROUND]} />
  ) : (
    <primitive attach="background" object={midnight} />
  )
}

function Scene({ reduced, lite, smooth, theme }) {
  const env = useEnvironment({ files: BRAND.hdri })

  useEffect(() => {
    store.set({ sceneReady: true })
  }, [])

  return (
    <>
      <Environment map={env} environmentIntensity={0.95} environmentRotation={[0, 1.2, 0]} />
      <BackgroundGems env={env} lite={lite} reduced={reduced} />
      <RingRig env={env} reduced={reduced} mobile={lite} theme={theme} />
      <EffectComposer multisampling={smooth ? 4 : 0} enableNormalPass={false}>
        <Bloom mipmapBlur luminanceThreshold={1.1} luminanceSmoothing={0.2} intensity={lite ? 0.35 : 0.5} />
        {/* Neutral tone mapping keeps metal and stone colours true to life. */}
        <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      </EffectComposer>
    </>
  )
}

function ProgressBridge() {
  const progress = useProgress((s) => s.progress)
  useEffect(() => {
    store.set({ progress })
  }, [progress])
  return null
}

// Rendering quality steps. The scene starts at the best level the device
// class allows and steps down by itself if the frame rate drops, so motion
// stays smooth on slower phones, tablets and laptops.
const QUALITY = [
  { dpr: 0.75, lite: true, smooth: false },
  { dpr: 1, lite: true, smooth: false },
  { dpr: 1.25, lite: true, smooth: false },
  { dpr: 1.5, lite: false, smooth: false },
  { dpr: 2, lite: false, smooth: true },
]

// The single persistent canvas, fixed behind the page. It is loaded lazily so
// three.js never blocks the first paint.
export default function Experience({ reduced, mobile }) {
  const theme = useStore((s) => s.theme)
  const idle = useStore((s) => s.canvasIdle)
  const loaded = useStore((s) => s.loaded)
  const best = mobile ? 2 : QUALITY.length - 1
  const [level, setLevel] = useState(best)
  const quality = QUALITY[Math.min(level, best)]

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        frameloop={idle ? 'demand' : 'always'}
        dpr={Math.min(quality.dpr, Math.max(1, window.devicePixelRatio || 1))}
        camera={{ position: [0, 0, 8], fov: 35, near: 0.1, far: 60 }}
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', () => store.set({ webgl: false }), { once: true })
        }}
      >
        <Background theme={theme} />
        {/* Measured only once loading is over, so start-up work is not
            mistaken for a slow device. Steps down below 40 fps, back up above
            54; if it keeps bouncing between two steps it settles on the lower. */}
        {loaded && !idle && (
          <PerformanceMonitor
            ms={250}
            iterations={4}
            bounds={() => [40, 54]}
            flipflops={3}
            onDecline={() => setLevel((value) => Math.max(0, Math.min(value, best) - 1))}
            onIncline={() => setLevel((value) => Math.min(best, value + 1))}
            onFallback={() => setLevel((value) => Math.max(0, Math.min(value, best) - 1))}
          />
        )}
        <ProgressBridge />
        <Suspense fallback={null}>
          <Scene reduced={reduced} lite={quality.lite} smooth={quality.smooth} theme={theme} />
        </Suspense>
      </Canvas>
    </div>
  )
}
