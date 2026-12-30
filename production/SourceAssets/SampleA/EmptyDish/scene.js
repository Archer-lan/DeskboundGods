// A3 inspects the first ten seconds in R4b without player input.
// Only the rendering of CH05 and PR03 is replaced. No change to simulation.
import * as T from 'three'
import {STEP} from '../../../Game/Prayer/src/contract.ts'
import {create,step} from '../../../Game/Prayer/src/sim/index.ts'
import {createWorld} from '../../../Game/Prayer/src/world/index.ts'
import {createActors} from '../../../Game/Prayer/src/actors/index.ts'
import {ritual} from '../../../Game/Prayer/src/ritual.ts'
import {makePose} from './pose.js'
import {makeBlink} from './blink.js'
// Retain each sample's palette and install the game's table lighting.
function lightLike(object,source){
  const shade=material=>{
    const m=material.clone()
    m.onBeforeCompile=source.onBeforeCompile
    m.customProgramCacheKey=source.customProgramCacheKey
    return m
  }
  object.traverse(o=>{
    if(!o.isMesh)return
    o.castShadow=o.receiveShadow=true
    o.material=Array.isArray(o.material)?o.material.map(shade):shade(o.material)
  })
}


export function openScene(scene,fit,animations,pencil){
 const state=create('normal')
 const frames=[structuredClone(state)]
 for(let t=1;t<=200;t++){step(state);frames.push(structuredClone(state))}
 const world=createWorld(scene),actors=createActors(scene,world.paint)
 const root=scene.getObjectByName('braids'),figure=root.children[0]
 const anchor=new T.Group()
 anchor.name='CH05 · A3'
 anchor.add(fit)
 scene.add(anchor)
 const relief=scene.getObjectByName('relief basket')
 const pose=makePose(fit,animations)
 lightLike(fit,relief.material)
 const blink=makeBlink(fit)
 const pen=scene.getObjectByName('yellow pencil'),cast=pen.castShadow
 lightLike(pencil,pen.material)
 pencil.position.y=-.15
 pen.add(pencil)
 const ui={time:0,hover:null,lifted:null,follow:null,preview:null,debug:false}
 let rendered=-1
 function sample(frame,enabled=true){
    const tick=Math.floor(frame),s=frames[tick]
    if(tick<rendered)rendered=-1
    while(rendered+1<tick){
      ui.time=(++rendered)*STEP
      actors.update(frames[rendered],ui)
    }
    ui.time=frame*STEP
    world.update(s,ui)
    actors.update(s,ui)
    rendered=tick
    const p=s.people.braids
    if(p.motion!=='basket'||Math.abs(p.angle+Math.PI/2)>1e-5)throw Error('双辫子站位变化，需重新校准')
    anchor.position.copy(root.position)
    anchor.visible=pencil.visible=enabled
    figure.visible=pen.material.visible=!enabled
    pen.castShadow=cast&&!enabled
    const blinkAmount=blink(pose(ui.time))
    anchor.updateMatrixWorld(true)
    return {tick,blinkAmount,time:ui.time,cues:ritual(s,ui),position:anchor.position.toArray(),prayer:s.prayer,eaten:s.eaten}
 }
 return {sample,figure,anchor,relief,pen,pencil,events:state.log}
}
