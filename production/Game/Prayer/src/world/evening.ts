import * as T from 'three'
import { at, Clay, TAU, type Paint } from './clay'
import { crescent } from './menu'
import type { State, UiFrame } from '../contract'
import { MURAL } from '../night'

// A local glow for small sources that remain visible from the whole-desk
// camera. It does not affect reachability, crops or effective road lighting.
let fade:T.DataTexture|undefined
export function halo(size:number,color=0xffb64b) {
  if(!fade){
    const n=48, bytes=new Uint8Array(n*n*4)
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const j=(y*n+x)*4
      const r=Math.hypot((x+.5)/n-.5,(y+.5)/n-.5)*2
      bytes[j]=bytes[j+1]=bytes[j+2]=255
      bytes[j+3]=Math.floor(218*Math.pow(Math.max(0,1-r),2.4))
    }
    fade=new T.DataTexture(bytes,n,n)
    fade.magFilter=fade.minFilter=T.LinearFilter
    fade.needsUpdate=true
  }
  const sprite=new T.Sprite(new T.SpriteMaterial({
    color,map:fade,transparent:true,blending:T.AdditiveBlending,
    depthWrite:false,toneMapped:false
  }))
  sprite.scale.setScalar(size)
  sprite.name='lamplight'
  sprite.raycast=()=>{}
  return sprite
}

export function invitation(pull:T.Object3D,paint:Paint) {
  const tag=new T.Group()
  const cord=new Clay()
  cord.cylinder(0xd0a36d,-.31,-.045,0,.036,.036,.65,9,0,0,-1.27)
  cord.ring(0xf5ac3d,-.64,-.072,0,.096,.025,0)
  tag.add(cord.mesh('brass knot',paint()))
  const card=new Clay()
  const sheet=new T.Shape()
  sheet.moveTo(-.52,-.62)
  sheet.lineTo(.52,-.62)
  sheet.quadraticCurveTo(.59,-.62,.59,-.55)
  sheet.lineTo(.59,.37)
  sheet.lineTo(.32,.67)
  sheet.lineTo(-.32,.67)
  sheet.lineTo(-.59,.37)
  sheet.lineTo(-.59,-.55)
  sheet.quadraticCurveTo(-.59,-.62,-.52,-.62)
  const cut=crescent(.366).getPoints(24)
  const origin=new T.Vector2()
  cut.forEach(p=>{p.y+=.12;p.rotateAround(origin,-.91)})
  sheet.holes=[new T.Path(cut)]
  const g=new T.ExtrudeGeometry(sheet,{depth:.047,bevelSize:.014,bevelThickness:.014,bevelSegments:1})
  card.add(g,0xffe4af)
  const sky=new T.Shape()
  sky.absarc(0,0,.429,0,TAU,false)
  sky.holes=[new T.Path(cut)]
  card.add(new T.ShapeGeometry(sky),0x304768,0,0,.064)
  card.box(0xd76134,0,-.528,.062,1.1,.069,.032,.015)
  card.ring(0xbf7b39,0,.505,.076,.068,.019,0)
  for(const [x,y] of [[.345,.19],[-.359,-.251],[.067,.304]])card.ball(0xed8f36,x,y,.071,.044)
  const paper=card.mesh('moon invitation',paint())
  paper.position.set(-.648,-.54,.248)
  paper.rotation.x=-.465
  const glow=new Clay()
  glow.add(new T.ShapeGeometry(new T.Shape(cut)),0xffb540)
  const moon=glow.mesh('lit crescent',paint(),false)
  moon.material.side=T.DoubleSide
  moon.material.emissive.setHex(0xffcb4e)
  moon.position.z=.04
  paper.add(moon)
  tag.add(paper)
  pull.add(tag)
  return (s:State,ui:UiFrame)=>{
    const n=s.night
    tag.visible=n.invited>=0
    if(!tag.visible)return
    const t=Math.max(0,s.tick-n.invited)/20
    const hover=ui.hover==='switch'
    tag.rotation.z=(n.served>=0 ? .13 : -.07)+.23*Math.sin(6*t)*Math.exp(-t)
    tag.rotation.y=.14+(hover?.34:0)+.67*Math.exp(-1.9*t)
    paper.material.emissive.setHex(hover?0x8e4d16:s.on?0:0x51301b)
  }
}

// Both motifs are sculpted on a slab. Only the episode chosen for the
// current game is shown, even when both types of food reached the table.
export function mural(scene:T.Scene,paint:Paint) {
  const panel=new T.Group()
  // Mount the tablet above the rear edge of the altar. Leave the full
  // footprint of the public basket clear on its left.
  at(panel,{x:MURAL.x,z:MURAL.z-.475},.827)
  panel.scale.set(.90,.82,1)
  const slab=new Clay()
  slab.box(0x904e34,0,0,0,1.67,1.06,.202,.086)
  slab.box(0xe6b67c,0,.02,.092,1.52,.914,.078,.039)
  slab.box(0x795041,0,-.59,0,1.13,.2,.27,.052)
  for(const x of [-.65,.65])for(const y of [-.33,.33])slab.ball(0xb37046,x,y,.134,.046)
  // The open palm is common to both reliefs.
  slab.ball(0xa3482d,-.431,-.117,.15,.152,.124,.024)
  for(let i=-2;i<=2;i++){
    const h=.176-.021*Math.abs(i)
    slab.box(0xad502d,-.431+i*.062,.016,.152,.052,h,.033,.016,0,0,-i*.15)
  }
  slab.box(0xac4a2a,-.258,-.093,.15,.112,.059,.034,.016,0,0,.54)
  panel.add(slab.mesh('wall of memory',paint()))
  const water=new Clay()
  water.ball(0x288b9e,-.077,.086,.149,.109,.104,.032)
  water.cylinder(0x288b9e,-.077,.19,.151,0,.104,.19,14)
  water.box(0x296d98,.04,-.16,.148,.36,.088,.047,.023)
  for(let i=0;i<3;i++){
    const x=.295+i*.112, h=[.154,.267,.21][i]
    water.box(0x658639,x,h*.5-.151,.147,.032,h,.041,.015)
    for(const sign of [-1,1])water.box(0x668045,x+sign*.038,h-.18,.152,.051,.136,.043,.02,0,0,-sign*.6)
    water.ball(0xd58825,x,h-.08,.155,.042,.082,.026)
  }
  const wet=water.mesh('memory · irrigation',paint())
  const lamps=new Clay()
  lamps.cylinder(0x426375,-.066,.186,.154,.097,.18,.159,12)
  lamps.ball(0xffdf65,-.066,.104,.158,.135,.056,.04)
  for(let i=0;i<3;i++){
    const x=.124+i*.179, y=-.051-i*.032
    lamps.box(0x764335,x,y-.074,.158,.027,.176,.03)
    lamps.ball(0xffe785,x,y+.022,.154,.063,.082,.039)
    lamps.cylinder(0xa75125,x,y+.103,.154,.02,.086,.075,10)
  }
  const lit=lamps.mesh('memory · the village lamps',paint())
  panel.add(wet,lit)
  scene.add(panel)
  return (s:State)=>{
    const n=s.night
    panel.visible=!!n.story
    wet.visible=n.story==='water'
    lit.visible=n.story==='lamp'
    const emphasis=n.review>=60&&n.review<120
    wet.material.emissive.setHex(emphasis?0x13424e:0)
    lit.material.emissive.setHex(emphasis?0x84420a:0)
  }
}
