import * as T from 'three'
import { recall, cut, type Frame } from './cinema'
import { PEOPLE, type ActorId, type Point, type State, type Target } from './contract'

export const person = (id: unknown): id is ActorId => PEOPLE.includes(id as ActorId)
export type Hit = { target: Target | null; giftIndex?: number; y: number }
const rad = T.MathUtils.degToRad
const empty: Hit = { target: null, y: 0 }

export class DeskView {
  camera = new T.PerspectiveCamera(30, 1, 0.1, 120)
  ray = new T.Raycaster()
  private plane = new T.Plane(new T.Vector3(0, 1, 0))
  private p = new T.Vector3()
  private ndc = new T.Vector2()
  private yaw = 0
  private pitch = 38
  private target = { x: 0.45, z: 0.45 }
  private focus = { ...this.target }
  private y = 0.35
  private zoom = 32
  private wanted = 32
  private home = true
  private roll: Frame | null = null
  private returning: { from: Frame; elapsed: number } | null = null
  private seated = false
  beginReview() {
    this.stop()
    this.returning = null
    this.seated = false
    this.roll = this.frame()
  }
  interrupt() {
    this.roll = null
    this.returning = null
    this.seated = this.zoom < 9
    this.stop()
  }
  private frame(): Frame {
    return {
      focus: { ...this.focus },
      y: this.y,
      zoom: this.zoom,
      yaw: this.yaw,
      pitch: this.pitch,
      fov: this.camera.fov,
    }
  }
  private take(f: Frame) {
    this.focus = { ...f.focus }
    this.target = { ...f.focus }
    this.y = f.y
    this.zoom = this.wanted = f.zoom
    this.yaw = f.yaw
    this.pitch = f.pitch
    if (this.camera.fov !== f.fov) {
      this.camera.fov = f.fov
      this.camera.updateProjectionMatrix()
    }
    this.sync()
  }
  private overview(): Frame {
    return { focus: { x: 0.45, z: 0.45 }, y: 0.35, zoom: this.maxZoom(), yaw: 0, pitch: 38, fov: 30 }
  }
  private rootTargets: T.Object3D[] = []
  private lastPickFrame = -1
  private frames = 0
  follow: ActorId | null = null
  constructor(
    readonly scene: T.Scene,
    readonly compare32 = false,
  ) {
    this.resize()
    this.sync()
  }
  bookmark() {
    return {
      frame: this.frame(),
      target: { ...this.target },
      wanted: this.wanted,
      home: this.home,
      follow: this.follow,
      seated: this.seated,
      roll: this.roll,
      returning: this.returning,
    }
  }
  restore(b: ReturnType<DeskView['bookmark']>) {
    this.take(b.frame)
    this.follow = b.follow
    this.home = b.home
    this.target = { ...b.target }
    this.wanted = b.wanted
    this.seated = b.seated
    this.roll = b.roll
    this.returning = b.returning
    if (b.home) this.wanted = this.maxZoom()
  }
  attend(point: Point) {
    this.interrupt()
    this.seated = false
    this.target = { ...point }
    this.wanted = 17.5
    this.yaw = 0
    this.pitch = 44
  }
  private maxZoom() {
    return this.compare32 ? 32 : T.MathUtils.clamp(54 / this.camera.aspect, 32, 48)
  }
  resize() {
    this.camera.aspect = innerWidth / innerHeight
    this.camera.updateProjectionMatrix()
    if (this.home) this.wanted = this.zoom = this.maxZoom()
    this.sync()
  }
  reset(immediate = false) {
    this.roll = null
    this.seated = false
    this.returning = null
    this.camera.fov = 30
    this.camera.updateProjectionMatrix()
    this.home = true
    this.follow = null
    this.yaw = 0
    this.pitch = 38
    this.target = { x: 0.45, z: 0.45 }
    this.wanted = this.maxZoom()
    if (immediate) {
      this.focus = { ...this.target }
      this.y = 0.35
      this.zoom = this.wanted
    }
    this.sync()
  }
  stop() {
    this.returning = null
    this.follow = null
    this.home = false
    this.target = { ...this.focus }
    this.wanted = this.zoom
  }
  toggle(id: ActorId) {
    if (this.follow === id) {
      this.stop()
      return
    }
    this.returning = null
    this.seated = false
    this.home = false
    this.follow = id
    this.wanted = 12
  }
  spin(dx: number, dy: number) {
    this.home = false
    this.yaw = T.MathUtils.clamp(this.yaw - dx * 0.19, -45, 45)
    this.returning = null
    this.pitch = T.MathUtils.clamp(this.pitch + dy * 0.16, this.seated ? 3 : 28, 58)
    this.sync()
  }
  pan(x: number, y: number, x2: number, y2: number) {
    const a = this.ground(x, y),
      b = this.ground(x2, y2)
    this.stop()
    this.focus.x = T.MathUtils.clamp(this.focus.x + a.x - b.x, -17, 17)
    this.focus.z = T.MathUtils.clamp(this.focus.z + a.z - b.z, -11, 11)
    this.target = { ...this.focus }
    this.sync()
  }
  wheel(direction: number, x: number, y: number) {
    this.home = false
    if (this.seated && direction > 0) {
      this.seated = false
      this.returning = { from: this.frame(), elapsed: 0 }
      return
    }
    const next = T.MathUtils.clamp(
      this.wanted * Math.pow(0.85, -direction),
      this.seated ? 1 : 9,
      this.maxZoom(),
    )
    if (!this.follow) {
      const q = this.ground(x, y),
        at = Math.abs(q.x) > 19 || Math.abs(q.z) > 13 ? this.focus : q,
        k = 1 - next / this.wanted
      this.target.x = T.MathUtils.clamp(this.target.x + (at.x - this.target.x) * k, -16, 16)
      this.target.z = T.MathUtils.clamp(this.target.z + (at.z - this.target.z) * k, -10, 10)
    }
    this.wanted = next
  }
  private sync() {
    const a = rad(this.yaw),
      b = rad(this.pitch),
      d = this.zoom * Math.cos(b)
    this.camera.position.set(
      this.focus.x + d * Math.sin(a),
      this.y + this.zoom * Math.sin(b),
      -this.focus.z + d * Math.cos(a),
    )
    this.camera.lookAt(this.focus.x, this.y, -this.focus.z)
    this.camera.updateMatrixWorld()
  }
  update(s: State, dt: number, freeze: boolean) {
    this.frames++
    const n = s.night
    if (this.roll) {
      if (n.review < 0) {
        if (s.tick >= n.taken + n.reviewLength) {
          this.take(recall(s, this.roll, n.reviewLength))
          this.seated = true
          this.roll = null
        } else this.interrupt()
      } else this.take(recall(s, this.roll, n.review))
      return
    }
    if (freeze) return
    if (this.returning) {
      const q = this.returning
      this.take(cut(q.from, this.overview(), (q.elapsed += dt) / 0.6))
      if (q.elapsed >= 0.6) this.reset(true)
      return
    }
    if (this.follow) {
      const actor = s.people[this.follow]
      this.target = { x: actor.x, z: actor.z }
    }
    const k = 1 - Math.exp(-dt * (this.follow ? 7 : 11))
    this.focus.x += (this.target.x - this.focus.x) * k
    this.focus.z += (this.target.z - this.focus.z) * k
    this.zoom += (this.wanted - this.zoom) * k
    if (!this.seated) {
      this.y += ((this.follow ? 0.52 : 0.35) - this.y) * k
      if (this.pitch < 28) this.pitch += (28 - this.pitch) * k
      if (this.camera.fov !== 30) {
        this.camera.fov += (30 - this.camera.fov) * k
        if (Math.abs(this.camera.fov - 30) < 0.01) this.camera.fov = 30
        this.camera.updateProjectionMatrix()
      }
    }
    this.sync()
  }
  ground(x: number, y: number, height = 0): Point {
    this.ndc.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2)
    this.ray.setFromCamera(this.ndc, this.camera)
    this.plane.constant = -height
    const v = this.ray.ray.intersectPlane(this.plane, this.p)
    return v ? { x: v.x, z: -v.z } : { x: -999, z: -999 }
  }
  project(at: Point, y = 0) {
    this.p.set(at.x, y, -at.z).project(this.camera)
    return { x: (innerWidth * (this.p.x + 1)) / 2, y: (innerHeight * (1 - this.p.y)) / 2 }
  }
  anchors() {
    const out: Record<string, { x: number; y: number; height: number }> = {}
    this.scene.traverseVisible((obj) => {
      const id = obj.userData.pick
      if (!id || (!obj.userData.anchor && !person(id))) return
      const p = obj.getWorldPosition(new T.Vector3())
      if (person(id)) p.y += 0.63
      out[id] = { ...this.project({ x: p.x, z: -p.z }, p.y), height: p.y }
    })
    return out
  }
  hit(x: number, y: number): Hit {
    if (this.lastPickFrame !== this.frames) {
      this.rootTargets.length = 0
      this.scene.traverseVisible((o) => {
        if (o.userData.pick) this.rootTargets.push(o)
      })
      this.lastPickFrame = this.frames
    }
    this.ground(x, y)
    for (const hit of this.ray.intersectObjects(this.rootTargets, true)) {
      let target: Target | null = null,
        giftIndex: number | undefined,
        bad = false
      for (let p: T.Object3D | null = hit.object; p; p = p.parent) {
        if (!p.visible) {
          bad = true
          break
        }
        target ??= p.userData.pick
        giftIndex ??= p.userData.giftIndex
      }
      if (!bad && target) return { target, giftIndex, y: hit.point.y }
    }
    return empty
  }
  inspect() {
    return {
      ...this.frame(),
      follow: this.follow,
      seated: this.seated,
      review: !!this.roll,
      returning: !!this.returning,
    }
  }
}
