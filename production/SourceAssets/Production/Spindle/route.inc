// Stay above the two local sets. Travel in a single arc. Keep both ends at rest.
// The arc envelope flattens when either end is already a wide shot.
function embroideryRide(f,u){
 const a=f.start,b=f.dest
 if(u<=0)return a
 if(u>=1)return b
 const t=u*u*(3-2*u),k=16*t*t*(1-t)*(1-t)
 const dx=b.focus.x-a.focus.x,dz=b.focus.z-a.focus.z
 const gap=Math.hypot(dx,dz),turn=qg(b.yaw-a.yaw)
 const reach=gap*.63+Math.abs(turn)*.036
 const gain=Math.min(reach,Math.max(0,29-(a.zoom+b.zoom)*.5))
 const mix=(x,y)=>x+(y-x)*t
 const zoom=mix(a.zoom,b.zoom)+k*gain
 const lift=Math.min(57,38+gap*.55)
 return wr(a.focus.x+dx*t,a.focus.z+dz*t,mix(a.y,b.y)+k*.36,zoom,qg(a.yaw+t*turn),
   mix(a.pitch,b.pitch)+k*Math.max(0,lift-(a.pitch+b.pitch)*.5),mix(a.fov,b.fov))
}
