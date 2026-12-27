import * as THREE from 'three'

const TAU = Math.PI * 2

// Outline of each stone shape seen from above. The long axis runs along Z
// (along the finger); the band's tangent at the top of the ring is X.
export const SHAPE_DEFS = {
  round: { n: 2, sx: 1, sz: 1, prongs: [45, 135, 225, 315] },
  oval: { n: 2, sx: 0.8, sz: 1.16, prongs: [45, 135, 225, 315] },
  cushion: { n: 3.4, sx: 0.92, sz: 0.92, prongs: [45, 135, 225, 315] },
  princess: { n: 9, sx: 0.78, sz: 0.78, prongs: [45, 135, 225, 315] },
  emerald: { n: 5.5, sx: 0.7, sz: 1.02, step: true, prongs: [45, 135, 225, 315] },
  pear: { pear: true, prongs: [0, 105, 180, 255] },
}

// Point on the girdle outline at `theta`, as [x, z] for a stone of radius 1.
export function outline(shape, theta) {
  const def = SHAPE_DEFS[shape] ?? SHAPE_DEFS.round
  const cos = Math.cos(theta)
  const sin = Math.sin(theta)
  if (def.pear) {
    const taper = cos > 0 ? 1 - 0.5 * cos : 1
    return [sin * 0.8 * taper, -cos * (cos > 0 ? 1.2 : 0.85)]
  }
  const r = Math.pow(Math.pow(Math.abs(cos), def.n) + Math.pow(Math.abs(sin), def.n), -1 / def.n)
  return [cos * r * def.sx, sin * r * def.sz]
}

// Faceted gem with its table facing +Y and its girdle on y = 0.
// Brilliant-style triangles for most shapes, step-cut tiers for emerald.
export function createGemGeometry(shape, radius = 1, segments = 16) {
  const def = SHAPE_DEFS[shape] ?? SHAPE_DEFS.round
  // [height, radius factor, angular offset in steps]
  const tiers = def.step
    ? [[0.3, 0.6, 0], [0.17, 0.82, 0], [0.02, 1, 0], [-0.02, 1, 0], [-0.36, 0.68, 0], [-0.64, 0.34, 0]]
    : [[0.3, 0.56, 0], [0.18, 0.8, 0.5], [0.02, 1, 0], [-0.02, 1, 0], [-0.46, 0.52, 0.5]]
  const culetY = def.step ? -0.8 : -0.86

  const rings = tiers.map(([y, r, offset]) =>
    Array.from({ length: segments }, (_, i) => {
      const [x, z] = outline(shape, ((i + offset) / segments) * TAU)
      return new THREE.Vector3(x * r, y, z * r)
    }),
  )

  const triangles = []
  const top = new THREE.Vector3(0, tiers[0][0], 0)
  const bottom = new THREE.Vector3(0, culetY, 0)
  for (let i = 0; i < segments; i++) {
    const j = (i + 1) % segments
    triangles.push([top, rings[0][i], rings[0][j]])
    for (let k = 0; k < rings.length - 1; k++) {
      const a = rings[k]
      const b = rings[k + 1]
      const shift = tiers[k + 1][2] - tiers[k][2]
      if (shift === 0) triangles.push([a[i], a[j], b[j]], [a[i], b[j], b[i]])
      else if (shift > 0) triangles.push([a[i], a[j], b[i]], [b[i], a[j], b[j]])
      else triangles.push([a[i], b[j], b[i]], [a[i], a[j], b[j]])
    }
    const last = rings[rings.length - 1]
    triangles.push([bottom, last[i], last[j]])
  }

  // Wind every facet outward (the gem is convex around its centre).
  const centre = new THREE.Vector3(0, -0.2, 0)
  const normal = new THREE.Vector3()
  const mid = new THREE.Vector3()
  const ab = new THREE.Vector3()
  const ac = new THREE.Vector3()
  const positions = []
  for (const [a, b, c] of triangles) {
    normal.crossVectors(ab.subVectors(b, a), ac.subVectors(c, a))
    if (normal.lengthSq() < 1e-12) continue
    mid.addVectors(a, b).add(c).divideScalar(3).sub(centre)
    const ordered = normal.dot(mid) >= 0 ? [a, b, c] : [a, c, b]
    for (const p of ordered) positions.push(p.x * radius, p.y * radius, p.z * radius)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.computeVertexNormals() // non-indexed, so every facet stays flat
  return geometry
}
