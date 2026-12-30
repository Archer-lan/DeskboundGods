// B1 live adults. The R4b actor solves the original scene, interaction,
// tools and timing first. Replace only the anatomy in its visual child.
import * as T from 'three'
import {ground} from '../../../Game/Prayer/src/sim/geometry.ts'

const roles={farmer:'CH02',driver:'CH03',artisan:'CH04',bun:'CH06'}
const cast=new Map()
const {sin,cos,PI,sqrt,atan2}=Math
const {clamp,lerp,smoothstep:ramp,euclideanModulo}=T.MathUtils
const v=(...a)=>new T.Vector3(...a)
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1)
const q=()=>new T.Quaternion()
const spin=(axis,r)=>q().setFromAxisAngle(axis,r)
const diff=(a,b)=>b.clone().sub(a)
const turn=(a,b)=>q().setFromUnitVectors(a.clone().normalize(),b.clone().normalize())
const fromFigure=p=>v(-p.z,p.y,p.x)


// Solve in bind-pose coordinates, before the common +90° mount. All
// segment lengths come from the particular villager, including the palm.
function joint(a,b,u,l,pole){
  const axis=diff(a,b),d=axis.length()
  axis.divideScalar(d)
  const offset=pole.addScaledVector(axis,-axis.dot(pole)).normalize()
  const t=(d*d+u*u-l*l)/(2*d)
  return a.clone().addScaledVector(axis,t).addScaledVector(offset,sqrt(Math.max(0,u*u-t*t)))
}
function rig(gltf,role){
  const fit=gltf.scene
  const mount=new T.Group()
  mount.name=role+' live'
  mount.rotation.y=PI/2
  mount.add(fit)
  fit.updateWorldMatrix(true,true)
  const basis=fit.matrixWorld.clone().invert(),rest={},bones=[],skins=[]
  fit.traverse(o=>{
    if(o.isBone){
      const p=v(),r=q()
      basis.clone().multiply(o.matrixWorld).decompose(p,r,v())
      rest[o.name]={o,p,r:r.normalize(),world:q(),last:q()}
      bones.push(rest[o.name])
    }else if(o.isSkinnedMesh){
      o.castShadow=o.receiveShadow=true
      // Constant conservative envelope in mesh coordinates. Three otherwise
      // skins the entire mesh on CPU whenever the sphere is invalidated.
      o.boundingSphere=new T.Sphere(v(0,.54,0),1.03).applyMatrix4(basis.clone().multiply(o.matrixWorld).invert())
      skins.push(o)
    }
  })
  if(bones.length!==17||!skins.length)throw Error(role+' skeleton mismatch')
  function set(part,rotation){
    part.world.copy(rotation)
    const prev=rest[part.o.parent.name]
    if(prev)part.o.quaternion.copy(prev.world).invert().multiply(rotation)
    else part.o.quaternion.copy(rotation)
  }
  const sides=['L','R'].map((name,i)=>{
    const [arm,fore,hand,grip,hip,shin,foot]=['Arm','Forearm','Hand','Grip','Thigh','Shin','Foot'].map(p=>rest[p+'_'+name])
    return {name,s:i?-1:1,arm,fore,hand,grip,hip,shin,foot,
      upper:arm.p.distanceTo(fore.p),lower:fore.p.distanceTo(hand.p),
      palm:hand.p.distanceTo(grip.p),thigh:hip.p.distanceTo(shin.p),calf:shin.p.distanceTo(foot.p)}
  })

  // The hand target in the base actor can be outside the new arm's
  // reach, especially at the peak of a toast. Retain the full gesture,
  // but support the cup on the posed hand, not on that remote target.
  // Cache rigid parts of the mitten in hand-bone space once on import.
  const rimSamples=[]
  for(const mesh of skins){
    const index=mesh.skeleton.bones.indexOf(rest.Hand_R.o)
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes
    const local=rest.Hand_R.o.matrixWorld.clone().invert().multiply(mesh.matrixWorld)
    for(let i=0;i<position.count;i++){
      for(let j=0;j<4;j++){
        if(skinIndex.getComponent(i,j)!==index||skinWeight.getComponent(i,j)<.999)continue
        rimSamples.push(v().fromBufferAttribute(position,i).applyMatrix4(local))
      }
    }
  }
  const sample=v(),local=new T.Matrix4()
  function supportToast(k){
    if(!k.feast.props.visible)return
    const mug=k.feast.props.getObjectByName('Toast')
    if(!mug?.visible)return
    local.copy(k.feast.props.matrixWorld).invert()
    mug.position.setFromMatrixPosition(rest.Grip_R.o.matrixWorld).applyMatrix4(local)
    mug.position.x+=.023
    mug.position.z+=.017
    local.multiply(rest.Hand_R.o.matrixWorld)
    let y=mug.position.y+.103
    for(const p of rimSamples){
      sample.copy(p).applyMatrix4(local)
      const span=.103**2-(sample.x-mug.position.x)**2-(sample.z-mug.position.z)**2
      if(span>0)y=Math.max(y,sample.y+sqrt(span)-.010)
    }
    mug.position.y=y
  }

  function footstep(k,side,walk){
    const {s,foot}=side
    const half=.232,cycle=euclideanModulo(k.distance/half+(s<0?1:0),2)
    const fly=clamp(cycle-1,0,1)
    const swing=sin(fly*PI)**2*walk
    const toe=s<0?k.probe:0
    const p=foot.p.clone()
    p.z+=half*(.5-cycle+2*ramp(fly,0,1))*walk+.191*k.seat+.216*k.sit+.13*toe
    if(k.wet){
      p.z=-.097+.088*s*k.kick
      p.y+=.098*Math.max(0,-s*k.kick)
    }else{
      p.y+=.059*swing-.056*k.seat+.103*toe
      if(walk||k.root.position.y){
        const a=k.root.rotation.y+k.figure.rotation.y
        const x=k.root.position.x+cos(a)*p.z-sin(a)*p.x
        const z=-k.root.position.z+sin(a)*p.z+cos(a)*p.x
        p.y+=ground(k.s,{x,z})-k.root.position.y
      }
    }
    return {p,pitch:.157*sin(fly*2*PI)*swing}
  }

  function solve(k){
    const {motion:m,seat,sit,wet,urgent,now,appeal,lift}=k
    const walk=k.moving&&!urgent?1:0
    const phase=PI*k.distance/.232,rock=sin(phase)*walk,step=cos(phase)*walk
    const breath=sin(3.1*now+k.index*.96)
    const palms=(appeal?.palms||0)*(1-lift)
    const open=(appeal?.open||0)*(1-lift)
    const seated=sit+seat
    const idle=m==='idle'||m==='walk'
    const hands=[fromFigure(k.left),fromFigure(k.right)]
    const pushing=m==='push'
    const mug=k.feast.props.visible&&k.feast.props.getObjectByName('Toast')?.visible
    const low=m==='inspect'||m==='reap'||m==='sow'||m==='hammer'||m==='dry'||m==='pull'
    const lamp=k.lamp.visible
    const lean=clamp(.035+1.56*k.lean+.035*walk+.061*seat+(pushing?.057:0),-.19,.49)
    let yaw=-.050*step
    if(lamp)yaw+=clamp(atan2(-k.lamp.position.z,k.lamp.position.x)*.34,-.36,.36)
    if(m==='hammer'||m==='reap')yaw+=-.132
    const torso=spin(Y,yaw).multiply(spin(X,lean)).multiply(spin(Z,-.024*rock))
    const shift=v(.010*rock,-.010+.0019*breath-.026*step*step-.006*walk,0)
    shift.y-=.166*seat+.205*sit
    if(!seated&&!wet)shift.y+=clamp(k.bob-k.bounce,-.153,.043)*.85
    if(!walk&&!seated&&!wet)shift.z+=.054*ramp(lean,.13,.43)
    const pivot=rest.Spine.p
    const shoulder=part=>diff(pivot,part.arm.p).applyQuaternion(torso).add(pivot).add(shift)
    const feet=sides.map(side=>footstep(k,side,walk))
    if(lamp){
      // A lamp's pivot is the centre of its base. Rest the mitten against
      // the near underside, allowing for the local tilt during hand-off.
      const obj=k.lamp
      for(const [i,side] of sides.entries()){
        if(m==='place' ? i===1 && k.right.distanceTo(obj.position)>.15 : i===0)continue
        const a=shoulder(side)
        const touch=v(a.z,a.y,-a.x).sub(obj.position).applyQuaternion(obj.quaternion.clone().invert())
        touch.y=0
        touch.setLength(.135)
        touch.y=-.025
        hands[i]=fromFigure(touch.applyQuaternion(obj.quaternion).add(obj.position))
      }
    }else if(k.wheel.visible){
      // Aim for the tilted wheel rim, not an imaginary flat disc.
      const a=shoulder(sides[1]),obj=k.wheel
      const contact=v(a.z,a.y-.288,-a.x).sub(obj.position).applyQuaternion(obj.quaternion.clone().invert())
      contact.z=0
      contact.setLength(.197)
      hands[1]=fromFigure(contact.applyQuaternion(obj.quaternion).add(obj.position))
    }
    // Lean into long fixed targets, e.g. the cart, plate or lantern.
    // The prop itself, feet and root remain in the simulation's frame.
    if(!seated&&!wet&&!lift&&!idle&&!appeal){
      const reach=v()
      let load=0
      for(const [i,side] of sides.entries()){
        const t=hands[i]
        if((t.z<.172&&!lamp)||k.pointer===(i?k.right:k.left))continue
        const d=diff(shoulder(side),t)
        const gap=d.length()-(side.upper+side.lower+side.palm-.012)
        if(gap<=0)continue
        reach.addScaledVector(d.normalize(),gap)
        load++
      }
      if(load){
        reach.divideScalar(load)
        shift.x+=clamp(reach.x,-.050,.050)
        shift.z+=clamp(reach.z,-.056,walk?.060:.107)
        shift.y+=clamp(reach.y,low?-.098:-.054,.01)
      }
    }
    for(const [i,side] of sides.entries()){
      const {thigh,calf,hip}=side,p=feet[i].p
      const dx=p.x-hip.p.x-shift.x,dz=p.z-hip.p.z-shift.z
      shift.y=Math.min(shift.y,p.y-hip.p.y+sqrt(Math.max(0,(thigh+calf-.001)**2-dx*dx-dz*dz)))
    }
    fit.position.copy(shift)
    set(rest.Pelvis,rest.Pelvis.r)
    set(rest.Spine,torso.clone().multiply(rest.Spine.r))
    const nod=clamp(-.026-.77*k.look-.066*lift+.078*seat,-.53,role==='CH02'?.345:.49)
    const glance=clamp(k.turn,-1.05,1.05)
    set(rest.Head,spin(Y,glance).multiply(spin(X,nod)).multiply(rest.Head.r))
    for(const [i,side] of sides.entries()){
      const {s,arm,fore,hand,grip,hip,shin,foot,upper,lower,palm,thigh,calf}=side
      const top=hip.p.clone().add(shift),boot=feet[i].p
      const knee=joint(top,boot,thigh,calf,v(.095*s,0,1))
      set(hip,turn(diff(hip.p,shin.p),diff(top,knee)).multiply(hip.r))
      set(shin,turn(diff(shin.p,foot.p),diff(knee,boot)).multiply(shin.r))
      set(foot,spin(X,feet[i].pitch).multiply(foot.r))
      const a=shoulder(side),target=hands[i]
      const free=idle&&!appeal&&!lift&&!k.response&&target.y<.454
      const pointing=k.pointer===(i?k.right:k.left)
      if(free){
        target.set(s*(.198+.010*rock),a.y-.274+.036*step*step,.037-.127*s*step)
      }else if(palms>0){
        target.x=lerp(target.x,s*.043,palms)
        target.y=lerp(target.y,.555+.010*breath+.44*k.bob,palms)
        target.z=lerp(target.z,.242+.08*k.lean,palms)
      }else if(pushing){
        target.y+=.015
        target.z-=.009
      }else if(m==='eat'&&k.held.visible){
        target.lerp(v(s*(.027+.107*k.held.scale.x),k.held.position.y-.021,k.held.position.x-.067),1-open)
      }else if(target.z<.138&&target.y<.59&&!k.held.visible&&!lamp&&!wet){
        target.x=s*Math.max(.167,target.x*s)
      }
      // Shoulders, elbows and wrists use local rotations only. The last
      // few hundredths of reach are supplied by the mitten's fingertips.
      const axis=diff(a,target)
      if(axis.lengthSq()<1e-6)axis.set(.24*s,-.6,.24)
      // While praying the wrist bends, so solve for the bent wrist and
      // turn each mitten upwards instead of intersecting at the chest.
      const prayer=v(-.095*s,.89,.444).normalize()
      if(palms)axis.addScaledVector(prayer,-palm*palms)
      const distal=lower+palm*(1-palms)
      axis.setLength(clamp(axis.length(),.109,upper+distal-.004))
      const end=a.clone().add(axis)
      const pole=v(s*(.76+palms*.35),-.86,free?-.32:-.11)
      const elbow=joint(a,end,upper,distal,pole)
      const d=diff(elbow,end).normalize()
      const ang=free?.36:pushing?.04:seat?.33:wet?.04:.56-open*1.23
      const orientation=turn(diff(fore.p,hand.p),d)
      const lowerRotation=spin(d,s*ang*.45).multiply(orientation)
      const handRotation=spin(d,s*ang).multiply(orientation)
      if(palms)handRotation.slerp(turn(diff(hand.p,grip.p),prayer),palms)
      if(mug&&i===1){
        // Roll the wrist forward beneath the cup instead of balancing
        // the weight on one raised fingertip.
        const support=v(-.30,.047,.95).normalize()
        handRotation.premultiply(turn(d,support))
        handRotation.premultiply(spin(support,.33))
      }
      if(pointing){
        const wish=diff(target,fromFigure(k.tip)).normalize()
        if(wish.lengthSq()>.5)handRotation.premultiply(q().slerp(turn(d,wish),.54))
      }
      set(arm,turn(diff(arm.p,fore.p),diff(a,elbow)).multiply(arm.r))
      set(fore,lowerRotation.multiply(fore.r))
      set(hand,handRotation.multiply(hand.r))
      set(grip,hand.world.clone().multiply(hand.r.clone().invert()).multiply(grip.r))
    }
  }

  let was,tag='',last=-1,start=-1,shiftWas=v()
  function attach(k){
    mount.removeFromParent()
    k.figure.add(mount)
    for(const mesh of skins){
      const shade=k.coat.material
      mesh.material.onBeforeCompile=shade.onBeforeCompile
      mesh.material.customProgramCacheKey=shade.customProgramCacheKey
      mesh.material.needsUpdate=true
    }
  }
  return {
    dispose(){mount.removeFromParent()},
    update(k){
      if(mount.parent!==k.figure)attach(k)
      k.coat.visible=k.head.visible=k.limbs.mesh.visible=false
      const immediate=k.urgent||k.lift||k.seat||k.held.visible||k.lamp.visible||
        k.farm.props.visible||k.feast.props.visible||k.motion==='push'
      if(was!==k.s||k.now<last||k.now-last>.21||immediate)start=-1
      else if(tag!==k.motion){
        for(const b of bones)b.last.copy(b.o.quaternion)
        shiftWas.copy(fit.position)
        start=k.now
      }
      solve(k)
      if(start>=0){
        const f=ramp(k.now-start,0,.116)
        if(f<1){
          for(const b of bones)b.o.quaternion.slerp(b.last,1-f)
          fit.position.lerp(shiftWas,1-f)
        }else start=-1
      }
      for(const mesh of skins){
        mesh.material.emissive.copy(k.coat.material.emissive)

      }
      mount.updateWorldMatrix(true,true)
      if(k.feast.props.visible){
        k.feast.props.updateWorldMatrix(false,false)
        supportToast(k)
      }
      was=k.s;tag=k.motion;last=k.now
    }
  }
}

export function setupAdults(glbs){
  for(const actor of cast.values())actor.dispose()
  cast.clear()
  for(const [id,key] of Object.entries(roles))cast.set(id,rig(glbs[key],key))
}
export function adultPose(args){
  cast.get(args.id)?.update(args)
}

