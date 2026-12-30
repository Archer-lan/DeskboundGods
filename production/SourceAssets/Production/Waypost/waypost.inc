// A small route card follows real work. Leave the weather, camera, animation
// easing, audio, store and the fixed-step simulation entirely to the village.
const waypost=(()=>{
 let card,pace,milestones,seconds,active=false,remaining=0,mode='',last='',shown=''
 const declined=new WeakSet()
 const paths={
  light:'<path d="M7 7v-1a5 5 0 0 1 10 0v1M4 8h16l-2-2H6zM6 9h12l-1 10H7zM6 21h12M12 21v2"/><path class="glow" d="M12 11q-6 7 0 7t0-7Z"/>',
  cart:'<path d="M2 6h3l3 10h11l3-8H6m4 3h9M9 3q2-3 4 1 3-3 5 0l2 3M11 8l1 7m5-7-1 7"/><circle cx="10" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',
  house:'<path d="M4 11v10h16V11M2 11 12 3l10 8M9 21v-7h6v7M12 3V1l6 1-5 2"/><path class="glow" d="M11 8h2v2h-2Z"/>',
  moon:'<path d="M15 2a6 6 0 1 0 6 7q-8 1-6-7Z"/><path d="M3 11h6m-6 0v10h17v-7M3 11l9 6 6-4M5 19l3-3"/>',
  drop:'<path d="M12 2S6 9 6 13a6 6 0 0 0 12 0c0-4-6-11-6-11ZM9 13q0 3 3 3M3 19q2 4 9 4t9-4"/>',
  wheat:'<path d="M12 22V8m0 6q-6 0-6-6 6 1 6 6Zm0 6q6 0 6-6-6 1-6 6Zm0-6q6 0 6-6-6 1-6 6Zm0 6q-6 0-6-6 6 1 6 6ZM12 9q-4-4 0-8 4 4 0 8Z"/>'
 }
 const road=['点灯','运粮','建驿站','月亮信'],farm=['浇地','收麦','盖粮仓','月亮信']
 function mount(root){
   card=document.createElement('aside');card.id='waypost';card.hidden=true
   card.setAttribute('aria-label','村里的进度')
   card.innerHTML='<ol></ol><button id="paceChoice" type="button"><span></span><strong>原速看</strong></button>'
   pace=card.querySelector('button');seconds=pace.firstElementChild
   milestones=card.querySelector('ol')
   root.appendChild(card)
   pace.onclick=()=>{
     const back=document.activeElement===pace
     cancel()
     if(fast)reset()
     if(back)button.focus({preventScroll:true})
   }
   pace.onkeydown=e=>{if(e.code==='Enter'||e.code==='Space'){e.stopImmediatePropagation();if(e.repeat)e.preventDefault()}}
 }
 function cancel(){
   if(scene&&(remaining>0||active))declined.add(scene)
   active=false;remaining=0
   if(pace&&!pace.hidden)pace.hidden=true
 }
 function hide(){
   if(!card||card.hidden)return
   cancel()
   card.hidden=true
 }
 function skip(n){if(n)declined.add(n);cancel()}
 // In the step where a shipment is counted, the site opens immediately.
 // The builder is assigned on the following step.
 function site(n){
   const k=n.night
   return n.runtime.town.builder||(k.granary.start===n.tick?'granary':k.station.start===n.tick?'station':null)
 }
 function route(n){
   const r=n.runtime
   if(n.night.invited>=0||!n.on)return ''
   if(site(n))return site(n)==='station'?'road':'field'
   if(r.relay>0&&!r.cartIndependent&&n.bridge.cart&&n.bridge.stable&&!r.obstructed)return 'road'
   if(villageCrop(n)||r.farm.active&&!r.farm.wait&&n.water.plots.some((q,i)=>q.planted&&!q.assisted&&r.farm.supplied[i]+(n.water.bowl||0)+(n.water.capLeft||0)>=2*ke))return 'field'
   return ''
 }
 function safe(n,kind){
   const r=n.runtime,k=n.night
   if(!kind||k.invited>=0||!n.on||n.eaten!==6||n.pending||n.gifts.length||r.giftInHand||n.water.danger||r.closed)return false
   const job=site(n)
   if(job)return !k[job].blocked&&!(r.town.sites[job].stopped>0)
   if(kind==='road')return r.relay>0&&n.bridge.stable&&n.bridge.cart&&!r.obstructed&&(r.relay<600||!r.unlit||n.lamps.length===3&&n.log.some(e=>e.step===n.tick&&e.kind==="lamp"))
   return !!villageCrop(n)
 }
 function present(n){
   const kind=route(n)
   if(!kind){if(active)reset();hide();return}
   if(mode&&mode!==kind){if(active)reset();hide()}
   const r=n.runtime,byCart=kind==='road',list=byCart?road:farm
   const stage=site(n)?2:byCart?Number(r.relay>=600):Number(n.water.plots.some(q=>q.planted&&q.water>=2*ke))
   const word=stage!==1?list[stage]:byCart?(n.cart.borrowed?'试运粮':'自己运粮'):villageCrop(n)?.harvest>0?'收麦':'等麦熟'
   if(kind!==mode){
      mode=kind
      const seals=byCart?['light','cart','house','moon']:['drop','wheat','house','moon']
      milestones.innerHTML=list.map((s,i)=>'<li><i><svg aria-hidden="true" viewBox="0 0 24 24">'+paths[seals[i]]+'</svg></i><span>'+s+'</span></li>').join('')
      last=''
   }
   if(last!==word){
      last=word
      for(let i=0;i<4;i++){
         const el=milestones.children[i]
         el.className=i<stage?'done':i===stage?'here':''
         if(i===stage)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')
         el.lastElementChild.textContent=i===stage?word:list[i]
      }
      card.dataset.path=kind;card.dataset.stage=stage
   }
   if(card.hidden)card.hidden=false
   if(fast||remaining||declined.has(n)||site(n))return
   if(!safe(n,kind)||document.hidden||!document.hasFocus()||document.body.classList.contains('still'))return
   if(document.getElementById('note').open||document.activeElement===button)return
   remaining=8000;shown='';showTime()
 }
 function showTime(){
   const txt=active?'快进中 ×3':Math.max(1,Math.ceil(remaining/1000))+' 秒后快进'
   if(txt!==shown){
     seconds.textContent=shown=txt
     pace.setAttribute('aria-label',txt+(active?'，恢复原速':'，保持原速'))
     pace.hidden=false
   }
 }
 function clock(dt,n,now){
   if(!(remaining||active))return
   if(n!==scene||!safe(n,mode)||!work(n)||document.hidden||!document.hasFocus()||document.body.classList.contains('still')||dt>500){
     if(active)reset()
     cancel();return
   }
   if(active)return
   remaining-=Math.min(120,Math.max(0,dt))
   if(remaining<=0){
     remaining=0;active=true;speed(now)
   }
   showTime()
 }
 function inside(e){return !!pace&&pace.contains(e.target)}
 return {mount,hide,cancel,skip,clock,present,inside}
})()
function speed(now){
 fast=true;startedAt=now;button.setAttribute("aria-pressed","true")
 button.setAttribute("aria-label","三倍快进中，恢复原速")
 button.title="恢复原速";button.querySelector("b").textContent="×3"
}
