import assert from 'node:assert/strict'
import { snap, anchors, pick, project, moveto, advance } from './browser.mjs'
export const road = { x: 6.75, z: 1.95 },
  field = { x: -8, z: -1 },
  near = { x: -1.8, z: -5.8 }
export const esc = (p) => p.keyboard.press('Escape')
export async function grab(p, id) {
  const a = (await anchors(p))[id]
  const hit = await pick(p, a.x, a.y)
  assert.equal(hit.target, id, 'anchor for ' + id)
  await moveto(p, a)
  await p.mouse.down()
  return a
}
export async function drag(p, id, point, height = 0, steps = 5) {
  await grab(p, id)
  await moveto(p, await project(p, point, height), steps)
  return (await snap(p)).ui.preview
}
export async function letGo(p, cancel = false) {
  if (cancel) await esc(p)
  await p.mouse.up()
  assert.equal((await snap(p)).paused, false)
}
export async function tickTo(p, t) {
  const n = t - (await snap(p)).s.tick
  assert.ok(n >= 0, 'target tick passed ' + t)
  assert.ok(await advance(p, n))
  return (await snap(p)).s
}
export async function bridge(p) {
  await drag(p, 'pencil', { x: 5.06, z: 0.46 }, 0.3)
  for (let i = 0; i < 8; i++) await p.mouse.wheel(0, 120)
  await p.waitForFunction(
    () => window.__desk.snapshot().trace.filter((e) => e.kind === 'wheel').length >= 8,
    null,
    { timeout: 2000 },
  )
  const preview = (await snap(p)).ui.preview
  assert.ok(preview?.valid && preview?.bridge?.cart, JSON.stringify(preview))
  await letGo(p)
  const s = (await snap(p)).s
  assert.ok(s.bridge.cart)
  return s
}
export async function aim(p, at = road) {
  await drag(p, 'lamp', at)
  await letGo(p)
  const s = (await snap(p)).s
  assert.ok(Math.hypot(s.light.x - at.x, s.light.z - at.z) < 0.07)
  return s
}
