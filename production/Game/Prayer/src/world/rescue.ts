import * as T from 'three'
import { along, ROAD_ANGLE, type Person, type State } from '../contract'
import type { Victim } from '../hazard'
import { axis, distance } from '../sim/geometry'
import { at, Clay, TAU, type Paint } from './clay'
import { bridgeWaterY } from './irrigation'

/** Desk coordinates at the TOP of the grip, shared with both actors' hands.
 * The simulation owns the drift and landfall. Pausing also freezes the bob. */
export function grip(s:State,p:Person) {
  const surface=bridgeWaterY(s)
  const sway=p.motion==='drift'?.015*Math.sin((s.tick-s.hazard.start)*.31):0
  return {...axis(p,.215),y:surface+.135+sway,surface}
}

function plank(paint:Paint) {
  const c=new Clay()
  c.box(0x9a4827,0,-.085,0,.21,.136,.86,.042)
  c.box(0xee994b,0,-.028,0,.205,.056,.849,.027)
  c.box(0xffd088,.049,.001,.124,.029,.006,.391)
  c.box(0xba602e,-.039,.001,-.127,.018,.006,.343)
  for(const sign of [-1,1]){
    c.box(0x773a22,0,-.068,sign*.316,.216,.154,.059,.023)
    c.ball(0xffd98b,0,-.061,sign*.427,.045,.032,.009)
  }
  return c.mesh('drift · wooden float',paint())
}

function rail(paint:Paint) {
  const cross=new Clay(),pole=new Clay()
  cross.box(0xd3a06b,0,-.06,0,.127,.12,.80,.036)
  for(const side of [-1,1]) {
    cross.box(0x673b2e,0,-.064,.31*side,.156,.143,.075,.028)
    pole.box(0x88533e,0,-.281,.309*side,.141,.451,.134,.031)
    pole.cylinder(0xbe7745,0,-.012,.31*side,.086,.086,.04,10)
    pole.ring(0xe8bc79,0,-.164,.31*side,.089,.012)
  }
  // The approach rail is fixed to the bank. Only the hand position along
  // it changes as the swimmer gets closer to dry ground.
  pole.box(0x795242,0,-.107,0,.129,.088,.708,.028)
  const beam=new Clay()
  for(const side of [-1,1])beam.box(0xaa6039,.5,0,.31*side,1,.091,.096,.023)
  return {
    grip:cross.mesh('shore · handhold',paint()),
    post:pole.mesh('shore · landing posts',paint()),
    braces:beam.mesh('shore · braces',paint())
  }
}

function waterWake(paint:Paint) {
  const c=new Clay()
  for(let i=0;i<3;i++) {
    const arc=new T.TorusGeometry(.54,.029,5,17,1.48)
    c.add(arc,0xc8fff1,0,0,0,TAU/4,i*TAU/3)
  }
  const circle=c.mesh('rescue · ripples',paint(),false)
  circle.material.transparent=true
  circle.material.depthWrite=false
  circle.renderOrder=3
  circle.material.emissive.setHex(0x377277)
  const foam=new Clay()
  for(let i=0;i<8;i++){
    const a=.25+TAU*i/8
    foam.ball(i%2?0x75e4e9:0xd4f4ea,.339*Math.cos(a),.033+i%3*.021,.392*Math.sin(a),.038,.043+i%3*.017,.043)
  }
  return {circle,bubbles:foam.mesh('rescue · splash',paint(),false)}
}

function shore(scene:T.Scene,paint:Paint,kind:Victim['kind']) {
  const root=new T.Group()
  root.name=kind+' · rescue'
  scene.add(root)
  const wood=kind==='drift'?plank(paint):null
  const fixed=kind==='cling'?rail(paint):null
  if(wood)root.add(wood)
  if(fixed)root.add(fixed.grip,fixed.braces,fixed.post)
  const rings=[waterWake(paint),waterWake(paint)]
  for(const r of rings)root.add(r.circle,r.bubbles)
  const bank=new Clay()
  for(let i=-2;i<=2;i++){
    bank.ball(i%2?0xd39657:0xeab873,-.335,.017,.216*i,.121,.034,.146)
    bank.ball(0xf9d593,-.371,.039,.213*i,.072,.017,.08)
  }
  const ledge=bank.mesh('dry bank · landing',paint(),false)
  const splashes=new Clay()
  for(let i=0;i<5;i++){
    splashes.ball(0x3cb9ce,.075-i*.151,.009,.089*(i%2?1:-1),.12,.014,.082)
  }
  const marks=splashes.mesh('dry bank · wet footprints',paint(),false)
  root.add(ledge,marks)

  return (s:State)=>{
    const v=s.hazard.victims.find(v=>v.kind===kind)
    root.visible=!!v&&(v.stage!=='safe'||s.tick-v.landed<50)
    if(!v||!root.visible)return
    const p=s.people[v.id]
    const inWater=v.stage==='water'
    const aim=grip(s,p)
    const a=Math.atan2(v.bank.z-v.start.z,v.bank.x-v.start.x)
    at(ledge,v.bank,0,a)
    marks.visible=v.landed>=0&&s.tick-v.landed<50
    if(marks.visible){
      at(marks,v.bank,0,a)
      marks.scale.y=1-T.MathUtils.smoothstep(s.tick-v.landed,25,50)
    }
    if(wood){
      wood.visible=inWater
      at(wood,aim,aim.y,p.angle)
    }
    if(fixed){
      fixed.grip.visible=fixed.post.visible=fixed.braces.visible=inWater
      if(inWater){
        at(fixed.grip,aim,aim.y,p.angle)
        const post=axis({...v.bank,angle:a},-.29)
        at(fixed.post,post,.242,a)
        at(fixed.braces,aim,aim.y-.075)
        const angle=Math.atan2(post.z-aim.z,post.x-aim.x)
        const length=distance(aim,post), lift=.197-aim.y
        fixed.braces.rotation.set(0,angle,Math.atan2(lift,length),'YXZ')
        fixed.braces.scale.x=Math.hypot(length,lift)
      }
    }
    const splash=inWater?1:v.stage==='climb'?1-T.MathUtils.smoothstep(v.progress,.34,.84):0
    rings.forEach(({circle,bubbles},i)=>{
      circle.visible=bubbles.visible=splash>0
      if(!circle.visible)return
      const t=((s.tick-s.hazard.start)/29+i*.5)%1
      at(circle,p,aim.surface+.023,-t*.73+i*.81)
      circle.material.opacity=.98*splash*(1-t*t)
      circle.scale.set(.51+t*.88,.43,.49+t*.93)
      at(bubbles,p,aim.surface+.026,p.angle+i*2)
      bubbles.scale.setScalar(.36+splash*.8*Math.sin(t*Math.PI))
    })
  }
}

function warning(scene:T.Scene,paint:Paint) {
  // Mark the banks, leaving the cart lane, support eraser and people's
  // silhouettes clear. A frayed strip remains on the post after the flood.
  const post=new Clay()
  post.cylinder(0x945533,0,-.036,0,.068,.093,.734,9)
  post.cylinder(0xe6a856,0,.331,0,.061,.071,.094,10)
  for(let i=0;i<4;i++)post.ring(0xffdf93,0,.012+i*.083,0,.075,.013)
  const plank=post.mesh('bridge · water gauge',paint())
  const stain=new Clay()
  stain.ring(0x406d72,0,.09,0,.081,.022)
  stain.box(0x629094,.074,.058,.005,.032,.064,.077,.016)
  const scar=stain.mesh('bridge · old water mark',paint(),false)
  const pennant=new Clay()
  pennant.cylinder(0x693925,0,.514,0,.042,.049,.497,9)
  pennant.box(0xc5381e,0,.619,.21,.044,.29,.422,.022)
  pennant.box(0xffb33d,0,.698,.425,.043,.128,.083,.02)
  pennant.box(0xf0481a,0,.519,.433,.043,.096,.093,.02)
  pennant.box(0xffecbc,0,.619,.198,.059,.076,.207,.023)
  const flag=pennant.mesh('bridge · no entry',paint(),false)
  flag.material.emissive.setHex(0x661504)
  const marker=new Clay()
  marker.ring(0xb3f8e1,0,0,0,.128,.031)
  const line=marker.mesh('bridge · water line',paint(),false)
  const ends=[plank,plank.clone()].map((stake,i)=>{
    const group=new T.Group()
    const high=scar.clone(),band=line.clone(),stop=flag.clone()
    at(group,along(i===0?3.34:10.66,1.079),0,ROAD_ANGLE)
    group.add(stake,high,stop,band)
    scene.add(group)
    return {group,high,band,stop}
  })
  return (s:State)=>{
    const h=s.hazard,r=s.runtime
    const stop=!!s.pending||r.closed||s.water.danger||h.victims.some(v=>v.stage==='water'||v.stage==='climb')
    const old=h.start>=0||h.fear>0||r.floodTrip>0
    ends.forEach(({group,high,band,stop:flag})=>{
      group.visible=old||stop||s.water.flood>0
      high.visible=old
      band.visible=s.water.flood>0
      band.position.y=bridgeWaterY(s)+.018
      flag.visible=stop||h.fear>=2&&s.water.rising
      flag.rotation.y=.14*Math.sin(s.tick*.37)
    })
  }
}

export function rescue(scene:T.Scene,paint:Paint) {
  const drift=shore(scene,paint,'drift')
  const pier=shore(scene,paint,'cling')
  const notice=warning(scene,paint)
  return (s:State)=>{drift(s);pier(s);notice(s)}
}
