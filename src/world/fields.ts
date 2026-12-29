import * as T from 'three'
import type { State } from '../contract'
import { inSun, PLOTS, U, type Plot } from '../hydro'
import { lightOnly } from '../sim/geometry'
import { at, Clay, type Paint } from './clay'

const green = new T.Color(0x58a53e),
  dry = new T.Color(0x91a944)
const ripe = new T.Color(0xe69a25)
const locations = [
  [-0.67, 0.82],
  [0.04, 0.79],
  [0.67, 0.76],
  [-0.65, -0.17],
  [0.66, -0.14],
  [-0.06, -0.11],
  [-0.63, -0.9],
  [0.05, -0.88],
  [0.67, -0.92],
]

function bed(scene: T.Scene, paint: Paint, index: number) {
  const root = at(new T.Group(), PLOTS[index])
  root.name = 'plot ' + (index + 1)
  scene.add(root)
  const edge = new Clay()
  edge.box(0x99613d, 0, 0.059, -0.16, 2.21, 0.133, 2.32, 0.065)
  for (let i = -1; i <= 1; i++) edge.box(0xba784a, 0.675 * i, 0.149, -0.16, 0.578, 0.152, 2.23, 0.075)
  root.add(edge.mesh('dry furrows', paint()))
  const water = new Clay()
  for (let i = -1; i <= 1; i++) water.box(0x68402f, 0.675 * i, 0.173, -0.5, 0.585, 0.13, 1, 0.062)
  const moistened = water.mesh('absorbed water', paint(), false)
  moistened.position.z = 0.925
  root.add(moistened)

  const crop = new Clay()
  crop.cylinder(0xf6ffe0, 0, 0.35, 0, 0.027, 0.04, 0.7, 7)
  for (const side of [-1, 1]) {
    const leaf = new T.SphereGeometry(1, 8, 6).scale(0.097, 0.251, 0.077)
    crop.add(
      leaf,
      side === 1 ? 0xffffff : 0xccddd5,
      side * 0.108,
      0.32 + side * 0.038,
      0,
      0,
      0,
      -side * 0.64,
    )
  }
  const wheat = new Clay()
  for (let i = 0; i < 5; i++) {
    const sign = i % 2 === 0 ? 1 : -1
    const grain = new T.SphereGeometry(1, 8, 5).scale(0.065, 0.112, 0.08)
    wheat.add(
      grain,
      sign === 1 ? 0xffd640 : 0xffab1c,
      sign * 0.049,
      0.68 + i * 0.075,
      0,
      0,
      0,
      -sign * 0.42,
    )
  }
  const seeds = new Clay()
  for (const [x, z] of locations) seeds.ball(0xeeb967, x, 0.241, z, 0.085, 0.047, 0.054)
  const seed = seeds.mesh('fresh seed', paint(), false)
  root.add(seed)
  function repeated(c: Clay, name: string) {
    const src = c.mesh(name, paint())
    const plant = new T.InstancedMesh(src.geometry, src.material, locations.length)
    plant.name = name
    plant.castShadow = plant.receiveShadow = true
    plant.frustumCulled = false
    plant.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(plant)
    return plant
  }
  const shoots = repeated(crop, 'seedlings'),
    ears = repeated(wheat, 'grain heads')
  const tmp = new T.Object3D()
  function update(plot: Plot, lit: boolean) {
    moistened.visible = plot.water > 0
    moistened.scale.z = Math.max(0.02, 2.18 * Math.min(1, plot.water / (2 * U)))
    const age = plot.growth / 20 - (plot.first ? 0 : 15)
    const emerged = plot.planted && age >= 0
    seed.visible = !emerged && (plot.planted || plot.sow > 0)
    shoots.visible = emerged
    ears.visible = emerged && age >= 40
    if (!emerged) return
    const lifted = plot.growth > 0 || (lit && plot.water >= 2 * U)
    const maturity = T.MathUtils.clamp(age / 60, 0, 1)
    shoots.material.color.copy(lifted ? green : dry).lerp(ripe, Math.max(0, 3 * maturity - 2))
    ears.material.color.setRGB(1, 0.65 + 0.35 * maturity, 0.32 + 0.68 * maturity)
    const cut = plot.harvest >= 120 ? locations.length : plot.harvest >= 40 ? 4 : 0
    ears.count = locations.length - cut
    for (let i = 0; i < locations.length; i++) {
      const [x, z] = locations[i],
        size = 0.94 + 0.06 * Math.sin(i * 4.36)
      tmp.position.set(x, 0.23, z)
      tmp.rotation.set(0, i * 0.92, lifted ? Math.sin(i * 2.49) * 0.09 : i % 2 === 0 ? 0.47 : -0.47)
      tmp.scale.set(1.08, size * (lifted ? 0.66 + 0.41 * maturity : 0.45), 1.03)
      if (i < cut) tmp.scale.set(0.38, 0.12, 0.38)
      tmp.updateMatrix()
      shoots.setMatrixAt(i, tmp.matrix)
      if (i >= cut) ears.setMatrixAt(i - cut, tmp.matrix)
    }
    shoots.instanceMatrix.needsUpdate = ears.instanceMatrix.needsUpdate = true
  }
  return update
}

export function fields(scene: T.Scene, paint: Paint) {
  const beds = PLOTS.map((_, i) => bed(scene, paint, i))
  return (s: State) =>
    beds.forEach((draw, i) => {
      draw(s.water.plots[i], lightOnly(s, PLOTS[i]) || inSun(s, PLOTS[i]))
    })
}
