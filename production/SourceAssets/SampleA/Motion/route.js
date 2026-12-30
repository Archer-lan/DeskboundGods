// PR03 / CH05 Sample A inspection only. R4a is the source of every action,
// transfer and position. Fractional render times never enter the simulation.
import * as T from 'three'
import { create, dispatch, step, ground } from '../../../Game/src/sim/index.ts'
import { U, PLOTS } from '../../../Game/src/hydro.ts'
import { STEP } from '../../../Game/src/contract.ts'
import { createWorld } from '../../../Game/src/world/index.ts'
import { createActors } from '../../../Game/src/actors/index.ts'

const START=132, END=389, NORTH=Math.PI/2
const {lerp,smoothstep,clamp}=T.MathUtils

export function makeTimeline(inputs){
  const s=create('normal'), states=[], distance=[0]
  let index=0
  for(let i=0;i<=END+1;i++){
    if(i)step(s)
    while(inputs[index]?.tick===i)dispatch(s,inputs[index++].intent)
    states.push(structuredClone(s))
    if(i){
      const a=states[i-1].people.braids,b=s.people.braids
      distance.push(distance[i-1]+Math.hypot(a.x-b.x,a.z-b.z))
    }
  }
  if(index!==inputs.length || states[155].people.braids.motion!=='scoop' ||
     states[195].water.bowl!==U || states[337].people.braids.motion!=='pour' ||
     states[377].water.plots[0].water!==U)throw Error('CH05 首趟输入与 R4a 取水时序不符')
  const events=states[END].log
  const heading=t=>states[t].people.braids.angle-NORTH
  // The four horizontal turns follow the observed approach, the two working
  // directions, the water carrier and the actual next departure. The one-tick
  // acknowledgement at 377 is in the log/pose, not a 180-degree head snap.
  // Turn toward the strip of soil between the front two shoots. Only
  // the working pose changes; position and water ownership stay with R4a.
  const turns=[[145,156,heading(155)],[193,206,heading(195)],
    [326,343,heading(337)+.57],[376,387,heading(378)]]
  function cue(input){
    const frame=clamp(input,START,END),tick=Math.floor(frame),fraction=frame-tick
    const state=states[tick],w=state.water
    const a=state.people.braids,b=states[tick+1].people.braids
    const x=lerp(a.x,b.x,fraction),z=lerp(a.z,b.z,fraction),y=ground(state,{x,z})
    let yawDelta=heading(START)
    for(const [start,end,to] of turns)yawDelta=lerp(yawDelta,to,smoothstep(frame,start,end))
    const yaw=Math.PI+yawDelta
    const dx=w.cap.x-x,dz=z-w.cap.z
    const capCenter={x:dx*Math.cos(yaw)-dz*Math.sin(yaw),z:dx*Math.sin(yaw)+dz*Math.cos(yaw)}
    const speed=(distance[tick+1]-distance[tick])/STEP
    return {frame,tick,time:frame*STEP,phase:a.motion,speed,
      distance:lerp(distance[tick],distance[tick+1],fraction),yawDelta,capCenter,
      position:new T.Vector3(x,y,-z),yaw,
      capY:.095+.33*w.capLeft/(2.5*U),water:w.bowl/U,capUnits:w.capLeft,
      bowlUnits:w.bowl,plotUnits:w.plots[0].water,
      fieldTarget:new T.Vector3(PLOTS[0].x-.48,.239,.14)}
  }
  return {cue,events,states}
}

// Use the R4a scene as-is, including all five other actors, the original
// cart, irrigation, lighting masks and signals. Only the braids figure is
// switched. The ground shadow belongs to its parent and remains in place.
export function makeRoute(scene,fit,inputs){
  const {cue,events,states}=makeTimeline(inputs)
  const world=createWorld(scene)
  const actors=createActors(scene,world.paint)
  const root=scene.getObjectByName('braids')
  const original=root.getObjectByName('Water bowl')
  const figure=original.parent.parent
  const anchor=new T.Group()
  anchor.name='CH05 route'
  const bowl=original.clone(true)
  bowl.position.set(0,.522,.368)
  bowl.getObjectByName('Bowl water').visible=false
  // Preserve the fitted palette and PBR values. The same table-space pool
  // shader used on R4a ceramic also lights the fitted skinned meshes.
  fit.traverse(o=>{
    if(!o.isMesh)return
    o.castShadow=o.receiveShadow=true
    const shade=m=>{
      const copy=m.clone()
      copy.onBeforeCompile=original.material.onBeforeCompile
      copy.customProgramCacheKey=original.material.customProgramCacheKey
      return copy
    }
    o.material=Array.isArray(o.material)?o.material.map(shade):shade(o.material)
  })
  anchor.add(fit,bowl)
  scene.add(anchor)
  const ui={time:0,hover:null,lifted:null,follow:null,preview:null,debug:false}
  let rendered=-1
  function sample(frame,enabled=true){
    const value=cue(frame)
    const {tick,time,position,yaw}=value
    // R4a's actor renderer derives gait from observed steps. Prime that
    // history after a seek, starting at zero on rewind. Never advance sim
    // or accumulate distance in response to fractional redraws.
    if(tick<rendered)rendered=-1
    while(rendered+1<tick){
      const i=++rendered
      ui.time=i*STEP
      actors.update(states[i],ui)
    }
    ui.time=time
    const s=states[tick]
    world.update(s,ui)
    actors.update(s,ui)
    rendered=tick
    // The source renderer interpolates one step behind the state. Align
    // the shadow and both variants with the precise slider position.
    root.position.copy(position)
    if(enabled)root.rotation.y=yaw-Math.PI/2
    figure.visible=!enabled
    anchor.visible=enabled
    anchor.position.copy(position)
    anchor.rotation.y=yaw
    anchor.updateMatrixWorld(true)
    return value
  }
  sample(START)
  return {sample,bowl,anchor,events}
}
