import {patches} from './patches.js'
import {setupWet} from '../B/PR06/wet.js'
import * as T from 'three'
// Align finished models with the existing interactive roots. The old triangles
// still drive picking and all original state, material uniforms and gestures.
const updates=[]
let current
const xyz=(x,y,z)=>new T.Vector3(x,y,z)
export function setupProps(scene,models){
 const installed={}
 const objects=[]
 scene.traverse(o=>{if(o.isMesh)objects.push(o)})
 function replace(ref,id,pos=[0,0,0],yaw=0,scale=[1,1,1]){
   if(!models[id])return
   const root=models[id].scene.clone(true)
   root.name=id+' · in play'
   const base=ref.material
   const mats=[],trial=ref.name.endsWith('preview')
   root.traverse(o=>{
    if(!o.isMesh)return
    const shade=m=>{
     const mat=m.clone()
     mat.onBeforeCompile=base.onBeforeCompile
     mat.customProgramCacheKey=base.customProgramCacheKey
     mat.roughness=.76
     mat.metalness=0
     if(trial){mat.transparent=true;mat.depthWrite=false}
     mats.push(mat)
     return mat
    }
    o.material=Array.isArray(o.material)?o.material.map(shade):shade(o.material)
    o.castShadow=!trial
    o.receiveShadow=!trial
    if(trial)o.renderOrder=6
    o.raycast=()=>{}
   })
   ref.material=base.clone()
   ref.material.visible=false
   ref.castShadow=false
   root.position.set(...pos)
   root.rotation.y=yaw
   root.scale.set(...scale)
   ref.add(root)
   updates.push(()=>{
    for(const m of mats){
     m.emissive.copy(ref.name==='cottage'?base.emissive:ref.material.emissive)
     if(trial)m.opacity=ref.material.opacity
    }
   })
   installed[id]=(installed[id]||0)+1
   return root
 }
 for(const ref of objects){
  switch(ref.name){
   case 'Blue rim':replace(ref,'RT01',[0,-.05998,0]);break
   case 'feast table':replace(ref,'FE02');break
   case 'Toast':replace(ref,'FE04b',[0,-.103,0]);break
   case 'moon plate':replace(ref,'FE03',[0,-.045,0],0,[1,1.5,1]);break
   case 'book · fixed':replace(ref,'EN03');break
   case 'cottage':{
     if(!replace(ref,'EN04'))break
     const group=ref.parent
     const glow=group.children.find(o=>o.name.endsWith(' · window'))
     if(glow){glow.scale.set(1,.76,1);glow.position.set(0,.842-.96*.76,1.055-1.258)}
     const fade=group.children.find(o=>o.isSprite)
     if(fade)fade.position.set(.57,.842,1.18)
     for(const hinge of group.children.filter(o=>o.getObjectByName('shutter'))){
        const sign=Math.sign(hinge.position.x-.57)
        hinge.position.set(.57+sign*.347,.842,1.115);hinge.scale.y=.9
        updates.push(()=>{hinge.rotation.y=-sign*Math.abs(hinge.rotation.y)})
     }
     break
   }
   case 'relief basket':replace(ref,'WK03');break
   case 'public basket':replace(ref,'WK04',[0,0,0],0,[1,.74,1.15]);break
   case 'short ruler':case 'ruler preview':replace(ref,'PR07',[0,-.025,0]);break
   case 'eraser':case 'eraser preview':replace(ref,'PR08',[0,-.10,0]);break
   case 'folded paper':{
    const paper=replace(ref,'PR06',[0,-.05,0])
    if(paper)updates.push(setupWet(paper,ref))
    break
   }
   case 'moon invitation':{
    const paper=replace(ref,'FE01',[0,-.620,.006])
    if(paper){
      const glow=ref.getObjectByName('lit crescent')
      if(glow)paper.traverse(o=>{
        const xy=o.userData.crescentXY
        if(!xy?.length)return
        const pts=[]
        for(let i=0;i<xy.length;i+=2)pts.push(new T.Vector2(xy[i],xy[i+1]))
        glow.geometry=new T.ShapeGeometry(new T.Shape(pts))
        glow.position.set(0,0,.006);glow.scale.setScalar(1)
      })
    }
    break
   }
   case 'Water bowl':{
     const bowl=replace(ref,'WK02a',[0,-.112,0])
     if(!bowl)break
     const mark=new T.Mesh(new T.SphereGeometry(.049,12,8),new T.MeshStandardMaterial({color:0x3889a8,roughness:.86}))
     mark.scale.set(1.06,.12,.86);mark.position.set(-.01,-.001,0)
     bowl.add(mark)
     break
   }
   case 'bottle cap':{
    if(replace(ref,'PR05')){
      // Seal the thin inner relief before the spill lip. Preserve the
      // individual serrations and a clear 1.86 H interior.
      const rim=new T.Mesh(new T.CylinderGeometry(.934,.926,.328,64,1,true),new T.MeshStandardMaterial({color:0x628eb6,side:T.DoubleSide}))
      rim.position.y=.26
      ref.add(rim)
    }
    break
   }
   case 'striped cup':{
     const root=replace(ref,'PR01',[-.60,0,0],Math.PI);if(!root)break
     const rail=new T.Mesh(new T.BoxGeometry(.245,3.4,.100),new T.MeshStandardMaterial({color:0x487887,roughness:.59}))
     rail.position.set(0,1.976,1.74)
     ref.add(rail)
     break
   }
  }
 }
 patches(scene,models,installed)
 for(const k of Object.keys(models))if(!k.startsWith('CH')&&!['PR04','PR04a','RT06'].includes(k)&&!installed[k])throw Error('未挂载 '+k)
 scene.userData.fitted=installed
 current=scene
}
export function updateProps(s,ui){for(const f of updates)f()}
