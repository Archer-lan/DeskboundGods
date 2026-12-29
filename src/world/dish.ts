import type { State } from '../contract'
import { EMPTY, GIFT, GIFT_Y, giftPosition } from '../night'

/** Pose of the blue-rimmed dish. x/z are desk coordinates, y is height. */
export function dishWorld(s: State) {
  const n = s.night
  const p = giftPosition(n)
  const y = GIFT_Y - (n.wary ? 0.142 * Math.max(0, Math.min(1, (n.offer - 40) / 40)) : 0)
  if (n.taken < 0) return { ...p, y }
  const t = n.review
  const ease = (a: number) => a * a * (3 - 2 * a)
  const f = t < 0 || t >= 60 ? 0 : t < 40 ? ease(t / 40) : ease((60 - t) / 20)
  const k = t < 0 || t >= 60 ? 1 : t < 40 ? 0 : ease((t - 40) / 20)
  const d = Math.max(0.01, Math.hypot(p.x - EMPTY.x, p.z - EMPTY.z))
  return {
    x: p.x + (GIFT.x - p.x) * k + ((0.45 * (EMPTY.x - p.x)) / d) * f,
    z: p.z + (GIFT.z - p.z) * k + ((0.45 * (EMPTY.z - p.z)) / d) * f,
    y: y + (GIFT_Y - y) * k + 0.45 * f,
  }
}
