import assert from 'node:assert/strict'
import { snap, advance, anchors, moveto, project, pick } from './browser.mjs'
import { drag, grab, letGo, tickTo, field, near, bridge, aim, road } from './play.mjs'
export const state = (p) => snap(p).then((v) => v.s)
export const tap = async (p, id) => {
  await grab(p, id)
  await letGo(p)
  await advance(p, 0)
  return state(p)
}
export const pour = async (p, at, n) => {
  await drag(p, 'cup', at)
  await p.keyboard.down('Space')
  await advance(p, n)
  await p.keyboard.up('Space')
  await letGo(p, true)
  await advance(p, 5)
}
export async function farming(p, early = false) {
  if (!early) {
    await drag(p, 'cookie', near)
    await letGo(p)
  }
  await tickTo(p, (early ? 1500 : 2400) - 108)
  await pour(p, { x: -12.5, z: 0.5 }, 54)
  await pour(p, { x: -4, z: 0.5 }, 44)
}
export async function moveHome(p, id, at, turn = 0) {
  const a = await grab(p, id),
    h = (await pick(p, a.x, a.y)).y
  let b = await project(p, at, h)
  await moveto(p, b, 6)
  if (turn) {
    await p.mouse.wheel(0, turn)
    await p.waitForFunction(
      (id) => window.__desk.snapshot().trace.find((e) => e.kind === 'wheel' && e.target === id),
      id,
    )
  }
  for (let i = 0; i < 2; i++) {
    const q = (await snap(p)).ui.preview
    assert.equal(q?.id, id)
    const u = await project(p, q.pose, h),
      v = await project(p, at, h)
    b = { x: b.x + v.x - u.x, y: b.y + v.y - u.y }
    await moveto(p, b)
  }
  return (await snap(p)).ui.preview
}
export async function invite(p, mode = 'farm') {
  let start
  if (mode === 'farm') {
    await farming(p)
    start = 7620
  } else if (mode === 'road') {
    await bridge(p)
    await tickTo(p, 2400)
    await aim(p, road)
    await tickTo(p, 4200)
    await aim(p, field)
    const second = await tickTo(p, 4324)
    assert.deepEqual([second.eaten, second.stock, second.night.station.start], [6, 6, -1])
    start = 7562
  } else if (mode.startsWith('mixed')) {
    await tickTo(p, 1451)
    await pour(p, { x: -4, z: 0.5 }, 44)
    await tickTo(p, 3300)
    await bridge(p)
    await tickTo(p, 3600)
    await aim(p, road)
    await tickTo(p, 4100)
    await pour(p, { x: -6.5, z: 0.5 }, 44)
    const early = mode === 'mixed-early'
    await tickTo(p, early ? 4562 : 4800)
    await aim(p, field)
    const second = await tickTo(p, 6124)
    assert.equal(second.runtime.cartIndependent, early)
    start = early ? 7924 : 8886
  } else {
    await farming(p, true)
    await tickTo(p, 5758)
    await bridge(p)
    await aim(p, road)
    await tickTo(p, 6720)
    await aim(p, field)
    start = mode === 'first' ? 6720 : 10162
  }
  const s = await tickTo(p, start)
  assert.equal(s.night.invited, mode === 'wait' ? 6720 : start, mode + ' invitation')
  if (mode === 'wait') assert.equal(s.night.station.done, start)
  return s
}
export async function dinner(p, mode = 'farm') {
  const s = await invite(p, mode)
  await tap(p, 'switch')
  return tickTo(p, s.tick + 980)
}
export async function clickGift(p) {
  const a = (await anchors(p)).gift
  assert.ok(a && a.y > 0 && a.y < p.viewportSize().height)
  assert.equal((await pick(p, a.x, a.y)).target, 'gift')
  return tap(p, 'gift')
}
