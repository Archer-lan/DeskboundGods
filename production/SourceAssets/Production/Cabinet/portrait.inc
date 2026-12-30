// A non-modal shortcut on the eight cabinet mounts. It only drives an
// existing survey camera. Free wheel and drag keep their existing controls.
(camera,hand,tip,marks,hover,places)=>{
 const specs=new Map(places.map(([label,u,v,h,r,dist],i)=>[u,{
    label,u,v,h,dist,yaw:[0,0,0,-90,-90,90,90,180][i],pitch:[47,67,33,44,47,47,47,41][i]
 }]))
 const sign=document.createElement('div')
 sign.hidden=true
 sign.id='cabinetBack'
 sign.setAttribute('aria-live','polite')
 sign.style.cssText='pointer-events:none;position:fixed;bottom:6%;left:50%;transform:translateX(-50%);z-index:2;padding:7px 15px;border:1px solid #ddb16a;border-radius:30px;color:var(--paper);background:var(--jade);white-space:nowrap;font:600 14px/1.5 "Microsoft YaHei",sans-serif;box-shadow:0 3px 12px #2316093d'
 tip.parentNode.appendChild(sign)
 let focus=null,chosen=null
 const available=()=>camera.atSurvey()&&!camera.roll&&!camera.follow&&!camera.returning&&!camera.flight?.()&&marks.hidden&&!hand.active&&!document.querySelector('dialog[open]')&&(!!focus||document.getElementById('atlas').hidden)
 function end(){
  sign.hidden=true
  camera.cabinetMove=null
  chosen=focus=null
 }
 function frame(d){
   const a=d.yaw*Math.PI/180,depth=(camera.y-d.h)/Math.tan(d.pitch*Math.PI/180)
   return {focus:{x:d.u+depth*Math.sin(a),z:d.v-depth*Math.cos(a)},y:camera.y,zoom:d.dist/Math.min(camera.camera.aspect,1),yaw:d.yaw,pitch:d.pitch,fov:30}
 }
 function travel(){
   const q=focus
   q.from=camera.frame()
   q.to=q.back?q.origin:frame(q.subject)
   q.yaw=((q.to.yaw-q.from.yaw+540)%360)-180
   q.length=.78+Math.abs(q.yaw)/350
   q.elapsed=0
   sign.hidden=tip.hidden=true
   camera.outside=null
   camera.lensMoving=false
   camera.home=false
   camera.lensDetail=true
   camera.cabinetMove=dt=>{
     if(!available()){end();return false}
     const t=camera.calm?1:Math.min(1,(q.elapsed+=dt)/q.length)
     const a=t*t*t*(10+t*(6*t-15))
     const lerp=(x,y)=>x+(y-x)*a
     const b=q.from,f=q.to
     camera.take(t===1?f:{
        focus:{x:lerp(b.focus.x,f.focus.x),z:lerp(b.focus.z,f.focus.z)},
        zoom:lerp(b.zoom,f.zoom),
        yaw:(b.yaw+q.yaw*a+540)%360-180,
        pitch:lerp(b.pitch,f.pitch)+5*Math.sin(Math.PI*a)*Math.min(1,Math.abs(q.yaw)/90),
        y:b.y,fov:30
     })
     if(t===1){
       camera.cabinetMove=null
       if(q.back){camera.lensDetail=q.detail;end()}
       else{
        const d=q.subject
        camera.outside={...d,aspect:camera.camera.aspect,x:hand.mouse.x,y:hand.mouse.y,limit:f.zoom,zoom:f.zoom,target:camera.target,fx:f.focus.x,fz:f.focus.z}
        sign.textContent=d.label+'　·　C 回到原处'
        sign.hidden=false
       }
     }
     return true
   }
 }
 // Any deliberate change of camera wins, including during the first frame.
 for(const event of ['pointerdown','wheel','resize','blur'])window.addEventListener(event,()=>{if(focus)end()},{capture:true,passive:true})
 document.addEventListener('keydown',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.altKey||ev.isComposing)return
    if(ev.code!=='KeyC'){
      if(focus&&/^(Key[VQEMTR]|Arrow.*|Digit.*|Escape|Home|Space|Enter|End)$/.test(ev.code))end()
      return
    }
    if(ev.repeat||ev.shiftKey||ev.target?.closest?.('input,select,textarea,[contenteditable=true]')||!available())return
    if(focus){
      if(focus.back)return
      focus.back=true
    }else{
      if(!chosen||tip.hidden||!tip.textContent.includes('C 看正面'))return
      const {x,y}=hand.mouse
      if(roomDetail(camera,x,y,false,true,true)?.u!==chosen.u)return
      focus={origin:camera.frame(),detail:!!camera.lensDetail,subject:chosen,back:false}
      chosen=null
    }
    ev.preventDefault();ev.stopImmediatePropagation()
    travel()
 },true)
 return ready=>{
   if(focus&&!available())end()
   hover(ready&&!focus)
   chosen=null
   if(!ready||focus||tip.hidden||!tip.textContent.includes('滚轮推近'))return
   const {x,y}=hand.mouse
   const d=specs.get(roomDetail(camera,x,y,false,true,true)?.u)
   if(!d||!tip.textContent.startsWith(d.label))return
   chosen=d
   const next=d.label+' · 滚轮推近 · C 看正面'
   if(next!==tip.textContent)tip.textContent=next
   const m=Math.min(135,innerWidth/2)
   tip.style.left=Ee.clamp(x,m,innerWidth-m)+'px'
 }
}