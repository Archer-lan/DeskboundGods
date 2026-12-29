import * as T from 'three'
import type { ActorId } from '../contract'
import { Clay } from '../world/clay'

// Forward +X, up +Y, the villager's right +Z. Dimensions in H.
export const SIDES = [-1, 1] as const
export const skin = 0xffc58e
const cream = 0xf9e6bf
const chestnut = 0x593125
const honey = 0xedaa35
export const clay = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })
const palette = {
  // coat, sleeves, trousers, waist
  child: [0x918264, cream, 0x713f26, 0x76482f],
  farmer: [0x808348, cream, 0xb66c38, 0x674424],
  driver: [0x394568, 0x475888, 0x566985, 0xae5b38],
  artisan: [0xcf743d, 0xcf743d, 0x706158, 0x74452e],
  braids: [0x859fa7, 0x859fa7, 0x64402b, 0xead6ac],
  bun: [0xaa6373, 0xaa6373, 0x584540, 0x6f3845],
}

export function makeHead(id: ActorId) {
  const h = new Clay()
  const eyes = new Clay(),
    lids = new Clay()
  const hair = id === 'artisan' ? 0xded0bb : id === 'bun' ? 0x45312c : chestnut
  h.ball(hair, -0.048, 0.025, 0, 0.238, 0.241, 0.282)
  h.ball(skin, 0.039, -0.01, 0, 0.223, 0.226, 0.259)
  for (const side of SIDES) {
    h.ball(skin, 0.005, -0.025, side * 0.247, 0.055, 0.061, 0.042)
    eyes.ball(0x311f20, 0.245, 0.008, side * 0.098, 0.024, 0.048, 0.026)
    if (id === 'child') eyes.ball(0xfff6d8, 0.267, 0.025, side * 0.098 - 0.005, 0.008, 0.012, 0.01)
    // Short arcs follow the curvature of the cheeks when the eyes close.
    const arc = new T.QuadraticBezierCurve3(
      new T.Vector3(0.257, 0.006, side * 0.064),
      new T.Vector3(0.249, -0.014, side * 0.098),
      new T.Vector3(0.233, 0.006, side * 0.132),
    )
    lids.add(new T.TubeGeometry(arc, 7, 0.009, 7), 0x45241d)
    for (const end of [arc.v0, arc.v2]) lids.ball(0x45241d, end.x, end.y, end.z, 0.009)
    h.ball(0xf29571, 0.204, -0.053, side * 0.158, 0.018, 0.021, 0.036)
    h.ball(hair, 0.092, 0.11, side * 0.194, 0.088, 0.113, 0.055)
  }
  h.ball(0x9d4634, 0.252, -0.074, 0, 0.012, 0.015, 0.031)
  switch (id) {
    case 'child':
      for (let i = -1; i <= 1; i++) h.ball(hair, 0.194, 0.144, 0.106 * i, 0.052, 0.062, 0.078)
      h.ball(honey, -0.04, 0.212, -0.018, 0.293, 0.167, 0.302)
      h.ball(0xffbf38, -0.006, 0.152, 0, 0.318, 0.075, 0.334)
      h.ball(honey, -0.092, 0.25, -0.211, 0.159, 0.113, 0.162)
      h.ball(0xffc445, -0.102, 0.146, -0.337, 0.09)
      break
    case 'farmer':
      h.ball(0xe2b66b, -0.055, 0.229, 0, 0.259, 0.155, 0.285)
      h.cylinder(0x6e803c, -0.055, 0.21, 0, 0.294, 0.295, 0.072)
      h.ball(0xf6ce80, -0.044, 0.158, 0, 0.375, 0.05, 0.43)
      break
    case 'driver':
      h.ball(0xc44532, -0.028, 0.144, 0, 0.289, 0.177, 0.304)
      h.ball(0xe95136, -0.005, 0.117, 0, 0.308, 0.067, 0.326)
      h.ball(0xe4412e, 0.018, 0.17, 0.286, 0.094)
      h.ball(0xd93b28, -0.066, 0.207, 0.344, 0.146, 0.05, 0.072)
      h.ball(0xf85632, 0.05, 0.248, 0.338, 0.052, 0.09, 0.063)
      break
    case 'artisan':
      for (let i = -1; i <= 1; i++) {
        h.ball(0xf3dab0, 0.209, -0.161 + Math.abs(i) * 0.038, i * 0.12, 0.098, 0.123, 0.107)
        h.ball(hair, 0.067, 0.198, i * 0.151, 0.137, 0.102, 0.107)
      }
      h.ball(skin, 0.266, -0.053, 0, 0.047, 0.041, 0.05)
      break
    case 'braids':
      for (const side of SIDES) {
        h.ball(hair, 0.125, 0.162, side * 0.104, 0.126, 0.087, 0.116)
        for (let i = 0; i < 3; i++)
          h.ball(hair, -0.077 + 0.015 * i, -0.048 * i, side * (0.247 + 0.043 * i), 0.079 - i * 0.007)
        h.ball(0xeda44a, -0.036, -0.099, side * 0.385, 0.044)
        h.ball(hair, -0.027, -0.064, side * 0.431, 0.047, 0.056, 0.049)
      }
      break
    case 'bun':
      h.ball(hair, -0.018, 0.149, 0, 0.24, 0.122, 0.254)
      h.ball(0x8ebec5, -0.087, 0.247, 0, 0.145, 0.049, 0.146)
      h.ball(hair, -0.085, 0.363, 0, 0.153, 0.145, 0.16)
  }
  const head = h.mesh('Head', clay)
  const open = eyes.mesh('Eyes', clay, false),
    shut = lids.mesh('Closed eyes', clay, false)
  head.add(open, shut)
  shut.visible = false
  return Object.assign(head, {
    close(amount: number) {
      open.visible = amount < 0.83
      open.scale.y = 1 - 0.92 * amount
      shut.visible = !open.visible
    },
  })
}

export function makeBody(id: ActorId) {
  const [coat, sleeve, pants, belt] = palette[id]
  const b = new Clay()
  b.ball(pants, 0, 0.246, 0, 0.126, 0.084, 0.157)
  b.ball(coat, 0, 0.385, 0, 0.151, 0.187, 0.178)
  b.ball(belt, 0, 0.309, 0, 0.154, 0.052, 0.186)
  b.ball(cream, 0, 0.53, 0, 0.137, 0.053, 0.156)
  if (id === 'artisan' || id === 'braids') b.ball(belt, 0.134, 0.362, 0, 0.043, 0.145, 0.14)
  else for (const y of [0.387, 0.464]) b.ball(0xf8c368, 0.143, y, 0, 0.019)
  return { coat: b.mesh('Coat', clay), sleeve, pants }
}

// The same unit sphere draws all the articulated joints of a villager.
const sphere = new T.SphereGeometry(1, 12, 8)
const limbMaterial = new T.MeshStandardMaterial({ roughness: 0.94 })
const origin = new T.Vector3(),
  scale = new T.Vector3(),
  direction = new T.Vector3()
const orientation = new T.Quaternion(),
  transform = new T.Matrix4(),
  tint = new T.Color()
const up = new T.Vector3(0, 1, 0)

export class Limbs {
  mesh = new T.InstancedMesh(sphere, limbMaterial, 20)
  constructor() {
    this.mesh.name = 'Joints'
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.5, 0), 1.35)
  }
  private add(color: number, x: number, y: number, z: number) {
    const index = this.mesh.count++
    this.mesh.setMatrixAt(index, transform.compose(origin, orientation, scale.set(x, y, z)))
    this.mesh.setColorAt(index, tint.setHex(color))
  }
  oval(color: number, p: T.Vector3, x: number, y = x, z = x) {
    origin.copy(p)
    orientation.identity()
    this.add(color, x, y, z)
  }
  segment(color: number, a: T.Vector3, b: T.Vector3, r: number) {
    origin.lerpVectors(a, b, 0.5)
    direction.subVectors(b, a)
    const length = direction.length()
    orientation.setFromUnitVectors(up, direction.normalize())
    this.add(color, r, length * 0.5 + r * 0.62, r)
  }
  finish() {
    this.mesh.instanceMatrix.needsUpdate = true
    this.mesh.instanceColor!.needsUpdate = true
  }
}

// A small radial falloff doubles as contact shadow and local lantern glow.
const pixels = new Uint8Array(32 * 32 * 4).fill(255)
for (let i = 0; i < 1024; i++) {
  const r = Math.hypot((i % 32) - 15.5, Math.floor(i / 32) - 15.5) / 16
  pixels[i * 4 + 3] = 255 * Math.pow(Math.max(0, 1 - r * r), 3)
}
const falloff = new T.DataTexture(pixels, 32, 32)
falloff.magFilter = T.LinearFilter
falloff.needsUpdate = true
const shadowMat = new T.MeshBasicMaterial({
  map: falloff,
  transparent: true,
  depthWrite: false,
  color: 0x421f13,
  opacity: 0.52,
})
export function shadow(width: number, depth: number) {
  const m = new T.Mesh(new T.PlaneGeometry(width, depth), shadowMat)
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.022
  m.raycast = () => {}
  return m
}

export function makeLamp() {
  const body = new Clay()
  body.cylinder(0x99462c, 0, 0.046, 0, 0.153, 0.18, 0.092)
  body.cylinder(0x99462c, 0, 0.336, 0, 0.099, 0.214, 0.105)
  body.ring(0xf7ac38, 0, 0.282, 0, 0.178, 0.019)
  body.ring(0x5e3929, 0, 0.425, 0, 0.095, 0.021, 0, Math.PI / 2)
  for (const side of SIDES) body.cylinder(0x90402a, 0, 0.18, side * 0.151, 0.015, 0.015, 0.27, 8)
  const lamp = body.mesh('Lantern', clay)
  const core = new T.Mesh(new T.SphereGeometry(0.157, 14, 10), new T.MeshStandardMaterial())
  core.position.y = 0.186
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      color: 0xffbe30,
      map: falloff,
      blending: T.AdditiveBlending,
      opacity: 0.65,
      depthWrite: false,
      transparent: true,
      toneMapped: false,
    }),
  )
  glow.position.copy(core.position)
  glow.raycast = () => {}
  lamp.add(core, glow)
  return {
    lamp,
    light(on: boolean, time: number) {
      glow.visible = on
      glow.scale.setScalar(1.3 + 0.08 * Math.sin(time * 5))
      core.material.color.setHex(on ? 0xffda61 : 0x3c5061)
      core.material.emissive.setHex(on ? 0xffbf32 : 0)
      core.material.emissiveIntensity = 2.7
    },
  }
}

export function makeDish(material: T.MeshStandardMaterial = clay) {
  const dish = new Clay()
  dish.cylinder(0xfff6dc, 0, 0, 0, 0.425, 0.318, 0.076, 36)
  dish.ring(0x1c60ae, 0, 0.041, 0, 0.357, 0.035)
  dish.ring(0xfffcf0, 0, 0.04, 0, 0.402, 0.023)
  dish.ring(0xe0d5bc, 0, -0.042, 0, 0.206, 0.018)
  return dish.mesh('Blue rim', material)
}

export function makeBasket() {
  const basket = new Clay()
  const profile = [
    [0, -0.19],
    [0.29, -0.19],
    [0.4, 0.19],
    [0.348, 0.19],
    [0.25, -0.135],
    [0, -0.135],
  ]
  basket.add(
    new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      24,
    ),
    0xaa6736,
  )
  for (let i = 0; i < 3; i++) basket.ring(0xe4ad56, 0, 0.175 - i * 0.165, 0, 0.385 - i * 0.048, 0.025)
  basket.ball(cream, 0.348, -0.015, 0, 0.043, 0.074, 0.086)
  basket.ball(cream, 0, -0.195, 0, 0.094, 0.01, 0.113)
  for (let i = -2; i <= 2; i++) {
    basket.ball(cream, 0.373, 0.067 - 0.014 * Math.abs(i), 0.047 * i, 0.029, 0.055, 0.02)
    basket.ball(cream, 0.115 - 0.017 * Math.abs(i), -0.195, 0.061 * i, 0.065, 0.011, 0.026)
  }
  return basket.mesh('Empty basket', clay)
}

export function makeWheel() {
  const wheel = new Clay()
  wheel.ring(0x65301d, 0, 0, 0, 0.14, 0.033, 0)
  wheel.box(0xcd8946, 0, 0, 0, 0.28, 0.035, 0.04)
  wheel.box(0xcd8946, 0, 0, 0, 0.035, 0.28, 0.04)
  wheel.cylinder(0xd48b3e, 0, 0, 0, 0.045, 0.045, 0.08, 12, Math.PI / 2)
  return wheel.mesh('Spoked wheel', clay)
}

export function makeFood() {
  const crumb = new Clay()
  crumb.ball(0xf3a326, 0, 0, 0, 0.133, 0.122, 0.113)
  crumb.ball(0xffd75e, -0.05, 0.08, 0.025, 0.09)
  crumb.ball(0xffc233, 0.054, 0.067, -0.048, 0.084)
  crumb.ball(0xffe28c, 0.054, 0.083, 0.05, 0.052)
  return crumb.mesh('One portion', clay)
}
