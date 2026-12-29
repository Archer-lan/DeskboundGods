import { strict as assert } from 'node:assert'
import { create } from '../src/sim'
import { type Point, type State, type Pose } from '../src/contract'
import { FLOOD, SHOAL, channel, U, initWater, inSun, PLOTS } from '../src/hydro'
import { canPlace, flow, handleWater, waterTotal, portions } from '../src/water'
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
const results: Record<string, unknown> = {}
const expected = waterTotal(initWater())
function init() {
  const s = create()
  assert.deepEqual(s.water, initWater())
  return s
}
function run(s: State, n: number, delay = 5) {
  for (let j = 0; j < n; j++) {
    s.tick++
    flow(s, delay)
    assert.equal(waterTotal(s.water), expected, 'water conservation at ' + s.tick)
  }
}
function pour(s: State, at: Point) {
  handleWater(s, { type: 'liftTool', id: 'cup' })
  handleWater(s, { type: 'tilt', on: true, at })
}
const drop = (s: State) => handleWater(s, { type: 'dropTool' })
function place(s: State, id: 'cap' | 'ruler' | 'paper', pose: Pose) {
  assert.ok(canPlace(s, id, pose), JSON.stringify([id, pose]))
  handleWater(s, { type: 'liftTool', id })
  handleWater(s, { type: 'putTool', id, pose })
  assert.deepEqual(s.water[id], pose)
}
{
  const s = init(),
    w = s.water
  pour(s, PLOTS[0])
  run(s, 1)
  assert.equal(w.stream, 100)
  run(s, 43)
  assert.equal(w.cupLeft, 6 * U)
  assert.equal(w.drops.length, 5)
  assert.equal(w.plots[0].water, 1.75 * U)
  drop(s)
  run(s, 5)
  assert.equal(w.plots[0].water, 2 * U)
  pour(s, w.cap)
  run(s, 54)
  drop(s)
  run(s, 5)
  assert.equal(w.capLeft, 2.5 * U)
  const before = w.capLeft
  place(s, 'cap', { x: 12.5, z: 2.5, angle: 0 })
  assert.equal(w.capLeft, before)
  results.cup = {
    firstStep: 100,
    step44Cup: 6,
    afterFallSoil: w.plots[0].water / U,
    movedCap: w.capLeft / U,
    remaining: w.cupLeft / U,
  }
}
{
  const s = init(),
    w = s.water
  pour(s, PLOTS[0])
  run(s, 164)
  drop(s)
  assert.equal(w.cupLeft, 0)
  run(s, 40)
  assert.equal(w.cupLeft, 0)
  run(s, 160)
  assert.equal(w.cupLeft, 2 * U)
  results.dew = {
    duration: 200,
    cup: w.cupLeft / U,
    drained: w.drained / U,
    evaporated: w.evaporated / U,
  }
}
for (const [t, near, expectedPeak] of [
  [134, false, 2.94],
  [144, false, 3.43],
  [144, true, 1.96],
] as const) {
  const s = init(),
    w = s.water
  pour(s, PLOTS[0])
  run(s, 44, 0)
  assert.equal(w.plots[0].water, 2 * U)
  run(s, 60, 0)
  assert.equal(w.flood, 0)
  run(s, 20, 0)
  drop(s)
  assert.equal(w.cupLeft, 2 * U)
  run(s, t - 124, 0)
  let max = w.flood
  // The upstream edge of the paper sits at 3 H, aligned across the flow.
  place(s, 'paper', { ...(near ? FLOOD : channel(4.05)), angle: Math.PI / 2 })
  let high = 0
  for (let i = 0; i < 130; i++) {
    run(s, 1, 0)
    if (w.flooded && !high) high = s.tick
    max = Math.max(max, w.flood)
  }
  assert.equal(max, Math.round(expectedPeak * U))
  results['intercept-' + t + '-' + (near ? 'bridge' : 'middle')] = {
    peak: max / U,
    flooded: high,
    remaining: w.paperLeft / U,
  }
}
for (const [mode, target] of [
  ['air', 700],
  ['light', 106],
  ['paper', 7],
] as const) {
  const s = init(),
    w = s.water
  w.flooded = true
  w.flood = 3.5 * U
  w.cupLeft -= w.flood
  if (mode === 'light') s.light = FLOOD
  if (mode === 'paper') place(s, 'paper', { ...FLOOD, angle: 0 })
  run(s, target - 1)
  assert.ok(w.flooded)
  run(s, 1)
  assert.ok(!w.flooded)
  results['lowBridge-' + mode] = { steps: target, units: w.flood }
}
{
  const s = init(),
    w = s.water
  s.light = FLOOD
  w.flood = 2 * U
  w.cupLeft -= w.flood
  run(s, 20)
  s.on = false
  run(s, 1)
  s.on = true
  run(s, 20)
  assert.equal(w.flood, 2 * U - 41 * 32)
  place(s, 'paper', { ...SHOAL })
  run(s, 36)
  assert.equal(w.shoal, 0)
  assert.ok(w.paperLeft > 0)
  results.shoal = { dryAt: 36, remaining: w.paperLeft / U }
}
{
  const s = init(),
    w = s.water
  assert.deepEqual(portions([50, 50, 50], 101), [34, 34, 33])
  pour(s, { x: -6, z: -5 })
  run(s, 45)
  drop(s)
  run(s, 14)
  const cells = Object.values(w.cells)
  assert.ok(cells.length > 10)
  for (const c of cells) assert.ok(Math.hypot(c.x + 6, c.z + 5) <= 1.00001)
  const old = cells.reduce((n, c) => n + c.amount, 0)
  handleWater(s, { type: 'liftTool', id: 'paper' })
  run(s, 5)
  assert.equal(w.paperLeft, 4 * U)
  drop(s)
  place(s, 'paper', { x: -6, z: -5, angle: 0 })
  run(s, 30)
  assert.equal(Object.keys(w.cells).length, 0)
  results.spill = { cells: cells.length, quantity: old / U, paperLeft: w.paperLeft / U }
}
{
  const s = init()
  s.learned = s.sun = true
  handleWater(s, { type: 'sunlight', at: FLOOD })
  assert.ok(!s.sun && inSun(s, FLOOD))
  run(s, 250)
  s.sun = true
  handleWater(s, { type: 'sunlight', at: PLOTS[0] })
  assert.ok(inSun(s, FLOOD) && inSun(s, PLOTS[0]))
  run(s, 150)
  assert.ok(inSun(s, FLOOD))
  run(s, 1)
  assert.ok(!inSun(s, FLOOD) && inSun(s, PLOTS[0]))
  run(s, 250)
  assert.ok(!inSun(s, PLOTS[0]))
  results.sun = { duration: 400, overlapping: true }
}
const dir = resolve(process.env.GRAYBOX_RESULTS || 'test-output/r4')
mkdirSync(dir, { recursive: true })
writeFileSync(resolve(dir, 'hydro.json'), JSON.stringify(results, null, 2))
console.log(results)
