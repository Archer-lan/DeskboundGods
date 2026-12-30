import * as T from 'three'
import {LAND} from '../contract'
import {at,Clay,TAU,type Paint} from './clay'

export function cottage(paint:Paint) {
  const c=new Clay()
  c.box(0xac8365,0,.15,0,2.42,.3,2.42,.13)
  c.box(0xffebc6,0,.96,0,2.34,1.6,2.31,.16)
  const gable=new T.Shape([new T.Vector2(-1.14,1.62),new T.Vector2(1.14,1.62),new T.Vector2(0,2.45)])
  c.add(new T.ExtrudeGeometry(gable,{depth:2.2,bevelSize:.045,bevelThickness:.045,bevelSegments:1}),0xffebc6,0,0,-1.1)
  for(const side of [-1,1]) {
    c.box(0xc44f38,.7*side,2.05,0,1.8,.23,2.78,.11,0,0,-.57*side)
    for(let i=-2;i<=2;i++) c.box(i%2 ? 0xf77654 : 0xea6246,.72*side,2.15,i*.537,
      1.77,.27,.57,.13,0,0,-.57*side)
  }
  c.box(0xe75d3b,0,2.6,0,.42,.32,2.8,.15)
  c.box(0xffdcac,.72,2.36,-.65,.43,.92,.43,.07)
  c.box(0xffe4bb,.72,2.83,-.65,.57,.21,.57,.075)
  c.box(0x754736,.72,2.94,-.65,.32,.04,.32)
  c.box(0x814631,-.41,.76,1.155,.85,1.24,.15,.07)
  c.cylinder(0x814631,-.41,1.32,1.155,.426,.426,.15,16,TAU/4)
  c.box(0xb67649,-.41,.76,1.22,.68,1.2,.08,.04)
  c.cylinder(0xb67649,-.41,1.32,1.22,.34,.34,.08,16,TAU/4)
  c.ball(0x4d3022,-.19,.83,1.28,.073)
  c.box(0x8a5136,.57,.96,1.16,.65,.76,.14,.07)
  c.box(0xffc45a,.57,.96,1.238,.52,.63,.04,.02)
  c.box(0x87492f,.57,.96,1.268,.058,.65,.048)
  c.box(0x87492f,.57,.96,1.268,.56,.062,.048)
  c.box(0xd8bb91,-.41,.08,1.36,1.09,.15,.46,.06)
  return c.mesh('cottage',paint())
}

function gardens(scene:T.Scene,paint:Paint) {
  // Broad colour patches keep the three roofs separate from the workshop area.
  const yards=new Clay()
  for(const [i,p] of LAND.houses.entries()) {
    yards.ball(i===1?0x97ad53:0xa9bd61,p.x,-.096,-p.z,2.04,.135,1.96)
    for(const sign of [-1,1]){
      yards.ball(0x8ca944,p.x+sign*1.25,.17,-p.z+1.03,.41,.4,.45)
      yards.ball(0xb5c856,p.x+sign*1.4,.11,-p.z+1.25,.23,.23,.28)
    }
  }
  for(const [x,z,h] of [[-2.36,6.6,1.9],[1.47,6.48,1.65],[3.65,6.61,1.29]]){
    yards.cylinder(0x96613e,x,.55*h,-z,.18,.28,h,8)
    yards.ball(0x789946,x,h,-z,.89,.91,.88)
    yards.ball(0x92b14b,x-.39,h-.05,-z+.34,.59,.56,.58)
    yards.ball(0xa0b853,x+.4,h+.1,-z+.27,.57,.66,.63)
  }
  scene.add(yards.mesh('yards',paint()))
}

function leftSide(scene:T.Scene,paint:Paint) {
  const field=new Clay()
  for(let i=0;i<6;i++){
    const x=-8.05+i*.84
    field.cylinder(0xad794a,x,.273,-2.08,.094,.106,.55,8)
  }
  field.box(0xc5915c,-5.95,.313,-2.1,4.45,.17,.095,.037)
  scene.add(field.mesh('field fence',paint()))
}

function rightSide(scene:T.Scene,paint:Paint) {
  const b=new Clay()
  for(const y of [.185,.906]) b.box(0x3c687e,0,y,0,6.7,.178,4.4,.086)
  b.box(0xf4ddb9,.03,.54,0,6.41,.62,4.12,.13)
  b.box(0x32566c,-3.22,.536,0,.27,.88,4.35,.13)
  b.box(0xbb5244,.64,.515,2.33,.46,.06,1,.027)
  scene.add(at(b.mesh('book · fixed',paint()),LAND.book))

  const tin=new Clay()
  tin.box(0xab4938,0,.75,0,4,1.5,3.8,.3)
  tin.box(0xffd283,0,1.437,0,4.02,.17,3.82,.085)
  tin.box(0x703633,0,1.5,0,3.82,.07,3.61,.034)
  tin.box(0xffc48e,0,.39,0,4.01,.14,3.812,.066)
  for(let i=0;i<3;i++)for(let k=0;k<3;k++) {
    const x=(i-1)*1.14,z=(k-1)*1.095
    tin.cylinder(0xf5ad53,x,1.57,z,.554,.54,.23,14)
    tin.cylinder(0xffcb76,x,1.696,z,.47,.49,.055,14)
    for(let j=0;j<3;j++)tin.ball(0x985539,x+.25*Math.cos(2*j+i),1.72,z+.25*Math.sin(2*j+i),.078,.047,.076)
  }
  tin.box(0xb94d3d,0,2.03,-1.76,4.02,1.41,.21,.098,-.24)
  tin.box(0xffda98,0,2.03,-1.64,3.74,1.15,.074,.034,-.24)
  scene.add(at(tin.mesh('open biscuit tin · fixed',paint()),{x:16.3,z:9.2}))
}

export function scenery(scene:T.Scene,paint:Paint) {
  gardens(scene,paint)
  leftSide(scene,paint)
  rightSide(scene,paint)
}
