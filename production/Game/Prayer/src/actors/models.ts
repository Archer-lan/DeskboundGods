import * as T from 'three'
import type { ActorId } from '../contract'
import { Clay } from '../world/clay'

// Forward +X, up +Y, the villager's right +Z. Dimensions in H.
export const SIDES = [-1, 1] as const
export const skin = 0xffc58e
const cream = 0xf9e6bf
const chestnut = 0x593125
const honey = 0xedaa35
export const clay = new T.MeshStandardMaterial({ vertexColors:true, roughness:.9 })
const palette = {
  // coat, sleeves, trousers, waist
  child:   [0x918264, cream,    0x713f26, 0x76482f],
  farmer:  [0x808348, cream,    0xb66c38, 0x674424],
  driver:  [0x394568, 0x475888, 0x566985, 0xae5b38],
  artisan: [0xcf743d, 0xcf743d, 0x706158, 0x74452e],
  braids:  [0x859fa7, 0x859fa7, 0x64402b, 0xead6ac],
  bun:     [0xaa6373, 0xaa6373, 0x584540, 0x6f3845],
}

export function makeHead(id:ActorId) {
  const h = new Clay()
  const eyes = new Clay(), lids = new Clay()
  const hair = id==='artisan' ? 0xded0bb : id==='bun' ? 0x45312c : chestnut
  h.ball(hair, -.048, .025, 0, .238, .241, .282)
  h.ball(skin, .039, -.01, 0, .223, .226, .259)
  for (const side of SIDES) {
    h.ball(skin, .005, -.025, side*.247, .055, .061, .042)
    eyes.ball(0x311f20, .245, .008, side*.098, .024, .048, .026)
    if(id==='child')eyes.ball(0xfff6d8,.267,.025,side*.098-.005,.008,.012,.010)
    // Short arcs follow the curvature of the cheeks when the eyes close.
    const arc=new T.QuadraticBezierCurve3(
      new T.Vector3(.257,.006,side*.064),
      new T.Vector3(.249,-.014,side*.098),
      new T.Vector3(.233,.006,side*.132))
    lids.add(new T.TubeGeometry(arc,7,.009,7),0x45241d)
    for(const end of [arc.v0,arc.v2])lids.ball(0x45241d,end.x,end.y,end.z,.009)
    h.ball(0xf29571, .204, -.053, side*.158, .018, .021, .036)
    h.ball(hair, .092, .11, side*.194, .088, .113, .055)
  }
  h.ball(0x9d4634, .252, -.074, 0, .012, .015, .031)
  switch (id) {
    case 'child':
      for (let i=-1; i<=1; i++) h.ball(hair, .194, .144, .106*i, .052, .062, .078)
      h.ball(honey, -.04, .212, -.018, .293, .167, .302)
      h.ball(0xffbf38, -.006, .152, 0, .318, .075, .334)
      h.ball(honey, -.092, .25, -.211, .159, .113, .162)
      h.ball(0xffc445, -.102, .146, -.337, .09)
      break
    case 'farmer':
      h.ball(0xe2b66b, -.055, .229, 0, .259, .155, .285)
      h.cylinder(0x6e803c, -.055, .21, 0, .294, .295, .072)
      h.ball(0xf6ce80, -.044, .158, 0, .375, .05, .43)
      break
    case 'driver':
      h.ball(0xc44532, -.028, .144, 0, .289, .177, .304)
      h.ball(0xe95136, -.005, .117, 0, .308, .067, .326)
      h.ball(0xe4412e, .018, .17, .286, .094)
      h.ball(0xd93b28, -.066, .207, .344, .146, .05, .072)
      h.ball(0xf85632, .05, .248, .338, .052, .09, .063)
      break
    case 'artisan':
      for (let i=-1; i<=1; i++) {
        h.ball(0xf3dab0, .209, -.161 + Math.abs(i)*.038, i*.12, .098, .123, .107)
        h.ball(hair, .067, .198, i*.151, .137, .102, .107)
      }
      h.ball(skin, .266, -.053, 0, .047, .041, .05)
      break
    case 'braids':
      for (const side of SIDES) {
        h.ball(hair, .125, .162, side*.104, .126, .087, .116)
        for(let i=0; i<3; i++)
          h.ball(hair, -.077+.015*i, -.048*i, side*(.247+.043*i), .079-i*.007)
        h.ball(0xeda44a, -.036, -.099, side*.385, .044)
        h.ball(hair, -.027, -.064, side*.431, .047, .056, .049)
      }
      break
    case 'bun':
      h.ball(hair, -.018, .149, 0, .24, .122, .254)
      h.ball(0x8ebec5, -.087, .247, 0, .145, .049, .146)
      h.ball(hair, -.085, .363, 0, .153, .145, .16)
  }
  const head=h.mesh('Head',clay)
  const open=eyes.mesh('Eyes',clay,false),shut=lids.mesh('Closed eyes',clay,false)
  head.add(open,shut)
  shut.visible=false
  return Object.assign(head,{close(amount:number){
    open.visible=amount<.83
    open.scale.y=1-.92*amount
    shut.visible=!open.visible
  }})
}

export function makeBody(id:ActorId) {
  const [coat, sleeve, pants, belt] = palette[id]
  const b = new Clay()
  b.ball(pants, 0, .246, 0, .126, .084, .157)
  b.ball(coat, 0, .385, 0, .151, .187, .178)
  b.ball(belt, 0, .309, 0, .154, .052, .186)
  b.ball(cream, 0, .53, 0, .137, .053, .156)
  if (id==='artisan' || id==='braids')
    b.ball(belt, .134, .362, 0, .043, .145, .14)
  else for (const y of [.387, .464]) b.ball(0xf8c368, .143, y, 0, .019)
  return { coat:b.mesh('Coat', clay), sleeve, pants }
}

// The same unit sphere draws all the articulated joints of a villager.
const sphere = new T.SphereGeometry(1, 12, 8)
const limbMaterial = new T.MeshStandardMaterial({roughness:.94})
const origin = new T.Vector3(), scale = new T.Vector3(), direction = new T.Vector3()
const orientation = new T.Quaternion(), transform = new T.Matrix4(), tint = new T.Color()
const up = new T.Vector3(0,1,0)

export class Limbs {
  mesh = new T.InstancedMesh(sphere, limbMaterial, 20)
  constructor() {
    this.mesh.name = 'Joints'
    this.mesh.castShadow = this.mesh.receiveShadow = true
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.mesh.boundingSphere = new T.Sphere(new T.Vector3(0,.5,0), 1.35)
  }
  private add(color:number, x:number, y:number, z:number) {
    const index = this.mesh.count++
    this.mesh.setMatrixAt(index, transform.compose(origin, orientation, scale.set(x,y,z)))
    this.mesh.setColorAt(index, tint.setHex(color))
  }
  oval(color:number, p:T.Vector3, x:number, y=x, z=x) {
    origin.copy(p)
    orientation.identity()
    this.add(color, x,y,z)
  }
  segment(color:number, a:T.Vector3, b:T.Vector3, r:number) {
    origin.lerpVectors(a,b,.5)
    direction.subVectors(b,a)
    const length = direction.length()
    orientation.setFromUnitVectors(up, direction.normalize())
    this.add(color, r, length*.5+r*.62, r)
  }
  finish() {
    this.mesh.instanceMatrix.needsUpdate = true
    this.mesh.instanceColor!.needsUpdate = true
  }
}

// A small radial falloff doubles as contact shadow and local lantern glow.
const pixels = new Uint8Array(32*32*4).fill(255)
for (let i=0; i<1024; i++) {
  const r = Math.hypot(i%32-15.5, Math.floor(i/32)-15.5)/16
  pixels[i*4+3] = 255*Math.pow(Math.max(0,1-r*r), 3)
}
const falloff = new T.DataTexture(pixels,32,32)
falloff.magFilter = T.LinearFilter
falloff.needsUpdate = true
const shadowMat = new T.MeshBasicMaterial({
  map:falloff, transparent:true, depthWrite:false, color:0x421f13, opacity:.52,
})
export function shadow(width:number, depth:number) {
  const m = new T.Mesh(new T.PlaneGeometry(width,depth), shadowMat)
  m.rotation.x = -Math.PI/2
  m.position.y = .022
  m.raycast = () => {}
  return m
}

export function makeLamp() {
  const body = new Clay()
  body.cylinder(0x99462c, 0,.046,0, .153,.18,.092)
  body.cylinder(0x99462c, 0,.336,0, .099,.214,.105)
  body.ring(0xf7ac38, 0,.282,0, .178,.019)
  body.ring(0x5e3929, 0,.425,0, .095,.021, 0,Math.PI/2)
  for(const side of SIDES)
    body.cylinder(0x90402a, 0,.18,side*.151,.015,.015,.27, 8)
  const lamp = body.mesh('Lantern',clay)
  const core = new T.Mesh(new T.SphereGeometry(.157,14,10),new T.MeshStandardMaterial())
  core.position.y = .186
  const glow = new T.Sprite(new T.SpriteMaterial({
    color:0xffbe30, map:falloff, blending:T.AdditiveBlending, opacity:.65,
    depthWrite:false, transparent:true, toneMapped:false,
  }))
  glow.position.copy(core.position)
  glow.raycast = () => {}
  lamp.add(core,glow)
  return { lamp, light(on:boolean,time:number) {
    glow.visible = on
    glow.scale.setScalar(1.3 + .08*Math.sin(time*5))
    core.material.color.setHex(on ? 0xffda61 : 0x3c5061)
    core.material.emissive.setHex(on ? 0xffbf32 : 0)
    core.material.emissiveIntensity = 2.7
  }}
}

export function makeDish(material:T.MeshStandardMaterial=clay) {
  const dish = new Clay()
  dish.cylinder(0xfff6dc, 0,0,0, .425,.318,.076, 36)
  dish.ring(0x1c60ae, 0,.041,0, .357,.035)
  dish.ring(0xfffcf0, 0,.04,0, .402,.023)
  dish.ring(0xe0d5bc, 0,-.042,0, .206,.018)
  return dish.mesh('Blue rim', material)
}

export function makeBasket() {
  const basket = new Clay()
  const profile = [[0,-.19],[.29,-.19],[.4,.19],[.348,.19],[.25,-.135],[0,-.135]]
  basket.add(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24),0xaa6736)
  for(let i=0; i<3; i++) basket.ring(0xe4ad56, 0,.175-i*.165,0, .385-i*.048,.025)
  basket.ball(cream, .348,-.015,0, .043,.074,.086)
  basket.ball(cream, 0,-.195,0, .094,.01,.113)
  for(let i=-2;i<=2;i++) {
    basket.ball(cream, .373,.067-.014*Math.abs(i),.047*i,.029,.055,.02)
    basket.ball(cream, .115-.017*Math.abs(i),-.195,.061*i,.065,.011,.026)
  }
  return basket.mesh('Empty basket', clay)
}

export function makeWheel() {
  const wheel = new Clay()
  wheel.ring(0x65301d,0,0,0,.14,.033,0)
  wheel.box(0xcd8946,0,0,0,.28,.035,.04)
  wheel.box(0xcd8946,0,0,0,.035,.28,.04)
  wheel.cylinder(0xd48b3e,0,0,0,.045,.045,.08,12, Math.PI/2)
  return wheel.mesh('Spoked wheel',clay)
}

export function makeFood() {
  const crumb = new Clay()
  crumb.ball(0xf3a326,0,0,0,.133,.122,.113)
  crumb.ball(0xffd75e,-.05,.08,.025,.09)
  crumb.ball(0xffc233,.054,.067,-.048,.084)
  crumb.ball(0xffe28c,.054,.083,.05,.052)
  return crumb.mesh('One portion',clay)
}
