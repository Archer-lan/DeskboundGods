// A small off-axis window shares the main camera's world transform and shadows.
// Clip in camera space, leaving the scene, physics, picking and caster list intact.
const reveal=new Si(1,1,{depthBuffer:true,stencilBuffer:false,samples:0})
const subCam=new ri(),point=new O(),test=new O()
s.reveal={value:reveal.texture}
s.windowAt={value:new Kt(0,0,0,0)}
s.windowSize={value:new ue(1,1)}
let foreground
const suppressed=[]
function windowPass(renderer,scene,cam,v,width,height){
 const f=n.sight?.foot,lens=s.windowAt.value
 lens.w=0
 if(!v.follow||!f||v.review||v.zoom>=12)return
 point.set(f.x,f.h+(v.follow==='child'?.444:.543),-f.z).applyMatrix4(cam.matrixWorldInverse)
 const depth=-point.z
 if(depth<1.4||Math.abs(depth-v.zoom)>1.1)return
 const px=height*.5*cam.projectionMatrix.elements[5]/depth
 const u=width*.5+point.x*px,vv=height*.5+point.y*px
 const weight=(1-Ee.smoothstep(v.zoom,9,12))*(1-Ee.smoothstep(Math.hypot(point.x,point.y),.85,1.5))
 if(weight<.001)return
 const span=Math.max(4,Math.ceil(px*2.61)),p=Math.min(768,Math.ceil(height*.72))
 if(reveal.width!==p)reveal.setSize(p,p)
 lens.set(u/width,vv/height,depth,weight)
 s.windowSize.value.set(width/span,height/span)
 subCam.copy(cam,false)
 subCam.near=depth-.58
 subCam.setViewOffset(width,height,u-span*.5,height-vv-span*.5,span,span)
 const shadow=renderer.shadowMap,auto=shadow.autoUpdate
 try{
   if(!foreground){
     foreground=[]
     scene.traverse(m=>{if(m.userData.stock||m.name==="Desk · Red cotton")foreground.push(m)})
   }
   // Do not cut through individual boards when the stack straddles the clip plane.
   for(const m of foreground){
     if(m.visible&&test.copy(m.position).applyMatrix4(cam.matrixWorldInverse).z>-depth){
       suppressed.push(m)
       m.visible=false
     }
   }
   shadow.autoUpdate=false
   renderer.setRenderTarget(reveal)
   renderer.render(scene,subCam)
 }finally{
   shadow.autoUpdate=auto
   for(const m of suppressed)m.visible=true
   suppressed.length=0
 }
}
