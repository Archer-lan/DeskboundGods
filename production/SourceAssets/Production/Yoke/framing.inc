// The yielding midpoint is a view target only. Use the *drawn* shaft
// direction, since the simulation changes heading before the U-turn ends.
function cartView(camera,state,id,pose,track,sight,dt){
  const c=state.cart,m=state.people[id].motion
  const active=id===c.driver && c.phase!=='foot' && Number.isFinite(pose?.shaft)
    && (m==='push'||m==='load'||m==='unload'||m==='shade'&&c.phase==='out')
  if(!active&&!track.rail)return
  const strength=active?1:0
  const blend=1-Math.exp(-dt*7.6)
  const before=track.rail??(camera.arrival?strength:0)
  const amount=before+(strength-before)*blend
  track.rail=Math.abs(amount-strength)<.0005?strength:amount
  // No direction reversal on an in-place handover or when the driver
  // turns towards a friend while leaving the handles.
  if(active)track.tool=pose.shaft
  const lead=.67*track.rail
  const x=Math.cos(track.tool)*lead,z=Math.sin(track.tool)*lead
  sight.x=sight.foot.x+x+(sight.x-sight.foot.x)*(1-track.rail)
  sight.z=sight.foot.z+z+(sight.z-sight.foot.z)*(1-track.rail)
  sight.foot.x+=x
  sight.foot.z+=z
  sight.y+=.014*track.rail
}
// Keep wheel magnification available on tall screens without cutting the
// axle or driver's cap off at the short end of the focal range.
function cartDistance(camera){
  const goal=camera.wanted,k=camera.follow&&camera.stride?.rail
  if(!k)return goal
  const margin=Ee.clamp(4.68/Math.max(.2,camera.camera.aspect)-3.8,0,11)
  return goal+k*margin*Math.exp(-Math.max(0,goal-3.8)/(margin+5))
}