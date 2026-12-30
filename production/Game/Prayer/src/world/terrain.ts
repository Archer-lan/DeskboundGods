import * as T from 'three'
import { along, LAND, ROAD_ANGLE, type State } from '../contract'
import { at, Clay, TAU, type Paint } from './clay'

function channel(withSeats:boolean) {
  const edge:T.Vector2[]=[]
  function pt(s:number,t:number){
    const p=along(s,t)
    edge.push(new T.Vector2(p.x,p.z))
  }
  function corner(cx:number,cz:number,q:number) {
    for(let i=0;i<=8;i++){
      const a=(q+i/8)*TAU/4
      pt(cx+1.3*Math.cos(a),cz+1.3*Math.sin(a))
    }
  }
  corner(8.2,-2.2,-1)
  if(withSeats){pt(10.85,-2.2); pt(10.85,2.2)}
  corner(8.2,2.2,0)
  corner(5.8,2.2,1)
  if(withSeats){pt(3.15,2.2); pt(3.15,-2.2)}
  corner(5.8,-2.2,2)
  return edge
}

function tabletop(scene:T.Scene,paint:Paint) {
  const {width,depth}=LAND, a=width/2,b=depth/2,r=.95
  const desk=new T.Shape()
  desk.moveTo(-a+r,-b)
  desk.lineTo(a-r,-b)
  desk.quadraticCurveTo(a,-b,a,-b+r)
  desk.lineTo(a,b-r)
  desk.quadraticCurveTo(a,b,a-r,b)
  desk.lineTo(-a+r,b)
  desk.quadraticCurveTo(-a,b,-a,b-r)
  desk.lineTo(-a,-b+r)
  desk.quadraticCurveTo(-a,-b,-a+r,-b)
  desk.holes.push(new T.Path(channel(true)))

  const wood=new Clay()
  wood.add(new T.ExtrudeGeometry(desk,{depth:.6,bevelEnabled:false}).rotateX(-Math.PI/2),
    0xd69b62,0,-.6)
  wood.box(0x925637,0,-1.09,0,width-.04,.98,depth-.04,.35)
  wood.box(0x6a392b,0,-1.6,0,width-.36,.46,depth-.36,.2)
  scene.add(wood.mesh('desk',paint('wood'),false))

  const glass=new Clay()
  const outline=channel(false)
  glass.add(new T.ShapeGeometry(new T.Shape(outline)).rotateX(-Math.PI/2),0x25b7ce,0,-.32)
  const middle=along(7)
  const rim=new T.Shape(outline)
  rim.holes.push(new T.Path(outline.map(p=>p.clone().lerp(new T.Vector2(middle.x,middle.z),.031))))
  glass.add(new T.ShapeGeometry(rim).rotateX(-Math.PI/2),0x9aeeee,0,-.314)
  for(const [s,t,w] of [[5.55,.7,.44],[5.98,.95,.24],[6.9,-2.55,.68],[7.35,-2.25,.31],
    [8.3,1.4,.32],[6.95,2.81,.48],[8.58,-.6,.21],[5.84,-1.65,.4]]) {
    const p=along(s,t)
    glass.ball(0xb1f0e8,p.x,-.316,-p.z,w,.012,.055)
  }
  const waterMat=paint()
  waterMat.roughness=.25
  waterMat.transparent=true
  waterMat.opacity=.78
  waterMat.depthWrite=false
  scene.add(glass.mesh('channel · static water',waterMat,false))
}

export function terrain(scene:T.Scene,paint:Paint) {
  tabletop(scene,paint)
  const clay=paint()
  const road=new Clay()
  for(const [a,b] of [[.4,3.15],[10.85,17.9]]) {
    road.box(0xecc387,(a+b)*.5,-.021,0,b-a,.062,1.79,.03)
    for(const z of [-.29,.29]){
      road.box(0xb9814c,(a+b)*.5,.012,z,b-a,.009,.083)
      for(let x=a+.19;x<b-.1;x+=.51)
        road.box(0x96613f,x,.018,z,.23,.009,.088)
    }
    for(let k=0;k<(b-a)*4;k++) {
      const x=a+.09+k*.24, z=(.86+.1*Math.cos(k*4.3))*(k%2?-1:1)
      if(x>b) break
      road.ball(k%3===0 ? 0xc68848 : 0xeac185,x,.007,z,.08+.05*Math.sin(k),.026,.055)
    }
  }
  // A visible shelf on either bank, independent of the usable road.
  function shelf(s:number) {
    const parts=new Clay()
    parts.box(0xb88d68,0,-.31,0,1.35,.54,4.4,.034)
    parts.box(0xd9b68a,0,-.025,0,1.33,.05,4.39,.022)
    for(const z of [-1.75,-1.22,1.22,1.75]){
      parts.box(0xb1845e,0,.002,z,1.28,.006,.03)
    }
    const block=parts.mesh(s<7?'near support':'far support',clay,false)
    scene.add(at(block,along(s),-.26,ROAD_ANGLE))
    return block
  }
  const near=shelf(3.825)
  const far=shelf(10.175)
  // Crumbs remain behind the broken tracks.
  for(const [s,t,r] of [[11.32,.89,.1],[12.36,.68,.08],[12.5,.86,.14],[15,-.87,.13],
    [14.88,-.78,.08],[16.2,.81,.13],[16.48,.95,.07],[17.35,-.67,.12]]) {
    road.ball(0xffbc4a,s,r*.65,-t,r,r*.8,r)
  }
  scene.add(at(road.mesh('grain road · tracks',clay,false),LAND.village,0,ROAD_ANGLE))
  return (s:State)=>{
    far.position.y=-s.runtime.roadRise
    near.position.y=far.position.y-(s.seed==='support'?.2:0)
  }
}
