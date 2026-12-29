import assert from 'node:assert/strict'
import { LAND, PEOPLE, STEP, along, type State, type Point, type UiFrame } from '../src/contract'
import { STORE } from '../src/night'
import { ritual } from '../src/ritual'
import { validProgress } from '../src/session'
import { bridgePose, create, dispatch, step, valid } from '../src/sim'
import { distance } from '../src/sim/geometry'
import { scenario } from '../src/sim/fixtures'

const report: Record<string, unknown> = {}
const eq = (a: unknown, b: unknown) => assert.deepEqual(a, b)
const tick = (s: State, t: number) => {
  while (s.tick < t) step(s)
}
const facts = (s: State, k: string) => s.log.filter((e) => e.kind === k)
const times = (s: State, k: string) => facts(s, k).map((e) => e.step)
const point = ({ x, z }: Point) => ({ x, z })
const rim = { x: -2.68, z: -3.47 },
  stop = { x: -1.2, z: -2.245 }
const held = (s: State) => s.runtime.giftInHand
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-8)
const cue = (s: State) =>
  ritual(s, {
    time: s.tick * STEP,
    hover: null,
    lifted: null,
    follow: null,
    preview: null,
    debug: false,
  } as UiFrame)
const feed = (s: State, at: Point) => {
  assert.ok(valid(s, 'cookie', { ...at, angle: 0 }))
  dispatch(s, { type: 'feed', at })
}
function trace(s: State) {
  return {
    tick: s.tick,
    child: s.people.child.motion,
    at: point(s.people.child),
    braids: s.people.braids.motion,
    ...s.runtime.ritual,
    stock: s.stock,
    eaten: s.eaten,
    aid: s.aid,
  }
}
{
  const s = create(),
    frames = []
  let nearest = Infinity
  eq(point(s.people.child), { x: -1.2, z: 0.155 })
  eq(point(s.people.braids), { x: -2.88, z: -2.8 })
  for (let i = 0; i <= 470; i++) {
    tick(s, i)
    const p = s.people.child
    close(p.x, -1.2)
    close(p.z, 0.155 - 0.04 * Math.min(i, 60))
    if (i < 400) close(p.angle, -Math.PI / 2)
    eq(p.motion, i < 60 ? 'dish' : i < 100 ? 'tap' : i >= 400 && i < 470 ? 'point' : 'dish')
    eq(s.people.braids.motion, 'basket')
    eq([s.runtime.ritual.stopped, s.runtime.ritual.placed], [false, i >= 93])
    eq([s.eaten, s.aid, s.stock, s.pieces, s.prayer], [0, 0, 0, 0, 1])
    if (i <= 100)
      for (const id of PEOPLE) if (id !== 'child') nearest = Math.min(nearest, distance(p, s.people[id]))
    if ([0, 59, 60, 92, 93, 99, 100, 400].includes(i)) frames.push(trace(s))
  }
  assert.ok(nearest > 1)
  eq(times(s, 'emptyDish'), [93])
  tick(s, 1800)
  eq([s.eaten, s.pieces, s.prayer], [0, 0, 1])
  report.observe = { nearestToChildH: nearest, frames, after90s: trace(s) }
}
{
  const s = create()
  tick(s, 24)
  dispatch(s, { type: 'pray' })
  dispatch(s, { type: 'pray' })
  tick(s, 59)
  eq(s.people.child.motion, 'dish')
  close(s.people.child.z, 0.155 - 0.04 * 59)
  tick(s, 90)
  const saved = JSON.parse(JSON.stringify(s))
  assert.ok(validProgress(saved))
  tick(saved, 200)
  tick(s, 200)
  eq(saved, s)
  dispatch(s, { type: 'pray' })
  tick(s, 220)
  assert.ok(cue(s).palms > 0.9)
  eq(point(s.people.child), stop)
  eq(s.people.child.motion, 'dish')
  tick(s, 380)
  eq(times(s, 'pray'), [24, 200])
  eq(times(s, 'emptyDish'), [93])
  eq([s.eaten, s.pieces, s.hazard.trust], [0, 0, create().hazard.trust])
  report.replay = { prayers: times(s, 'pray'), dish: times(s, 'emptyDish'), resumed: true }
}
// A relocation during the approach cannot be issued by the visual lift.
// Inject just the new position here to isolate the no-snap-back guard.
{
  const s = create()
  tick(s, 17)
  const displaced = { x: -0.81, z: -0.31 }
  Object.assign(s.people.child, displaced)
  tick(s, 160)
  eq(point(s.people.child), displaced)
  eq(s.runtime.ritual, { stopped: true, placed: false })
  eq(times(s, 'emptyDish'), [])
  report.displacement = trace(s)
}
function gift(name: string, start: number, at: Point) {
  const s = create()
  tick(s, start)
  feed(s, at)
  eq([s.pieces, s.eaten, s.gifts.length], [1, 0, 1])
  let minRim = Infinity,
    minStore = Infinity,
    minAltar = Infinity
  const run = () => {
    const p = s.people.braids,
      previous = point(p),
      speed = held(s) ? 0.06 : 0.075
    step(s)
    assert.ok(distance(previous, p) <= speed + 1e-8)
    minRim = Math.min(minRim, distance(p, rim))
    minStore = Math.min(minStore, distance(p, STORE))
    minAltar = Math.min(minAltar, distance(p, LAND.altar))
    eq(6 * (s.gifts.length + Number(!!held(s))) + s.eaten + s.aid, s.pieces * 6)
    if (held(s)) eq(p.motion, 'carry')
  }
  run()
  eq(s.people.braids.motion, 'walk')
  while (!s.eaten && s.tick < start + 200) run()
  const receipt = trace(s),
    back = point(s.people.braids),
    child = point(s.people.child)
  eq([s.eaten, s.stock, s.aid, s.people.child.motion], [6, 0, 0, 'eat'])
  assert.ok(distance(back, rim) <= 0.71)
  eq(times(s, 'collect'), [s.tick])
  eq(times(s, 'eat'), [s.tick])
  eq(facts(s, 'pickup').length, 1)
  eq(times(s, 'emptyDish'), s.tick > 93 ? [93] : [])
  for (let i = 0; i < 64; i++) {
    run()
    eq(point(s.people.braids), back)
    eq(s.people.braids.motion, 'eat')
  }
  while (s.tick < receipt.tick + 160) run()
  eq(point(s.people.child), child)
  eq(point(s.people.braids), point(create().people.braids))
  eq(times(s, 'emptyDish'), receipt.tick > 93 ? [93] : [])
  assert.ok(minRim >= 0.66 - 1e-8 && minStore >= 0.74 - 1e-8 && minAltar >= 0.845 - 1e-8)
  report[name] = {
    start,
    at,
    pickup: times(s, 'pickup')[0],
    receipt,
    deposit: back,
    clearanceFromCentresH: { relief: minRim, public: minStore, altar: minAltar },
  }
  return receipt.tick - start
}
assert.ok(gift('early', 0, { x: -3.7, z: -2.78 }) < 60)
assert.ok(gift('duringTap', 10, { x: -3.75, z: -5.18 }) < 83)
assert.ok(gift('village', 0, LAND.village) <= 100)
assert.ok(gift('late', 230, { x: -3.75, z: -5.18 }) < 100)
{
  const s = create()
  dispatch(s, { type: 'feed', at: along(7) })
  eq(s.pieces, 0)
  feed(s, along(13))
  tick(s, 120)
  eq([s.eaten, s.gifts.length, s.people.braids.motion], [0, 1, 'basket'])
  dispatch(s, { type: 'refeed', index: 0, at: LAND.village })
  tick(s, 135)
  dispatch(s, { type: 'refeed', index: 0, at: { x: -3.75, z: -5.18 } })
  tick(s, 300)
  eq([s.eaten, s.pieces, s.aid, s.gifts.length, held(s)], [6, 1, 0, 0, 0])
  feed(s, LAND.village)
  tick(s, 500)
  eq([s.eaten, s.pieces, s.aid, s.stock], [6, 2, 6, 0])
  report.movedCookie = {
    feed: times(s, 'feed'),
    refeed: times(s, 'refeed'),
    collect: times(s, 'collect'),
  }
}
{
  const s = create()
  dispatch(s, { type: 'liftTool', id: 'cup' })
  dispatch(s, { type: 'tilt', at: s.water.cap, on: true })
  tick(s, 14)
  eq(s.people.braids.motion, 'bowl')
  tick(s, 54)
  dispatch(s, { type: 'dropTool' })
  tick(s, 94)
  eq([s.people.braids.motion, s.runtime.ritual.placed, s.eaten], ['bowl', true, 0])
  tick(s, 2300)
  eq([s.eaten, s.runtime.farm.independent, s.pieces], [6, true, 0])
  report.field = { fetch: times(s, 'fetch'), irrigate: times(s, 'irrigate'), meal: times(s, 'eat') }
}
{
  const s = create()
  dispatch(s, { type: 'place', id: 'pencil', pose: bridgePose() })
  dispatch(s, { type: 'aim', at: LAND.aim })
  tick(s, 960)
  eq(times(s, 'deliver'), [960])
  eq([s.eaten, s.pieces, s.aid], [6, 0, 0])
  report.bridge = { unload: times(s, 'unload'), meal: times(s, 'eat') }
}
{
  const joint = scenario('joint')!
  eq(joint.prayer, 8)
  dispatch(joint, { type: 'pray' })
  tick(joint, joint.tick + 2)
  assert.notEqual(joint.people.child.motion, 'tap')
  const dinner = scenario('seventhEmpty')!
  eq([dinner.night.plates.filter(Boolean).length, dinner.stock, dinner.night.couriers.length], [6, 0, 1])
  assert.ok(dinner.night.couriers[0].food)
  tick(dinner, dinner.tick + 210)
  eq(dinner.night.served, dinner.night.invited + 900)
  report.later = { joint: joint.prayer, invited: dinner.night.invited, served: dinner.night.served }
}
console.log(JSON.stringify(report, null, 2))
