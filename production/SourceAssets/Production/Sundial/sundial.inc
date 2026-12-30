// Wall clock only. Saved games, the fixed 20 Hz step, camera easing,
// the audio clock and input deadlines all keep their original units.
const workingHours=(()=>{
 let fast=false,button,scene,startedAt=0,was="",fraction=-1
 function work(n){
   const r=n.runtime,f=r.farm,w=n.water,k=n.night
   const b=r.town.builder||(k.granary.start===n.tick?"granary":k.station.start===n.tick?"station":null)
   if(n.eaten!==6||k.invited>=0||n.pending||w.rulerPending||n.gifts.length||r.giftInHand||n.hazard.joint&&!n.hazard.mural||r.closed||w.danger||n.prayer===7||n.prayer===8)return null
   // Transfer of light always waits for an explicit action.
   if(r.signal>=0&&!r.relay&&!r.cartIndependent&&!b)return null
   if(b){
     const a=k[b],p=a.progress,m=a.materials
     if(a.blocked||r.town.sites[b].stopped>0||a.done>=0)return null
     const label=p<360?(b==="station"?"试车过门":"试背粮袋"):p<600?"搬运木料":m<4?"木料 "+m+"/4":p<1700?"钉紧木板":"检查新门"
     return [label,p/1800]
   }
   const canDrive=n.bridge.foot&&n.bridge.stable&&!r.obstructed
   if(r.relay>0&&r.relay<600)return canDrive?["点亮第"+("一二三"[n.lamps.length]||"三")+"盏",r.relay/600]:null
   // The cart reads illumination before this tick's last lantern is placed.
   const justLit=r.relay===600&&r.unlit&&n.lamps.length===3&&n.log.some(e=>e.step===n.tick&&e.kind==="lamp")
   if(canDrive&&(!r.unlit||justLit)&&!r.cartIndependent){
     const phase=r.phase,c=n.cart,len=r.route.length||1,x=Math.min(1,Math.max(0,c.distance/len))
     const walking=r.mode==="foot",food=walking?r.foodOnBack:c.food,max=walking?1:6
     if(phase==="out")return [walking?"徒步过桥":"空车过桥",.36*x]
     if(phase==="load")return ["装粮 "+food+"/"+max,.36+.16*(food+r.work/(walking?60:30))/max]
     if(phase==="back")return [walking?"背粮回村":"满载回村",.52+.36*(1-x)]
     if(phase==="unload")return ["粮食入篮",.88+.12*(max-food+r.work/(walking?60:20))/max]
     if(r.relay===600||c.trip===0)return ["准备出发",0]
   }
   if(f.wait==="取水路断了"||f.wait==="瓶盖未放稳"||f.wait==="缺光")return null
   const crop=w.plots.find(q=>q.planted&&q.growth>=(q.first?1200:1500))
   if(crop)return [crop.harvest<160?"收割麦子":"麦粒脱壳",crop.harvest/300]
   const growing=w.plots.find(q=>q.planted&&q.water>=2*ke)
   if(growing){
     const end=growing.first?1200:1500
     return [growing.growth>=end-400?"麦穗渐熟":"麦苗长高",growing.growth/end]
   }
   if(f.active&&f.phase!=="idle"&&!f.wait&&(w.bowl||w.capLeft)){
     const stage={out:0,scoop:1,back:2,pour:3}[f.phase]
     if(stage!=null)return [["走去取水","舀一碗水","端水回田","浇灌小苗"][stage],((w.plots[f.field]?.water||0)/ke+stage/4)/2]
   }
   if(f.active&&f.phase==="idle"&&!f.wait&&w.capLeft>0&&w.plots.some(q=>q.planted&&q.water<2*ke))return ["准备取水",w.plots.some(q=>q.planted&&q.water>0)?.5:0]
   const sow=w.plots.find(q=>!q.planted&&q.sow>0)
   if(sow&&!f.wait)return ["播下新种",sow.sow/300]
   return null
 }
 function reset(){
   if(!fast)return
   fast=false
   button?.setAttribute("aria-pressed","false")
   if(button){button.title="村民忙碌时以三倍速度前进。需要你时自动恢复原速。";button.querySelector("b").textContent="快进"}
 }
 function clear(){reset();if(button)button.hidden=true}
 function mount(root){
   button=document.createElement("button");button.type="button";button.id="sundial";button.hidden=true
   button.innerHTML='<svg width="21" height="25" viewBox="0 0 24 28" aria-hidden="true"><path d="M5 3h14C19 12 14 11 14 14S19 16 19 25H5C5 17 10 16 10 14S5 11 5 3Z" fill="#fff8df" stroke="#efc684" stroke-width="1.5"/><path fill="#ca7031" d="M7 7h10q-1 3-5 5-4-2-5-5m0 16q5-8 10 0Z"/><path d="M4 3h16M4 25h16" stroke="#f6b855" stroke-width="3" stroke-linecap="round"/><path d="M12 13v5" stroke="#dc8938" stroke-width="1.4" stroke-dasharray="1 1"/></svg><span></span><b>快进</b><i aria-hidden="true"></i>'
   button.setAttribute("aria-pressed","false")
   button.setAttribute("aria-label","三倍快进，遇到需要操作的事会自动恢复原速")
   button.title="村民忙碌时以三倍速度前进。需要你时自动恢复原速。"
   root.appendChild(button)
   button.onclick=()=>{
     if(fast){reset();return}
     if(button.hidden||root.hidden||!scene||!work(scene))return
     fast=true;startedAt=performance.now();button.setAttribute("aria-pressed","true")
     button.title="恢复原速";button.querySelector("b").textContent="×3"
   }
   const outside=e=>{if(fast&&!button.contains(e.target))reset()}
   document.addEventListener("pointerdown",outside,true)
   document.addEventListener("wheel",reset,{capture:true,passive:true})
   document.addEventListener("keydown",e=>{
      if(e.target===button&&(e.code==="Enter"||e.code==="Space")){e.stopImmediatePropagation();if(e.repeat)e.preventDefault();return}
      if(fast)reset()
   },true)
   window.addEventListener("blur",reset);document.addEventListener("visibilitychange",reset)
 }
 function draw(n,hide){
   if(n!==scene){reset();scene=n}
   if(!button)return
   const row=hide?null:work(n)
   if(!row){clear();return}
   if(button.hidden)button.hidden=false
   if(row[0]!==was){button.querySelector("span").textContent=was=row[0]}
   const width=Math.max(0,Math.min(1000,Math.round(row[1]*1000)))
   if(fraction!==width){button.style.setProperty("--travel",width/1000);fraction=width}
 }
 function advance(dt,clock,step,n,now){
   if(!fast||scene!==n||!work(n)){reset();clock.advance(dt,step);return}
   // Bound catch-up at low frame rates. Check after each real step so
   // the bell, an obstruction, or the letter stops acceleration immediately.
   const extra=Math.min(Math.max(0,now-startedAt),Math.max(0,dt))
   const tick=()=>{if(fast){step();if(!work(n))reset()}}
   clock.advance(dt,step)
   if(!work(n)){reset();return}
   if(fast&&extra>0)clock.advance(extra,tick)
   if(fast&&extra>0)clock.advance(extra,tick)
 }
 return {mount,draw,advance,clear,reset}
})()
