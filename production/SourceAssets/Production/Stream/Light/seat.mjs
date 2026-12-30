// Seat the child on the raised stool. Keep the authored hand, head and cup
// transforms by moving the pelvis under the spine, not the whole character.
export function seat(pose,edit){
  pose="import {SEATS as diningSeats,TABLE as feastTable,PLATES as dinnerPlates,EMPTY as guestSeat} from '../../../Game/Prayer/src/night.ts'\n"+pose
  pose=edit(pose,'  draw=k=>{',`  let seatedYaw=null
  draw=k=>{`)
  pose=edit(pose,'    const walk=k.moving&&!k.urgent?',`    // The stool is already present as the child crosses its rim. Take a
    // small hop on the last stride, gathering knees before the original seat
    // cue. Use the interpolated foot origin, not a hard-coded replay time.
    const chair=diningSeats.child
    const r=Math.hypot(root.position.x-chair.x,root.position.z+chair.z)
    const across=(motion==='walk'||(motion==='sit'&&k.seat===0))&&(k.assignment==='meal'||k.assignment==='pat')&&k.s.night.setup>=111
    // Pat the empty seat, then scoot back sideways. The travel heading
    // reverses twice here. Only turn the visible body, ending at the same
    // direction as the next action. No turn history survives an interruption.
    if(across&&motion==='walk'&&!lift&&!k.urgent){
      const out=k.assignment==='pat'
      const home=k.assignment==='meal'&&k.s.night.served>=0
      const reachX=guestSeat.x-.66-chair.x,reachZ=guestSeat.z-chair.z
      const span=Math.hypot(reachX,reachZ)
      const along=(k.p.x-chair.x)*reachX+(k.p.z-chair.z)*reachZ
      const lateral=(k.p.x-chair.x)*reachZ-(k.p.z-chair.z)*reachX
      if((out||home)&&along>=0&&along<=span*span+.001&&Math.abs(lateral)<.015*span){
        const target=out?dinnerPlates[6]:feastTable
        const angle=atan2(target.z-chair.z,target.x-chair.x)
        const weight=1-ramp(r,out?0:.075,out?span-.075:span)
        figure.rotation.y=angle*weight-root.rotation.y
      }
    }
    // If the review is interrupted before the toast, the child's first
    // seated cue looks at the guest. Ease that extra pivot from table-facing.
    if(k.seat===1&&motion==='sit'&&k.assignment==='meal'&&k.s.night.served>=0&&k.s.night.review<0){
      figure.rotation.y*=ramp(k.t,0,.23)
    }
    // Taking the gift late can start a new toast halfway through the
    // look at the guest. Limit only the seated figure's angular speed.
    // Never carry a turn across a restart, a seek or an unrelated action.
    const seatedHere=k.seat===1&&k.assignment==='meal'&&k.s.night.served>=0&&!lift&&!k.urgent
    if(seatedHere&&seatedYaw!==null&&k.s===prevState&&t>=lastTime&&t-lastTime<.24){
      const d=root.rotation.y+figure.rotation.y-seatedYaw
      const turnBy=atan2(sin(d),cos(d))
      const limit=4.8*(t-lastTime)
      figure.rotation.y+=clamp(turnBy,-limit,limit)-turnBy
    }
    seatedYaw=seatedHere?root.rotation.y+figure.rotation.y:null
    const over=across?1-ramp(r,.407,.593):0
    const gather=across?1-ramp(r,.165,.465):0
    if(over>0)figure.position.y+=.32*over-.164*scale*gather+.113*over*(1-gather)
    const walk=k.moving&&!k.urgent&&!k.seat?`)
  pose=edit(pose,'const wrist=v(.139*s,.296+shift.y,','const wrist=v(.139*s,.296+shift.y+.070*gather,')
  pose=edit(pose,'1-ramp(t,2.67,3.02):1):0','1-ramp(t,2.67,3.02):1-over):0')
  pose=edit(pose,'seat=k.seat+k.sit','seat=k.seat+k.sit+gather')
  pose=edit(pose,'  const rotations={}',`  const pelvisAt=rest.Pelvis.o.position.clone()
  const spineAt=rest.Spine.o.position.clone()
  const pelvisUp=Y.clone().applyQuaternion(rest.Pelvis.r.clone().invert())
  const rotations={}`)
  pose=edit(pose,'    fit.position.copy(shift)',`    fit.position.copy(shift)
    // Only feast seats use k.seat. Sitting on shore uses k.sit and never
    // changes the stance or height here.
    const perched=clamp(k.seat+gather,0,1)
    const rise=perched*.0483
    rest.Pelvis.o.position.copy(pelvisAt).addScaledVector(Y,rise)
    rest.Spine.o.position.copy(spineAt).addScaledVector(pelvisUp,-rise)`)
  pose=edit(pose,'      for(const [i,bone] of bones.entries())bone.quaternion.slerp(last[i],1-a)',`      // The return from the table to a toast raises the root by the full
      // stool height in one tick. Draw the knees up before settling the torso.
      for(const [i,bone] of bones.entries()){
        const leg=perched&&/^(Thigh|Shin|Foot)_/.test(bone.name)
        bone.quaternion.slerp(last[i],(1-a)*(leg?1-.82*perched:1))
      }`)
  return edit(pose,'      const knee=joint(hip,foot,thigh,shin,v(.10*s,0,1))',`      // Bend the knees up, with both soles resting just on the stool.
      const direction=v(.10*s,0,1)
      if(perched){
        hip.y+=rise
        foot.x+=.021*s*perched
        foot.z+=.002*perched
        foot.y+=.165*perched
        direction.lerp(v(.27*s,1,.12),perched)
      }
      const knee=joint(hip,foot,thigh,shin,direction)`)
}
