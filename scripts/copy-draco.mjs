// Copies the Draco decoder from the pinned three.js package into public/draco
// so compressed .glb files decode without calling a third-party CDN.
import { cpSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const from = join(root, 'node_modules/three/examples/jsm/libs/draco/gltf')
const to = join(root, 'public/draco')
mkdirSync(to, { recursive: true })
cpSync(from, to, { recursive: true })
console.log('Draco decoder copied to public/draco')
