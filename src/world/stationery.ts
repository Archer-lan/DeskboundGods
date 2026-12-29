import * as T from 'three'
import { LAND, type Point, type State, type UiFrame } from '../contract'
import { U, SHOAL } from '../hydro'
import { rulerBridge, rulerBusy } from '../sim/farm'
import { local, wet } from '../sim/geometry'
import { at, Clay, interactive, type Paint } from './clay'
import { outline } from './tools'
import { bridgeWaterY } from './irrigation'

function onBook(p: Point) {
  return Math.abs(p.x - LAND.book.x) <= 3.35 && Math.abs(p.z - LAND.book.z) <= 2.2
}
function level(s: State, p: Point) {
  if (onBook(p)) return 1
  const at = local(SHOAL, p)
  if (Math.abs(at.x) <= 2.5 && Math.abs(at.z) <= 0.75) return 0.014
  if (wet(p)) return bridgeWaterY(s) + 0.012
  return 0.014
}

function paper(scene: T.Scene, paint: Paint) {
  const c = new Clay()
  c.box(0xefe2c8, 0, -0.019, 0, 2.55, 0.055, 2.1, 0.026)
  c.box(0xfff8e9, -0.015, 0.022, 0.012, 2.49, 0.046, 2.045, 0.021)
  c.box(0xe8ebd8, -0.986, 0.046, 0, 0.033, 0.018, 2)
  c.box(0xe8ebd8, 0.986, 0.046, 0, 0.033, 0.018, 2)
  c.box(0xe8ebd8, 0, 0.046, 0.894, 2.4, 0.018, 0.033)
  const napkin = c.mesh('folded paper', paint())
  const dye = new Clay()
  dye.box(0x8bc4ce, 0, 0.056, 0, 2.45, 0.015, 2.02, 0.007)
  const wetPatch = dye.mesh('absorbed into paper', paint(), false)
  const border = outline([2.55, 0.09, 2.1])
  const item = new T.Group()
  item.add(napkin, wetPatch, border)
  const visibleCorner = interactive(new T.Group(), 'paper')
  visibleCorner.add(item)
  scene.add(visibleCorner)
  // Only exposed paper participates in picking while tucked under the cover.
  let tucked = true
  for (const part of [napkin, wetPatch]) {
    const intersect = part.raycast.bind(part)
    part.raycast = (ray, hits) => {
      const first = hits.length
      intersect(ray, hits)
      if (tucked)
        for (let i = hits.length - 1; i >= first; i--) {
          const p = hits[i].point
          if (onBook({ x: p.x, z: -p.z })) hits.splice(i, 1)
        }
    }
  }
  return (s: State, ui: UiFrame) => {
    const drag = ui.preview?.id === 'paper' ? ui.preview : null
    const p = drag?.pose ?? s.water.paper
    tucked = !drag && s.water.paperTucked
    const dx = tucked ? -0.785 : 0,
      dz = tucked ? 0.38 : 0
    const h = tucked ? 0.048 : level(s, p) + 0.06 + (drag ? 0.42 : 0)
    item.position.set(-dx, 0, dz)
    const corner = {
      x: p.x + dx * Math.cos(p.angle) - dz * Math.sin(p.angle),
      z: p.z + dx * Math.sin(p.angle) + dz * Math.cos(p.angle),
    }
    at(visibleCorner, corner, h, p.angle)
    border.visible = !!drag && !drag.valid
    napkin.material.emissive.setHex(ui.hover === 'paper' && !drag ? 0x75390f : 0)
    const fraction = 0.135 + 0.865 * Math.sqrt(Math.max(0, 1 - s.water.paperLeft / (4 * U)))
    wetPatch.scale.set(fraction, 1, fraction)
    wetPatch.position.set(-1.218 * (1 - fraction), 0, -0.985 * (1 - fraction))
  }
}

function ruler(scene: T.Scene, paint: Paint) {
  const wood = new Clay()
  wood.box(0xecbe72, 0, 0, 0, 4, 0.05, 1.25, 0.022)
  for (let i = 0; i <= 20; i++) {
    const len = i % 5 === 0 ? 0.55 : i % 2 === 0 ? 0.34 : 0.23
    wood.box(0x775139, 1.85 - 0.185 * i, 0.028, 0.624 - len * 0.5, 0.032, 0.006, len)
  }
  wood.ring(0x955923, -1.73, 0.026, -0.31, 0.119, 0.029)
  const plank = interactive(wood.mesh('short ruler', paint()), 'ruler')
  const ghost = new T.Mesh(plank.geometry, paint())
  ghost.name = 'ruler preview'
  ghost.material.transparent = true
  ghost.material.depthWrite = false
  ghost.renderOrder = 5
  const border = outline([4, 0.05, 1.25])
  ghost.add(border)
  scene.add(plank, ghost)
  return (s: State, ui: UiFrame) => {
    const p = s.water.ruler
    const drag = ui.preview?.id === 'ruler' ? ui.preview : null
    const dest = drag?.pose ?? s.water.rulerPending
    const supporting = rulerBusy(s) || rulerBridge(s, p)
    plank.visible = !drag || supporting
    plank.material.emissive.setHex(ui.hover === 'ruler' && !drag ? 0x96521c : 0)
    at(plank, p, (supporting ? 0 : level(s, p)) + 0.025, p.angle)
    ghost.visible = !!dest
    if (!dest) return
    at(ghost, dest, Math.max(0.01, level(s, dest)) + (drag ? 0.36 : 0.1), dest.angle)
    ghost.material.opacity = drag ? 0.83 : 0.48
    border.visible = !!drag && !drag.valid
  }
}

export function stationery(scene: T.Scene, paint: Paint) {
  const tissue = paper(scene, paint),
    straightedge = ruler(scene, paint)
  return (s: State, ui: UiFrame) => {
    tissue(s, ui)
    straightedge(s, ui)
  }
}
