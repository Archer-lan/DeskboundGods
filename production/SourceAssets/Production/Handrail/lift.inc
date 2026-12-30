// Exact critically damped response for a fixed target over one draw.
// Keep velocity on release, even when a press is cut short.
(camera,goal,dt)=>{
 if(camera.calm){
   camera.handRate=0
   if(camera.nearHands){camera.nearHands=0;camera.sync()}
   return
 }
 if(dt<=0)return
 const rate=camera.handRate||0,offset=camera.nearHands-goal
 if(!offset&&!rate)return
 const omega=18,f=Math.exp(-omega*dt),push=rate+omega*offset
 const next=(offset+dt*push)*f
 camera.handRate=(rate-dt*omega*push)*f
 camera.nearHands=goal+next
 if(Math.abs(next)<.00016&&Math.abs(camera.handRate)<.004){
   camera.handRate=0
   camera.nearHands=goal
 }
 camera.sync()
}