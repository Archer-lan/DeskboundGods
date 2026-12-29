import * as T from 'three'
import type { State, Point } from './contract'
import { MURAL } from './night'
import { PLOTS } from './hydro'
import { curve } from './cinema'
import { dishWorld } from './world/dish'
import { halo } from './world/evening'

export function makeReview(scene: T.Scene) {
  const hand = new T.Group()
  scene.add(hand)
  const gold = new T.MeshStandardMaterial({
    color: 0xffd486,
    emissive: 0xff8828,
    emissiveIntensity: 0.68,
    roughness: 0.73,
    transparent: true,
    depthWrite: false,
  })
  const sphere = new T.SphereGeometry(1, 22, 14)
  function pad(parent: T.Object3D, dx: number, dy: number, dz: number, x: number, y: number, z: number) {
    const mesh = new T.Mesh(sphere, gold)
    mesh.position.set(x, y, z)
    mesh.scale.set(dx, dy, dz)
    parent.add(mesh)
    return mesh
  }
  pad(hand, 0.345, 0.11, 0.365, 0, 0, 0.072)
  pad(hand, 0.244, 0.1, 0.327, 0.007, -0.027, 0.34).rotation.x = 0.15
  const fingers: T.Group[] = []
  for (let i = 0; i < 4; i++) {
    const length = [0.31, 0.4, 0.45, 0.38][i],
      pivot = new T.Group()
    const radius = 0.075 + i * 0.002
    hand.add(pivot)
    pivot.position.set((i - 1.5) * 0.152, -0.01, -0.121)
    pivot.rotation.y = (1.5 - i) * 0.13
    pad(pivot, radius, 0.075, length * 0.39, 0, 0, -length * 0.23)
    const tip = pad(pivot, radius * 0.94, 0.073, length * 0.33, 0, 0.035, -length * 0.71)
    tip.rotation.x = 0.3
    fingers.push(pivot)
  }
  const thumb = new T.Group()
  hand.add(thumb)
  thumb.position.set(0.233, -0.013, 0.17)
  thumb.rotation.y = -0.76
  pad(thumb, 0.118, 0.103, 0.223, 0, 0, -0.085)
  pad(thumb, 0.093, 0.092, 0.169, -0.04, 0.068, -0.313).rotation.set(0.38, 0.34, 0)
  const light = halo(1.56, 0xffbb4c)
  hand.add(light)
  const leads = Array.from({ length: 18 }, () => {
    const star = halo(0.17, 0xffd785)
    scene.add(star)
    return star
  })
  const place = (a: Point, b: Point, start: number, h: number, h2 = h) => {
    for (let i = 0; i < leads.length; i++) {
      const obj = leads[i],
        f = start - i * 0.016
      obj.visible = f >= 0 && f <= 1
      if (!obj.visible) continue
      const k = Math.sin(Math.PI * f)
      obj.position.set(a.x + (b.x - a.x) * f, h + (h2 - h) * f + 0.223 * k, -(a.z + (b.z - a.z) * f))
      obj.material.opacity = (1 - i / leads.length) * Math.min(1, k * 6)
      obj.scale.setScalar(
        (h2 - h > 0.01 ? (i === 0 ? 0.18 : 0.093) : i === 0 ? 0.4 : 0.22) *
          (1 - (i / leads.length) * 0.5),
      )
    }
  }
  return (s: State) => {
    const n = s.night,
      t = n.review
    hand.visible = t >= 0 && t < 60
    if (hand.visible) {
      const p = dishWorld(s),
        k = curve(t / 24),
        visibility = curve(t / 14) * curve((60 - t) / 13)
      hand.position.set(p.x, p.y - 0.094 - 0.26 * (1 - k), -p.z + 0.27 * (1 - k))
      hand.rotation.y = -0.23 * (1 - k) - 0.16
      hand.rotation.x = 0.12 * (1 - k)
      hand.scale.setScalar(0.77 + 0.23 * k)
      gold.opacity = 0.91 * visibility
      light.material.opacity = 0.44 * visibility
      for (const [i, o] of fingers.entries()) o.rotation.x = 0.14 + 0.22 * curve((t - i * 2) / 29)
      thumb.rotation.x = 0.16 + 0.26 * k
    }
    if (t >= 7 && t <= 57) {
      const p = dishWorld(s)
      place(
        { x: p.x + 0.38, z: p.z - 0.34 },
        { x: p.x - 0.34, z: p.z + 0.01 },
        (t - 7) / 40,
        p.y + 0.04,
        p.y + 0.18,
      )
    } else if (n.reviewLength >= 200 && t >= 74 && t <= 119) {
      place(
        { x: MURAL.x - 0.47, z: MURAL.z - 0.655 },
        { x: MURAL.x + 0.48, z: MURAL.z - 0.655 },
        (t - 74) / 35,
        0.78,
        0.82,
      )
    } else if (n.reviewLength === 300 && t >= 148 && t < 220) {
      if (n.story === 'water') place(s.water.cap, PLOTS[1], (t - 148) / 56, 0.49, 0.27)
      else if (s.lamps.length) place(s.lamps[s.lamps.length - 1], s.lamps[0], (t - 148) / 56, 0.99)
    } else for (const p of leads) p.visible = false
  }
}
