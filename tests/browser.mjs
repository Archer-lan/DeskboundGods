export const snap = (p) => p.evaluate(() => window.__desk.snapshot())
export const anchors = (p) => p.evaluate(() => window.__desk.anchors())
export const project = (p, { x, z }, h = 0) =>
  p.evaluate(([x, z, h]) => window.__desk.screen({ x, z }, h), [x, z, h])
export const advance = (p, n) => p.evaluate((n) => window.__desk.advance(n), n)
export const debug = (p, on) => p.evaluate((on) => window.__desk.debug(on), on)
export const pick = (p, x, y) => p.evaluate(([x, y]) => window.__desk.pick(x, y), [x, y])
export const moveto = (p, a, steps = 1) => p.mouse.move(a.x, a.y, { steps })
