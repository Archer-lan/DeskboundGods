// R3 acceptance. All scenario progress, food and inventory come from actual
// intents and 20 Hz ticks. Only the explicitly named 6-H timing comparison
// replaces measured serving distances. Two camera fallbacks are noted below.
import assert from 'node:assert/strict'
import { LAND, PEOPLE, type Point, type State } from '../src/contract'
import { PLOTS } from '../src/hydro'
import { SEATS, TABLE, type Facility, type Meal } from '../src/night'
import { bridgePose, create, dispatch, step, valid } from '../src/sim'
import { waterTotal } from '../src/water'

const results: Record<string, unknown> = {}
const verbose = process.argv.includes('--json')
const eq = (a: unknown, b: unknown, label = '') => assert.deepEqual(a, b, label || undefined)
const copy = (s: State): State => JSON.parse(JSON.stringify(s))
const facts = (s: State, k: string) => s.log.filter((e) => e.kind === k)
const times = (s: State, k: string) => facts(s, k).map((e) => e.step)
const toggle = (s: State) => dispatch(s, { type: 'switch' })
const aim = (s: State, at: Point) => dispatch(s, { type: 'aim', at })
const feed = (s: State) => dispatch(s, { type: 'feed', at: LAND.village })
const plates = (s: State) => s.night.plates.filter(Boolean).length
const baseline = waterTotal(create().water)
const ids = (s: State): Meal[] => {
  const t = s.runtime.town,
    n = s.night
  return [...t.food, ...n.plates, ...n.couriers.map((c) => c.food), t.sites.granary.sack, n.gift].filter(
    (m): m is Meal => !!m,
  )
}
let checked = 0
function verify(s: State) {
  const n = s.night,
    t = s.runtime.town
  const owners = ids(s)
  assert.equal(t.food.length, s.stock)
  assert.equal(owners.length, t.serial, 'missing food at ' + s.tick)
  assert.equal(new Set(owners.map((m) => m.id)).size, owners.length, 'duplicate food at ' + s.tick)
  assert.equal(new Set(n.couriers.map((c) => c.id)).size, n.couriers.length, 'one job per carrier')
  assert.equal(new Set(n.couriers.map((c) => c.target)).size, n.couriers.length, 'one tray per place')
  for (const c of n.couriers) {
    assert.equal(!!c.food, c.phase === 'back' || c.phase === 'set')
    assert.equal(c.target === 6 ? n.gift : n.plates[c.target], null)
    assert.ok(!s.runtime.farm.claimed[c.id], 'farm and tray conflict')
  }
  if (n.served >= 0) assert.ok(n.gift && plates(s) === 6)
  if (n.taken >= 0) assert.ok(n.served >= 0 && n.taken >= n.served)
  if (n.review >= 0) assert.ok(n.taken >= 0)
  checked++
}
function run(s: State, n: number) {
  assert.ok(n >= 0)
  for (let i = 0; i < n; i++) {
    step(s)
    verify(s)
  }
}
const until = (s: State, t: number) => run(s, t - s.tick)
function follow(s: State, done: () => boolean, limit = 2500) {
  const end = s.tick + limit
  while (!done() && s.tick < end) run(s, 1)
  assert.ok(done(), 'deadline at ' + s.tick + ' ' + s.wait + ' ' + JSON.stringify(s.night))
}
function save(name: string, s: State) {
  const n = s.night,
    all = ids(s)
  const income =
    6 * facts(s, 'collect').length + facts(s, 'unload').length + 7 * facts(s, 'harvest').length
  eq(income, s.aid + s.eaten + all.length, 'meal balance')
  eq(waterTotal(s.water), baseline)
  for (const source of ['plot', 'trip']) {
    const received = facts(s, source === 'plot' ? 'grain' : 'unload')
    for (const batch of new Set(received.map((e) => e.batch))) {
      const count = received
        .filter((e) => e.batch === batch)
        .reduce((sum, e) => sum + Number(e.stored), 0)
      eq(
        count,
        all.filter((m) => m.source === source && m.batch === batch).length,
        source + ' batch ' + batch,
      )
    }
  }
  for (const k of ['invite', 'eat', 'feast', 'giftReady', 'take']) assert.ok(facts(s, k).length <= 1, k)
  const kinds = [
    'harvest',
    'deliver',
    'independent',
    'farmIndependent',
    'plan',
    'sackOut',
    'sackBack',
    'siteBlocked',
    'passed',
    'materials',
    'built',
    'invite',
    'tray',
    'plate',
    'lastMeal',
    'giftReady',
    'feast',
    'take',
    'reviewStop',
    'reviewEnd',
  ]
  results[name] = {
    tick: s.tick,
    meal: s.runtime.meal,
    eaten: s.eaten,
    stock: s.stock,
    aid: s.aid,
    income,
    first: n.invited,
    served: n.served,
    taken: n.taken,
    review: n.review,
    reviewLength: n.reviewLength,
    story: n.story,
    travel: s.runtime.town.servingDistance ?? 'measured',
    sites: [n.granary, n.station],
    plates: n.plates,
    gift: n.gift,
    couriers: n.couriers,
    facts: verbose
      ? s.log
      : s.log
          .filter((e) => kinds.includes(e.kind))
          .map((e) => [e.step, e.kind, e.site ?? e.carrier ?? e.need ?? e.trip]),
  }
}
function pour(s: State, at: Point, n = 44) {
  dispatch(s, { type: 'liftTool', id: 'cup' })
  dispatch(s, { type: 'tilt', on: true, at })
  run(s, n)
  dispatch(s, { type: 'dropTool' })
  run(s, 5)
}
function bridge(s: State) {
  dispatch(s, { type: 'place', id: 'pencil', pose: bridgePose() })
  assert.ok(s.bridge.cart)
}
function farm(first = 2400, preFeed = true, cap = true) {
  const s = create()
  if (preFeed) feed(s)
  until(s, first - 49)
  pour(s, PLOTS[0])
  if (cap) pour(s, s.water.cap, 54)
  return s
}
function cart(after = 960) {
  const s = create()
  bridge(s)
  until(s, 2400)
  aim(s, LAND.aim)
  run(s, after)
  aim(s, LAND.field)
  return s
}
function checkBuild(s: State, id: Facility, start: number) {
  const b = s.night[id]
  eq([b.start, b.done, b.progress, b.materials, b.blocked], [start, start + 1800, 1800, 4, false])
  eq(
    facts(s, 'materials')
      .filter((e) => e.site === id)
      .map((e) => e.step - start),
    [600, 840, 1080, 1320],
  )
  eq(times(s, id === 'granary' ? 'sackBack' : 'passed'), [start + 360])
}
// Reference solely for the documented 6 H / 3 workers / 1 serving point.
function reference(s: State) {
  const start = s.tick
  s.runtime.town.servingDistance = 6
  if (s.on) toggle(s)
  run(s, 900)
  eq(
    times(s, 'plate').map((t) => t - start),
    [340, 370, 400, 580, 610, 640],
  )
  eq(times(s, 'giftReady'), [start + 820])
  eq(times(s, 'feast'), [start + 900])
  eq([s.night.served, s.night.taken, s.night.review], [start + 900, -1, -1])
  eq(s.people.child.motion, 'pat')
}
const independent = farm()
until(independent, 5820)
eq([independent.stock, independent.eaten], [14, 6])
eq(times(independent, 'waterLearned'), [3760])
eq(times(independent, 'harvest'), [3900, 5820])
eq(times(independent, 'farmIndependent'), [5820])
const ready = copy(independent)
until(ready, 5981)
eq([ready.stock, ready.runtime.town.sites.granary.sack?.id], [13, 1])
until(ready, 6180)
eq([ready.stock, ready.runtime.town.sites.granary.sack], [14, null])
eq(facts(ready, 'sackBack')[0].meal, facts(ready, 'sackOut')[0].meal)
until(ready, 7620)
checkBuild(ready, 'granary', 5820)
eq(ready.night.invited, 7620)
save('R3-01/granary', ready)
const second = cart()
until(second, 4920)
eq([second.eaten, second.stock, second.cart.trip], [6, 6, 2])
for (const id of ['granary', 'station'] as const) {
  const s = copy(id === 'granary' ? independent : second)
  dispatch(s, { type: 'place', id: 'eraser', pose: { ...s.night[id].pose, angle: 0 } })
  run(s, 600)
  eq([s.night[id].blocked, s.prayer, s.night.invited], [true, 7, -1])
  const progress = s.night[id].progress
  dispatch(s, { type: 'pray' })
  run(s, 120)
  eq(s.night[id].progress, progress)
  dispatch(s, { type: 'place', id: 'eraser', pose: create().eraser })
  follow(s, () => s.night.invited >= 0)
  eq([s.night[id].progress, s.night[id].materials], [1800, 4])
  eq(facts(s, 'siteBlocked').length, 1)
  if (id === 'granary') eq(facts(s, 'sackBack')[0].meal, facts(s, 'sackOut')[0].meal)
  save('R3-01/restore-' + id, s)
}
{
  const s = copy(ready)
  reference(s)
  eq([s.stock, s.night.story, s.night.served], [7, 'water', 8520])
  save('R3-02/farm-6H', s)
}
const served = copy(ready)
toggle(served)
follow(served, () => served.night.served >= 0)
eq(served.stock, 7)
eq(served.night.story, 'water')
save('R3-02/farm-measured', served)
{
  const s = copy(second)
  until(s, 6720)
  checkBuild(s, 'station', 4920)
  eq(times(s, 'deliver'), [3360, 4920, 6240])
  eq(times(s, 'leave'), [2401, 3961, 5281])
  eq(s.stock, 12)
  reference(s)
  eq([s.stock, s.night.story, s.night.served], [5, 'lamp', 7620])
  save('R3-03/extra-cart', s)
}
{
  const s = cart(1800)
  until(s, 7560)
  checkBuild(s, 'station', 5760)
  eq([s.stock, s.station], [12, 'passed'])
  reference(s)
  eq([s.stock, s.night.served], [5, 8460])
  save('R3-03/later-light', s)
}
{
  const s = farm(1500, false, false)
  until(s, 3400)
  pour(s, PLOTS[1])
  until(s, 3600)
  bridge(s)
  aim(s, LAND.aim)
  until(s, 4800)
  eq(s.stock, 7)
  aim(s, LAND.field)
  until(s, 6120)
  eq([s.station, s.night.invited, s.runtime.cartIndependent], ['none', -1, false])
  until(s, 8880)
  checkBuild(s, 'station', 7080)
  eq(times(s, 'deliver'), [4560, 6120, 7080])
  eq(
    facts(s, 'harvest').map((e) => e.independent),
    [false, false],
  )
  eq(s.stock, 26)
  reference(s)
  eq([s.stock, s.night.served, s.night.story], [19, 9780, 'lamp'])
  eq(
    s.night.plates.map((m) => m?.source),
    ['trip', 'plot', 'trip', 'plot', 'trip', 'plot'],
  )
  save('R3-04/mixed', s)
}
{
  const s = farm(1500, false)
  until(s, 5760)
  bridge(s)
  aim(s, LAND.aim)
  until(s, 6720)
  checkBuild(s, 'granary', 4920)
  const now = copy(s)
  reference(now)
  eq([now.stock, now.night.served], [7, 7620])
  save('R3-04/granary-first', now)
  aim(s, LAND.field)
  until(s, 10160)
  checkBuild(s, 'station', 8360)
  eq(times(s, 'invite'), [6720])
  eq(times(s, 'built'), [6720, 10160])
  reference(s)
  eq([s.stock, s.night.served], [13, 11060])
  save('R3-04/both-sites', s)
}
{
  const s = create()
  until(s, 125)
  bridge(s)
  until(s, 130)
  aim(s, LAND.aim)
  until(s, 1090)
  toggle(s)
  until(s, 4450)
  eq([s.night.invited, s.night.setup], [4450, 0])
  follow(s, () => s.night.served >= 0)
  run(s, 120)
  for (const id of PEOPLE) eq(s.people[id].motion, 'eat')
  save('R3-05/off-before-invite', s)
}
const hand = copy(ready)
hand.runtime.town.servingDistance = 6
toggle(hand)
run(hand, 690)
eq([plates(hand), hand.stock, hand.night.gift], [6, 7, null])
eq(hand.night.couriers.length, 1)
assert.ok(hand.night.couriers[0].food)
save('R3-06/seventh-in-hand', hand)
for (const cut of [72, 227, 655, 690, 819, 850, 875]) {
  const s = copy(ready)
  s.runtime.town.servingDistance = 6
  toggle(s)
  run(s, cut)
  const stable = copy(s)
  toggle(s)
  run(s, 151)
  eq(s.night, stable.night)
  eq(ids(s), ids(stable))
  toggle(s)
  run(s, 900 - cut)
  eq([s.night.served, s.stock], [8671, 7])
  eq(facts(s, 'evening').length, 1)
  save('R3-05/switch-' + cut, s)
}
{
  const s = copy(second)
  dispatch(s, { type: 'place', id: 'pencil', pose: create().pencil })
  assert.ok(!s.bridge.foot)
  until(s, 6720)
  toggle(s)
  run(s, 1000)
  eq([plates(s), s.night.served, s.stock, s.runtime.town.lastNeed], [6, -1, 0, 'empty'])
  dispatch(s, { type: 'take' })
  feed(s)
  run(s, 180)
  eq([s.aid, s.stock, s.night.gift, s.night.taken], [6, 0, null, -1])
  save('R3-06/genuinely-short', s)
  toggle(s)
  bridge(s)
  follow(s, () => s.stock === 6)
  eq([plates(s), s.night.served, s.stock], [6, -1, 6])
  toggle(s)
  follow(s, () => s.night.served >= 0)
  eq([s.aid, s.stock], [6, 5])
  eq(s.night.gift?.batch, 3)
  save('R3-06/reopen-and-resume', s)
}
{
  const s = copy(second)
  until(s, 5781)
  eq([s.cart.trip, s.cart.food], [3, 6])
  dispatch(s, { type: 'place', id: 'pencil', pose: create().pencil })
  until(s, 6720)
  toggle(s)
  run(s, 970)
  eq([plates(s), s.stock, s.cart.food, s.runtime.town.lastNeed], [6, 0, 6, 'cart'])
  save('R3-06/cart-on-far-bank', s)
  bridge(s)
  follow(s, () => s.night.served >= 0)
  eq([s.stock, s.night.gift?.batch], [5, 3])
  save('R3-06/cart-restored', s)
}
{
  const s = copy(second)
  until(s, 5050)
  dispatch(s, { type: 'place', id: 'pencil', pose: create().pencil })
  assert.ok(s.pending && s.runtime.town.bunBank !== null)
  follow(s, () => !s.pending)
  assert.ok(!s.bridge.stable)
  bridge(s)
  follow(s, () => s.night.invited >= 0)
  eq([s.runtime.town.bunReturn, s.night.station.progress], [0, 1800])
  save('R3-01/withdraw-during-return', s)
}
{
  const s = copy(served)
  for (let i = 0; i < 4; i++) {
    toggle(s)
    dispatch(s, { type: 'pray' })
    run(s, 100)
  }
  eq([s.stock, s.night.taken, s.night.review], [7, -1, -1])
  eq(facts(s, 'plate').length, 6)
  eq(facts(s, 'tray').length, 7)
  save('R3-06/untaken', s)
}
{
  const s = copy(served)
  dispatch(s, { type: 'take' })
  eq([s.night.review, s.night.reviewLength], [0, 300])
  for (let i = 0; i < 100; i++) {
    run(s, 1)
    for (const id of PEOPLE) {
      const a = s.people[id]
      assert.ok(
        Math.abs(a.x - TABLE.x) > 2.2 || Math.abs(a.z - TABLE.z) > 1.15,
        id + ' crossed tabletop',
      )
    }
  }
  eq(s.people.child.motion, 'eat')
  const suspended = copy(s)
  run(s, 200)
  run(suspended, 200)
  eq(copy(s), suspended)
  eq([s.night.review, s.runtime.town.seated], [-1, true])
  for (const id of PEOPLE) eq([s.people[id].x, s.people[id].z], [SEATS[id].x, SEATS[id].z])
  save('R3-07/seated', s)
}
{
  const s = copy(served)
  toggle(s)
  run(s, 250)
  const pose = { x: -14, z: -7.2, angle: Math.PI / 2 }
  dispatch(s, { type: 'relocate', id: 'granary', pose })
  eq(s.night.granary.pose, pose)
  eq(valid(s, 'eraser', pose), false)
  const at = s.tick
  dispatch(s, { type: 'take' })
  run(s, 360)
  eq([s.night.taken, s.night.review, s.on, s.runtime.town.seated], [at, -1, true, true])
  eq(s.people.child.motion, 'eat')
  dispatch(s, { type: 'take' })
  eq(s.runtime.town.seated, true)
  aim(s, LAND.aim)
  eq(s.runtime.town.seated, false)
  bridge(s)
  follow(s, () => s.stock === 13)
  eq([s.cart.trip, s.night.taken, s.stock], [1, at, 13])
  save('R3-07/late-daylight-with-relocation', s)
}
for (const cut of [1, 110, 279]) {
  const s = copy(served)
  dispatch(s, { type: 'take' })
  run(s, cut)
  dispatch(s, { type: 'interrupt' })
  dispatch(s, { type: 'take' })
  run(s, 310)
  eq([s.night.review, s.night.taken, s.stock], [-1, served.tick, 7])
  eq(facts(s, 'reviewEnd').length, 0)
  eq(facts(s, 'reviewStop')[0].elapsed, cut)
  save('R3-07/interrupt-' + cut, s)
}
{
  const s = copy(served)
  dispatch(s, { type: 'liftTool', id: 'cap' })
  dispatch(s, { type: 'take' })
  eq(s.night.reviewLength, 200)
  run(s, 200)
  save('R3-07/mural-only', s)
  // Minimal camera fallback: only remove the wall record, never invent a meal.
  const none = copy(served)
  none.night.story = null
  dispatch(none, { type: 'take' })
  eq(none.night.reviewLength, 140)
  run(none, 140)
  save('R3-07/no-mural-fixture', none)
}
const fresh = create()
eq(
  [fresh.night.invited, fresh.night.served, fresh.night.taken, fresh.night.review, ids(fresh)],
  [-1, -1, -1, -1, []],
)
console.log(
  JSON.stringify(
    { version: '0.3.0', scope: 'R3 construction, dinner and review', hz: 20, checked, results },
    null,
    verbose ? 2 : 0,
  ),
)
