// Re-enter through the high shot before calling the child. Zoom out first
// so the path over tall furniture is not a fast ground-level pan.
Object.assign((start,end,time)=>{
 const dist=Math.hypot(start.focus.x-end.focus.x,start.focus.z-end.focus.z)
 const span=Math.max(1.24+.72*cl(dist,4,29),.87+.0126*Math.abs(qg(start.yaw)))
 if(time>=span)return {done:true,frame:end}
 const u=time/span
 const slide=cl(u,.07,1),turn=cl(u,.025,.975)
 const top=Math.max(start.zoom,end.zoom,Math.min(83,dist*2.04))
 const high=cl(u,0,.57),down=cl(u,.53,1)
 const z= Math.exp(Math.log(start.zoom)+(Math.log(top)-Math.log(start.zoom))*high+(Math.log(end.zoom)-Math.log(top))*down)
 const apex=Math.max(start.pitch,54)
 const cam=Zg(start,end,slide)
 cam.yaw=qg(start.yaw+qg(end.yaw-start.yaw)*turn)
 cam.zoom=z
 cam.pitch=start.pitch+(apex-start.pitch)*high+(end.pitch-apex)*down
 return {done:false,frame:cam}
},{far:c=>Math.hypot(c.focus.x,c.focus.z)>11||Math.abs(c.yaw)>75||c.zoom>63})