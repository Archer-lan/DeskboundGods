import * as T from 'three'
import type { State, UiFrame } from '../contract'
import { homePose, type BuildingId, type Facility } from '../night'
import { at, Clay, TAU, type Paint } from './clay'
import { cottage } from './scenery'
import { halo } from './evening'
import { outline } from './tools'

const sides=[-1,1]
function plan(station:boolean,paint:Paint){
  const c=new Clay()
  for(const side of sides){
    c.cylinder(0xac6034,.835*side,.226,1.17,.074,.088,.46,10)
    c.ring(0xf9d186,.835*side,.361,1.17,.079,.018)
    c.box(0xffe7ba,side*1.18,.018,0,.071,.035,2.4)
    c.box(0xffe7ba,side*.994,.018,1.17,.37,.035,.072)
  }
  c.box(0xffe7ba,0,.018,-1.17,2.4,.035,.071)
  if(station)for(let i=0;i<24;i++){
    const a=i*TAU/24
    c.box(0xfff4d4,1.13*Math.sin(a),.016,1.13*Math.cos(a),.195,.025,.06,0,a)
  }
  return c.mesh('foundations · test entrance',paint(),false)
}

export function bundle(paint:Paint) {
  const wood=new Clay()
  for(let i=0;i<3;i++){
    wood.box(i===1?0xbc713b:0xdd9d55,0,.069+i*.115,0,.94-i*.033,.118,.29,.024,0,i*.033)
  }
  for(const side of sides)wood.box(0x794632,side*.258,.19,0,.047,.371,.333,.022)
  return wood.mesh('timber',paint())
}

function buildParts(kind:Facility,mat:T.MeshStandardMaterial) {
  const depot=kind==='station'
  const frame=0x82422b
  const pedestal=new Clay()
  pedestal.box(0xa97552,0,.085,0,2.42,.174,2.35,.078)
  pedestal.box(0xd79559,0,.196,0,2.39,.086,2.35,.032)
  pedestal.box(0xd4ad7d,0,.074,1.30,depot?1.54:1.01,.15,.52,.051)
  for(const x of sides)for(const z of sides){
    pedestal.box(0x957159,x*1.024,.184,z*.962,.295,.283,.282,.043)
  }
  const poles=new Clay()
  for(const x of sides)for(const z of sides) {
    poles.box(frame,x*1.024,.738,z*.962,.198,1.47,.204,.047)
    poles.box(0xc58551,x*1.024,.25,z*.962,.23,.082,.24,.032)
  }
  for(const sign of sides)poles.box(0x995636,0,1.378,sign*.962,2.345,.206,.232,.054)
  const walls=new Clay()
  const fill=depot?0xffe9c6:0xdca262
  const h=depot?.81:1.30
  for(const sign of sides){
    walls.box(fill,sign*1.012,h/2,0,.153,h,1.88,.055)
    const room=depot?.199:.50
    walls.box(fill,sign*(.99-room*.5),.65,.954,room,1.3,.146,.044)
  }
  walls.box(fill,0,.65,-.954,2.05,1.3,.15,.051)
  if(depot) {
    // Open front, a wheel on the side wall, and room for a cart to turn.
    for(const side of sides){
      walls.ring(0x6e422b,1.12*side,.63,.07,.411,.074,0,TAU/4)
      for(let i=0;i<4;i++)walls.box(0x88522f,1.12*side,.63,.07,.057,.804,.053,.019,i*TAU/8)
      walls.cylinder(0xe59e52,1.12*side,.63,.07,.121,.13,.12,12,0,0,TAU/4)
      walls.box(frame,.906*side,.68,.977,.141,1.38,.202,.048)
    }
    walls.box(0xe0af64,0,.256,-.626,1.53,.512,.436,.057)
    walls.box(0xc67842,0,.506,-.621,1.66,.105,.50,.041)
  } else {
    walls.box(0x764531,0,.656,.94,.978,1.28,.12,.044)
    walls.box(0xa96338,0,.65,1.008,.851,1.19,.069,.033)
    for(const sign of sides){
      walls.box(0x783621,0,.64,1.073,.077,1.32,.065,.026,0,0,sign*.583)
      walls.box(0xa3552e,sign*1.11,.66,0,.069,.096,2.035,.028)
      // Wheat remains legible from either side after the doorway is rotated.
      walls.cylinder(0x753f2a,sign*1.15,.709,0,.462,.462,.082,20,0,0,TAU/4)
      walls.cylinder(0x567044,sign*1.2,.709,0,.397,.397,.035,20,0,0,TAU/4)
      walls.box(0xeeb743,sign*1.23,.665,0,.042,.625,.041,.016)
      for(let j=0;j<3;j++)for(const k of sides){
        walls.box(0xffcf54,sign*1.235,.556+j*.139,k*.09,.054,.194,.089,.024,k*.934)
      }
      walls.ball(0xffe9a4,sign*1.236,.976,0,.034,.076,.05)
      walls.ball(0xf0c67c,.795*sign,.27,1.168,.244,.29,.217)
      walls.ring(0x8d4a28,.795*sign,.52,1.168,.113,.023)
      walls.cylinder(0xe0b56c,.795*sign,.581,1.168,.14,.096,.093,10)
    }
  }
  const roof=new Clay()
  const glaze=depot?0x367f81:0xdd7630
  const peak=new T.Shape([new T.Vector2(-1.15,0),new T.Vector2(1.15,0),new T.Vector2(0,.619)])
  roof.add(new T.ExtrudeGeometry(peak,{depth:2.03,bevelEnabled:false}),0xffdeaa,0,-.028,-1.02)
  for(const side of sides){
    roof.box(depot?0x225059:0xaa4d24,.655*side,.221,0,1.527,.157,2.59,.077,0,0,-.48*side)
    for(let i=-2;i<=2;i++){
      roof.box(glaze,.676*side,.299,.504*i,1.509,.175,.536,.086,0,0,-.48*side)
    }
  }
  roof.box(depot?0x438f88:0xfaab44,0,.645,0,.308,.252,2.59,.117)
  if(depot) {
    roof.ring(0x723e28,0,.146,1.142,.243,.039,0)
    for(let i=0;i<3;i++)roof.box(0x804628,0,.146,1.144,.449,.028,.042,.013,0,0,i*TAU/6)
    roof.ball(0xe79134,0,.146,1.146,.068)
  } else {
    // A wheat emblem distinguishes the store from the family's red roofs.
    roof.box(0x814326,0,.182,1.104,.031,.548,.041)
    for(let i=0;i<5;i++){
      const side=i%2===0?1:-1
      roof.box(0xb65e19,.052*side,.05+i*.073,1.122,.073,.154,.053,.026,0,0,-side*.67)
    }
  }
  const base=pedestal.mesh(kind+' · base',mat)
  const frameMesh=poles.mesh(kind+' · posts',mat)
  const panels=walls.mesh(kind+' · walls',mat)
  const top=roof.mesh(kind+' · roof',mat)
  frameMesh.position.y=panels.position.y=.236
  top.position.y=1.638
  return [base,frameMesh,panels,top]
}

function doorway(id:BuildingId){
  const d=new Clay()
  const x=id.startsWith('house')?-.41:0
  const w=id==='station'?1.56:.91
  d.box(0xffcf78,0,.024,0,2.42,.047,2.42,.02)
  d.box(0xffe2a2,x,.039,1.568,w,.059,.684,.027)
  for(const z of [1.35,1.57,1.79])d.box(0xcb8043,x,.075,z,w,.018,.029)
  if(id==='station')for(let i=-6;i<=6;i++) {
    const a=i*.23
    d.box(0xffd292,1.16*Math.sin(a),.02,1.42+1.16*Math.cos(a),.18,.027,.043,0,0,a)
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.77,depthWrite:false})
  return d.mesh('doorstep preview',mat,false)
}

function movable(scene:T.Scene,id:BuildingId,parts:ReturnType<Clay['mesh']>[],paint:Paint) {
  const anchor=new T.Group(), root=new T.Group()
  const mat=parts[0].material
  anchor.name=id
  root.position.y=-1.13
  root.add(...parts)
  anchor.add(root)
  scene.add(anchor)
  // Night window; tapping swings the shutters out for a moment.
  const cottage=id.startsWith('house')
  const bg=new Clay()
  if(cottage){
    for(const x of [-1,1])for(const y of [-1,1]){
      bg.box(0xffc057,.57+x*.139,.96+y*.173,1.258,.193,.253,.015)
    }
  }else{
    bg.ball(0xffc053,.762,1.384,1.114,.112,.151,.124)
  }
  const glow=bg.mesh(id+' · window',paint(),false)
  const haze=halo(1.36)
  haze.position.set(cottage?.57:.762,cottage?.96:1.38,1.39)
  root.add(glow,haze)
  const shutters:T.Group[]=[]
  if(cottage)for(const sign of sides){
    const hinge=new T.Group(), shutter=new Clay()
    shutter.box(0x98502f,sign*.116,0,0,.231,.662,.072,.035)
    for(const y of [-.214,.214])shutter.box(0xcf8448,sign*.116,y,.051,.248,.06,.077,.024)
    hinge.add(shutter.mesh('shutter',mat))
    hinge.position.set(.57+sign*.321,.96,1.25)
    shutters.push(hinge)
    root.add(hinge)
  }
  const ghost=new T.Group(), surface=paint()
  surface.transparent=true
  surface.opacity=.412
  surface.depthWrite=false
  for(const p of parts){
    const m=new T.Mesh(p.geometry,surface)
    m.position.copy(p.position)
    m.position.y+=.34
    m.renderOrder=4
    ghost.add(m)
  }
  const conflict=outline([2.42,.083,2.42])
  conflict.position.y=.071
  ghost.add(doorway(id),conflict)
  ghost.name=id+' · move'
  scene.add(ghost)

  return (s:State,ui:UiFrame,complete:boolean)=>{
    const p=homePose(s.night,id)
    at(anchor,p,1.13,p.angle)
    anchor.userData.pick=complete?id:undefined
    anchor.userData.anchor=complete
    anchor.visible=complete||parts.some(v=>v.visible)
    glow.visible=haze.visible=complete&&!s.on
    glow.material.emissive.setHex(0xef8f24)
    const age=s.tick-s.night.tapTick
    const tap=s.night.tapped===id&&age>=0&&age<40?Math.sin(age*Math.PI/40):0
    shutters.forEach((o,i)=>{o.rotation.y=(i?1:-1)*(.08+tap*1.4)})
    mat.emissive.setHex(ui.hover===id&&!ui.preview?0x714121:tap>0?0x663815:0)
    const drag=ui.preview?.id===id?ui.preview:null
    ghost.visible=!!drag
    if(!drag)return
    at(ghost,drag.pose,.031,drag.pose.angle)
    conflict.visible=!drag.valid
    surface.emissive.setHex(drag.valid?0x3e2414:0x862313)
  }
}

function facility(scene:T.Scene,id:Facility,paint:Paint,timber:ReturnType<Clay['mesh']>) {
  const chalk=plan(id==='station',paint)
  scene.add(chalk)
  const parts=buildParts(id,paint())
  const pose=movable(scene,id,parts,paint)
  const pads=new Clay()
  for(const x of sides)for(const z of sides)
    pads.cylinder(0xb88657,x*1.018,.053,z*.967,.163,.201,.106,12)
  const footing=pads.mesh(id+' · marked post feet',paint())
  const waiting=Array.from({length:4},()=>timber.clone())
  scene.add(footing,...waiting)
  return (s:State,ui:UiFrame)=>{
    const site=s.night[id],p=site.pose,t=site.progress
    const complete=site.done>=0
    chalk.visible=site.start>=0&&!complete
    at(chalk,p,0,p.angle)
    chalk.material.emissive.setHex(site.blocked?0x8d1c0b:0)
    footing.visible=t>360&&t<900&&!complete
    at(footing,p,0,p.angle)
    footing.scale.y=T.MathUtils.smoothstep(t,360,600)
    let used=0
    const starts=[600,900,1200,1500,1700]
    for(let i=0;i<parts.length;i++){
      const v=parts[i]
      const f=T.MathUtils.clamp((t-starts[i])/(starts[i+1]-starts[i]),0,1)
      v.visible=complete||(f>0&&site.materials>i)
      v.scale.y=complete?1:Math.max(.047,f)
      if(v.visible)used++
    }
    waiting.forEach((stack,i)=>{
      stack.visible=site.materials-used>i&&!complete
      if(!stack.visible)return
      const d=id==='granary'?-1.47:1.47
      const x=d*Math.cos(p.angle),z=d*Math.sin(p.angle)
      at(stack,{x:p.x+x,z:p.z+z},.018+i*.369,p.angle+Math.PI/2)
    })
    pose(s,ui,complete)
  }
}

export function buildings(scene:T.Scene,paint:Paint) {
  const source=bundle(paint)
  const depot=facility(scene,'station',paint,source), store=facility(scene,'granary',paint,source)
  const homes=(['house0','house1','house2'] as const).map(id=>movable(scene,id,[cottage(paint)],paint))
  const stock=Array.from({length:8},(_,i)=>{
    const block=source.clone()
    block.position.set(-.8+(i%2?1:-1)*.496,.029+Math.floor(i/4)*.362,-1.59+(Math.floor(i/2)%2?1:-1)*.19)
    scene.add(block)
    return block
  })
  return (s:State,ui:UiFrame)=>{
    const sites=s.runtime.town.sites
    const used=s.night.granary.materials+s.night.station.materials+
      Number(sites.granary.journey>=80)+Number(sites.station.journey>=80)
    stock.forEach((b,i)=>{b.visible=i<8-used})
    homes.forEach(show=>show(s,ui,true))
    store(s,ui)
    depot(s,ui)
  }
}
