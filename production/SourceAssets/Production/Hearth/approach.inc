// Move the carrier into arm's reach only when the dry shoulder changes.
// In that case the cart still travels along its original centreline.
// No changes to the simulation, reservations, tool colliders or post anchors.
function shoulderPose(state,pose,time,anchor) {
  const t=state.runtime.relay,person=state.people.bun
  if(t<88||t>433||!state.bridge.foot||!['place','lit'].includes(person.motion))return
  const index=t<=183?0:1
  if(index===1&&t<267)return
  const marker=state.lamps[index]||anchor(state,index?10.8:3.6)
  const {from,to}=state.bridge
  const dx=to.x-from.x,dz=to.z-from.z
  if(dx*(marker.z-from.z)-dz*(marker.x-from.x)<=0)return
  const curve=(start,end)=>{
    const u=Math.max(0,Math.min(1,(time-start)/(end-start)))
    return u*u*(3-2*u)
  }
  const bearing=Math.atan2(dz,dx)
  const yaw=bearing+(index?1.90:Math.PI/2)
  const x=marker.x-.446*Math.cos(yaw),z=marker.z-.446*Math.sin(yaw)
  const rise=index?curve(267,281):curve(90,143)
  const fall=index?curve(400,429):curve(160,184)
  const w=rise*(1-fall)
  const current=pose.angle
  // Start and leave via the centre of the path. The off-centre simulation
  // waypoint is on the other shoulder and must not pull the feet backwards.
  const inStep=index?curve(267,271)*(1-curve(276,281)):0
  const outStep=index?curve(400,410)*(1-curve(418,429)):curve(160,165)*(1-curve(170,184))
  const edge=1.3*Math.max(inStep,outStep)
  const ax=pose.x-edge*Math.sin(bearing),az=pose.z+edge*Math.cos(bearing)
  const p={motion:person.motion,x:ax+(x-ax)*w,z:az+(z-az)*w,angle:current+Math.atan2(Math.sin(yaw-current),Math.cos(yaw-current))*w}
  return p
}
