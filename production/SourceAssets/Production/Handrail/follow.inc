// Focus is measured on the ground plane in (world x, -world z).
// Keep the natural delayed follow point separately. Feeding the corrected
// depth back into the filter would make the gain depend on the frame rate.
(camera,blend,dt)=>{
 const focus=camera.focus,t=camera.target,track=camera.stride
 if(!camera.follow||!track||!camera.sight||camera.zoom>=7){
    if(track)track.chase=null
    focus.x+=(t.x-focus.x)*blend
    focus.z+=(t.z-focus.z)*blend
    return
 }
 if(dt<=0)return
 const base=track.chase??={x:focus.x,z:focus.z}
 base.x+=(t.x-base.x)*blend
 base.z+=(t.z-base.z)*blend
 const a=ym(camera.yaw),x=Math.sin(a),z=-Math.cos(a)
 const foot=camera.sight.foot
 const strength=.94*(1-Ee.smoothstep(camera.zoom,3.95,7))
 const depth=((foot.x-base.x)*x+(foot.z-base.z)*z)*strength
 focus.x=base.x+x*depth
 focus.z=base.z+z*depth
}