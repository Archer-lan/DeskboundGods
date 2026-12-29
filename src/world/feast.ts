import * as T from 'three'
import type { State, UiFrame } from '../contract'
import { EMPTY, PLATES, SEATS, STORE, TABLE, TABLE_Y, type Meal } from '../night'
import { makeDish } from '../actors/models'
import { at, Clay, type Paint } from './clay'
import { halo } from './evening'
import { dishWorld } from './dish'
import { moonPlate, serving } from './menu'

function furniture(scene: T.Scene, paint: Paint) {
  const c = new Clay()
  for (const sign of [-1, 1]) {
    for (const side of [-1, 1]) {
      c.box(0x753d26, sign * 1.791, 0.182, 0.876 * side, 0.208, 0.364, 0.184, 0.053)
    }
    c.box(0x8c422a, 1.81 * sign, 0.253, 0, 0.169, 0.118, 1.788, 0.042)
  }
  c.box(0x6a3927, 0, 0.321, 0, 4.21, 0.134, 2.097, 0.061)
  c.box(0xbf7043, 0, 0.406, 0, 4.4, 0.14, 2.3, 0.069)
  c.box(0xd18a4d, 0, 0.467, 0, 4.353, 0.026, 2.26, 0.012)
  c.box(0xab3830, 0, 0.481, 0, 4.37, 0.014, 0.796, 0.006)
  for (const side of [-1, 1]) {
    c.box(0xffcb6c, 0, 0.491, side * 0.334, 4.34, 0.008, 0.031)
    c.box(0xa0312b, side * 2.18, 0.343, 0, 0.04, 0.29, 0.804, 0.019)
    c.box(0xd89236, side * 2.197, 0.219, 0, 0.014, 0.042, 0.793)
  }
  const wood = c.mesh('feast table', paint())
  scene.add(at(wood, TABLE))

  const stools = new Clay()
  for (const [id, p] of Object.entries(SEATS)) {
    const h = id === 'child' ? 0.32 : 0.22
    stools.cylinder(0x783922, p.x, h * 0.39, -p.z, 0.181, 0.254, h * 0.79, 12)
    stools.cylinder(0xca7940, p.x, h - 0.042, -p.z, 0.296, 0.284, 0.084, 16)
  }
  stools.box(0x845039, EMPTY.x, 0.093, -EMPTY.z, 0.757, 0.184, 0.437, 0.087)
  stools.box(0xefab55, EMPTY.x, 0.174, -EMPTY.z, 0.875, 0.092, 0.533, 0.046)
  stools.box(0xe27e39, EMPTY.x, 0.213, -EMPTY.z, 0.647, 0.02, 0.458, 0.009)
  const seats = stools.mesh('six stools and open seat', paint())
  scene.add(seats)
  return (s: State) => {
    const setup = s.night.setup
    wood.visible = setup > 0
    wood.scale.y = T.MathUtils.smoothstep(setup, 0, 100)
    seats.visible = setup > 74
    seats.scale.y = T.MathUtils.smoothstep(setup, 74, 111)
  }
}

function lanterns(scene: T.Scene, paint: Paint) {
  const body = new Clay(),
    silk = new Clay()
  body.cylinder(0x75462d, 0, 0.474, 0, 0.052, 0.071, 0.94, 10)
  body.cylinder(0x814028, 0, 0.124, 0, 0.148, 0.17, 0.247, 12)
  body.cylinder(0x873b21, 0, 1.032, 0, 0.201, 0.106, 0.073, 12)
  body.cylinder(0xa24220, 0, 1.475, 0, 0.112, 0.198, 0.083, 12)
  body.ring(0xb47337, 0, 1.542, 0, 0.067, 0.017, 0)
  silk.ball(0xff9928, 0, 1.261, 0, 0.222, 0.236, 0.222)
  for (const d of [-0.128, 0, 0.128])
    silk.ring(0xffcf62, 0, 1.261 + d, 0, 0.22 - 0.19 * Math.abs(d), 0.022)
  const lantern = body.mesh('festival lantern', paint())
  const light = silk.mesh('lantern silk', paint(), false)
  light.material.emissive.setHex(0xff6e16)
  const glow = halo(2.35, 0xff9a33)
  glow.position.y = 1.261
  lantern.add(light, glow)
  const lights = [
    { x: TABLE.x - 2.155, z: TABLE.z + 1.42 },
    { x: TABLE.x + 2.155, z: TABLE.z + 1.42 },
    { x: STORE.x - 0.91, z: STORE.z - 0.4 },
  ].map((p, i) => {
    const object = at(lantern.clone(), p)
    if (i === 2) object.scale.setScalar(0.73)
    scene.add(object)
    return object
  })
  const candles = new Clay()
  for (const x of [-0.82, 0.94]) {
    candles.cylinder(0xf6d09a, x, 0.082, 0, 0.089, 0.095, 0.162, 14)
    candles.cylinder(0x99301f, x, 0.033, 0, 0.129, 0.118, 0.06, 12)
    candles.ball(0xffdc68, x, 0.21, 0, 0.047, 0.086, 0.045)
  }
  const pair = candles.mesh('two votives', paint(), false)
  pair.material.emissive.setHex(0x632009)
  for (const x of [-0.82, 0.94]) {
    const sparkle = halo(0.91)
    sparkle.position.set(x, 0.198, 0)
    pair.add(sparkle)
  }
  scene.add(at(pair, TABLE, TABLE_Y))
  return (s: State) => {
    lights.forEach((o, i) => {
      o.visible = s.night.setup > i * 30
    })
    pair.visible = s.night.setup >= 140
  }
}

function food(group: T.Object3D, paint: Paint, bottom: number) {
  const portion = serving('plot', paint()),
    biscuit = serving('trip', paint())
  portion.position.y = biscuit.position.y = bottom
  group.add(portion, biscuit)
  return (meal: Meal | null) => {
    portion.visible = meal?.source === 'plot'
    biscuit.visible = meal?.source === 'trip'
  }
}

function places(scene: T.Scene, paint: Paint) {
  const mat = paint()
  const plates = PLATES.slice(0, 6).map((p, i) => {
    const tray = moonPlate(mat)
    const place = at(new T.Group(), p, TABLE_Y + 0.045, i * 0.11)
    place.add(tray)
    scene.add(place)
    return { place, set: food(place, paint, 0.01) }
  })
  const gift = new T.Group()
  gift.name = 'blue-rimmed dish'
  const dish = makeDish(paint())
  gift.add(dish)
  const set = food(gift, paint, 0.043)
  const ring = new Clay()
  ring.ring(0x268aff, 0, 0.054, 0, 0.357, 0.031)
  const shine = ring.mesh('blue line', paint(), false)
  shine.material.emissive.setHex(0x238aff)
  gift.add(shine)
  scene.add(gift)

  return (s: State, ui: UiFrame) => {
    const n = s.night
    plates.forEach(({ place, set }, i) => {
      place.visible = !!n.plates[i] || n.setup >= 112 + i * 35
      set(n.plates[i])
    })
    const ready = n.served >= 0 && n.taken < 0
    gift.visible = n.setup >= 300 || !!n.gift
    gift.userData.pick = ready ? 'gift' : undefined
    gift.userData.anchor = ready
    const p = dishWorld(s)
    at(gift, p, p.y, -0.44 * (1 - T.MathUtils.smoothstep(n.offer, 0, 20)))
    set(n.gift)
    const draw = ui.hover === 'gift' ? 1 : T.MathUtils.clamp((s.tick - n.served) / 12, 0, 1)
    shine.visible = ready && (ui.hover === 'gift' || s.tick - n.served < 24)
    shine.geometry.setDrawRange(
      0,
      Math.floor((shine.geometry.getAttribute('position').count * draw) / 3) * 3,
    )
    dish.material.emissive.setHex(ready && ui.hover === 'gift' ? 0x634313 : 0)
  }
}

export function feast(scene: T.Scene, paint: Paint) {
  const furnitureFrame = furniture(scene, paint)
  const light = lanterns(scene, paint)
  const serve = places(scene, paint)
  return (s: State, ui: UiFrame) => {
    furnitureFrame(s)
    light(s)
    serve(s, ui)
  }
}
