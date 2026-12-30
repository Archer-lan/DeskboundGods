// Simulation coordinates are x right and z away from the player.
// All motion is advanced here, never in the renderer. The roles, destinations
// and partial errands survive a save, a camera cut and a frame skipped by the GPU.
import {along,LAND,PEOPLE,ROAD_ANGLE} from '../../../Game/Prayer/src/contract.ts'
import {act,walk,record} from '../../../Game/Prayer/src/sim/state.ts'
import {distance,heading} from '../../../Game/Prayer/src/sim/geometry.ts'
import {claimed,reserved} from '../../../Game/Prayer/src/sim/town.ts'
import {inDanger} from '../../../Game/Prayer/src/sim/emergency.ts'
import {collectible} from '../../../Game/Prayer/src/sim/board.ts'
const places={
  farmer:[[-6.65,-1,1.25],[-4.45,-1,1.85],[-7.53,-.46,1.68]],
  artisan:[[-1.84,1.08,-.03],[-1.67,.49,.99],[-2.31,2.45,-.8]],
  bun:[[.095,1.14,-.58],[.89,1.15,-2.12],[-.17,2.45,1.2]],
  braids:[[-5.5,-4.58,-2.38],[-6.69,-4.52,-.71],[-7.22,-3.45,2.45]],
  child:[[-3.53,-4.94,-1.08],[-1.76,-5.08,-2.12],[-3.99,-3.88,2.25]],
  driver:[[-.46,-4.58,.86],[.47,-4.68,2.15],[1.34,-4.1,1.63]]
}
const itinerary=[0,1,2,1,0,2,0,1]
const pace={farmer:.056,artisan:.063,bun:.051,braids:.061,driver:.05,child:.067}
const wait={farmer:68,artisan:79,bun:66,braids:60,driver:58,child:52}
const spot=(id,slot)=>{const [x,z,angle]=places[id][slot];return {x,z,angle}}
const altar={x:-1.2,z:-2.245}
export function awaken(s){
  s.life={mill:-9999,bell:-9999,storybook:-9999,target:0,amount:0,pump:0,light:false,
    hint:'',last:-9999,remark:'',helper:'',signal:-9999,seen:-1,asked:-9999,lastGift:-9999}
  const first={farmer:1,artisan:0,driver:0,bun:1,braids:0,child:1}
  for(const [i,id] of PEOPLE.entries()){
    const p=s.people[id],at=first[id]
    Object.assign(p,{job:'',doing:false,slot:at,rounds:0,until:-1})
    if(id==='child'||s.seed!=='normal')continue
    Object.assign(p,spot(id,at),{job:id,doing:true,motion:'idle',until:[0,26,53,85,37,13][i]})
  }
}
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
function face(p,target,step=.24){
  p.angle+=Math.max(-step,Math.min(step,turn(p.angle,target)))
  p.angle=Math.atan2(Math.sin(p.angle),Math.cos(p.angle))
}
// The child and the flower sorter skirt the raised dish and the relief basket.
const safe=(x,z)=>({x,z})
function waypoint(id,a,b){
  if(id==='child'){
    if(b.z<-4.5&&a.z>-3.9){
      if(a.z>-2.67&&a.x<-.45)return safe(-.33,-2.32)
      if(a.z>-3.51)return safe(-.33,-3.54)
      return safe(-1.35,-4.06)
    }
    if(b===altar&&a.z<-2.55){
      if(a.x<-.55&&a.z<-3.71)return safe(-.46,-3.83)
      if(a.z<-3.05)return safe(-.36,-2.84)
      return safe(-.36,-2.38)
    }
  }
  if(id==='braids'&&a.x>-3.42&&b.x<-4&&a.z>-3.6)return safe(-3.68,-2.75)
  if(id==='driver'&&b.x>1&&a.x<.36)return safe(.43,-4.83)
  if(id==='driver'&&b.x<0&&a.x>.43)return safe(.38,-4.85)
  if((id==='bun'||id==='artisan')&&a.z<-1.1&&b.z>0&&a.x>1.9)return safe(1.65,-.87)
  return b
}
function go(s,id,target){
  const p=s.people[id],dest=waypoint(id,p,target),yaw=p.angle
  const near=walk(s,id,dest,'walk',pace[id])&&dest===target
  const want=p.angle
  p.angle=yaw
  face(p,want,.29)
  return near
}
function work(s,id){
  const p=s.people[id],t=s.tick
  if(p.until>=0&&t>=p.until){
    p.rounds++
    const a=itinerary[(p.rounds+PEOPLE.indexOf(id))%itinerary.length]
    p.slot=a===p.slot?(a+1)%3:a
    p.until=-1
  }
  const q=spot(id,p.slot)
  const reached=go(s,id,q)
  if(reached){
    if(p.until<0)p.until=t+(p.slot===2?28:wait[id])+(p.rounds*13+PEOPLE.indexOf(id)*17)%27
    face(p,q.angle)
    act(s,id,p.slot===2?'inspect':'idle')
  }else p.until=-1
  p.job=id
  p.doing=reached&&p.slot!==2&&Math.abs(turn(p.angle,q.angle))<.25
}
function helper(s){
  if(!s.prayer||s.eaten<6||s.night.invited>=0)return ''
  if(s.prayer===3||s.prayer===4)return s.prayer===4?s.runtime.farm.carrier:'farmer'
  if(s.prayer===7)return 'artisan'
  return s.cart.driver
}
function sign(s,id){
  const p=s.people[id]
  const age=s.tick-s.life.signal
  if(id!==s.life.helper||age>=67||age<0)return false
  if(id===s.cart.driver){
    const angle=heading(p,s.bridge.foot?s.light:along(5))
    face(p,angle)
    act(s,id,s.runtime.unlit?'lamp':age<40?'wheel':'point')
  }else{
    face(p,heading(p,s.prayer===3?LAND.field:LAND.lamp))
    act(s,id,'point')
  }
  return true
}
export function live(s,petition){
 const r=s.runtime,t=s.tick,c=s.cart,n=s.night,d=s.life
 const hungry=s.eaten<6,meal=t-r.meal<64
 const pickup=r.giftInHand||s.gifts.some(q=>collectible(s,q))
 if(pickup)d.lastGift=t
 const danger=inDanger(s)
 if(d.seen!==s.prayer||t===s.replay+1){
   d.seen=s.prayer
   d.helper=helper(s)
   if(d.helper)d.signal=t
 }
 if(hungry&&s.prayer===1&&t===s.replay+1&&r.ritual.placed)d.asked=t
 // Scene actors never abandon a load, a rescue, a courier or a place at supper.
 for(const id of PEOPLE){
   const p=s.people[id]
   if(claimed(s,id)||reserved(s,id)||r.hand?.next===id||r.hand&&id===c.driver)continue
   if(id==='child'&&t<=100){petition(s);continue}
   if(n.invited>=0&&(!s.on||n.setup||n.served>=0&&r.town.seated))continue
   if(id==='braids'&&(pickup||t===r.meal))continue
   if(id===c.driver&&(s.pending||r.evac!=null||r.phase!=='idle'&&r.phase!=='passed'))continue
   if(danger||r.closed||r.emergency.transfer>=0){
     if(!['pull','recover','rest','climb','drift','cling','walk'].includes(p.motion))act(s,id,'inspect',heading(p,c))
     continue
   }
   if(meal){act(s,id,'eat',-Math.PI/2);continue}
   if(id==='child'&&hungry&&r.ritual.placed&&(t<211||t-d.asked<118||pickup)){
     if(go(s,id,altar)){
       if(t<211)petition(s)
       else act(s,id,'dish',-Math.PI/2)
     }
     continue
   }
   if(id==='artisan'||id==='bun'){
     if(r.signal>=0&&r.relay===0||r.phase==='back'&&c.distance<7.3&&r.signal<0){
       const target=id==='artisan'?along(.6,1.2):along(1.1,-1)
       if(walk(s,id,target))act(s,id,id==='artisan'&&r.signal>=0?'lit':'inspect',heading(p,r.signal>=0?s.light:c))
       continue
     }
     if(id==='bun'&&(r.relay>0&&r.relay<600||r.relay===600&&r.town.bunReturn!==0)){
       if(r.relay===600)act(s,id,'inspect',heading(p,c))
       continue
     }
     if(id==='artisan'&&(s.pending||r.relay>0&&r.relay<161))continue
   }
   if(r.emergency.salute===id&&r.emergency.saluteUntil>t&&n.invited<0&&!(id==='artisan'&&r.relay>0&&r.relay<600))continue
   if(sign(s,id))continue
   work(s,id)
 }
}

// A millstroke moves one existing bowl at most. The soil accepts exactly the
// remaining capacity. A lifted cup or another supply can interrupt the pump.
export function morning(s,soil){
 const d=s.life,w=s.water
 if(d.light&&(!s.on||s.tick-d.bell>240)){d.light=false;s.runtime.illuminated=null}
 if(!d.pump)return
 const p=w.plots[d.target]
 if(w.held==='cup'||!w.cupLeft||p.water>=64000){d.pump=0;return}
 if(s.tick-d.mill<14)return
 const n=Math.min(1000,w.cupLeft,d.pump,64000-p.water)
 w.cupLeft-=n;d.pump-=n;d.amount+=n
 soil(s,d.target,n)
}
export function touch(s,item){
 const t=s.tick,d=s.life,r=s.runtime,w=s.water
 if(s.night.review>=0||t-d.last<8)return
 d.last=t
 if(item==='mill'){
   if(d.pump){d.remark='水正顺着风车流进麦田。';return}
   const i=w.plots.findIndex(p=>p.water<64000&&(p.planted||p.sow>0))
   d.target=i>=0?i:w.plots.findIndex(p=>p.water<64000)
   d.amount=0;d.mill=t
   if(d.target<0)d.remark='两畦都喝饱了。'
   else if(w.held==='cup'||!w.cupLeft)d.remark='杯里还没攒够露水。'
   else{
     d.pump=Math.min(w.cupLeft,32000,64000-w.plots[d.target].water)
     d.remark='风车转起来了，杯里的水流向麦田。'
   }
 }else if(item==='storybook'){
   d.storybook=t
   d.hint=s.night.invited>=0?(s.night.served>=0?'seat':'switch'):s.eaten<6?'cookie':
     r.farm.active&&r.farm.wait==='缺水'?'cup':r.farm.wait==='缺光'?'field':!s.bridge.foot?'pencil':r.unlit?'lamp':'child'
   d.remark='跟着纸蝴蝶，看看它落在哪里。'
 }else if(item==='bell'){
   if(t-d.bell<520&&d.bell>=0){
     d.remark=d.light?'萤火虫还在为小车引路。':'铃铛歇一歇，再等 '+Math.ceil((520-t+d.bell)/20)+' 秒。'
     return
   }
   if(!s.on){d.remark='等桌灯亮起，再叫醒萤火虫吧。';return}
   d.bell=t
   d.light=true
   for(const dist of [3,9,15])w.priorSuns.push({at:along(dist),until:t+240})
   r.illuminated=null
   d.remark=s.bridge.foot?'听见铃声，萤火虫点亮了粮路。':'萤火虫照亮了两岸，河上还缺一座桥。'
 }
 record(s,'wonder',d.remark,{item})
}

const jobs={farmer:['照料麦苗','查看田垄'],artisan:['打磨木料','挑选木料'],bun:['擦拭提灯','检查灯芯'],braids:['扎花束','采花'],driver:['检修车轮','查看粮路'],child:['玩纸风车','追蝴蝶']}
export const tradeName=p=>jobs[p.id][p.doing?0:1]
