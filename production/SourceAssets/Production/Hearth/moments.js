// One optional look at a time. Descriptions use visible work, never an
// objective, an answer, or an inferred future delivery. No writes to State.
const point=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t})
function moment(lens,title,heading,body,id,show=true){
  return {lens,title,heading,body,id,show}
}
function buildSite(s){
  const site=s.runtime.town.builder
  if(!site||s.night[site].done>=0)return null
  const b=s.night[site],station=site==='station'
  const what=station?'驿站':'粮仓',subject=station?'车把':'粮袋'
  const ready=b.progress>=360
  if(b.blocked)return moment('gate','走近门口',what+'门口',subject+'卡在门边了。大胡子指了指门前那块地方。',site+'-stop',false)
  if(!ready)return moment('gate','去看新门',what+'的门框',station?'木桩围出一扇门。空车能从这里转身吗？':'宽檐帽带着一袋粮，想试试新门有多宽。',site+'-trial',b.progress>12&&b.progress<205)
  const raised=b.materials>=4
  return moment('gate','去看'+what,raised?'最后一捆木料':what+'的工地',
    raised?'四捆木料都送到了。大胡子还在忙着收尾。':b.materials?'木料一捆捆送到了门前。':'门前能走通了。村民出发去取木料。',
    site+'-work',b.progress>=1335&&b.progress<1540)
}
function crop(s){
  const r=s.runtime,f=r.farm
  if(!f.active)return null
  const water=f.phase!=='idle'&&f.carrier&&s.people[f.carrier]
  if(water&&!f.learned&&!f.wait&&['bowl','scoop','water','pour'].includes(water.motion))
    return moment('water','跟着水碗走','田边的水碗',s.water.bowl?'碗里晃着水。小小的脚步又朝田边去了。':'有人带着一只空碗走向水边。','scoop'+f.trip,!!s.water.bowl)
  for(let i=0;i<2;i++){
    const p=s.water.plots[i]
    if(!p.growth)continue
    const left=(p.first?1200:1500)-p.growth
    if(p.harvest>0)return moment('crop','看收成','田里的收成','有人弯下腰，正在把成熟的麦子收起来。','reap'+i,false)
    if(left<=400)return moment('crop','去看麦穗','长出麦穗了','麦秆上冒出了穗子。旁边还留着一畦田。','ear'+i,!f.harvested&&left>200)
    return moment('crop','走到田边','刚冒头的新绿','低下去的苗又抬起头了。','grow'+i,false)
  }
  return null
}
import {passing} from './inheritance.inc'
function travel(s){
  const c=s.cart,r=s.runtime
  if(r.relay>0&&r.relay<600&&s.bridge.foot){
    return moment('lanterns','看看村灯','沿途的灯',s.lamps.length?'桥边亮起了小灯。还有人提着灯往前走。':'有人提着一盏灯，沿着车辙往前走。','relay',r.relay>=161&&r.relay<380)
  }
  if(!s.bridge.foot||r.closed||s.pending)return null
  if(r.signal>=0&&!r.relay&&!r.unlit&&s.people.artisan.motion==='lit'){
    const t=s.tick-r.signal
    return moment('kindle','看大胡子举灯','一大一小两盏灯','大胡子仰着头，把自己的小灯也举了起来。','kindle',t>=0&&t<416)
  }
  const foot=r.mode==='foot'
  if(r.unlit&&!r.obstructed&&s.prayer===1&&s.runtime.ritual.placed){
    const wait=s.log.findLast(e=>e.kind==='wait'&&e.darkAt!=null)
    const age=wait?s.tick-wait.step:r.blocked
    return moment('shadow','看看桥头','桥边的暗处','桥搭好了。车夫手里那盏灯还没亮。','dark'+(wait?.step??c.trip),age>=80&&age<320)
  }
  if(r.unlit||r.obstructed||!c.trip)return null
  const along=r.route
  if(r.phase==='out'||r.phase==='back'){
    const back=r.phase==='back'
    const cargo=foot?r.foodOnBack:c.food
    if(back&&!cargo)return null
    const what=foot?'背粮人':'小车'
    return moment('crossing',back?(foot?'到桥头接粮':'迎接粮车'):(foot?'看他过桥':'看小车过桥'),
       back?'回村的路':'去往对岸',back?(foot?'粮食正背在肩上，还要走完回村的路。':'车上装了粮，正沿着原路回村。'):what+'正沿着车辙往对岸去。',
       (back?'in':'out')+c.trip,c.trip===1&&(back?
          c.distance<=along.exit+2.1&&c.distance>along.entry+.55:
          c.distance>=along.entry-1.15&&c.distance<along.exit-1.7))
  }
  if(r.phase==='load')return moment('carrier','看看盒口','对岸的饼干盒','到了铁盒边，正忙着装粮。','cargo',false)
  if(r.phase==='unload')return moment('carrier','走到村口','回到村口','粮食要一份一份地卸下来。','unload',false)
  return null
}
// Compute at most once per simulation step, including in the pause menu.
export function observeWork(){
 let prior=null,at=-1,count=-1,cached
 return function(s){
   if(prior===s&&s.tick===at&&count===s.log.length)return cached
   prior=s;at=s.tick;count=s.log.length
   const r=s.runtime
   cached=null
   if(s.night.invited>=0||s.pending||s.water.rulerPending||s.gifts.length||r.giftInHand||s.prayer>1||
     s.hazard.victims.some(v=>v.stage==='water'||v.stage==='climb'))return null
   const works=[passing(s,moment),buildSite(s),travel(s),crop(s)]
   cached=works.find(w=>w?.show)||works.find(Boolean)||null
   return cached
 }
}
// A long side-on lens keeps the rims of the pencil in frame. Use actual
// endpoints and building poses, so a moved object never leaves a stale cut.
export function workFrame(s,kind,aspect,shot){
  const compose=(p,h,z,yaw,pitch,min=1.63)=>shot(p.x,p.z,h,z*Math.max(1,min/aspect),yaw,pitch)
  const r=s.runtime
  if(kind==='crossing'||kind==='lanterns'){
     if(!s.bridge.foot)return
     const {a,b}=r.route,span=Math.hypot(a.x-b.x,a.z-b.z)
     const yaw=Math.atan2(b.z-a.z,b.x-a.x)*180/Math.PI
     if(kind==='lanterns')return compose(point(a,b,.69),.62,Math.max(14.5,span*1.72),yaw-12,29,1.7)
     return compose(point(a,b,.5),.53,Math.max(11.2,span*1.38),yaw-9,22,1.74)
  }
  if(kind==='kindle'){
    const hand=s.people.artisan
    // The real cord is clickable above the roofs. Keep a fallback if the
    // artisan is across the river helping on another job.
    if(Math.hypot(hand.x+.34,hand.z+2.7)>.9)return compose(point(hand,r.route.a,.16),.81,6.08,13,20)
    return shot(.52,-2.92,1.25,5.16*Math.max(1,1.66/aspect),-31.5,2.48,37)
  }
  if(kind==='dock')return compose({x:12.45,z:6.67},.72,8.72,-29,24)
  if(kind==='sunmark')return compose({x:-.42,z:-3},.42,4.4,33,24)
  if(kind==='timber' && r.town.builder){
    const b=s.night[r.town.builder]
    return compose(point({x:-.8,z:1.6},b.pose,.44),.66,11.86,r.town.builder==='station'?30:-33,36)
  }
  if(kind==='shadow'){
    const d=s.people[s.cart.driver],start=r.route.a
    return compose(point(d,start,.435),.65,Math.max(7.42,Math.hypot(d.x-start.x,d.z-start.z)*1.79),37,31,1.72)
  }
  if(kind==='crop')return compose({x:-5.27,z:.16},.48,6.65,-8,24)
  if(kind==='gate'&&r.town.builder){
     const site=r.town.builder,b=s.night[site],front=site==='station'
     const p=point(b.pose,front?{x:0,z:-4}:{x:-3.1,z:-2.55},.3)
     return compose(p,front?.61:.73,front?10.92:8.42,front?-136:34,33)
  }
  if(kind==='wish'&&[5,6].includes(s.prayer)&&!r.closed&&!s.hazard.joint){
    const p=s.people[s.cart.driver],a={x:-1.2,z:-3.05}
    if(Math.hypot(p.x-a.x,p.z-a.z)<3.8)
      return compose({x:.59,z:-3.46},.64,7.54,37,32,1.71)
  }
}
