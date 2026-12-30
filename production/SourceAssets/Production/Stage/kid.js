// CH01. One skinned body. The existing scene-owned plate alone changes
// hands, pick ownership and location. No runtime task or timing changes.
import * as T from 'three'
import {ground} from '../../../Game/Prayer/src/sim/geometry.ts'
const {PI,sin,cos,atan2,sqrt}=Math
const {clamp,smoothstep:ramp,lerp:mix}=T.MathUtils
const band=(t,a,b,c,d)=>ramp(t,a,b)-ramp(t,c,d)
const v=(...a)=>new T.Vector3(...a),q=()=>new T.Quaternion()
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1)
const spin=(a,r)=>q().setFromAxisAngle(a,r)
const vec=(a,b)=>b.clone().sub(a)
const delta=(a,b)=>q().setFromUnitVectors(a.clone().normalize(),b.clone().normalize())
const fromFigure=(a,scale)=>v(-a.z,a.y,a.x).multiplyScalar(scale)
const toFigure=(p,a,scale)=>p.set(a.z,a.y,-a.x).multiplyScalar(1/scale)
const rx=a=>spin(X,a),ry=a=>spin(Y,a),rz=a=>spin(Z,a)
const half=PI*.5

// Bend the limb toward its pole without changing any rest lengths.
function joint(top,goal,upper,lower,pole){
  const axis=vec(top,goal)
  const d=clamp(axis.length(),Math.abs(upper-lower)+.0001,upper+lower-.0001)
  axis.normalize()
  goal.copy(top).addScaledVector(axis,d)
  const span=(d*d+upper*upper-lower*lower)/(2*d)
  const normal=pole.addScaledVector(axis,-axis.dot(pole)).normalize()
  return top.clone().addScaledVector(axis,span).addScaledVector(normal,sqrt(Math.max(0,upper*upper-span*span)))
}

function turn(axis,to,normal,amount){
  const dir=to.normalize(),base=delta(axis,dir)
  const ref=v(0,-1,0).applyQuaternion(base)
  const end=normal.clone().addScaledVector(dir,-normal.dot(dir)).normalize()
  const roll=atan2(dir.dot(v().crossVectors(ref,end)),ref.dot(end))
  return spin(dir,roll*amount).multiply(base)
}

function expression(mesh,from){
  const mat=mesh.material=mesh.material.clone()
  const mood=new T.Vector4()
  mat.onBeforeCompile=function(shader,renderer){
    from.onBeforeCompile.call(this,shader,renderer)
    shader.uniforms.kidMood={value:mood}
    const attr='varying vec3 kidCoord;\n'
    shader.vertexShader=attr+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nkidCoord=position;')
    shader.fragmentShader=attr+'uniform vec4 kidMood;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(kidCoord.z>.058 && abs(kidCoord.x)<.12 && kidCoord.y>.506 && kidCoord.y<.647){
        float shut=kidMood.x;
        float joy=kidMood.y;
        vec2 eye=kidCoord.xy-vec2(sign(kidCoord.x)*.063+.0018,.608);
        float mask=1.-smoothstep(.79,1.05,length(eye/vec2(.026,.037)));
        vec3 skin=mix(vec3(.99,.468,.25),diffuseColor.rgb,.05);
        eye.y-=.003*kidMood.z;
        eye.x-=.003*kidMood.w;
        eye.y-=shut*(.006*(eye.x*eye.x/.0004)-.004);
        float radius=length(eye/mix(vec2(.014,.024),vec2(.019,.0038),shut));
        float aa=clamp(fwidth(radius)*.66,.07,.77);
        float paint=1.-smoothstep(1.-aa,1.+aa,radius);
        float glint=(1.-shut)*(1.-smoothstep(.0026,.0055,length(eye-vec2(-.004,.009))));
        vec3 ink=mix(vec3(.067,.019,.008),vec3(1.,.925,.796),glint);
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(skin,ink,paint),mask);
        vec2 p=kidCoord.xy-vec2(.002,.548);
        float d=length(p/vec2(.024,.014));
        vec2 smile=vec2(p.x,(p.y-.007*pow(abs(p.x)/.019,2.)+.002));
        float lip=1.-smoothstep(.78,1.22,length(smile/vec2(.019,.0035)));
        vec3 happy=mix(skin,vec3(.185,.047,.019),lip);
        diffuseColor.rgb=mix(diffuseColor.rgb,happy,joy*(1.-smoothstep(.72,1.,d)));
      }`)
  }
  mat.customProgramCacheKey=()=>from.customProgramCacheKey()+'-kid01'
  mesh.castShadow=mesh.receiveShadow=true
  mesh.frustumCulled=false
  return k=>{
    mat.emissive.copy(from.emissive)
    const blink=band(k.now,2.78,2.86,2.89,2.98)+band(k.now,4.87,4.94,4.97,5.09)
    const close=Math.max(k.appeal?.eyes??0,blink,band(k.now%5.33,1.62,1.69,1.72,1.81))
    mood.set(close,Math.max(k.cue.thanks,k.motion==='toast'?1:0),k.cue.gaze,k.turn)
    mesh.boundingSphere=null
  }
}

let draw
export function kidPose(k){if(draw&&k.id==='child')draw(k)}
export function setupKid({scene:fit,animations}){
  const align=new T.Group()
  align.name='CH01 live'
  align.rotation.y=half
  const bones=[],meshes=[]
  fit.updateMatrixWorld(true)
  fit.traverse(o=>{if(o.isBone)bones.push(o);if(o.isSkinnedMesh)meshes.push(o)})
  if(bones.length!==21||meshes.length!==1)throw Error('CH01 骨架或网格有变')
  const rest=Object.fromEntries(bones.map(o=>[o.name,{o,p:o.getWorldPosition(v()),r:o.getWorldQuaternion(q())}]))
  const sides=['L','R'].map((id,i)=>{
    const [A,E,W,F,T,H,K,B]=['Arm','Forearm','Hand','Fingers','Thumb','Thigh','Shin','Foot'].map(n=>rest[n+'_'+id])
    return {s:i?-1:1,A,E,W,F,T,H,K,B,arm:A.p.distanceTo(E.p),fore:E.p.distanceTo(W.p),
      thigh:H.p.distanceTo(K.p),shin:K.p.distanceTo(B.p)}
  })
  const rotations={}
  function apply(part,change){
    const r=change.clone().multiply(part.r)
    const parent=rotations[part.o.parent.name]
    if(parent)part.o.quaternion.copy(parent).invert().multiply(r)
    else part.o.quaternion.copy(r)
    rotations[part.o.name]=r
  }
  const cupPoint=v(),calm=q()
  const last=bones.map(o=>o.quaternion.clone()),oldShift=v()
  let face,prevState,prevMode,lastTime=-1,blend=-1
  align.add(fit)

  draw=k=>{
    const {cue,motion,now:t,figure,root,dish,ticks,lift,held}=k
    const scale=figure.scale.y
    if(!face){
      figure.add(align)
      align.scale.setScalar(1/scale)
      face=expression(meshes[0],k.coat.material)
    }
    k.coat.visible=k.head.visible=k.limbs.mesh.visible=false
    const ritual=cue.active&&(!cue.stopped||cue.seated)&&(motion==='dish'||motion==='tap')
    const offering=ritual&&(!cue.seated||t<5.04)
    const raise=offering?band(t,3.02,3.19,3.815,3.995):0
    const hit=offering?band(t,3.15,3.25,3.25,3.39)+band(t,3.61,3.72,3.72,3.85):0
    const withdraw=offering?ramp(t,4.65,5.04):0
    const reach=offering?cue.lower*(1-withdraw):0
    const bow=ritual?cue.bow:0,gaze=ritual?cue.gaze:0
    const joined=ritual?cue.palms*(1-lift):0
    const walk=k.moving&&!k.urgent?(offering?1-ramp(t,2.67,3.02):1):0
    const eat=motion==='eat',seat=k.seat+k.sit
    const resting=(motion==='idle'||motion==='walk'||ritual)&&!k.response&&!lift
    const bite=eat?band(k.t,.06,.28,.38,.58)+band(k.t,.76,.99,1.13,1.34):0
    const u=k.distance/.159,wave=cos(PI*u)*walk
    const lean=offering?.62*reach:ritual?.032+.22*bow-.033*gaze:clamp(k.lean*1.4+.053+.1*eat,-.2,.56)
    const spine=rx(lean)
    const shift=v(0,-.006-.018*wave*wave-.012*reach-.012*bow-.09*seat,.104*reach)
    shift.z+=.012*bow
    const feet=sides.map(({s,B})=>{
      const phase=T.MathUtils.euclideanModulo(u+(s<0?1:0),2)
      const fly=clamp(phase-1,0,1)
      const foot=B.p.clone()
      foot.z+=walk*.159*(.5-phase+2*ramp(fly,0,1))+.029*reach+.135*seat
      foot.y+=walk*.041*sin(PI*fly)**2-.040*seat
      if(k.back>0&&k.back<1){
        const step=s>0?ramp(t,4.98,5.29):ramp(t,5.24,5.55)
        foot.z+=.142*(k.back-step)
        foot.y+=.051*sin(PI*step)
      }
      if(k.wet){
        foot.z-=.091+.046*s*k.kick
        foot.y+=.090*Math.max(0,-s*k.kick)
      }else if(k.moving||root.position.y){
        const a=root.rotation.y+figure.rotation.y
        foot.y+=ground(k.s,{x:root.position.x+cos(a)*foot.z-sin(a)*foot.x,
                 z:-root.position.z+sin(a)*foot.z+cos(a)*foot.x})-root.position.y
      }
      return foot
    })
    for(const [i,{H,thigh,shin}] of sides.entries()){
      const p=feet[i]
      shift.y=Math.min(shift.y,p.y-H.p.y+sqrt(Math.max(0,(thigh+shin-.0002)**2-(p.z-H.p.z-shift.z)**2)))
    }
    fit.position.copy(shift)
    apply(rest.Pelvis,calm)
    apply(rest.Spine,spine)
    const nod=offering?.06+.14*hit+.11*reach:ritual?.28*bow-.48*gaze-.065:clamp(-.73*k.look+.04*bite,-.68,.48)
    apply(rest.Head,ry(k.turn*.90).multiply(rx(nod)))
    const center=v(0,.407+.21*shift.y,.526)
    if(offering){
      const end=v(-1.2,.389,3.05).sub(root.position).applyAxisAngle(Y,-root.rotation.y-half)
      end.y-=figure.position.y
      center.lerp(end,cue.lower)
      center.y+=.021*sin(PI*cue.lower)
      if(!cue.seated){
        dish.position.copy(center).applyAxisAngle(Y,root.rotation.y+half).add(root.position)
        dish.position.y+=figure.position.y
      }
      if(ticks.visible){
        toFigure(ticks.position,center.clone().add(v(-.166,.085,-.333)),scale)
        ticks.scale.setScalar(.54+.31*hit)
      }
    }
    const portion=held.visible&&eat
    const meal=v(0,.336+.118*bite,.188-.019*bite)
    if(portion)toFigure(held.position,meal,scale)
    const mug=k.feast.props.getObjectByName('Toast')
    for(const [i,{s,A,E,W,F,T,H,K,B,arm,fore,thigh,shin}] of sides.entries()){
      const hip=H.p.clone().add(shift),foot=feet[i]
      const knee=joint(hip,foot,thigh,shin,v(.10*s,0,1))
      apply(H,delta(vec(H.p,K.p),vec(hip,knee)))
      apply(K,delta(vec(K.p,B.p),vec(knee,foot)))
      apply(B,calm)
      const shoulder=vec(rest.Spine.p,A.p).applyQuaternion(spine).add(rest.Spine.p).add(shift)
      const goal=fromFigure(i?k.right:k.left,scale)
      const wrist=v(.139*s,.296+shift.y,.024-.080*s*wave)
      const flat=ry(-s*half)
      const hand=rx(.98+.48*s*wave).multiply(flat).multiply(rx(-.68))
      let curl=.11,thumb=-.10,pole=v(.84*s,.052,-.11)
      if(!resting){
        wrist.copy(goal).add(v(.009*s,-.02,-.041))
        const aim=vec(shoulder,wrist).normalize()
        pole.set(.87*s,-.64,-.34)
        hand.copy(delta(v(s,0,0),aim))
        if(aim.z>.15)hand.copy(rx(-.42*aim.y).multiply(flat).multiply(rx(-.73)))
      }
      if(portion){
        const open=cue.thanks,part=clamp(held.scale.x*scale,0,1)
        const serve=meal.clone().add(v(s*(.077+.069*part),-.037,-.082))
        wrist.lerp(serve,1-open)
        hand.slerp(flat.clone().multiply(rx(-.54)),1-open)
      }
      if(joined>0){
        wrist.lerp(v(.0338*s,.344-.010*bow,.087+.026*bow),joined)
        hand.slerp(rx(-.97).multiply(rz(-s*half)).multiply(flat),joined)
        pole.lerp(v(s*.79,-.88,.12),joined)
        curl*=1-joined
      }
      if(offering){
        const guide=ramp(t,4.02,4.49)
        const high=s<0?raise:0
        const move=center.clone().add(v(s*.153,s>0?-.03672:-.0385,-.433))
        const raiseAt=v(-.183+.026*hit,.508-.016*hit,.076+.012*hit)
        raiseAt.y+=center.y-.406
        move.lerp(raiseAt,high)
        if(s<0)move.z-=.113*sin(PI*high)
        if(s<0)move.y-=.018*band(high,.05,.22,.27,.49)
        move.lerp(center.clone().add(v(s*.100,.001,s>0?-.5253:-.5268)),guide)
        move.z-=.0058*band(t,4.21,4.335,4.37,4.49)+.0023*band(t,4.13,4.18,4.20,4.24)
        wrist.lerp(move,1-withdraw)
        wrist.y+=.062*sin(PI*withdraw)
        const grip=rx(.062).multiply(flat).multiply(rx(-PI*.28))
        grip.slerp(rx(-.118+.554*hit).multiply(flat),high)
        grip.slerp(rx(-.03).multiply(flat),guide)
        hand.slerp(grip,1-withdraw)
        pole.lerp(v(s*.82,-1,-.075),1-withdraw)
        curl=mix(-.087,.14*hit,high)*(1-guide)
        thumb=mix(-.125,-.067,high)
      }
      const elbow=joint(shoulder,wrist,arm,fore,pole)
      const normal=v(0,-1,0).applyQuaternion(hand),axis=v(s,0,0)
      apply(A,turn(axis,vec(shoulder,elbow),normal,.19))
      apply(E,turn(axis,vec(elbow,wrist),normal,.52))
      apply(W,hand)
      apply(F,rx(curl).multiply(hand))
      apply(T,rx(thumb).multiply(hand))
      if(i&&mug?.visible&&k.feast.props.visible){
        cupPoint.copy(wrist).add(v(-.053,0,0).applyQuaternion(hand))
        cupPoint.y+=.056
        toFigure(mug.position,cupPoint,scale)
      }
    }
    const mode=ritual?'ritual':motion
    const reset=prevState!==k.s||t<lastTime||t-lastTime>.24
    if(reset)blend=-1
    else if(mode!==prevMode)blend=offering||k.urgent?-1:t
    if(blend>=0){
      const a=ramp(t,blend,blend+.16)
      for(const [i,bone] of bones.entries())bone.quaternion.slerp(last[i],1-a)
      fit.position.lerp(oldShift,1-a)
      if(a===1)blend=-1
    }
    if(blend<0){
      for(const [i,bone] of bones.entries())last[i].copy(bone.quaternion)
      oldShift.copy(fit.position)
    }
    prevMode=mode;prevState=k.s;lastTime=t
    face(k)
    align.updateWorldMatrix(true,true)
  }
}
