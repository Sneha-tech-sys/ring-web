import { useLayoutEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { METALS, STONES } from '../data/rings.js'
import Diamond from './Diamond.jsx'
import { PLACEHOLDER_LAYOUT } from './PlaceholderRing.jsx'

const GEM_NAME = /diamond|gem|stone|crystal|brilliant/i

// Loads a ring from /public/models (Draco-compressed files are decoded with
// the self-hosted decoder in /public/draco). The model is centred and scaled
// to the same size as the placeholder so every ring sits the same on screen.
export default function RingModel({ ring, metal, stone, env, mobile, onLayout }) {
  const { scene } = useGLTF(ring.model, '/draco/')

  const { root, gems, stoneY, metalMaterial } = useMemo(() => {
    const model = scene.clone(true)
    const root = new THREE.Group()
    root.add(model)

    const box = new THREE.Box3().setFromObject(model)
    const size = box.getSize(new THREE.Vector3())
    const centre = box.getCenter(new THREE.Vector3())
    const scale = PLACEHOLDER_LAYOUT.height / Math.max(size.y, 1e-6)
    model.scale.setScalar(scale)
    model.position.copy(centre).multiplyScalar(-scale)
    root.updateMatrixWorld(true)

    const metalMaterial = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.14, envMapIntensity: 1.25 })
    const gems = []
    let stoneY = PLACEHOLDER_LAYOUT.height * 0.36
    let largest = 0

    model.traverse((child) => {
      if (!child.isMesh) return
      const isGem = GEM_NAME.test(child.name) || GEM_NAME.test(child.material?.name ?? '')
      if (isGem) {
        child.visible = false
        gems.push({ geometry: child.geometry, matrix: child.matrixWorld.clone() })
        const gemBox = new THREE.Box3().setFromObject(child)
        const volume = gemBox.getSize(new THREE.Vector3()).length()
        if (volume > largest) {
          largest = volume
          stoneY = gemBox.getCenter(new THREE.Vector3()).y
        }
      } else if (!ring.keepMaterials) {
        child.material = metalMaterial
      }
    })
    return { root, gems, stoneY, metalMaterial }
  }, [scene, ring.keepMaterials])

  metalMaterial.color.set(METALS[metal]?.color ?? METALS.platinum.color)

  useLayoutEffect(() => {
    onLayout?.({ centreY: 0, stoneY })
  }, [onLayout, stoneY])

  return (
    <group>
      <primitive object={root} />
      {gems.map((gem, i) => (
        <Diamond
          key={i}
          geometry={gem.geometry}
          env={env}
          mobile={mobile}
          color={STONES[stone]?.tint ?? STONES.white.tint}
          matrix={gem.matrix}
          matrixAutoUpdate={false}
        />
      ))}
    </group>
  )
}
