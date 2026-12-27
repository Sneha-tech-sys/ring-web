import { ShaderChunk } from 'three'
import { MeshRefractionMaterial } from '@react-three/drei'

// drei's refraction shader still includes a chunk that newer three.js releases
// removed. The shader never calls anything from it, so an empty stand-in is
// enough to let it compile.
ShaderChunk.cube_uv_reflection_fragment ??= ''

// Refractive diamond: rays are traced through the stone's own facets and
// sample the HDRI, with a touch of chromatic dispersion.
// Give the mesh a `key` that changes with its geometry so the material's
// ray-tracing structure is rebuilt for the new shape.
export default function Diamond({ geometry, env, mobile, color = '#ffffff', ...props }) {
  return (
    <mesh geometry={geometry} {...props}>
      <MeshRefractionMaterial
        envMap={env}
        bounces={mobile ? 2 : 3}
        ior={2.42}
        fresnel={1}
        aberrationStrength={mobile ? 0.008 : 0.014}
        color={color}
        fastChroma
        toneMapped={false}
      />
    </mesh>
  )
}
