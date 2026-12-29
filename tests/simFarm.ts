// R2 productive-work replay. Uses real input except the explicitly marked
// flooded-start fixtures. No editing of crop, task, food or learning results.
import assert from 'node:assert/strict'
import { LAND, along } from '../src/contract'
import type { Point, Pose, State } from '../src/contract'
import { PLOTS, FLOOD, SHOAL, U, type Extra } from '../src/hydro'
import { waterTotal } from '../src/water'
import { bridgePose, create, dispatch, step, lightOnly } from '../src/sim'
import { crossing, rulerBridge } from '../src/sim/farm'

const results: Record<string, unknown> = {}
const verbose = process.argv.includes('--json')
const eq = (a: unknown, b: unknown, label = '') => assert.deepEqual(a, b, label || undefined)
const baseline = waterTotal(create().water)
const log = (s: State, kind: string) => s.log.filter((e) => e.kind === kind)
const times = (s: State, kind: string) => log(s, kind).map((e) => e.step)
const follow = (s: State, test: (s: State) => boolean, limit = 3000) => {
  const end = s.tick + limit
  while (!test(s) && s.tick < end) step(s)
  assert.ok(
    test(s),
    'deadline exceeded ' + JSON.stringify({ tick: s.tick, wait: s.wait, farm: s.runtime.farm }),
  )
}
const until = (s: State, t: number) => {
  assert.ok(t >= s.tick)
  while (s.tick < t) {
    step(s)
    eq(waterTotal(s.water), baseline, 'water balance at ' + s.tick)
  }
}
const run = (s: State, n: number) => until(s, s.tick + n)
function save(name: string, s: State) {
  eq(waterTotal(s.water), baseline)
  const total = 6 * log(s, 'collect').length + log(s, 'unload').length + 7 * log(s, 'harvest').length
  eq(total, s.eaten + s.stock + s.aid, 'duplicate or missing food')
  const kinds = [
    'sown',
    'scoop',
    'irrigate',
    'harvest',
    'deliver',
    'learned',
    'farmIndependent',
    'waterLearned',
    'independent',
    'recede',
    'rechecked',
    'sunlight',
    'drainHelp',
    'sunHelp',
    'waterClear',
    'waterCross',
    'passed',
  ]
  results[name] = {
    tick: s.tick,
    eaten: s.eaten,
    stock: s.stock,
    aid: s.aid,
    cap: s.water.capLeft / U,
    bowl: s.water.bowl / U,
    used: s.water.consumed / U,
    netWater: waterTotal(s.water),
    farm: s.runtime.farm.independent,
    haul: s.runtime.cartIndependent,
    station: s.station,
    facts: verbose
      ? s.log
      : s.log.filter((e) => kinds.includes(e.kind)).map((e) => [e.step, e.kind, e.field ?? e.trip]),
  }
}
function put(s: State, id: Extra, pose: Pose) {
  dispatch(s, { type: 'liftTool', id })
  dispatch(s, { type: 'putTool', id, pose })
  eq(s.water[id], pose)
}
function pour(s: State, at: Point, n = 44) {
  dispatch(s, { type: 'liftTool', id: 'cup' })
  dispatch(s, { type: 'tilt', at, on: true })
  run(s, n)
  dispatch(s, { type: 'dropTool' })
  run(s, 5)
}
const bridge = (s: State) => {
  dispatch(s, { type: 'place', id: 'pencil', pose: bridgePose() })
  assert.ok(s.bridge.cart)
}
const aim = (s: State, at: Point) => dispatch(s, { type: 'aim', at })
const capHome = { x: -12.5, z: 0.5, angle: 0 }
const across = { ...along(12, -2.75), angle: 0 }
const corridor = { x: 2, z: 0 }
const start = () => {
  const s = create()
  pour(s, PLOTS[0])
  eq(s.water.plots[0].water, 2 * U)
  eq(s.water.plots[0].growth, 0)
  return s
}
const origin = 49
const full = (n = 54) => {
  const s = start()
  pour(s, s.water.cap, n)
  return s
}
{
  const s = full()
  assert.ok(PLOTS.every((p) => lightOnly(s, p)))
  until(s, origin + 1100)
  eq(times(s, 'sown'), [origin + 1100])
  until(s, origin + 1219)
  eq([s.water.capLeft, s.water.bowl, s.sun], [2.5 * U, 0, false])
  run(s, 1)
  eq([s.water.capLeft, s.water.bowl, s.sun], [1.5 * U, U, false])
  until(s, origin + 1360)
  eq([s.water.plots[1].water, s.sun, s.runtime.farm.learned], [U, true, true])
  until(s, origin + 1500)
  eq([s.eaten, s.stock], [6, 1])
  until(s, origin + 1620)
  eq([s.water.capLeft, s.water.plots[1].water, s.water.plots[1].growth], [0.5 * U, 2 * U, 0])
  until(s, origin + 3420)
  eq(times(s, 'harvest'), [origin + 1500, origin + 3420])
  eq(
    log(s, 'harvest').map((e) => e.independent),
    [false, true],
  )
  eq([s.eaten, s.stock, s.water.consumed, s.independent, s.station], [6, 8, 4 * U, true, 'none'])
  save('R2-03/standard', s)
}
{
  const s = start()
  run(s, 100)
  aim(s, LAND.aim)
  run(s, 200)
  eq(s.water.plots[0].growth, 100)
  aim(s, LAND.field)
  until(s, origin + 1700)
  eq(times(s, 'harvest'), [origin + 1700])
  save('R2-03/no-light', s)

  const early = create()
  pour(early, PLOTS[1])
  eq([early.water.plots[1].water, early.water.plots[1].planted], [2 * U, false])
  run(early, 350)
  assert.ok(early.water.plots[1].growth > 0)
  aim(early, LAND.aim)
  const growth = early.water.plots[1].growth
  run(early, 100)
  eq(early.water.plots[1].growth, growth)
  aim(early, LAND.field)
  run(early, 1800)
  eq([early.eaten, early.stock, early.water.consumed, early.independent], [6, 1, 2 * U, false])
  save('R2-03/pre-watered', early)
}
{
  const s = full(34)
  until(s, origin + 1620)
  eq(
    log(s, 'irrigate').map((e) => e.amount),
    [U, 0.5 * U],
  )
  eq(s.water.plots[1].growth, 0)
  pour(s, s.water.cap, 14)
  run(s, 2100)
  eq(s.water.consumed, 4 * U)
  eq(log(s, 'harvest')[1].independent, false)
  save('R2-03/half-bowl', s)
}
{
  const s = full()
  until(s, origin + 3420)
  bridge(s)
  aim(s, LAND.aim)
  run(s, 960)
  aim(s, LAND.field)
  run(s, 1920)
  eq(s.station, 'passed')
  eq([s.runtime.farm.independent, s.runtime.cartIndependent], [true, true])
  eq(log(s, 'eat').length, 1)
  eq(s.stock, 20)
  save('R2-04/farm-then-cart', s)

  const t = start()
  until(t, origin + 1500)
  bridge(t)
  aim(t, LAND.aim)
  pour(t, PLOTS[1])
  until(t, origin + 1500 + 1200)
  eq(t.water.plots[1].growth, 0)
  aim(t, LAND.field)
  run(t, 2700)
  eq(
    log(t, 'harvest').map((e) => e.independent),
    [false, false],
  )
  eq(
    log(t, 'deliver').map((e) => e.borrowed),
    [true, true, false],
  )
  eq([t.stock, log(t, 'eat').length, t.station], [26, 1, 'passed'])
  save('R2-04/combined', t)

  const gift = full()
  dispatch(gift, { type: 'feed', at: LAND.village })
  run(gift, 80)
  dispatch(gift, { type: 'feed', at: LAND.village })
  until(gift, origin + 3420)
  eq([gift.eaten, gift.aid, gift.stock], [6, 6, 14])
  save('R2-04/gifts', gift)
}
for (const cut of [1219, 1220, 1240, 1620]) {
  const s = full()
  until(s, origin + cut)
  const saved = s.water.bowl
  put(s, 'cap', across)
  eq(s.water.bowl, saved)
  until(s, origin + 1740)
  eq(s.water.capLeft, cut === 1219 ? 2.5 * U : cut === 1620 ? 0.5 * U : 1.5 * U)
  eq(s.runtime.farm.learned, cut >= 1220)
  if (cut < 1620) eq(s.prayer, 4)
  put(s, 'cap', capHome)
  until(s, origin + 4000)
  eq(log(s, 'harvest')[1].independent, cut === 1620)
  eq(s.water.consumed, 4 * U)
  save('R2-05/move-' + cut, s)
}
function remote() {
  const s = full()
  until(s, origin + 1100)
  put(s, 'cap', across)
  aim(s, corridor)
  return s
}
{
  // A loaded trolley, a wet shoal and a distant cap. The field worker reaches
  // the occupied approach before the player places the ruler, then changes
  // lanes, waits at the dark end, and returns with water on the separate road.
  const s = full()
  until(s, origin + 1099)
  put(s, 'cap', across)
  bridge(s)
  aim(s, LAND.aim)
  run(s, 551)
  pour(s, SHOAL, 74)
  aim(s, { x: 1.4, z: -6.45 })
  run(s, 130)
  eq(s.runtime.farm.wait, '等人车先过桥')
  eq(s.cart.food, 6)
  eq(s.runtime.farm.path?.lane, 'pencil')
  const oldBridge = { ...s.pencil }
  put(s, 'ruler', SHOAL)
  run(s, 140)
  eq(s.runtime.farm.wait, '缺光')
  eq(s.water.bowl, 0)
  aim(s, corridor)
  follow(s, (s) => s.water.plots[1].water === 2 * U)
  eq(s.pencil, oldBridge)
  eq(
    log(s, 'waterCross')
      .slice(0, 2)
      .map((e) => [e.lane, e.bowl, e.cartOnBridge]),
    [
      ['ruler', 0, true],
      ['ruler', U, true],
    ],
  )
  eq(s.water.capLeft, 0.5 * U)
  eq(s.water.bowl, 0)
  eq(s.prayer, 0)
  save('R2-05/occupied-bridge-ruler-return', s)
}
{
  // Darkness interrupts a *full* bowl. Remove the old route, leave the same
  // worker waiting more than half a minute, then provide a different crossing.
  const s = remote()
  pour(s, SHOAL, 74)
  bridge(s)
  follow(s, (s) => s.water.bowl === U)
  eq(log(s, 'waterCross')[0].lane, 'pencil')
  aim(s, LAND.field)
  run(s, 50)
  eq(s.runtime.farm.wait, '缺光')
  dispatch(s, { type: 'place', id: 'pencil', pose: { x: 3.4, z: -7.1, angle: 0 } })
  eq(s.bridge.stable, false)
  const held = { ...s.people.braids }
  run(s, 650)
  eq([s.people.braids.x, s.people.braids.z], [held.x, held.z])
  eq([s.water.capLeft, s.water.bowl, s.runtime.farm.learned], [1.5 * U, U, false])
  put(s, 'ruler', SHOAL)
  aim(s, corridor)
  follow(s, (s) => s.water.plots[1].water === U)
  eq(
    log(s, 'waterCross')
      .slice(0, 2)
      .map((e) => e.lane),
    ['pencil', 'ruler'],
  )
  eq(log(s, 'scoop').length, 1)
  eq([s.water.capLeft, s.water.bowl], [1.5 * U, 0])
  save('R2-05/hold-and-reroute', s)
}
for (const lane of ['pencil', 'ruler', 'shoal'] as const) {
  const s = remote()
  run(s, 50)
  eq(s.runtime.farm.wait, '取水路断了')
  if (lane === 'pencil') bridge(s)
  else if (lane === 'ruler') {
    assert.ok(!rulerBridge(s, { ...SHOAL, angle: SHOAL.angle + Math.PI / 4 }))
    assert.ok(rulerBridge(s, SHOAL))
    put(s, 'ruler', SHOAL)
  }
  follow(s, (s) => crossing(s, lane), 900)
  follow(s, (s) => s.water.plots[1].water === 2 * U)
  eq([s.water.capLeft, s.water.bowl], [0.5 * U, 0])
  save('R2-05/' + lane, s)
}
for (const lane of ['pencil', 'ruler'] as const) {
  const s = remote()
  pour(s, SHOAL)
  if (lane === 'pencil') bridge(s)
  else put(s, 'ruler', SHOAL)
  follow(s, (s) => crossing(s, lane) && s.water.bowl > 0)
  run(s, 10)
  const snapshot = JSON.parse(JSON.stringify(s)) as State
  if (lane === 'ruler') {
    dispatch(s, { type: 'liftTool', id: 'ruler' })
    run(s, 3)
    run(snapshot, 3)
    eq(s.people.braids, snapshot.people.braids)
    dispatch(s, { type: 'putTool', id: 'ruler', pose: { x: 10, z: -6, angle: 0 } })
    assert.ok(s.water.rulerPending)
  } else {
    dispatch(s, { type: 'place', id: 'pencil', pose: { x: 3.4, z: -7.1, angle: 0 } })
    assert.ok(s.pending)
  }
  follow(s, (s) => !s.pending && !s.water.rulerPending)
  eq(s.water.bowl, U)
  eq(s.water.capLeft, 1.5 * U)
  eq(times(s, 'waterClear').length, 1)
  if (lane === 'pencil') bridge(s)
  else put(s, 'ruler', SHOAL)
  follow(s, (s) => s.water.plots[1].water === 2 * U)
  eq(log(s, 'scoop').length, 2)
  save('R2-05/remove-' + lane, s)
}
{
  // Player waters the bed during the return. The untouched bowl remains
  // a single physical quantity and is not erased by the next assignment.
  const s = full()
  until(s, origin + 1220)
  pour(s, PLOTS[1])
  run(s, 200)
  eq([s.water.bowl, s.water.plots[1].water], [U, 2 * U])
  eq(log(s, 'irrigate').length, 0)
  save('R2-05/no-double-watering', s)
}
for (const [action, open] of [
  ['natural', 700],
  ['lamp', 106],
  ['paper', 7],
] as const) {
  const s = create()
  bridge(s)
  const w = s.water
  // Start with a full low crossing; account for the water withdrawn from the cup.
  w.flood = 3.5 * U
  w.cupLeft -= w.flood
  w.flooded = w.danger = true
  if (action === 'lamp') aim(s, LAND.aim)
  if (action === 'paper') put(s, 'paper', { ...FLOOD, angle: 0 })
  until(s, open - 1)
  assert.ok(w.flooded && s.runtime.closed)
  run(s, 1)
  eq(times(s, 'recede'), [open])
  run(s, 79)
  assert.ok(s.runtime.closed)
  run(s, 1)
  eq(times(s, 'rechecked'), [open + 80])
  eq(s.runtime.closed, false)
  save('R2-07/' + action, s)
}
{
  const s = create()
  bridge(s)
  aim(s, LAND.aim)
  run(s, 960)
  aim(s, LAND.field)
  run(s, 840)
  eq(s.cart.trip, 2)
  eq(s.cart.borrowed, false)
  const w = s.water
  w.flood = 3.5 * U
  w.cupLeft -= w.flood
  w.danger = w.flooded = true
  const other = JSON.parse(JSON.stringify(s)) as State
  put(s, 'paper', { ...FLOOD, angle: 0 })
  follow(s, (s) => log(s, 'deliver').length === 2)
  follow(other, (s) => log(s, 'deliver').length === 2)
  eq(log(s, 'deliver')[1].borrowed, true)
  eq(log(other, 'deliver')[1].borrowed, false)
  eq(log(s, 'drainHelp').length, 1)
  save('R2-07/assisted-reopening', s)
  save('R2-07/natural-reopening', other)
}
{
  const s = full()
  until(s, origin + 3420)
  bridge(s)
  aim(s, { x: 4, z: 0 })
  run(s, 20)
  eq(s.cart.trip, 0)
  dispatch(s, { type: 'sunlight', at: along(16) })
  run(s, 300)
  eq(s.cart.phase, 'load')
  eq(log(s, 'sunHelp').length, 1)
  eq(
    log(s, 'borrow').map((e) => e.source),
    ['lamp', 'sunlight'],
  )
  run(s, 200)
  eq(s.water.sun, null)
  aim(s, LAND.aim)
  run(s, 480)
  eq(log(s, 'deliver')[0].borrowed, true)
  save('R2-08/sun-road', s)
}
for (const needed of [true, false]) {
  const s = full()
  until(s, origin + 1620)
  assert.ok(s.sun)
  if (needed) aim(s, LAND.aim)
  dispatch(s, { type: 'sunlight', at: PLOTS[1] })
  assert.ok(s.water.sun && !s.sun)
  run(s, 400)
  eq(s.water.plots[1].growth, 400)
  run(s, 1)
  eq(s.water.sun, null)
  eq(s.water.plots[1].growth, needed ? 400 : 401)
  aim(s, LAND.field)
  run(s, 1400)
  eq(log(s, 'harvest')[1].independent, !needed)
  eq(s.sun, !needed)
  save('R2-08/solar-' + (needed ? 'needed' : 'redundant'), s)
}
console.log(
  JSON.stringify(
    { version: '0.2.0', scope: 'R2 work and distribution', hz: 20, origin, results },
    null,
    verbose ? 2 : 0,
  ),
)
