import { STEP, type State, type UiFrame } from './contract'

// All cues sample the simulation clock. A pause, reload or review never
// advances hunger. Only the simulation can deliver the dish or the food.
function ramp(t: number, a: number, b: number) {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}
function breath(t: number, a: number, b: number, c: number, d: number) {
  return ramp(t, a, b) - ramp(t, c, d)
}
export function ritual(s: State, ui: UiFrame) {
  const time = ui.time
  const active = s.prayer === 1 && s.eaten < 6 && s.night.setup === 0
  const { stopped, placed } = s.runtime.ritual
  const seated = active && placed
  const age = time - s.replay * STEP
  const replay = s.replay >= 0 && s.replay >= s.runtime.lastPrayer && age >= 0 && age <= 5 ? age : -1
  // Tapping during the approach cannot skip a beat or produce another dish.
  const replaying = seated && s.replay * STEP >= 9.15 && replay >= 0
  const t = replaying ? Math.min(11.3, 5 + replay * 1.37) : time
  const meal = s.runtime.meal
  const thanks = meal < 0 ? 0 : breath(time - meal * STEP, 1.25, 1.68, 2.02, 2.65)
  return {
    time,
    active,
    stopped,
    seated,
    replay,
    thanks,
    check: active ? breath(time, 0.3, 1.08, 1.55, 2.2) : 0,
    lower: seated ? 1 : active && !stopped ? ramp(time, 4, 4.65) : 0,
    palms: seated ? breath(t, 5, 5.65, 8.45, 9.15) : 0,
    bow: seated ? breath(t, 5.42, 6.22, 6.75, 7.35) : 0,
    gaze: seated ? breath(t, 7, 7.75, 9.8, 11.2) : 0,
    glow: seated ? breath(t, 5.15, 6.9, 7.8, 9.45) : 0,
  }
}
