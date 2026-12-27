import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { MeshRefractionMaterial } from '@react-three/drei'
import { createGemGeometry } from './gemGeometry.js'

// A few small real diamonds drifting far behind the ring, through every
// section. They are one instanced mesh (a single draw call) using the same
// refractive material as the centre stone. They stay in the outer margins of
// the screen, sit upright like set stones, and are dimmed so they read as
// quiet background sparkle rather than competing with the ring or the text.

// Repeatable pseudo-random numbers, so the layout is the same on every visit.
function seeded(seed) {
  let value = seed
  return () => {
    value = (value * 16807) % 2147483647
    return (value - 1) / 2147483646
  }
}

export default function BackgroundGems({ env, lite, reduced }) {
  const mesh = useRef()
  const count = lite ? 5 : 9
  const geometry = useMemo(() => createGemGeometry('round', 1, 16), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const gems = useMemo(() => {
    const random = seeded(7)
    return Array.from({ length: count }, (_, index) => ({
      // Outer edges only, some partly off-screen.
      x: (index % 2 ? 1 : -1) * (0.88 + random() * 0.14),
      // Spread evenly down the screen, with a little variation.
      y: ((index + 0.5) / count) * 2 - 1 + (random() - 0.5) * 0.15,
      z: -6 - random() * 5,
      size: 0.1 + random() * 0.07,
      drift: 0.15 + random() * 0.25,
      turn: 0.12 + random() * 0.18,
      tilt: 0.45 + random() * 0.25,
      parallax: 0.2 + random() * 0.35,
      phase: random() * Math.PI * 2,
    }))
  }, [count])

  useFrame((state) => {
    if (!mesh.current) return
    const time = reduced ? 0 : state.clock.elapsedTime
    const scroll = reduced ? 0 : window.scrollY / Math.max(1, window.innerHeight)
    const { width, height } = state.viewport
    const cameraZ = state.camera.position.z
    gems.forEach((gem, index) => {
      const spread = (cameraZ - gem.z) / cameraZ // farther gems cover more world space
      const range = (height / 2) * spread * 1.15
      const y = gem.y * range + scroll * gem.parallax * height * 0.35 + Math.sin(time * gem.drift + gem.phase) * 0.1
      dummy.position.set(
        gem.x * (width / 2) * spread + Math.cos(time * gem.drift * 0.7 + gem.phase) * 0.08,
        ((((y + range) % (2 * range)) + 2 * range) % (2 * range)) - range, // wrap around top and bottom
        gem.z,
      )
      // Table up and leaning toward the viewer, turning slowly on its own axis.
      dummy.rotation.set(gem.tilt, 0, Math.sin(gem.phase) * 0.18)
      dummy.rotateY(gem.phase + time * gem.turn)
      dummy.scale.setScalar(gem.size)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(index, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh key={lite ? "lite" : "full"} ref={mesh} args={[geometry, undefined, count]} frustumCulled={false}>
      {lite ? (
        // Phones: faceted mirror-like stones. At this size they read the same
        // as the ray-traced ones and cost almost nothing to draw.
        <meshStandardMaterial color="#aab0c6" metalness={1} roughness={0.04} envMapIntensity={1.6} flatShading />
      ) : (
        <MeshRefractionMaterial
          envMap={env}
          bounces={1}
          ior={2.42}
          fresnel={1}
          aberrationStrength={0.012}
          color="#b4bace"
          fastChroma
          toneMapped={false}
        />
      )}
    </instancedMesh>
  )
}
