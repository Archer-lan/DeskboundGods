// Sample A, opening. Both recordings start from the same unmodified R4a game.
// Input timestamps are the ticks at which the player releases a piece.
import * as T from 'three'
import {STEP} from '../../../Game/src/contract.ts'
import {create,dispatch,step,valid,ground} from '../../../Game/src/sim/index.ts'
import {createWorld} from '../../../Game/src/world/index.ts'
import {createActors} from '../../../Game/src/actors/index.ts'

const END=200
function replay(inputs){
  const s=create('normal'),frames=[]
  let index=0
  for(let i=0;i<=END;i++){
    if(i)step(s)
    while(inputs[index]?.tick===i){
      const {intent}=inputs[index++]
      if(!valid(s,'cookie',{...intent.at,angle:0}))throw Error('开场饼干落点不再可用')
      dispatch(s,intent)
    }
    frames.push(structuredClone(s))
  }
  if(index!==inputs.length)throw Error('开场输入超出回放范围')
  return frames
}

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

export function makeOpening(scene,fit,pencil,gestureMaker){
  const inputs={idle:[],fed:[{tick:40,intent:{type:'feed',at:{x:-3.75,z:-5.18}}}]}
  const paths={idle:replay(inputs.idle),fed:replay(inputs.fed)}
  const events={idle:paths.idle[END].log,fed:paths.fed[END].log}
  const world=createWorld(scene),actors=createActors(scene,world.paint)
  const root=scene.getObjectByName('braids')
  const original=root.getObjectByName('Empty basket'),figure=original.parent
  const relief=scene.getObjectByName('relief basket')
  const basket=original.clone(true),anchor=new T.Group()
  anchor.name='CH05 opening'
  anchor.add(fit,basket)
  scene.add(anchor)
  lightLike(fit,original.material)
  const gesture=gestureMaker(fit,basket)
  const pen=scene.getObjectByName('yellow pencil'),cast=pen.castShadow
  lightLike(pencil,pen.material)
  pencil.position.y=-.15
  pen.add(pencil)

  const ui={time:0,hover:null,lifted:null,follow:null,preview:null,debug:false}
  let path,rendered=-1
  function sample(tickFloat,enabled=true,fed=false){
    const frame=T.MathUtils.clamp(tickFloat,0,END),tick=Math.floor(frame)
    const seconds=frame*STEP,next=fed?paths.fed:paths.idle
    // Rebuild only R4a's presentation history on a seek or a branch change.
    // The gait tracker needs intermediate actor positions, even when hidden.
    if(path!==next||tick<rendered)rendered=-1
    path=next
    while(rendered+1<tick){
      ui.time=(++rendered)*STEP
      actors.update(path[rendered],ui)
    }
    const s=path[tick],p=s.people.braids
    ui.time=seconds
    world.update(s,ui)
    actors.update(s,ui)
    rendered=tick

    const {motion,angle}=p,age=(frame-p.since)*STEP,yaw=angle+Math.PI/2
    const usingFit=!!enabled&&motion==='basket'
    // Position follows R4a's interpolated render pose. Keep the simulation
    // position separate for checking exact step boundaries during movement.
    const position=root.position.clone()
    const simulationPosition=new T.Vector3(p.x,ground(s,p),-p.z)
    anchor.position.copy(position)
    anchor.rotation.y=yaw
    anchor.visible=basket.visible=usingFit
    figure.visible=!usingFit
    original.visible=!usingFit&&motion==='basket'
    // The village renderer owns the ground basket. The original figure's
    // sibling shadow stays present in both views.
    const pose=usingFit?gesture(age):null
    anchor.updateMatrixWorld(true)
    pencil.visible=!!enabled
    pen.material.visible=!enabled
    pen.castShadow=cast&&!enabled
    return {frame,tick,seconds,age,motion,usingFit,position,simulationPosition,angle,yaw,
      aid:s.aid,eaten:s.eaten,stock:s.stock,pieces:s.pieces,gifts:s.gifts.length,
      inHand:s.runtime.giftInHand,prayer:s.prayer,pose}
  }
  sample(0)
  return {sample,anchor,basket,figure,relief,original,pen,inputs,events}
}

