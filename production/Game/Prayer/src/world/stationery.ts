import * as T from 'three'
import { LAND, type Point, type State, type UiFrame } from '../contract'
import { U, SHOAL } from '../hydro'
import { rulerBridge, rulerBusy } from '../sim/farm'
import { local, wet } from '../sim/geometry'
import { at, Clay, interactive, type Paint } from './clay'
import { outline } from './tools'
import { bridgeWaterY } from './irrigation'

function onBook(p:Point) {
  return Math.abs(p.x-LAND.book.x)<=3.35 && Math.abs(p.z-LAND.book.z)<=2.2
}
function level(s:State,p:Point){
  if(onBook(p))return 1
  const at=local(SHOAL,p)
  if(Math.abs(at.x)<=2.5&&Math.abs(at.z)<=.75)return .014
  if(wet(p))return bridgeWaterY(s)+.012
  return .014
}

function paper(scene:T.Scene,paint:Paint) {
  const c=new Clay()
  c.box(0xefe2c8,0,-.019,0,2.55,.055,2.10,.026)
  c.box(0xfff8e9,-.015,.022,.012,2.49,.046,2.045,.021)
  c.box(0xe8ebd8,-.986,.046,0,.033,.018,2)
  c.box(0xe8ebd8,.986,.046,0,.033,.018,2)
  c.box(0xe8ebd8,0,.046,.894,2.4,.018,.033)
  const napkin=c.mesh('folded paper',paint())
  const dye=new Clay()
  dye.box(0x8bc4ce,0,.056,0,2.45,.015,2.02,.007)
  const wetPatch=dye.mesh('absorbed into paper',paint(),false)
  const border=outline([2.55,.09,2.10])
  const item=new T.Group()
  item.add(napkin,wetPatch,border)
  const visibleCorner=interactive(new T.Group(),'paper')
  visibleCorner.add(item)
  scene.add(visibleCorner)
  // Only exposed paper participates in picking while tucked under the cover.
  let tucked=true
  for(const part of [napkin,wetPatch]){
    const intersect=part.raycast.bind(part)
    part.raycast=(ray,hits)=>{
      const first=hits.length
      intersect(ray,hits)
      if(tucked)for(let i=hits.length-1;i>=first;i--){
        const p=hits[i].point
        if(onBook({x:p.x,z:-p.z}))hits.splice(i,1)
      }
    }
  }
  return (s:State,ui:UiFrame)=>{
    const drag=ui.preview?.id==='paper'?ui.preview:null
    const p=drag?.pose??s.water.paper
    tucked=!drag && s.water.paperTucked
    const dx=tucked?-.785:0, dz=tucked?.38:0
    const h=tucked?.048:level(s,p)+.06+(drag?.42:0)
    item.position.set(-dx,0,dz)
    const corner={x:p.x+dx*Math.cos(p.angle)-dz*Math.sin(p.angle),z:p.z+dx*Math.sin(p.angle)+dz*Math.cos(p.angle)}
    at(visibleCorner,corner,h,p.angle)
    border.visible=!!drag&&!drag.valid
    napkin.material.emissive.setHex(ui.hover==='paper'&&!drag ? 0x75390f : 0)
    const fraction=.135+.865*Math.sqrt(Math.max(0,1-s.water.paperLeft/(4*U)))
    wetPatch.scale.set(fraction,1,fraction)
    wetPatch.position.set(-1.218*(1-fraction),0,-.985*(1-fraction))
  }
}

function ruler(scene:T.Scene,paint:Paint) {
  const wood=new Clay()
  wood.box(0xecbe72,0,0,0,4,.05,1.25,.022)
  for(let i=0;i<=20;i++){
    const len=i%5===0?.55:i%2===0?.34:.23
    wood.box(0x775139,1.85-.185*i,.028,.624-len*.5,.032,.006,len)
  }
  wood.ring(0x955923,-1.73,.026,-.31,.119,.029)
  const plank=interactive(wood.mesh('short ruler',paint()),'ruler')
  const ghost=new T.Mesh(plank.geometry,paint())
  ghost.name='ruler preview'
  ghost.material.transparent=true
  ghost.material.depthWrite=false
  ghost.renderOrder=5
  const border=outline([4,.05,1.25])
  ghost.add(border)
  scene.add(plank,ghost)
  return (s:State,ui:UiFrame)=>{
    const p=s.water.ruler
    const drag=ui.preview?.id==='ruler'?ui.preview:null
    const dest=drag?.pose??s.water.rulerPending
    const supporting=rulerBusy(s)||rulerBridge(s,p)
    plank.visible=!drag||supporting
    plank.material.emissive.setHex(ui.hover==='ruler'&&!drag ? 0x96521c : 0)
    at(plank,p,(supporting?0:level(s,p))+.025,p.angle)
    ghost.visible=!!dest
    if(!dest)return
    at(ghost,dest,Math.max(.01,level(s,dest))+(drag?.36:.10),dest.angle)
    ghost.material.opacity=drag?.83:.48
    border.visible=!!drag&&!drag.valid
  }
}

export function stationery(scene:T.Scene,paint:Paint) {
  const tissue=paper(scene,paint), straightedge=ruler(scene,paint)
  return (s:State,ui:UiFrame)=>{tissue(s,ui);straightedge(s,ui)}
}
