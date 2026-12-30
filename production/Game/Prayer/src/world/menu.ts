import * as T from 'three'
import { Clay, TAU } from './clay'
import type {Meal} from '../night'

// Food is shared with the serving actors. The origin is the bottom of the
// portion, so the same geometry can sit in their hands or on a moon plate.
export function serving(kind:Meal['source'], material:T.MeshStandardMaterial) {
  const c=new Clay()
  if(kind==='trip'){
    c.cylinder(0xb45a27,0,.056,0,.241,.244,.103,16)
    c.cylinder(0xed9839,0,.109,0,.227,.247,.049,16)
    c.cylinder(0xffbf58,0,.139,0,.192,.207,.017,16)
    for(let i=0;i<5;i++){
      const a=i*TAU/5
      c.ball(0x743720,.135*Math.cos(a),.146,.135*Math.sin(a),.03,.021,.033)
    }
    c.ball(0x8c4523,0,.146,0,.039,.027,.036)
  }else{
    c.ball(0xf49e28,0,.089,0,.247,.091,.223)
    for(let j=0;j<7;j++){
      const a=j*TAU/7
      c.ball(j%2?0xe2871e:0xffb92e,.144*Math.cos(a),.104,.14*Math.sin(a),.098,.078,.098)
    }
    for(let j=0;j<4;j++) {
      c.ball(j%2?0xffec96:0xffcd52,.072*Math.cos(j*1.57),.16,.078*Math.sin(j*1.57),.089,.062,.078)
    }
    c.ball(0x9ab137,.085,.205,.098,.055,.021,.069)
  }
  return c.mesh(kind+' portion',material)
}

// The same crescent appears on the invitation and each unfilled plate.
// This shape's +Y points towards the tips of the moon.
export function crescent(r:number) {
  const arc=new T.Shape()
  arc.moveTo(-r,0)
  arc.bezierCurveTo(-r,-1.24*r,r,-1.24*r,r,0)
  arc.bezierCurveTo(.68*r,-.6*r,-.68*r,-.6*r,-r,0)
  return arc
}

export function moonPlate(material:T.MeshStandardMaterial) {
  const c=new Clay()
  const profile=[[0,-.042],[.235,-.042],[.354,-.003],[.386,.043],[.356,.062],[.321,.034],[.223,.004],[0,.004]]
  c.add(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),28),0xffefd4)
  c.ring(0xd27b3f,0,.054,0,.356,.013)
  c.add(new T.ShapeGeometry(crescent(.155)).rotateX(-Math.PI/2),0x96532b,0,.008,-.059)
  return c.mesh('moon plate',material)
}
