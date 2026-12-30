// One room, one continuous circle. Keep sightseeing out of the simulation input log.
(camera,hand,tip,marks,hover,places)=>{
 const by=id=>document.getElementById(id), canvas=hand.el
 const subjects=places.map(([label,u,v,h,dist,yaw,pitch],i)=>({i,label,u,v,h,dist,yaw,pitch}))
 const specs=new Map(subjects.map(d=>[d.u,d]))
 const make=(tag,id,parent=document.body)=>{
   const el=document.createElement(tag);el.id=id;parent.appendChild(el);return el
 }
 const icon=(shape)=>'<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">'+shape+'</svg>'
 const button=(b,html,label,key)=>{
    b.type='button';b.innerHTML=html;b.setAttribute('aria-label',label)
    if(key)b.setAttribute('aria-keyshortcuts',key)
    b.title=label;return b
 }
 const start=button(make('button','shelfWalk'),icon('<path d="M3 5q4-2 9 1 5-3 9-1v14q-4-2-9 1-5-3-9-1ZM12 6v14M6 11h3m-1.5-1.5v3m7.5 1h3m-3-3h3"/>')+'逛书房','逛书房 · 看看桌外的二十件小物')
 const dock=make('div','shelfNav')
 start.hidden=dock.hidden=true
 dock.setAttribute('role','group');dock.setAttribute('aria-label','书房漫游')
 const prev=button(make('button','shelfPrev',dock),icon('<path d="m14 5-7 7 7 7"/>'),'上一件','ArrowLeft')
 const name=make('span','cabinetBack',dock)
 name.setAttribute('aria-live','polite');name.setAttribute('aria-atomic','true')
 const next=button(make('button','shelfNext',dock),icon('<path d="m10 5 7 7-7 7"/>'),'下一件','ArrowRight')
 const back=button(make('button','shelfReturn',dock),icon('<path d="m8 4-5 5 5 5M3 9h12a5 5 0 0 1 0 10h-5"/>')+'返回','回到刚才的机位 · C 或 Esc','C Escape')
 let focus=null,chosen=null,over=false
 const openFloor=()=>camera.atSurvey()&&!camera.roll&&!camera.follow&&!camera.returning&&!camera.flight?.()&&marks.hidden&&(focus||by('atlas').hidden)&&!hand.isPaused()&&hand.state().night.review<0&&!document.querySelector('dialog[open]')
 function clear(){
    canvas.removeAttribute('data-shelf')
    start.hidden=true;chosen=null;over=false
 }
 function end(){
    clear();dock.hidden=true;camera.cabinetMove=null;focus=null
    document.body.removeAttribute('data-shelf')
 }
 function frame(d){
   const a=d.yaw*Math.PI/180,depth=(camera.y-d.h)/Math.tan(d.pitch*Math.PI/180)
   return {focus:{x:d.u+depth*Math.sin(a),z:d.v-depth*Math.cos(a)},y:camera.y,zoom:d.dist/Math.min(camera.camera.aspect,1),yaw:d.yaw,pitch:d.pitch,fov:30}
 }
 function updateLabel(d){
   name.textContent=d.label
   name.dataset.folio=String(d.i+1).padStart(2,'0')+' / '+subjects.length
   name.setAttribute('aria-label',d.label+'，第 '+(d.i+1)+' 件，共 '+subjects.length+' 件')
   prev.title='上一件 · '+subjects[(d.i+subjects.length-1)%subjects.length].label
   next.title='下一件 · '+subjects[(d.i+1)%subjects.length].label
 }
 function travel(backward=false){
   const q=focus,from=camera.frame(),d=q.subject,to=backward?q.origin:frame(d)
   const rack=shift(),dest=backward?q.bias:offset(d,to.pitch)
   const angle=((to.yaw-from.yaw+540)%360)-180
   const span=Math.hypot(from.focus.x-to.focus.x,from.focus.z-to.focus.z)
   const sweep=q.changed||Math.abs(angle)>105
   const duration=(!q.changed ? .8 : Math.min(1.14,.68+span*.021))+Math.abs(angle)/(sweep?204:345)
   const lift=q.changed&& !backward?Math.min(24,span*.51+Math.abs(angle)*.046):0
   const tilt=(sweep?12:5)*Math.min(1,Math.abs(angle)/90+lift/20)
   let elapsed=0
   q.back=backward
   q.goal=to
   clear()
   tip.hidden=true
   hand.lastBlank.time=-1e3
   document.body.dataset.shelf='moving'
   q.delta=rack;camera.outside=null;camera.lensMoving=false;camera.home=false;camera.lensDetail=true
   camera.cabinetMove=dt=>{
     if(hand.isPaused())return true
     if(!openFloor()){end();return false}
     const t=camera.calm?1:Math.min(1,(elapsed+=dt)/duration)
     const a=t*t*t*(10+t*(6*t-15)),wave=Math.sin(Math.PI*a)
     const lerp=(x,y)=>x+(y-x)*a
     q.delta=lerp(rack,dest)
     const b=from,f=to
     camera.take(t===1?f:{
        focus:{x:lerp(b.focus.x,f.focus.x),z:lerp(b.focus.z,f.focus.z)},
        zoom:lerp(b.zoom,f.zoom)+lift*wave,
        yaw:(b.yaw+angle*a+540)%360-180,
        pitch:Math.min(80,lerp(b.pitch,f.pitch)+tilt*wave),y:b.y,fov:30
     })
     if(t===1){
       camera.cabinetMove=null
       if(backward){
          camera.lensDetail=q.detail
          const keyboard=dock.contains(document.activeElement)||q.key
          end()
          if(keyboard){start.hidden=false;start.focus({preventScroll:true})}
       }else{
          markCamera(d,f)
          document.body.dataset.shelf='view'
          updateLabel(d);dock.hidden=false
          if(q.key&&!dock.contains(document.activeElement))next.focus({preventScroll:true})
       }
     }
     return true
   }
 }
 function markCamera(d,f){
   camera.outside={...d,aspect:camera.camera.aspect,x:hand.mouse.x,y:hand.mouse.y,limit:f.zoom,zoom:f.zoom,target:camera.target,fx:f.focus.x,fz:f.focus.z}
 }
 // A changed viewport moves the endpoints, but never drops the player's place.
 // q.goal is the live target of the running interpolation, including its return.
 function reframe(){
   const q=focus,aspect=camera.camera.aspect
   if(!q||aspect===q.aspect)return
   q.aspect=aspect
   q.origin.zoom=Ee.clamp(q.fit*camera.surveyFit(q.origin.yaw,q.origin.pitch),40,280)
   if(q.back)return
   q.goal.zoom=frame(q.subject).zoom
   if(!camera.cabinetMove){
     camera.take(q.goal)
     markCamera(q.subject,q.goal)
   }
 }
 function open(d,key=false){
   if(!d||focus||!openFloor()||camera.zoom<40)return false
   focus={bias:shift(),origin:camera.frame(),fit:camera.zoom/camera.surveyFit(camera.yaw,camera.pitch),aspect:camera.camera.aspect,detail:!!camera.lensDetail,subject:d,back:false,changed:false,key}
   travel();return true
 }
 function leave(){if(focus&&!focus.back)travel(true)}
 function turn(dir){
   if(!focus||focus.back||!openFloor()||hand.active)return
   const d=subjects[(focus.subject.i+dir+subjects.length)%subjects.length]
   focus.subject=d;focus.changed=true
   travel()
 }
 function hit(x,y){
    if(focus||camera.zoom<40||!openFloor()||!by('edgeRibbon').hidden||!Sf(x,y))return null
    const pt=camera.ground(x,y)
    if(Math.abs(pt.x)<=19&&Math.abs(pt.z)<=13)return null
    return specs.get(roomDetail(camera,x,y,false,true,true)?.u)||null
 }
 function floor(i,yaw,pitch){
   const a=yaw*Math.PI/180,s=Math.sin(a),c=Math.cos(a)
   let min=i.u===-3.6?28+(s>0?30:20)*s*s:28
   if(i.h<-.5){
     const rise=camera.y-i.h
     const x=(s>0?38-i.u:38+i.u)/Math.max(.0001,Math.abs(s))
     const z=(c<0?33-i.v:33+i.v)/Math.max(.0001,Math.abs(c))
     min=Math.max(min,Math.atan(rise/Math.min(x,z))*180/Math.PI)
   }
   return Math.max(min,pitch)
 }
 // All survey cameras look at y=.48. The depth buffer uses distance along
 // the viewing axis, not the distance to this notional plane.
 const offset=(d,pitch)=>(camera.y-d.h)/Math.sin(pitch*Math.PI/180)
 function shift(){
   if(focus&&camera.cabinetMove)return focus.delta||0
   const o=camera.outside
   if(!camera.atSurvey()||!o||o.target!==camera.target||o.limit!==camera.wanted)return 0
   return offset(o,camera.pitch)*Ee.smoothstep(o.limit/camera.zoom,.36,1)
 }
 // Freeze at the exact in-flight state within the same page. Only store plain data for a reload.
 function suspend(){
   clear();tip.hidden=true
   if(focus){
     focus.showAfterPause=!dock.hidden||!!focus.showAfterPause
     dock.hidden=true
   }
 }
 function resume(){
   if(!focus)return
   if(!openFloor()){end();return}
   if(!camera.cabinetMove||focus.showAfterPause)dock.hidden=false
   focus.showAfterPause=false
 }
 function stash(){
    if(!focus||!camera.atSurvey()||camera.roll||camera.returning||camera.follow)return
    const {subject,origin,detail,back,fit,bias,changed}=focus
    return {v:1,item:subject.i,origin,detail,back,fit,bias,changed}
 }
 // Keep old saves compatible. A damaged optional bookmark cannot choose an arbitrary camera.
 // On page reload, settle on the chosen view rather than replaying the interrupted pan.
 function recall(data){
   if(data?.v!==1||!Number.isInteger(data.item)||!subjects[data.item]||!camera.atSurvey()||camera.roll||camera.returning||camera.follow)return
   const {origin:o,fit,bias,detail,back,changed}=data
   if(!o?.focus||![o.focus.x,o.focus.z,o.pitch,o.yaw,o.y,o.zoom,fit,bias].every(Number.isFinite))return
   if(![detail,back,changed].every(x=>typeof x==='boolean'))return
   if(o.fov!==30||Math.abs(o.y-.48)>.0001||Math.abs(o.focus.x)>38||Math.abs(o.focus.z)>33||Math.abs(o.yaw)>180||o.pitch<27||o.pitch>80||o.zoom<1||o.zoom>280||fit<=0||fit>4||Math.abs(bias)>40)return
   const aspect=camera.camera.aspect
   const origin={y:.48,fov:30,focus:{x:o.focus.x,z:o.focus.z},yaw:o.yaw,pitch:o.pitch,zoom:Ee.clamp(fit*camera.surveyFit(o.yaw,o.pitch),40,280)}
   if(back){camera.take(origin);camera.lensDetail=detail;return}
   const subject=subjects[data.item],goal=frame(subject)
   focus={bias,origin,detail,fit,changed,subject,aspect,back:false,goal,key:false,showAfterPause:true}
   camera.take(goal)
   camera.lensDetail=true
   markCamera(subject,goal)
   document.body.dataset.shelf='view'
   updateLabel(subject);dock.hidden=true
 }
 // A rapid repeat on a disappearing button must not become a pick on the table.
 // Only consume a primary press on the exposed canvas, never a second UI action or wheel.
 let recent=null
 window.addEventListener('click',ev=>{
    if(ev.button!==0||!ev.detail||!ev.target?.closest?.('#begin,#whole,#home,#atlas,#resume,#shelfReturn'))return
    recent={x:ev.clientX,y:ev.clientY,at:ev.timeStamp}
 },true)
 window.addEventListener('pointerdown',ev=>{
    const last=recent;recent=null
    if(!last||ev.button!==0||!ev.isPrimary||ev.target!==canvas)return
    const gap=ev.timeStamp-last.at
    if(gap>=0&&gap<=310&&Math.hypot(ev.clientX-last.x,ev.clientY-last.y)<=8){
       ev.preventDefault();ev.stopImmediatePropagation()
    }
 },true)
 camera.study={hit,floor,shift,reframe,suspend,resume,stash,recall,end,open:(d,x,y)=>d===hit(x,y)&&open(d)}
 start.onclick=ev=>{if(!hand.active)open(subjects[0],ev.detail===0)}
 prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);back.onclick=leave
 // Normal camera interactions always take over. Petting the cat stays possible.
 window.addEventListener('pointerdown',ev=>{
   if(!focus||hand.isPaused()||dock.contains(ev.target)||ev.target?.closest?.('#pause,dialog'))return
   if(ev.button===0&&ev.target===canvas){
      const x=ev.clientX,y=ev.clientY
      if(!camera.cabinetMove&&camera.kitten?.(x,y))return
      // A double tap on scenery must not drop the navigation bar or hit
      // a villager passing under the pointer in the middle of a move.
      if(camera.cabinetMove||!hand.hit(x,y).target&&!camera.visit?.hit(x,y)){
        ev.preventDefault();ev.stopImmediatePropagation();return
      }
   }
   end()
 },true)
 window.addEventListener('wheel',ev=>{if(focus&&ev.target===canvas)end()},{capture:true,passive:true})
 
 document.addEventListener('keydown',ev=>{
   if(hand.isPaused()||ev.ctrlKey||ev.metaKey||ev.altKey||ev.shiftKey||ev.isComposing||ev.target?.closest?.('input,select,textarea,[contenteditable=true]'))return
   const key=ev.code
   if(focus&&openFloor()&&!hand.active&&['KeyC','Escape','ArrowLeft','ArrowRight'].includes(key)){
     ev.preventDefault();ev.stopImmediatePropagation()
     if(!ev.repeat){
       if(key==='KeyC'||key==='Escape')leave()
       else turn(key==='ArrowRight'?1:-1)
     }
     return
   }
   if(focus&&!ev.repeat&&(key==='KeyV'||key==='Home'))end()
   if(key!=='KeyC'||ev.repeat||hand.active||!chosen||tip.hidden)return
   const {x,y}=hand.mouse
   if(hit(x,y)===chosen&&open(chosen)){ev.preventDefault();ev.stopImmediatePropagation()}
 },true)
 return ready=>{
   if(hand.isPaused())return
   if(focus&&!openFloor())end()
   const active=!focus&&ready&&marks.hidden
   hover(active)
   const show=!focus&&openFloor()&&!hand.active&&camera.zoom>=40&&!by('edgeWalk').hidden&&by('edgeRibbon').hidden
   if(start.hidden===show)start.hidden=!show
   chosen=null
   const {x,y}=hand.mouse
   const found=active&&Sf(x,y)&&hit(x,y)
   if(!!found!==over){canvas.toggleAttribute('data-shelf',!!found);over=!!found}
   if(!found||tip.hidden||!tip.textContent.startsWith(found.label))return
   chosen=found
   const isCat=found.label==='橘猫'&&camera.kitten?.(x,y)
   const msg=found.label+(isCat?' · 轻点摸摸':' · 轻点走近')+' · C 看正面'
   if(msg!==tip.textContent)tip.textContent=msg
   const m=Math.min(142,innerWidth/2)
   tip.style.left=Ee.clamp(x,m,innerWidth-m)+'px'
 }
}