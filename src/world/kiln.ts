import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Clay, TAU, type Paint } from './clay'
import type { Point } from '../contract'

type Course = [radius: number, y: number, tint: number]
const { sin, cos } = Math

// Closed, gently rounded profiles with vertex colours. Preserve the inner
// wall of the empty basket and the flat seating face of the altar.
function turned(rows: Course[], basket = false) {
  const sides = basket ? 48 : 64
  const points: number[] = [],
    colors: number[] = [],
    index: number[] = []
  let last = 0
  for (let k = 0; k < rows.length; k++) {
    const [radius, y, tint] = rows[k],
      base = points.length / 3
    const color = new T.Color(tint)
    for (let i = 0; i < (radius ? sides : 1); i++) {
      const a = (i * TAU) / sides
      const thumb = 0.47 * sin(3 * a + 1.3) + 0.34 * sin(5 * a - 0.8) + 0.19 * sin(7 * a)
      const rim = !basket && radius > 0.44
      const pressed = rim && radius > 0.529 && y > 0.087 && y < 0.138
      const stamp = pressed ? (0.5 + 0.5 * cos(16 * a)) ** 3 : 0
      const r = radius + (rim ? 0.006 * thumb - 0.008 * stamp : 0)
      const h = y + (rim && y > 0 ? 0.0028 * thumb : 0)
      const value = 1 - 0.22 * stamp + (radius ? 0.026 * thumb : 0)
      points.push(r * sin(a), h, r * cos(a))
      colors.push(color.r * value, color.g * value, color.b * value)
    }
    if (k > 0)
      for (let i = 0; i < sides; i++) {
        const j = (i + 1) % sides
        if (!rows[k - 1][0]) index.push(last, base + j, base + i)
        else if (!radius) index.push(last + i, last + j, base)
        else index.push(last + i, last + j, base + j, last + i, base + j, base + i)
      }
    last = base
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export function altarBody(paint: Paint) {
  // Local origin .172 above the desk. Keep the front blank for the story.
  // Outer lip clears the .425 H dish. The .206 H foot rests on the flat.
  const surface = turned([
    [0, -0.172, 0x885031],
    [0.573, -0.172, 0x885031],
    [0.618, -0.168, 0x975936],
    [0.642, -0.153, 0xb67445],
    [0.655, -0.132, 0xc78556],
    [0.654, -0.112, 0xd99560],
    [0.639, -0.091, 0xe4a569],
    [0.614, -0.08, 0xe8b475],
    [0.594, -0.077, 0xbd7845],
    [0.579, -0.068, 0x9e5935],
    [0.577, -0.053, 0xb77249],
    [0.574, -0.032, 0xd3915c],
    [0.562, 0.029, 0xe7ae78],
    [0.557, 0.047, 0xeeb984],
    [0.558, 0.059, 0xc78352],
    [0.567, 0.065, 0xb76a40],
    [0.574, 0.074, 0xca8142],
    [0.577, 0.083, 0xe9b96d],
    [0.585, 0.093, 0xf9d693],
    [0.59, 0.109, 0xfde2ae],
    [0.589, 0.122, 0xffe6b7],
    [0.583, 0.136, 0xffe8bd],
    [0.57, 0.15, 0xffe2b1],
    [0.549, 0.157, 0xf8d497],
    [0.531, 0.162, 0xe6a456],
    [0.521, 0.166, 0xffcf73],
    [0.509, 0.166, 0xffdf96],
    [0.499, 0.162, 0xe4a24f],
    [0.493, 0.156, 0xb87943],
    [0.484, 0.153, 0xbb7c44],
    [0.474, 0.155, 0xefbf81],
    [0.461, 0.1565, 0xffe7b6],
    [0.435, 0.1565, 0xffedc8],
    [0.245, 0.1565, 0xf9dba6],
    [0.224, 0.157, 0xf7d7a4],
    [0.188, 0.157, 0xf7d7a4],
    [0, 0.1565, 0xffe0b4],
  ])
  const mat = paint()
  mat.roughness = 0.69
  const body = new T.Mesh(surface, mat)
  body.name = 'altar · replay'
  body.castShadow = body.receiveShadow = true
  return body
}

// The two baskets share a weave but never a load or a pose. The five pale
// fingers face the player on the fixed relief basket. The public rim is teal.
export function wicker(aid: boolean, paint: Paint) {
  const cane = aid ? 0xe8aa55 : 0x55928c
  const bright = aid ? 0xffce75 : 0x8ac7b3
  const shade = aid ? 0xb37736 : 0x346965
  const shell = turned(
    [
      [0, 0, 0x854425],
      [0.264, 0, 0x864525],
      [0.286, 0.006, 0x97542d],
      [0.31, 0.019, shade],
      [0.313, 0.036, cane],
      [0.304, 0.05, bright],
      [0.3, 0.057, 0x90502a],
      [0.316, 0.107, 0xbd7540],
      [0.317, 0.115, 0x854322],
      [0.322, 0.122, 0xc98548],
      [0.338, 0.177, 0xd39353],
      [0.346, 0.182, shade],
      [0.358, 0.194, cane],
      [0.357, 0.207, bright],
      [0.346, 0.218, shade],
      [0.35, 0.229, 0x99542e],
      [0.362, 0.268, 0xcb8446],
      [0.365, 0.278, 0x985431],
      [0.37, 0.285, 0xd59352],
      [0.386, 0.342, 0xb8723a],
      [0.398, 0.346, shade],
      [0.408, 0.356, cane],
      [0.41, 0.368, cane],
      [0.406, 0.381, bright],
      [0.392, 0.39, bright],
      [0.37, 0.39, bright],
      [0.354, 0.38, cane],
      [0.348, 0.369, shade],
      [0.341, 0.345, 0x965330],
      [0.321, 0.287, 0xca8443],
      [0.286, 0.171, 0xb47037],
      [0.259, 0.079, 0x94512b],
      [0.25, 0.055, 0x733b24],
      [0.209, 0.055, 0x854927],
      [0, 0.055, 0xa26030],
    ],
    true,
  )
  const trim = new Clay()
  for (let i = 0; i < 18; i++) {
    if (aid && (i <= 1 || i >= 17)) continue
    const a = (i * TAU) / 18
    const rib = new T.CylinderGeometry(0.011, 0.009, 0.303, 5)
    rib.rotateX(0.277).rotateY(a)
    trim.add(rib, i % 2 ? 0x99512a : 0x90502d, 0.343 * sin(a), 0.199, 0.343 * cos(a))
  }
  if (aid) {
    trim.ball(0xffebc7, 0, 0.18, 0.351, 0.087, 0.078, 0.045)
    for (let i = -2; i <= 2; i++)
      trim.ball(0xffebc7, 0.047 * i, 0.267 - 0.014 * Math.abs(i), 0.371, 0.02, 0.055, 0.028)
  }
  const holder = trim.mesh(aid ? 'relief basket' : 'public basket', paint())
  holder.geometry = mergeGeometries([shell.toNonIndexed(), holder.geometry])
  return holder
}

// One feathered contact pass also works on machines without shadow maps.
// Only add an impression under a prop while it is actually sitting there.
export function contact(scene: T.Scene) {
  const vertices: number[] = [],
    colors: number[] = [],
    index: number[] = []
  const steps = [
    [0.0, 0.42],
    [0.46, 0.4],
    [0.68, 0.29],
    [0.8, 0.16],
    [0.91, 0.046],
    [1, 0],
  ]
  const segments = 40
  for (let i = 0; i < steps.length; i++) {
    const [r, alpha] = steps[i]
    for (let j = 0; j < segments; j++) {
      const a = (j * TAU) / segments
      vertices.push(r * Math.sin(a), 0, r * Math.cos(a))
      colors.push(0.047, 0.009, 0.001, alpha)
      if (i === 0) continue
      const b = i * segments + j,
        n = i * segments + ((j + 1) % segments)
      if (i > 1) index.push(b - segments, b, n - segments)
      index.push(b, n, n - segments)
    }
  }
  const shadow = new T.BufferGeometry()
  shadow.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  shadow.setAttribute('color', new T.Float32BufferAttribute(colors, 4))
  shadow.setIndex(index)
  const m = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  })
  const shade = new T.InstancedMesh(shadow, m, 4)
  shade.name = 'shrine · contact'
  shade.frustumCulled = false
  shade.raycast = () => {}
  shade.renderOrder = -1
  scene.add(shade)
  const matrix = new T.Matrix4()
  return (slot: number, p: Point, y: number, r: number) => {
    matrix.makeScale(r, 1, r).setPosition(p.x, y, -p.z)
    shade.setMatrixAt(slot, matrix)
    shade.instanceMatrix.needsUpdate = true
  }
}
