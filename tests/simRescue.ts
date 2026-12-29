// R4 interruption tests. A checkpoint may position workers and water before
// a hazard. Every consequence, including handover, is advanced by step().
import assert from 'node:assert/strict'
import { LAND, along, type Point, type State } from '../src/contract'
import { FLOOD, PLOTS, U } from '../src/hydro'
import { waterTotal } from '../src/water'
import { create, dispatch, step, bridgePose } from '../src/sim'
import { scenario } from '../src/sim/fixtures'
import { validProgress } from '../src/session'

const results: Record<string, unknown> = {}
const prayers: Record<string, string[]> = {}
const verbose = process.argv.includes('--json')
const eq = (a: unknown, b: unknown, label = '') => assert.deepEqual(a, b, label || undefined)
const duplicate = (s: State): State => JSON.parse(JSON.stringify(s))
const events = (s: State, k: string) => s.log.filter((e) => e.kind === k)
const times = (s: State, k: string) => events(s, k).map((e) => e.step)
const aim = (s: State, at: Point) => dispatch(s, { type: 'aim', at })
const light = (s: State) => dispatch(s, { type: 'switch' })
const feed = (s: State) => dispatch(s, { type: 'feed', at: LAND.village })
const replay = (s: State) => dispatch(s, { type: 'pray' })
const bridge = (s: State) => dispatch(s, { type: 'place', id: 'pencil', pose: bridgePose() })
const start = (k: string) => {
  const s = scenario(k)
  assert.ok(s, k)
  return s
}
const water = waterTotal(create().water)
let checked = 0
function verify(s: State) {
  const n = s.night,
    h = s.hazard,
    t = s.runtime.town
  eq(waterTotal(s.water), water, 'water conservation at ' + s.tick)
  eq(s.stock, t.food.length)
  const all = [
    ...t.food,
    ...n.plates,
    n.gift,
    ...n.couriers.map((c) => c.food),
    t.sites.granary.sack,
  ].filter(Boolean)
  eq(all.length, t.serial, 'public food balance at ' + s.tick)
  eq(new Set(all.map((m) => m!.id)).size, all.length, 'single owner')
  assert.ok(h.trust >= 0 && h.trust <= 3)
  assert.ok(h.victims.every((v) => v.progress >= 0 && v.progress <= 1))
  if (h.start >= 0 && h.end < 0) {
    eq(s.pending, null)
    assert.ok(s.cart.food > 0)
  }
  checked++
}
function run(s: State, count: number) {
  assert.ok(count >= 0)
  for (let i = 0; i < count; i++) {
    step(s)
    verify(s)
  }
}
const until = (s: State, t: number) => run(s, t - s.tick)
const follow = (s: State, done: () => boolean, limit = 2600) => {
  const end = s.tick + limit
  while (!done() && s.tick < end) run(s, 1)
  assert.ok(
    done(),
    'timeout ' + JSON.stringify({ tick: s.tick, wait: s.wait, hazard: s.hazard, cart: s.cart }),
  )
}
function save(name: string, s: State) {
  const n = s.night
  verify(s)
  // Temporary saves release pointer capture and keep water already airborne.
  const snapshot = duplicate(s)
  Object.assign(snapshot.water, { held: null, tilting: false, tilt: 0, stream: 0 })
  assert.ok(validProgress(snapshot), name + ' snapshot')
  for (const f of events(s, 'pray')) {
    const list = (prayers[String(f.prayer)] ??= [])
    if (!list.includes(name)) list.push(name)
  }
  const income =
    6 * events(s, 'collect').length + events(s, 'unload').length + 7 * events(s, 'harvest').length
  eq(income, s.eaten + s.aid + s.runtime.town.serial)
  eq(events(s, 'load').length, events(s, 'unload').length + s.cart.food + s.runtime.foodOnBack)
  for (const k of ['jointMural', 'invite', 'feast', 'take', 'eat'])
    assert.ok(events(s, k).length <= 1, k)
  for (const f of events(s, 'deliver')) {
    eq(events(s, 'deliver').filter((x) => x.trip === f.trip).length, 1)
    eq(
      events(s, 'load').filter((x) => x.trip === f.trip).length,
      events(s, 'unload').filter((x) => x.trip === f.trip).length,
    )
  }
  const kinds = [
    'pending',
    'cancel',
    'discardMove',
    'distress',
    'reach',
    'landed',
    'recovered',
    'allSafe',
    'rescueHandover',
    'recede',
    'rechecked',
    'drainHelp',
    'sunHelp',
    'loss',
    'safeTrip',
    'thanks',
    'pray',
    'joint',
    'fieldResolved',
    'roadResolved',
    'jointMural',
    'learned',
    'deliver',
    'independent',
    'invite',
    'lastMeal',
    'giftReady',
    'feast',
    'take',
    'reviewStop',
    'relocate',
  ]
  results[name] = {
    tick: s.tick,
    cart: s.cart,
    stock: s.stock,
    eaten: s.eaten,
    aid: s.aid,
    prayer: s.prayer,
    sun: s.sun,
    hazard: s.hazard,
    water: waterTotal(s.water),
    invited: n.invited,
    served: n.served,
    taken: n.taken,
    plates: n.plates,
    gift: n.gift,
    inTransit: n.couriers.filter((c) => c.food),
    review: n.review,
    facts: verbose
      ? s.log
      : s.log
          .filter((e) => kinds.includes(e.kind))
          .map((e) => [e.step, e.kind, e.id ?? e.part ?? e.trip, e.by ?? e.reason ?? e.borrowed]),
  }
}
function pour(s: State, at: Point, steps = 44) {
  dispatch(s, { type: 'liftTool', id: 'cup' })
  dispatch(s, { type: 'tilt', at, on: true })
  run(s, steps)
  dispatch(s, { type: 'dropTool' })
  run(s, 5)
}
function paper(s: State, at: Point = FLOOD) {
  dispatch(s, { type: 'liftTool', id: 'paper' })
  dispatch(s, { type: 'putTool', id: 'paper', pose: { ...at, angle: 0 } })
}
function repeat(s: State, expected: number) {
  eq(s.prayer, expected)
  const n = events(s, 'pray').length
  const before = [s.hazard.trust, s.stock, s.aid, s.sun]
  replay(s)
  replay(s)
  eq(events(s, 'pray').length, n + 1)
  eq([s.hazard.trust, s.stock, s.aid, s.sun], before)
}
{
  const s = start('withdraw')
  assert.ok(s.bridge.supported && s.cart.food === 6)
  const before = duplicate(s)
  dispatch(s, { type: 'cancel' })
  eq(duplicate(s), before)
  dispatch(s, { type: 'place', id: 'eraser', pose: create().eraser })
  run(s, 30)
  assert.ok(s.pending)
  const resumed = duplicate(s)
  dispatch(resumed, { type: 'cancel' })
  eq(resumed.eraser, before.eraser)
  until(resumed, 960)
  eq(times(resumed, 'deliver'), [960])
  eq([resumed.cart.food, resumed.eaten], [0, 6])
  save('R4-01/withdraw-cancel', resumed)
}
{
  const s = start('withdrawFlood')
  const before = s.eraser
  assert.ok(s.pending && s.water.drops.length > 0)
  run(s, 2)
  eq([s.pending, s.cart.food, s.hazard.start], [null, 6, 776])
  eq(events(s, 'discardMove').length, 1)
  const restored = duplicate(s)
  run(s, 900)
  run(restored, 900)
  eq(duplicate(s), restored)
  eq([s.bridge.supported, s.eraser, s.eaten], [true, before, 6])
  eq(events(s, 'deliver').length, 1)
  eq(events(s, 'loss').length, 1)
  save('R4-01/flood-aborts-withdrawal', s)
}
for (const fieldFirst of [true, false]) {
  const s = start('joint')
  repeat(s, 8)
  if (fieldFirst) {
    pour(s, PLOTS[0], 34)
    run(s, 2)
    repeat(s, 5)
    eq(s.hazard.fieldResolved, true)
    paper(s)
  } else {
    paper(s)
    follow(s, () => s.hazard.roadResolved)
    repeat(s, 3)
    eq(s.hazard.fieldResolved, false)
    pour(s, PLOTS[0], 34)
  }
  eq(
    events(s, 'pray').map((e) => e.part),
    ['both', fieldFirst ? 'road' : 'field'],
  )
  follow(s, () => s.hazard.mural)
  run(s, 100)
  eq(events(s, 'fieldResolved').length, 1)
  eq(events(s, 'roadResolved').length, 1)
  eq(events(s, 'jointMural').length, 1)
  eq([s.runtime.emergency.method, s.runtime.emergency.fieldMethod], ['paper', 'cup'])
  save('R4-02/' + (fieldFirst ? 'field-first' : 'road-first'), s)
}
{
  const s = start('jointEarly')
  paper(s)
  pour(s, PLOTS[0], 34)
  run(s, 520)
  eq([s.hazard.joint, s.hazard.mural], [false, false])
  eq(events(s, 'joint').length, 0)
  eq(events(s, 'deliver').length, 3)
  save('R4-02/early', s)
}
for (const heat of [false, true]) {
  const s = start('joint')
  if (heat) aim(s, LAND.aim)
  follow(s, () => s.hazard.roadResolved)
  aim(s, LAND.field)
  pour(s, PLOTS[0], 34)
  run(s, 2)
  eq([s.hazard.mural, s.runtime.emergency.method], [true, heat ? 'light' : 'bank'])
  save('R4-02/' + (heat ? 'assisted-drying' : 'natural-drying'), s)
}
{
  const s = create()
  repeat(s, 1)
  feed(s)
  follow(s, () => s.eaten === 6)
  assert.ok(s.tick <= 160)
  run(s, 80)
  repeat(s, 2)
  const t = s.hazard.trust
  feed(s)
  run(s, 240)
  eq([s.hazard.trust, s.aid], [t, 6])
  repeat(s, 5)
  bridge(s)
  run(s, 90)
  repeat(s, 6)
  aim(s, LAND.aim)
  run(s, 960)
  eq([s.eaten, s.stock, s.aid], [6, 6, 6])
  eq(events(s, 'thanks').filter((e) => e.reason === 'delivery-1').length, 1)
  eq(s.hazard.trust, 3)
  save('R4-02/prayers-1-2-5-6', s)
}
{
  const s = create()
  feed(s)
  pour(s, PLOTS[0])
  pour(s, s.water.cap, 54)
  until(s, 1149)
  const across = { ...along(12, -2.75), angle: 0 }
  dispatch(s, { type: 'liftTool', id: 'cap' })
  dispatch(s, { type: 'putTool', id: 'cap', pose: across })
  aim(s, { x: 2, z: 0 })
  follow(s, () => s.prayer === 4)
  repeat(s, 4)
  dispatch(s, { type: 'liftTool', id: 'cap' })
  dispatch(s, { type: 'putTool', id: 'cap', pose: { x: -12.5, z: 0.5, angle: 0 } })
  aim(s, LAND.field)
  follow(s, () => events(s, 'irrigate').length > 0)
  eq(
    events(s, 'thanks').some((e) => (e.answered as number[]).includes(4)),
    true,
  )
  save('R4-02/prayer-4', s)
}
{
  const s = create()
  bridge(s)
  aim(s, LAND.aim)
  run(s, 960)
  aim(s, LAND.field)
  until(s, 2520)
  dispatch(s, { type: 'place', id: 'eraser', pose: { ...LAND.station, angle: 0 } })
  run(s, 420)
  repeat(s, 7)
  dispatch(s, { type: 'place', id: 'eraser', pose: create().eraser })
  follow(s, () => s.night.station.materials > 0)
  eq(
    events(s, 'thanks').some((e) => (e.answered as number[]).includes(7)),
    true,
  )
  save('R4-02/prayer-7', s)
}
{
  const s = start('sun')
  eq([s.runtime.farm.learned, s.sun, s.cart.trip], [true, true, 0])
  const harvests = events(s, 'harvest').length
  dispatch(s, { type: 'cancel' })
  run(s, 20)
  eq([s.sun, s.cart.trip], [true, 0])
  const before = s.stock
  dispatch(s, { type: 'sunlight', at: along(16) })
  run(s, 500)
  eq([s.sun, s.water.sun], [false, null])
  aim(s, LAND.aim)
  run(s, 480)
  eq([s.stock, s.sun, s.cart.borrowed], [before + 6, false, true])
  eq(events(s, 'sunHelp').length, 1)
  aim(s, LAND.field)
  run(s, 900)
  eq([s.runtime.cartLearned, s.sun], [true, false])
  replay(s)
  light(s)
  light(s)
  eq(s.sun, false)
  run(s, 660)
  eq([s.cart.trip, s.runtime.cartIndependent, s.sun], [2, true, true])
  eq(events(s, 'harvest').length, harvests)
  eq(
    events(s, 'deliver').map((e) => e.borrowed),
    [true, false],
  )
  save('R4-03/sun-and-inheritance', s)
}
for (const heat of [false, true]) {
  const s = start(heat ? 'heat' : 'natural')
  const incident = s.tick,
    h = s.hazard
  eq([incident, s.cart.food, s.cart.trip], [5400, 6, 3])
  assert.ok(Math.abs(s.cart.distance - 12) < 1e-7)
  run(s, 180)
  eq([h.victims[0].landed, h.victims[0].rescuedBy], [5580, 'artisan'])
  run(s, 120)
  eq([h.victims[1].landed, h.victims[1].rescuedBy, h.end], [5700, 'self', 5700])
  run(s, 80)
  eq([s.cart.driver, s.cart.food, h.victims[0].stage], ['bun', 6, 'rest'])
  until(s, heat ? 6140 : 6540)
  eq(times(s, 'recede'), [heat ? 5506 : 6100])
  eq(times(s, 'rechecked'), [heat ? 5780 : 6180])
  eq(times(s, 'deliver')[2], heat ? 6140 : 6540)
  eq(s.cart.borrowed, heat)
  eq(times(s, 'rescueHandover'), [5780])
  eq(times(s, 'landed'), [5580, 5700])
  eq(events(s, 'loss').length, 0)
  if (heat) {
    eq(s.runtime.cartIndependent, false)
    aim(s, LAND.field)
    run(s, 960)
  }
  eq(times(s, 'independent'), [heat ? 7100 : 6540])
  run(s, 1800)
  eq(s.night.invited, heat ? 8900 : 8340)
  s.runtime.town.servingDistance = 6
  light(s)
  run(s, 900)
  eq(s.night.served, heat ? 9800 : 9240)
  save('R4-04/' + (heat ? 'light-507-555' : 'natural-527'), s)
}
{
  const s = start('offscreen')
  const amount = s.water.cupLeft
  dispatch(s, { type: 'dropTool' })
  run(s, 5)
  eq([s.hazard.start, s.water.cupLeft, s.water.held], [5400, amount, null])
  run(s, 89)
  eq([s.people.artisan.motion, s.hazard.target], ['pull', 'driver'])
  const d = s.people.driver
  dispatch(s, { type: 'place', id: 'pencil', pose: { x: d.x + 4.6, z: d.z, angle: 0 } })
  run(s, 1)
  eq(s.hazard.victims[0].rescuedBy, 'player')
  run(s, 230)
  eq(s.hazard.remembered, ['driver'])
  eq(
    events(s, 'landed').map((e) => e.by),
    ['player', 'artisan'],
  )
  bridge(s)
  follow(s, () => events(s, 'deliver').length === 3)
  eq(events(s, 'loss').length, 1)
  eq([s.hazard.fear, s.hazard.trust], [1, 2])
  save('R4-04/offscreen-pencil-and-assistant', s)
}
{
  const s = start('offscreen')
  run(s, 5)
  dispatch(s, { type: 'dropTool' })
  run(s, 85)
  paper(s)
  follow(s, () => events(s, 'deliver').length === 3)
  eq(s.hazard.remembered, ['driver'])
  eq(times(s, 'landed').length, 2)
  eq(events(s, 'loss').length, 1)
  eq(events(s, 'drainHelp').length, 1)
  save('R4-04/paper-restores-bank', s)
}
{
  const s = start('nohelp')
  run(s, 400)
  eq(times(s, 'landed'), [5700, 5760])
  eq(
    events(s, 'landed').map((e) => e.by),
    ['self', 'self'],
  )
  eq([s.hazard.remembered, s.hazard.fear], [[], 0])
  save('R4-04/both-self-rescue', s)
}
{
  // Unmodified new game. Danger occurs while a loaded public trolley is
  // crossing; no fixture flag, direct water write or timing override.
  const s = create()
  bridge(s)
  aim(s, LAND.aim)
  for (let i = 1; i <= 2; i++) {
    follow(s, () => s.cart.trip === i && s.cart.food === 6 && s.cart.distance < 9.6)
    pour(s, FLOOD, 80)
    follow(s, () => events(s, 'deliver').length === i)
    eq([s.hazard.trust, s.hazard.fear], [2 - i, i])
  }
  eq(events(s, 'loss').length, 2)
  eq(events(s, 'landed').length, 2)
  eq(s.night.wary, true)
  save('R4-04/repeat-loss-normal-start', duplicate(s))
  run(s, 10)
  aim(s, LAND.field)
  pour(s, PLOTS[0])
  run(s, 2)
  aim(s, LAND.aim)
  run(s, 1050)
  eq([s.hazard.safeTrips, s.hazard.fear], [1, 1])
  aim(s, LAND.field)
  pour(s, PLOTS[1])
  run(s, 1300)
  eq([s.hazard.safeTrips, s.hazard.fear], [2, 0])
  save('R4-04/two-safe-rounds', s)
}
{
  const s = start('shortAid')
  eq([s.night.plates.filter(Boolean).length, s.stock, s.aid, s.night.couriers.length], [6, 0, 1, 0])
  feed(s)
  run(s, 210)
  eq([s.stock, s.aid, s.night.served], [0, 7, -1])
  light(s)
  bridge(s)
  follow(s, () => s.stock === 1)
  light(s)
  follow(s, () => s.night.served >= 0)
  eq([s.stock, s.aid, s.night.gift?.batch], [0, 7, 8])
  save('R4-05/short-with-one-relief-portion', s)
}
const dinner = start('seventhEmpty')
eq([dinner.night.plates.filter(Boolean).length, dinner.stock, dinner.night.couriers.length], [6, 0, 1])
assert.ok(dinner.night.couriers[0].food)
save('R4-05/in-hand', duplicate(dinner))
run(dinner, 210)
eq([dinner.night.served, dinner.night.taken, dinner.stock], [dinner.night.invited + 900, -1, 0])
save('R4-05/full', duplicate(dinner))
{
  const s = duplicate(dinner)
  light(s)
  const pose = { x: -14, z: -7.2, angle: Math.PI / 2 }
  dispatch(s, { type: 'relocate', id: 'granary', pose })
  eq(s.night.granary.pose, pose)
  dispatch(s, { type: 'take' })
  run(s, 111)
  const paused = duplicate(s)
  run(s, 40)
  run(paused, 40)
  eq(duplicate(s), paused)
  dispatch(s, { type: 'interrupt' })
  dispatch(s, { type: 'liftTool', id: 'paper' })
  eq([s.water.held, s.night.review, s.night.taken], ['paper', -1, dinner.night.invited + 900])
  dispatch(s, { type: 'take' })
  eq(events(s, 'take').length, 1)
  const preserved = duplicate(s)
  dispatch(s, { type: 'cancel' })
  eq(duplicate(s), preserved)
  save('R4-06/late-gift-and-interrupt', s)
  const next = create()
  eq(
    [next.night.invited, next.night.taken, next.hazard.mural, next.cart.trip, next.sun, next.stock],
    [-1, -1, false, 0, false, 0],
  )
  eq(next.hazard.victims, [])
  save('R4-06/fresh-start', next)
}
eq(Object.keys(prayers), ['1', '2', '3', '4', '5', '6', '7', '8'])
console.log(
  JSON.stringify(
    {
      version: '0.4.2',
      scope: 'R4 interruption, distress, handover and gratitude',
      hz: 20,
      checked,
      prayers,
      results,
    },
    null,
    verbose ? 2 : 0,
  ),
)
