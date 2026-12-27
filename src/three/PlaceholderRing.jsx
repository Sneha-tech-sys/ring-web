import { useMemo } from 'react'
import * as THREE from 'three'
import { METALS, STONES } from '../data/rings.js'
import Diamond from './Diamond.jsx'
import { SHAPE_DEFS, createGemGeometry, outline } from './gemGeometry.js'

// Built-in ring used while a catalogue entry has no .glb model. The band lies
// in the XY plane with the stone at the top (+Y).
const BAND_R = 1
const BAND_TUBE = 0.075
const STONE_R = 0.36
const GIRDLE_Y = 1.4

export const PLACEHOLDER_LAYOUT = { height: 2.6, centreY: 0.22, stoneY: GIRDLE_Y }

// Small accent stones (halo, pavé). One shared material, created once, so its
// shader is compiled during loading rather than on the first ring swap.
export const accentMaterial = new THREE.MeshStandardMaterial({
  color: '#ffffff',
  metalness: 0.92,
  roughness: 0,
  envMapIntensity: 1.9,
  flatShading: true,
})

const UP = new THREE.Vector3(0, 1, 0)
const TAU = Math.PI * 2

function outlineCurve(shape, radius, y) {
  const points = Array.from({ length: 48 }, (_, i) => {
    const [x, z] = outline(shape, (i / 48) * TAU)
    return new THREE.Vector3(x * radius, y, z * radius)
  })
  return new THREE.CatmullRomCurve3(points, true)
}

function buildParts(style, shape) {
  const def = SHAPE_DEFS[shape] ?? SHAPE_DEFS.round
  const hasHalo = style === 'halo' || style === 'vintage'
  const hasPave = style === 'pave' || style === 'vintage'

  const prongs = def.prongs.map((deg) => {
    const [x, z] = outline(shape, (deg / 360) * TAU)
    const base = new THREE.Vector3(x * STONE_R * 0.42, 1.08, z * STONE_R * 0.42)
    const tip = new THREE.Vector3(x * STONE_R * 1.01, GIRDLE_Y + 0.06, z * STONE_R * 1.01)
    const dir = tip.clone().sub(base)
    return {
      position: base.clone().add(tip).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize()),
      length: dir.length(),
      claw: new THREE.Vector3(x * STONE_R * 0.93, GIRDLE_Y + 0.075, z * STONE_R * 0.93),
    }
  })

  const basket = new THREE.TubeGeometry(outlineCurve(shape, STONE_R * 0.66, GIRDLE_Y - 0.17), 96, 0.024, 8, true)

  let haloSeat = null
  let haloStones = []
  if (hasHalo) {
    const curve = outlineCurve(shape, STONE_R + 0.1, GIRDLE_Y - 0.03)
    haloSeat = new THREE.TubeGeometry(curve, 128, 0.05, 10, true)
    const count = Math.round(curve.getLength() / 0.115)
    haloStones = curve.getSpacedPoints(count).slice(0, count).map((p) => [p.x, GIRDLE_Y + 0.012, p.z])
  }

  const paveStones = []
  if (hasPave) {
    for (const side of [-1, 1]) {
      for (let k = 0; k < 8; k++) {
        const a = side * (0.36 + k * 0.118)
        const r = BAND_R + BAND_TUBE * 0.72
        paveStones.push({ position: [Math.sin(a) * r, Math.cos(a) * r, 0], rotation: [0, 0, -a] })
      }
    }
  }

  const sideStones =
    style === 'three-stone'
      ? [-1, 1].map((side) => ({
          position: [side * (STONE_R * (def.sx ?? 0.8) + 0.2), GIRDLE_Y - 0.11, 0],
          rotation: [0, 0, -side * 0.32],
        }))
      : []

  return { prongs, basket, haloSeat, haloStones, paveStones, sideStones }
}

export default function PlaceholderRing({ style, shape, metal, stone, env, mobile }) {
  const tint = STONES[stone]?.tint ?? STONES.white.tint
  const gem = useMemo(() => createGemGeometry(shape, STONE_R), [shape])
  const smallGem = useMemo(() => createGemGeometry('round', 1, 8), [])
  const sideGem = useMemo(() => createGemGeometry('round', 0.2), [])
  const parts = useMemo(() => buildParts(style, shape), [style, shape])

  const metalMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.14, envMapIntensity: 1.25 }),
    [],
  )
  metalMaterial.color.set(METALS[metal]?.color ?? METALS.platinum.color)

  return (
    <group>
      {/* Band, stretched across its width for a comfort-fit profile */}
      <mesh material={metalMaterial} scale={[1, 1, 1.5]}>
        <torusGeometry args={[BAND_R, BAND_TUBE, 32, 160]} />
      </mesh>

      {/* Head */}
      <mesh material={metalMaterial} position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.16, 0.085, 0.13, 32]} />
      </mesh>
      <mesh material={metalMaterial} geometry={parts.basket} />
      {parts.prongs.map((prong, i) => (
        <group key={i}>
          <mesh material={metalMaterial} position={prong.position} quaternion={prong.quaternion}>
            <cylinderGeometry args={[0.024, 0.03, prong.length, 12]} />
          </mesh>
          <mesh material={metalMaterial} position={prong.claw}>
            <sphereGeometry args={[0.04, 16, 12]} />
          </mesh>
        </group>
      ))}

      {/* Centre stone */}
      <Diamond key={shape} geometry={gem} env={env} mobile={mobile} color={tint} position={[0, GIRDLE_Y, 0]} />

      {/* Halo */}
      {parts.haloSeat && <mesh material={metalMaterial} geometry={parts.haloSeat} />}
      {parts.haloStones.map((position, i) => (
        <mesh key={`h${i}`} geometry={smallGem} material={accentMaterial} position={position} scale={0.046} />
      ))}

      {/* Pavé shoulders */}
      {parts.paveStones.map((stone, i) => (
        <mesh key={`p${i}`} geometry={smallGem} material={accentMaterial} scale={0.05} {...stone} />
      ))}

      {/* Side stones */}
      {parts.sideStones.map((stone, i) => (
        <group key={`s${i}`} {...stone}>
          <Diamond geometry={sideGem} env={env} mobile={mobile} />
          <mesh material={metalMaterial} position={[0, -0.13, 0]}>
            <cylinderGeometry args={[0.2, 0.09, 0.2, 24, 1, true]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
