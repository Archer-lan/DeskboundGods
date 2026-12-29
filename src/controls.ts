import { type Target, type Intent, type State, type UiFrame, type Point, type Pose } from './contract'
import { DeskView, person } from './view'
import { evaluate, valid } from './sim'
import type { Hit } from './view'
import { validHome } from './housing'
import { isBuilding, homePose } from './night'
import { canPlace, canShine, extra, cupBase } from './water'

type Press = Omit<Hit, 'y'> & {
  surfaceHeight: number
  id: number
  button: number
  down: number
  x: number
  y0: number
  cx: number
  cy: number
  crossed: boolean
  lift: boolean
  angle: number
  start: Point
  original: Pose
  light: Point
  giftId?: number
}
const rotatable = (t: Target | null) =>
  t === 'pencil' || t === 'eraser' || t === 'ruler' || t === 'paper' || isBuilding(t)
const draggable = (t: Target | null) =>
  t === 'cookie' || rotatable(t) || t === 'lamp' || extra(t) || t === 'sun'
const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < innerWidth && y < innerHeight
const now = () => performance.now()
const glyph = (wheel: boolean) =>
  '<svg width="15" height="22" viewBox="0 0 16 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="1" width="14" height="22" rx="7"/>' +
  (wheel ? '<path d="M8 5V10" stroke-width="3"/>' : '<path d="M8 1V11H1V8Q1 1 8 1" fill="#9e552b"/>') +
  '</svg>'

export class Controls {
  active: Press | null = null
  private lastBlank = { x: 0, y: 0, time: -1000 }
  private mouse = { x: -1, y: -1 }
  private overAt = 0
  private hoverCheck = 0
  private taught = new Set<string>()
  private hint = document.querySelector<HTMLDivElement>('#hint')!
  private progress = document.querySelector<HTMLDivElement>('#hold')!
  private pendingAt = -1
  private wheelRest = 0
  private moveHint = ''
  constructor(
    readonly el: HTMLCanvasElement,
    readonly view: DeskView,
    readonly ui: UiFrame,
    readonly state: () => State,
    readonly command: (cmd: Intent) => void,
    readonly isPaused: () => boolean,
    readonly pause: () => void,
    readonly event: (kind: string, data?: object) => void,
  ) {
    el.oncontextmenu = (e) => e.preventDefault()
    el.addEventListener('pointerdown', this.down)
    el.addEventListener('pointermove', this.move)
    el.addEventListener('pointerup', this.end)
    el.addEventListener('lostpointercapture', this.interrupt)
    el.addEventListener('pointercancel', this.interrupt)
    el.addEventListener('pointerleave', () => {
      if (!this.active) this.hover(-1, -1)
    })
    el.addEventListener('wheel', this.wheel, { passive: false })
    window.addEventListener('keydown', this.space)
    window.addEventListener('keyup', this.space)
  }
  get frozen() {
    return this.active?.button === 0
  }
  private hit(x: number, y: number): Hit {
    const direct = this.view.hit(x, y)
    if (direct.target) return direct
    // Pick the exposed silhouettes of tiny people and the pull-cord on small screens.
    const close = Object.entries(this.view.anchors()).filter(
      ([id, a]) =>
        (person(id) || id === 'switch' || id === 'altar' || id === 'sun' || id === 'gift') &&
        Math.hypot(x - a.x, y - a.y) < 12,
    )
    close.sort(([, a], [, b]) => Math.hypot(x - a.x, y - a.y) - Math.hypot(x - b.x, y - b.y))
    return close.length ? { target: close[0][0] as Target, y: close[0][1].height } : direct
  }
  private hover(x: number, y: number) {
    this.mouse = { x, y }
    const hit = inside(x, y) ? this.hit(x, y) : { target: null, giftIndex: undefined }
    if (hit.target !== this.ui.hover || hit.giftIndex !== this.ui.hoverGift) {
      this.overAt = now()
      this.showHint('')
    }
    this.ui.hover = hit.target
    this.ui.hoverGift = hit.giftIndex
    this.el.toggleAttribute('data-grab', !!hit.target)
  }
  private showHint(key: string) {
    if (key !== this.moveHint) {
      this.hint.innerHTML =
        key === 'pour'
          ? '<kbd>空格</kbd> ↷'
          : key === 'turn'
            ? glyph(true) + ' ↻ 5°'
            : key === 'esc'
              ? 'Esc'
              : key
                ? glyph(false) + ' ⤢'
                : ''
      this.hint.hidden = !key
      this.moveHint = key
    }
    if (!key) return
    this.hint.style.left = Math.max(6, Math.min(innerWidth - 92, this.mouse.x + 18)) + 'px'
    this.hint.style.top = (this.mouse.y < 62 ? this.mouse.y + 30 : this.mouse.y - 50) + 'px'
  }
  tick(t: number) {
    if (this.isPaused()) return
    const a = this.active,
      ui = this.ui
    if (a) {
      if (person(a.target) && !a.crossed) {
        this.longPress(a, t)
        const f = (t - a.down) / 400
        if (!a.lift && f > 0.22) {
          this.progress.hidden = false
          this.progress.style.left = a.x + 'px'
          this.progress.style.top = a.y0 + 'px'
          this.progress.style.setProperty('--progress', Math.min(1, f) * 360 + 'deg')
        }
      }
      if (a.lift && person(a.target)) {
        const p = this.view.project(this.state().people[a.target], 0.6)
        if (!inside(p.x, p.y)) this.cancel()
      }
      if (a.crossed && a.target === 'cup' && !this.taught.has('pour')) {
        this.showHint(t - a.down < 4200 ? 'pour' : '')
      } else if (a.crossed && rotatable(a.target) && !this.taught.has('turn')) {
        if (t - a.down > 2400) {
          this.taught.add('turn')
          this.showHint('')
        } else this.showHint('turn')
      }
      return
    }
    if (t - this.hoverCheck > 100 && inside(this.mouse.x, this.mouse.y)) {
      this.hoverCheck = t
      this.hover(this.mouse.x, this.mouse.y)
    }
    if (
      (this.state().pending || this.state().water.rulerPending) &&
      t - this.pendingAt < 2000 &&
      this.pendingAt >= 0
    )
      this.showHint('esc')
    else if (
      draggable(ui.hover) &&
      t - this.overAt >= 500 &&
      t - this.overAt < 2500 &&
      !this.taught.has(ui.hover!)
    )
      this.showHint('drag')
    else {
      if (ui.hover && t - this.overAt >= 2500) this.taught.add(ui.hover)
      this.showHint('')
    }
  }
  private longPress(a: Press, t: number) {
    if (!a.lift && !a.crossed && person(a.target) && t - a.down >= 400) {
      this.ui.lifted = a.target
      a.lift = true
      this.progress.hidden = true
      this.event('lift', { target: a.target, ms: t - a.down })
    }
  }
  private down = (e: PointerEvent) => {
    if (this.isPaused() || this.active || !e.isPrimary || e.button > 2) return
    e.preventDefault()
    const x = e.clientX,
      y = e.clientY
    const hit: Hit = e.button === 0 ? this.hit(x, y) : { target: null, y: 0 }
    const s = this.state(),
      id = hit.target
    if (s.night.review >= 0) this.command({ type: 'interrupt' })
    const pose =
      id === 'pencil' || id === 'eraser'
        ? { ...s[id] }
        : extra(id)
          ? { ...s.water[id] }
          : isBuilding(id)
            ? { ...homePose(s.night, id) }
            : { x: 0, z: 0, angle: 0 }
    this.wheelRest = 0
    this.mouse = { x, y }
    this.showHint('')
    this.active = {
      target: id,
      surfaceHeight: hit.y,
      id: e.pointerId,
      button: e.button,
      down: e.timeStamp,
      x,
      y0: y,
      cx: x,
      cy: y,
      crossed: false,
      lift: false,
      angle: pose.angle,
      start: this.view.ground(x, y, hit.y),
      original: pose,
      light: { ...s.light },
      giftId: hit.giftIndex === undefined ? undefined : s.runtime.giftIds[hit.giftIndex],
    }
    this.ui.hover = id
    this.ui.hoverGift = hit.giftIndex
    if (id || e.button !== 0) this.lastBlank.time = -1000
    this.event('down', { target: id, x, y, button: e.button, index: hit.giftIndex })
    if (e.isTrusted) this.el.setPointerCapture(e.pointerId)
  }
  private move = (e: PointerEvent) => {
    if (this.isPaused()) return
    const a = this.active,
      x = e.clientX,
      y = e.clientY
    if (!a) {
      this.hover(x, y)
      return
    }
    if (e.pointerId !== a.id) return
    if (!inside(x, y)) {
      this.cancel()
      return
    }
    const mask = [1, 4, 2][a.button]
    if (!(e.buttons & mask)) {
      // Pointerup is delivered only for the last button released.
      if (e.button === a.button) this.end(e)
      else {
        this.cancel()
        this.pause()
      }
      return
    }
    this.track(a, x, y, e.timeStamp)
  }
  private track(a: Press, x: number, y: number, t: number) {
    this.mouse = { x, y }
    if (!a.lift && !a.crossed && Math.hypot(x - a.x, y - a.y0) >= 6) {
      a.crossed = true
      this.progress.hidden = true
      this.lastBlank.time = -1000
      if (a.button === 0 && draggable(a.target)) {
        this.view.stop()
        this.el.toggleAttribute('data-drag', true)
        this.taught.add(a.target!)
        if (this.state().pending || this.state().water.rulerPending) this.command({ type: 'cancel' })
        if (extra(a.target)) this.command({ type: 'liftTool', id: a.target })
      }
    }
    this.longPress(a, t)
    if (a.button === 2) this.view.spin(x - a.cx, y - a.cy)
    if (a.button === 1) this.view.pan(a.cx, a.cy, x, y)
    a.cx = x
    a.cy = y
    if (a.button === 0 && a.crossed) this.preview(a)
  }
  private preview(a: Press) {
    const id = a.target,
      s = this.state()
    if (id === 'sun' || extra(id)) {
      const angle = id === 'cup' ? (this.view.inspect().yaw * Math.PI) / 180 : a.angle
      const surface = this.view.ground(a.cx, a.cy)
      let pose = { ...surface, angle }
      if (id === 'ruler' || id === 'cap' || id === 'paper') {
        const ground = this.view.ground(a.cx, a.cy, id === 'cap' ? 0.42 : id === 'ruler' ? 0.05 : 0.075)
        const dx = a.start.x - a.original.x,
          dz = a.start.z - a.original.z
        const c = Math.cos(angle - a.original.angle),
          d = Math.sin(angle - a.original.angle)
        pose = { x: ground.x - dx * c + dz * d, z: ground.z - dx * d - dz * c, angle }
      }
      if (id === 'cup' && s.water.tilting && (s.water.aim.x !== pose.x || s.water.aim.z !== pose.z))
        this.command({ type: 'tilt', on: true, at: surface })
      const ok = id === 'sun' ? canShine(s, pose) : canPlace(s, id, id === 'cup' ? cupBase(pose) : pose)
      this.ui.preview = { id, pose, valid: ok }
      return
    }
    if (id === 'lamp') {
      const p = this.view.ground(a.cx, a.cy)
      const at = { x: Math.max(-19, Math.min(19, p.x)), z: Math.max(-13, Math.min(13, p.z)) }
      if (at.x !== s.light.x || at.z !== s.light.z) this.command({ type: 'aim', at })
    }
    if (id === 'pencil' || id === 'eraser' || id === 'cookie' || isBuilding(id)) {
      const p = this.view.ground(a.cx, a.cy, id === 'cookie' ? 0 : a.surfaceHeight)
      const dx = a.start.x - a.original.x,
        dz = a.start.z - a.original.z
      const c = Math.cos(a.angle - a.original.angle),
        d = Math.sin(a.angle - a.original.angle)
      const pose = {
        x: id === 'cookie' ? p.x : p.x - dx * c + dz * d,
        z: id === 'cookie' ? p.z : p.z - dx * d - dz * c,
        angle: a.angle,
      }
      if (isBuilding(id)) {
        this.ui.preview = { id, pose, valid: validHome(s, id, pose) }
        return
      }
      const bridge =
        id === 'cookie'
          ? undefined
          : evaluate(s, id === 'pencil' ? pose : s.pencil, id === 'eraser' ? pose : s.eraser)
      const giftIndex = a.giftId === undefined ? undefined : s.runtime.giftIds.indexOf(a.giftId)
      const ok = valid(s, id, pose) && (giftIndex === undefined || giftIndex >= 0)
      this.ui.preview = { id, pose, valid: ok, bridge, giftIndex }
    }
  }
  private end = (e: PointerEvent) => {
    const a = this.active
    if (!a || e.pointerId !== a.id) return
    if (!inside(e.clientX, e.clientY)) {
      this.cancel()
      return
    }
    this.track(a, e.clientX, e.clientY, e.timeStamp)
    const p = this.ui.preview,
      id = a.target
    if (a.crossed && p && extra(p.id)) {
      if (p.valid)
        this.command({ type: 'putTool', id: p.id, pose: p.id === 'cup' ? cupBase(p.pose) : p.pose })
      else this.command({ type: 'dropTool' })
      if (this.state().water.rulerPending) this.pendingAt = now()
    } else if (a.crossed && p?.valid) {
      const at = { x: p.pose.x, z: p.pose.z }
      if (p.id === 'cookie')
        this.command(
          p.giftIndex === undefined ? { type: 'feed', at } : { type: 'refeed', index: p.giftIndex, at },
        )
      else if (p.id === 'sun') this.command({ type: 'sunlight', at })
      else if (isBuilding(p.id)) this.command({ type: 'relocate', id: p.id, pose: p.pose })
      else if (p.id === 'pencil' || p.id === 'eraser')
        this.command({ type: 'place', id: p.id, pose: p.pose })
      if (this.state().pending) this.pendingAt = now()
    } else if (a.button === 0 && !a.crossed && !a.lift) {
      if (id === 'switch') this.command({ type: 'switch' })
      else if (id === 'cup') this.command({ type: 'cupTap' })
      else if (id === 'altar') this.command({ type: 'pray' })
      else if (id === 'gift') this.command({ type: 'take' })
      else if (isBuilding(id)) this.command({ type: 'knock', id })
      else if (person(id)) this.view.toggle(id)
      else if (id === null) {
        const last = this.lastBlank
        if (e.timeStamp - last.time <= 300 && Math.hypot(last.x - a.x, last.y - a.y0) <= 6) {
          this.view.reset()
          last.time = -1000
        } else this.lastBlank = { time: e.timeStamp, x: a.x, y: a.y0 }
      }
    }
    this.event('release', {
      target: id,
      ms: e.timeStamp - a.down,
      drag: a.crossed,
      lifted: a.lift,
      x: e.clientX,
      y: e.clientY,
    })
    this.clear()
  }
  private wheel = (e: WheelEvent) => {
    if (e.ctrlKey || e.metaKey || this.isPaused()) return
    e.preventDefault()
    const mode = e.deltaMode,
      dy = e.deltaY,
      dir = Math.sign(dy),
      a = this.active
    if (!dir || (a && (!a.crossed || !rotatable(a.target)))) return
    if (this.state().night.review >= 0) this.command({ type: 'interrupt' })
    if (this.wheelRest * dy < 0) this.wheelRest = 0
    const pixels = mode === 0 && Math.abs(dy) % 120 === 0 ? 120 : 100
    this.wheelRest += dy / (mode === 2 ? 1 : mode === 1 ? 3 : pixels)
    const turns = Math.min(36, Math.floor(Math.abs(this.wheelRest) + 1e-7))
    this.wheelRest -= dir * turns
    if (!turns) return
    if (!a) {
      this.view.wheel(dir * turns, e.clientX, e.clientY)
      return
    }
    a.angle += (dir * turns * Math.PI) / 36
    this.taught.add('turn')
    this.showHint('')
    this.preview(a)
    this.event('wheel', { target: a.target, dir, turns, angle: a.angle })
  }
  private space = (e: KeyboardEvent) => {
    if (e.code !== 'Space' || this.isPaused()) return
    e.preventDefault()
    const a = this.active
    if (!a?.crossed || a.target !== 'cup' || e.repeat) return
    const on = e.type === 'keydown'
    if (this.state().water.tilting === on) return
    this.command({ type: 'tilt', on, at: this.view.ground(a.cx, a.cy) })
    if (on) {
      this.taught.add('pour')
      this.showHint('')
    }
  }
  private interrupt = (e: PointerEvent) => {
    if (this.active?.id === e.pointerId) {
      this.cancel()
      this.pause()
    }
  }
  private clear() {
    const a = this.active
    this.active = null
    this.wheelRest = 0
    if (a && this.el.hasPointerCapture(a.id)) this.el.releasePointerCapture(a.id)
    this.ui.preview = null
    this.ui.hover = null
    this.ui.hoverGift = undefined
    this.ui.lifted = null
    this.progress.hidden = true
    this.showHint('')
    this.el.toggleAttribute('data-drag', false)
  }
  cancel() {
    const a = this.active
    if (this.state().water.held) this.command({ type: 'dropTool' })
    if (a?.target === 'lamp' && a.crossed) this.command({ type: 'aim', at: a.light })
    if (a) this.event('cancel', { target: a.target })
    this.clear()
    this.mouse = { x: -1, y: -1 }
    this.lastBlank.time = -1000
  }
  bookmark() {
    return [...this.taught]
  }
  restore(seen: string[]) {
    this.taught = new Set(seen)
  }
  reset() {
    this.cancel()
    this.taught.clear()
    this.pendingAt = -1
  }
  escape() {
    if (this.active || this.state().water.held) this.cancel()
    else if (this.state().pending || this.state().water.rulerPending) this.command({ type: 'cancel' })
    else if (this.state().night.review >= 0) this.command({ type: 'interrupt' })
    else if (this.view.follow) this.view.stop()
    else this.pause()
  }
}
