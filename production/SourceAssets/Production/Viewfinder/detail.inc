// Select the closest visible room detail under the wheel, never through the desk.
// The wheel keeps its subject across a burst. At full magnification the user
// can turn around its axis. A middle-drag or a change of subject releases it.
(camera,x,y,tabletop,forward)=>{
 let d=camera.outside
 camera.outside=null
 if(d&&d.target===camera.target&&d.zoom===camera.wanted&&d.pitch===camera.pitch&&d.yaw===camera.yaw&&d.aspect===camera.camera.aspect&&Math.hypot(d.x-x,d.y-y)<=10)return d
 if(tabletop||!forward)return null
 let best=1,found
 for(const [u,v,h,r,dist] of [
    [-25.38,-2.09,-9.62,4.77,19],[-3,-17.75,-2.1,4.1,22],[10.6,-19.6,-6,4.95,18],
    [-4,18,-11.6,4.1,19],[31,24,-3.54,4.92,24],[-31,23,-3.6,4.5,24],
    [-23.78,-19,-7.87,4.8,21],[24.9,-5.5,-6.4,5.6,21],[25,-20,-5,5.8,23]
 ]){
   const point=camera.ground(x,y,h)
   const score=Math.hypot(point.x-u,point.z-v)/r
   if(score<best){found=[u,v,h,dist];best=score}
 }
 if(!found)return null
 const [u,v,h,dist]=found
 const pitch=camera.pitch,yaw=camera.yaw,aspect=camera.camera.aspect
 const reach=(camera.y-h)/Math.tan(pitch*Math.PI/180),az=yaw*Math.PI/180
 const limit=Math.min(camera.wanted,dist/Math.min(1,aspect))
 // Align the optical axis through the model's centre without changing the
 // survey pivot height used by map entry, world picking and camera history.
 return {x,y,yaw,pitch,aspect,limit,u,v,h,fx:Ee.clamp(u+reach*Math.sin(az),-38,38),fz:Ee.clamp(v-reach*Math.cos(az),-33,33)}
}