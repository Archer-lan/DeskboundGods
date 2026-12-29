// R1 rule replay. Run npm test -- --json for complete input and outcome traces.
// All productive state transitions go through the same 50 ms step as the browser.
import assert from 'node:assert/strict'
import { LAND, ROAD_ANGLE, along } from '../src/contract'
import type { Intent, Point, Pose, Start, State } from '../src/contract'
import {
  bridgePose,
  create,
  dispatch,
  evaluate,
  lightOnly,
  lit,
  step,
  toolHeights,
  valid,
} from '../src/sim/index'
import { axis, initialEraser, initialPencil } from '../src/sim/geometry'

const verbose = process.argv.includes('--json')
const traces: Record<string, unknown> = {}
const equal = (actual: unknown, expected: unknown) => assert.equal(actual, expected)
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-7, a + ' ≠ ' + b)
const save = (name: string, s: State) => {
  traces[name] = {
    seed: s.seed,
    tick: s.tick,
    eaten: s.eaten,
    stock: s.stock,
    aid: s.aid,
    pieces: s.pieces,
    learned: s.learned,
    independent: s.independent,
    station: s.station,
    people: verbose ? s.people : undefined,
    facts: verbose
      ? s.log
      : s.log
          .filter((e) =>
            [
              'signal',
              'lamp',
              'learned',
              'deliver',
              'independent',
              'trial',
              'blocked',
              'passed',
              'evacuated',
              'transferred',
            ].includes(e.kind),
          )
          .map((e) => [e.step, e.kind, e.trip]),
  }
}
const events = (s: State, kind: string) => s.log.filter((e) => e.kind === kind)
const times = (s: State, kind: string) => events(s, kind).map((e) => e.step)
const to = (s: State, n: number) => {
  assert.ok(s.tick <= n)
  while (s.tick < n) step(s)
  return s
}
const command = (s: State, cmd: Intent) => dispatch(s, cmd)
const aim = (s: State, at: Point = LAND.aim) => command(s, { type: 'aim', at })
const move = (s: State, id: 'pencil' | 'eraser', pose: Pose) => command(s, { type: 'place', id, pose })
const prepared = (seed: Start = 'normal') => {
  const s = create(seed)
  if (seed === 'normal') move(s, 'pencil', bridgePose())
  assert.ok(s.bridge.foot)
  return s
}
function copied(s: State): State {
  const copy = JSON.parse(JSON.stringify(s))
  assert.deepEqual(copy, s)
  return copy
}

{
  const s = create()
  equal(s.prayer, 1)
  equal(s.people.child.motion, 'dish')
  equal(s.people.braids.motion, 'basket')
  equal(to(s, 80).people.child.motion, 'tap')
  command(s, { type: 'cancel' })
  equal(s.pieces, 0)
  command(s, { type: 'feed', at: along(7) })
  equal(s.pieces, 0)
  command(s, { type: 'feed', at: LAND.village })
  equal(s.eaten, 0)
  // The collector now skirts two fixed baskets. Bound the real trip and
  // check the same 80-step interval from the actual meal to the next plea.
  while (s.eaten < 6 && s.tick < 240) step(s)
  equal(s.eaten, 6)
  equal(s.aid, 0)
  command(s, { type: 'feed', at: LAND.village })
  const firstMeal = s.tick
  to(s, firstMeal + 79)
  equal(s.prayer, 0)
  to(s, firstMeal + 80)
  equal(s.prayer, 2)
  to(s, firstMeal + 160)
  equal(s.aid, 6)
  equal(s.prayer, 2)
  command(s, { type: 'pray' })
  command(s, { type: 'pray' })
  equal(events(s, 'pray').length, 1)
  to(s, firstMeal + 321)
  equal(s.prayer, 5)
  move(s, 'pencil', bridgePose())
  to(s, firstMeal + 401)
  equal(s.prayer, 6)
  equal(s.stock, 0)
  equal(s.independent, false)
  save('R1-02', s)

  const early = create()
  command(early, { type: 'feed', at: along(13) })
  to(early, 120)
  equal(early.gifts.length, 1)
  equal(early.eaten, 0)
  command(early, { type: 'refeed', at: LAND.village, index: 0 })
  move(early, 'pencil', bridgePose())
  to(early, 400)
  equal(early.pieces, 1)
  equal(early.eaten, 6)
  equal(early.prayer, 6)
  equal(
    events(early, 'prayer').some((e) => e.prayer === 5),
    false,
  )
  save('R1-02/early', early)
}
{
  const s = create(),
    sample: Record<string, unknown> = {}
  for (const degrees of [0, 20, 30, 180]) {
    const pose = bridgePose((degrees * Math.PI) / 180)
    assert.ok(valid(s, 'pencil', pose))
    const b = evaluate(s, pose, s.eraser)
    sample[degrees] = b
    close(b.near, 3.25 - 2.5 / Math.abs(Math.cos((degrees * Math.PI) / 180)))
    close(b.far, b.near)
    equal(b.stable, degrees !== 30)
    if (degrees === 0 || degrees === 180) assert.ok(b.cart)
  }
  const tip = { ...along(7.65), angle: ROAD_ANGLE }
  move(s, 'pencil', tip)
  equal(s.bridge.stable, false)
  equal(s.bridge.near, 0)
  assert.ok(toolHeights(to(s, 10), 'pencil').bottom < -0.26)
  sample.tip = s.bridge
  equal(valid(s, 'pencil', { x: 18, z: 0, angle: 0 }), false)
  equal(valid(s, 'pencil', { ...LAND.village, angle: 0 }), false)
  equal(valid(s, 'eraser', { ...LAND.book, angle: 0 }), false)
  // There is no slot or exact angle requirement. A shifted 5-degree input grid
  // still allows the entire route to be completed from the normal start.
  const angle = (40 * Math.PI) / 180
  const natural = { ...axis({ ...along(7, 0.12), angle }, -0.2), angle }
  move(s, 'pencil', natural)
  assert.ok(s.bridge.cart)
  aim(s)
  while (s.eaten < 6 && s.tick < 1100) step(s)
  equal(s.eaten, 6)
  aim(s, LAND.field)
  to(s, 3100)
  equal(s.station, 'passed')
  traces['R1-03'] = sample
  save('R1-03/free placement', s)
}
{
  const s = prepared('narrow')
  close(s.bridge.width, 0.65)
  assert.ok(!s.bridge.cart && s.bridge.foot && !s.bridge.supported)
  aim(s)
  to(s, 240)
  equal(s.runtime.mode, 'foot')
  equal(s.runtime.phase, 'load')
  to(s, 300)
  equal(s.runtime.foodOnBack, 1)
  equal(s.cart.food, 0)
  to(s, 600)
  equal(s.runtime.phase, 'unload')
  to(s, 660)
  equal(s.eaten, 1)
  equal(s.stock, 0)
  move(s, 'eraser', initialEraser)
  assert.ok(s.bridge.cart)
  to(s, 1620)
  equal(s.eaten, 6)
  equal(s.stock, 1)
  save('R1-04', s)
  const thresholds = [0.06, 0.07, 0.12, 0.13].map((jump) => {
    const t = create()
    t.runtime.roadRise = 0.3 - jump
    move(t, 'pencil', bridgePose())
    close(t.bridge.step, jump)
    equal(t.bridge.cart, jump <= 0.06)
    equal(t.bridge.foot, jump <= 0.12)
    return t.bridge
  })
  traces['R1-04/heights'] = thresholds
  for (const width of [0.57, 0.6, 0.65, 0.8]) {
    const slot = prepared()
    move(slot, 'eraser', { ...along(1.95, -width - 0.25), angle: ROAD_ANGLE })
    close(slot.bridge.width, width)
    equal(slot.bridge.cart, width >= 0.8)
    equal(slot.bridge.foot, width >= 0.6)
  }
}
{
  const s = prepared('support')
  assert.ok(s.bridge.supported && s.bridge.cart)
  aim(s)
  to(s, 700)
  close(s.cart.distance, 7)
  equal(s.cart.food, 6)
  const original = copied(s)
  assert.ok(valid(s, 'eraser', initialEraser))
  evaluate(s, s.pencil, initialEraser)
  command(s, { type: 'cancel' })
  assert.deepEqual(s, original)
  move(s, 'eraser', initialEraser)
  to(s, 730)
  assert.ok(s.pending)
  close(s.cart.distance, 5.5)
  const paused = copied(s)
  command(paused, { type: 'cancel' })
  to(paused, 960)
  equal(paused.eaten, 6)
  equal(paused.pending, null)
  assert.deepEqual(paused.eraser, original.eraser)
  save('R1-05/cancel', paused)
  to(s, 782)
  assert.ok(s.pending && s.bridge.supported)
  to(s, 783)
  equal(s.pending, null)
  close(s.cart.distance, 2.85)
  equal(s.bridge.supported, false)
  equal(s.bridge.cart, false)
  close(s.bridge.step, 0.16)
  equal(s.cart.food, 6)
  to(s, 960)
  equal(s.eaten, 6)
  save('R1-05/support', s)
  const pen = prepared()
  aim(pen)
  to(pen, 700)
  move(pen, 'pencil', initialPencil)
  assert.ok(pen.pending)
  to(pen, 783)
  equal(pen.bridge.stable, false)
  equal(pen.cart.food, 6)
  save('R1-05/pencil', pen)
  // A destination that is clear on release may be occupied once the trolley
  // has reached the bank. The original support must be kept in that case.
  const obstructed = copied(original)
  move(obstructed, 'eraser', { ...along(1.9), angle: ROAD_ANGLE })
  assert.ok(obstructed.pending)
  to(obstructed, 783)
  assert.ok(obstructed.bridge.supported)
  equal(obstructed.log.at(-1)?.kind, 'rejected')
  save('R1-05/recheck', obstructed)
  for (const relayTick of [185, 240]) {
    const carrying = route(0, 960, 960 + relayTick)
    equal(carrying.lamps.length, 1)
    move(carrying, 'pencil', initialPencil)
    assert.ok(carrying.pending)
    to(carrying, 1290)
    equal(carrying.pending, null)
    equal(carrying.bridge.stable, false)
    move(carrying, 'pencil', bridgePose())
    assert.ok(carrying.bridge.stable)
    to(carrying, 3600)
    equal(carrying.lamps.length, 3)
    equal(carrying.station, 'passed')
    save('R1-05/relay-' + relayTick, carrying)
  }
}
{
  const s = prepared()
  aim(s, { x: -15, z: 7 })
  to(s, 80)
  equal(s.cart.trip, 0)
  aim(s)
  to(s, 140)
  assert.ok(s.cart.borrowed)
  const d = s.cart.distance
  aim(s, LAND.field)
  to(s, 155)
  close(s.cart.distance, d)
  assert.ok(s.cart.borrowed)
  aim(s)
  to(s, 1055)
  equal(s.eaten, 6)
  equal(events(s, 'deliver')[0].borrowed, true)
  aim(s, LAND.field)
  to(s, 1655)
  aim(s)
  to(s, 2615)
  equal(events(s, 'deliver')[1].borrowed, false)
  equal(s.stock, 6)
  command(s, { type: 'switch' })
  equal(s.on, false)
  equal(s.sun, true)
  equal(lightOnly(s, LAND.village), false)
  equal(lit(s, LAND.village), true)
  command(s, { type: 'switch' })
  aim(s, LAND.book)
  equal(lightOnly(s, LAND.book), false)
  save('R1-06', s)
}
function route(start: number, away: number | null, end: number, held = false) {
  const s = prepared()
  to(s, start)
  aim(s)
  if (away !== null) {
    if (held) to(s, start + 960).runtime.holdsUntil = away
    to(s, away)
    aim(s, LAND.field)
  }
  return to(s, end)
}
{
  const a = route(2400, null, 5280)
  assert.deepEqual(times(a, 'deliver'), [3360, 4320, 5280])
  assert.deepEqual(times(a, 'arrive').slice(0, 2), [2700, 3240])
  assert.deepEqual(times(a, 'load').slice(0, 6), [2730, 2760, 2790, 2820, 2850, 2880])
  assert.deepEqual(times(a, 'signal'), [3240])
  assert.ok(events(a, 'deliver').every((e) => e.borrowed))
  equal(a.stock, 12)
  equal(a.learned, false)
  equal(a.station, 'none')
  save('R1-07/A', a)
  const b = route(2400, 3360, 5280)
  assert.deepEqual(times(b, 'lamp'), [3520, 3760, 3960])
  assert.deepEqual(times(b, 'learned'), [4260])
  assert.deepEqual(times(b, 'independent'), [4920])
  assert.deepEqual(times(b, 'trial'), [5080])
  assert.deepEqual(times(b, 'passed'), [5280])
  equal(b.stock, 6)
  save('R1-07/B', b)
  const c = route(2400, 4200, 5660)
  assert.deepEqual(times(c, 'lamp'), [4360, 4600, 4800])
  assert.deepEqual(times(c, 'learned'), [5100])
  assert.deepEqual(
    [c.cart.trip, c.cart.food, c.eaten, c.stock, c.aid, c.independent],
    [3, 5, 6, 7, 0, false],
  )
  to(c, 6120)
  assert.deepEqual(times(c, 'independent'), [5760])
  assert.deepEqual(times(c, 'passed'), [6120])
  equal(c.stock, 12)
  save('R1-07/C', c)
  for (const [away, held, learned, independent] of [
    [4560, false, 5460, 6120],
    [4800, false, 5460, 7080],
    [4800, true, 5700, 6360],
  ] as const) {
    const s = route(3600, away, independent, held)
    assert.deepEqual(times(s, 'learned'), [learned])
    assert.deepEqual(times(s, 'independent'), [independent])
    if (away === 4800 && !held) {
      close(Number(events(s, 'borrow').find((e) => e.trip === 2)?.to), 14.4)
      equal(events(s, 'deliver')[1].borrowed, true)
    } else equal(events(s, 'deliver')[1].borrowed, false)
    save('R1-07/local-' + away + (held ? '-waiting' : ''), s)
  }
  const blocked = route(2400, 3360, 5080)
  move(blocked, 'eraser', { ...LAND.station, angle: 0.3 })
  to(blocked, 5280)
  equal(blocked.station, 'blocked')
  equal(blocked.stock, 6)
  move(blocked, 'eraser', initialEraser)
  to(blocked, 5480)
  equal(blocked.station, 'passed')
  equal(blocked.stock, 6)
  equal(events(blocked, 'trial').length, 1)
  save('R1-07/blocked', blocked)
  // Withdraw the light at different places on both the outward and return
  // journeys. The cart must clear the single lane and let the helper pass.
  for (const after of [50, 100, 130, 175, 632, 684, 710]) {
    const mid = route(0, 960 + after, 4300)
    equal(events(mid, 'deliver')[1].borrowed, true)
    equal(mid.lamps.length, 3)
    assert.ok(times(mid, 'learned')[0] > times(mid, 'lamp')[2])
    equal(mid.station, 'passed')
    save('R1-07/crossing-' + after, mid)
  }
}
{
  const s = route(2400, null, 4240)
  equal(s.stock, 2)
  equal(s.cart.food, 4)
  command(s, { type: 'handover' })
  to(s, 4280)
  assert.ok(s.runtime.hand)
  assert.deepEqual([s.cart.driver, s.stock, s.cart.food], ['driver', 2, 4])
  to(s, 4450)
  const unloaded = events(s, 'unload').filter((e) => e.trip === 2)
  assert.deepEqual(
    unloaded.map((e) => e.driver),
    ['driver', 'driver', 'farmer', 'farmer', 'farmer', 'farmer'],
  )
  equal(s.stock, 6)
  equal(events(s, 'deliver')[1].borrowed, true)
  equal(events(s, 'transferred').length, 1)
  save('R1-08', s)
}
{
  function replay(hz: number) {
    const s = create()
    const frames = hz * 306
    for (let frame = 1; frame <= frames; frame++) {
      const next = Math.floor((frame * 20) / hz)
      while (s.tick < next) {
        if (s.tick === 20) move(s, 'pencil', bridgePose())
        if (s.tick === 2400) aim(s)
        if (s.tick === 4200) aim(s, LAND.field)
        step(s)
      }
    }
    return s
  }
  const a = replay(30)
  assert.deepEqual(a, replay(60))
  assert.deepEqual(a, replay(144))
  const old = route(2400, null, 3280)
  const fresh = create()
  to(old, 3360)
  assert.deepEqual(fresh, create())
  equal(old.eaten, 6)
  equal(fresh.eaten, 0)
  save('R1-10/identical-30-60-144', a)
}
console.log(
  JSON.stringify(
    { version: '0.1.0', scope: 'R1 simulation', hz: 20, results: traces },
    null,
    verbose ? 2 : 0,
  ),
)
