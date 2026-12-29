// Run at a fixed rate. Shed whole steps when the foreground stalls, but
// preserve the fractional phase. User input uses DOM timestamps separately.
export class Clock {
  rest = 0
  skipped = 0
  advance(ms: number, one: () => void) {
    this.rest += Math.max(0, ms)
    const count = Math.floor((this.rest + 1e-7) / 50)
    this.rest = Math.max(0, this.rest - count * 50)
    this.skipped += 50 * Math.max(0, count - 4)
    for (let i = 0; i < Math.min(count, 4); i++) one()
  }
}
