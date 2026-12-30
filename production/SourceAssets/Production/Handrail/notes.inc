// Both overlays share the position of the visible actor. Sample after staging
// and the final camera sync. A walking actor may be between simulation ticks.
(input,cam)=>{
 const press=input.active,ring=input.progress
 if(!press||(ring.hidden&&!press.words))return
 const body=cam.subject?.(press.target)
 if(!body)return
 const height=body.h+.63,anchor=cam.project(body,height)
 if(!ring.hidden){
   const {position:p,fov}=cam.camera
   const range=Math.hypot(p.x-body.x,p.y-height,p.z+body.z)
   const scale=innerHeight/(2*range*Math.tan(fov*Math.PI/360))
   const size=Math.max(44,Math.min(180,innerHeight*.255,scale*.60))
   ring.style.left=anchor.x+'px'
   ring.style.top=anchor.y+'px'
   ring.style.width=ring.style.height=size+'px'
   warmPress(ring,press.fill,size)
 }
 if(press.words){
   const tag=document.getElementById('greeting')
   if(tag.hidden)return
   const half=tag.offsetWidth*.5,h=tag.offsetHeight
   const above=cam.project(body,body.h+1.25).y-h-14
   const top=above<57?cam.project(body,body.h).y+11:above
   tag.style.left=So(anchor.x,half+10,innerWidth-half-10)+'px'
   tag.style.top=So(top,8,innerHeight-h-9)+'px'
 }
}
