// R4 single-basket fix. Exercise the real 20 Hz simulation and renderer objects
// together, including changes made between a command and the next tick.
import assert from 'node:assert/strict'
import * as T from 'three'
import { createActors } from '../src/actors'
import { LAND, PEOPLE, type State, type UiFrame } from '../src/contract'
import { STORE, STORE_GRIP, publicBasketPose } from '../src/night'
import { validProgress } from '../src/session'
import { bridgePose, create, dispatch, step } from '../src/sim'
import { startFlood } from '../src/sim/emergency'
import { scenario } from '../src/sim/fixtures'
import { heading } from '../src/sim/geometry'
import { store } from '../src/sim/town'
import { village } from '../src/world/village'

const scene = new T.Scene()
const paint = () => new T.MeshStandardMaterial({ vertexColors: true })
const render = village(scene, paint),
  actors = createActors(scene, paint)
const original = scene.getObjectByName('public basket') as T.Mesh
const palm = scene.getObjectByName('relief basket') as T.Mesh
const shape = original.geometry
const ui: UiFrame = { time: 0, hover: null, lifted: null, follow: null, preview: null, debug: false }
const eq = (a: unknown, b: unknown) => assert.deepEqual(a, b)
const copy = (s: State): State => JSON.parse(JSON.stringify(s))
const results: Record<string, unknown> = {}
const ticks = (s: State, n: number) => {
  for (let i = 0; i < n; i++) step(s)
}
const toggle = (s: State) => dispatch(s, { type: 'switch' })
const tray = (s: State) => s.night.couriers.find((c) => c.target === 6)
let checked = 0

function frame(s: State, name?: string) {
  assert.ok(validProgress(s))
  ui.time = s.tick / 20
  render(s, ui)
  actors.update(s, ui)
  scene.updateMatrixWorld(true)
  const visible: T.Object3D[] = []
  scene.traverseVisible((o) => {
    if (o.name.toLowerCase().includes('basket')) visible.push(o)
  })
  const carried = visible.filter((o) => o.name === 'Empty basket')
  eq(visible.length, 2)
  assert.ok(visible.includes(original) && original.geometry === shape)
  eq(original.scale.toArray(), [1.34, 1.2, 1.34])
  eq(palm.position.toArray(), [-2.68, 0, 3.47])
  // R4b: the search happens in the stationary basket, including during prayer.
  eq(carried.length, 0)
  eq(palm.visible, true)
  for (const [o, amount] of [
    [original, s.stock],
    [palm, s.aid],
  ] as const) {
    const load = o.getObjectByName('stored portions') as T.Mesh
    eq(load.visible, amount > 0)
    eq(
      load.geometry.drawRange.count,
      (load.geometry.getAttribute('position').count / 18) * Math.min(18, amount),
    )
  }
  const grip = publicBasketPose(s, ui.time)
  if (grip) {
    eq(
      PEOPLE.filter((id) => s.people[id].motion === 'publicBasket'),
      [grip.id],
    )
    eq([s.stock, s.night.plates.filter(Boolean).length, s.night.gift], [0, 6, null])
    const p = s.people[grip.id]
    eq([p.x, p.z, p.angle], [STORE_GRIP.x, STORE_GRIP.z, heading(STORE_GRIP, STORE)])
    // Check actual hand centres against the lifted mesh's local wall.
    const joints = scene.getObjectByName(grip.id)!.getObjectByName('Joints') as T.InstancedMesh
    for (const i of [2, 7]) {
      const m = new T.Matrix4()
      joints.getMatrixAt(i, m)
      const hand = original.worldToLocal(joints.localToWorld(new T.Vector3().setFromMatrixPosition(m)))
      assert.ok(Math.abs(hand.y - 0.19) < 0.001)
      assert.ok(Math.abs(Math.hypot(hand.x, hand.z) - 0.345) < 0.025)
    }
  } else {
    eq(original.position.toArray(), [STORE.x, 0, -STORE.z])
    eq(original.quaternion.toArray(), [0, 0, 0, 1])
  }
  checked++
  if (name)
    results[name] = {
      step: s.tick,
      aid: s.aid,
      stock: s.stock,
      visible: visible.map((o) => o.name),
      farmer: s.people.farmer.motion,
      owner: grip?.id ?? null,
      tilt: original.rotation.z,
      need: s.runtime.town.lastNeed,
      plates: s.night.plates.filter(Boolean).length,
      inHand: tray(s)?.food?.id ?? null,
      gift: s.night.gift?.id ?? null,
      served: s.night.served,
    }
}
const start = create()
ticks(start, 35)
frame(start, 'opening')
assert.ok(!scene.getObjectByName('braids')!.getObjectByName('Empty basket')?.visible)
assert.ok(palm.visible)

const short = scenario('shortAid')!
const plates = copy(short).night.plates
eq([short.stock, short.aid, short.night.plates.filter(Boolean).length], [0, 1, 6])
frame(short, 'shortAid/approach')
for (let i = 0; i < 100 && short.people.farmer.motion !== 'publicBasket'; i++) {
  step(short)
  frame(short)
}
for (let i = 0; i < 26; i++) {
  step(short)
  frame(short)
}
frame(short, 'shortAid/show')
assert.ok(original.rotation.z < -0.8 && original.position.y > 0.4)
eq(short.people.farmer.motion, 'publicBasket')
const held = copy(short)
for (let i = 0; i < 30; i++) {
  step(short)
  frame(short)
}
frame(short, 'shortAid/return')
eq([short.people.farmer.motion, short.people.farmer.angle], ['point', heading(STORE_GRIP, LAND.box)])
eq(short.night.plates, plates)

const resumed = copy(held)
toggle(resumed)
frame(resumed, 'switch/immediate')
step(resumed)
assert.ok(!PEOPLE.some((id) => resumed.people[id].motion === 'publicBasket'))
toggle(resumed)
ticks(resumed, 100)
frame(resumed, 'switch/resumed')
eq(resumed.night.plates, plates)
eq(resumed.aid, 1)

// Inject only the interruption itself at the exact grip frame. A normal
// loaded cart already pre-empts that grip before reaching the bridge.
const flood = copy(held)
flood.runtime.emergency.pair = true
flood.runtime.phase = 'back'
flood.cart.food = 6
flood.cart.driver = 'farmer'
startFlood(flood)
step(flood)
eq([flood.hazard.victims[0].id, flood.people.farmer.motion], ['farmer', 'drift'])
assert.ok(!PEOPLE.some((id) => flood.runtime.town.working[id] === 'watch'))
frame(flood, 'interruption/rescue')
const receipt = copy(held)
store(receipt, 'trip', 8, 1)
frame(receipt, 'interruption/refill')
step(receipt)
assert.ok(tray(receipt))
frame(receipt, 'interruption/assigned')

// Real replenishment and real carriers. A gift remains in the relief basket.
dispatch(held, { type: 'feed', at: LAND.village })
ticks(held, 210)
eq([held.stock, held.aid, held.night.gift], [0, 7, null])
frame(held, 'shortAid/extra-gift')
for (const s of [held, scenario('short')!]) {
  dispatch(s, { type: 'place', id: 'pencil', pose: bridgePose() })
  for (let i = 0; i < 800 && !s.cart.food && !s.runtime.foodOnBack; i++) step(s)
  assert.ok(s.cart.food || s.runtime.foodOnBack)
  const witness = s.people[PEOPLE.find((id) => s.runtime.town.working[id] === 'watch')!]
  eq(
    [witness.motion, witness.angle],
    ['point', heading(witness, s.cart.food ? s.cart : s.people[s.cart.driver])],
  )
  frame(s, s.cart.food ? 'incoming/cart' : 'incoming/on-foot')
  for (let i = 0; i < 1000 && s.night.served < 0; i++) {
    step(s)
    assert.ok(!PEOPLE.some((id) => ['basket', 'publicBasket'].includes(s.people[id].motion)))
  }
  assert.ok(s.night.served >= 0)
  eq(s.log.filter((e) => e.kind === 'feast').length, 1)
}
frame(held, 'shortAid/served')
eq(held.night.plates, plates)
eq([held.aid, held.stock, held.night.gift?.batch], [7, 0, 8])

const seventh = scenario('seventhEmpty')!
const meal = tray(seventh)!.food
assert.ok(meal)
eq(seventh.stock, 0)
eq(seventh.people.farmer.motion, 'point')
frame(seventh, 'seventhEmpty/in-hand')
toggle(seventh)
ticks(seventh, 21)
eq(tray(seventh)?.food, meal)
frame(seventh, 'seventhEmpty/paused')
toggle(seventh)
for (let i = 0; i < 210; i++) {
  step(seventh)
  frame(seventh)
}
eq(seventh.night.gift, meal)
eq(seventh.night.served, seventh.night.invited + 900 + 21)
eq(seventh.log.filter((e) => e.kind === 'tray').length, 7)
frame(seventh, 'seventhEmpty/served')
console.log(JSON.stringify({ checked, results }, null, process.argv.includes('--json') ? 2 : 0))
