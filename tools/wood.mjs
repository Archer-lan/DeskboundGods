// Original R1 GLB loader fixture, independent of production assets.
import { writeFileSync, mkdirSync } from 'node:fs'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend?.()
  }
}
const group = new T.Group()
group.name = 'offcuts'
for (const [i, angle] of [-0.09, 0.11, -0.18].entries()) {
  const mesh = new T.Mesh(
    new RoundedBoxGeometry(1.58 - 0.12 * i, 0.18, 0.7 - 0.09 * i, 1, 0.035),
    new T.MeshStandardMaterial({ color: [0xab6141, 0xd28e4d, 0xf3bd76][i], roughness: 0.89 }),
  )
  mesh.rotation.y = angle
  mesh.position.set([0.05, 0, -0.08][i], 0.09 + i * 0.18, 0)
  mesh.name = 'board-' + i
  group.add(mesh)
}
const buffer = await new GLTFExporter().parseAsync(group, { binary: true })
mkdirSync('public/assets', { recursive: true })
writeFileSync('public/assets/offcuts.glb', new Uint8Array(buffer))
