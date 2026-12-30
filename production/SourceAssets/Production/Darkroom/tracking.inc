// Direct the lens from the same job that drives the hourglass.
// The world still runs at 20 Hz. Every aim is evaluated from this frame's
// animated actors and actual plot, lamp and construction state.
const sunWalk=(()=>{
 let lens,screen,roll,paused,ready=false,root,go,panel,glass,slots
 let printing=null,live=null,walk=null,lastTouch=null,tag,choose=-1,last='',dialSize='',first=true,timer=0
 const $=id=>document.getElementById(id)
 const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
 const eased=t=>t*t*t*(10+t*(6*t-15))
 const has=()=>!!walk
 const at=()=>!go.hidden&&!root.hidden&&!glass.hidden&&!paused()&&live&&workingHours.work(live)
 function updateFilm(){
   const images=roll.items()
   for(const [i,b] of slots.entries()){
     const p=images[i]
     b.setAttribute('aria-pressed',String(i===choose))
     b.disabled=!p
     b.setAttribute('aria-label',p?'重新拍第 '+(i+1)+' 张，'+p.title:'第 '+(i+1)+' 格')
     b.querySelector('img').hidden=!p
     if(p){if(b.querySelector('img').getAttribute('src')!==p.jpeg)b.querySelector('img').src=p.jpeg}
     else b.querySelector('img').removeAttribute('src')
   }
   $('sunRoll').disabled=!images.length
   $('sunRoll').textContent=images.length?'看相簿':'相簿'
   $('sunShutter').setAttribute('aria-label',choose<0?'选一格再重拍':choose<images.length?'重拍第 '+(choose+1)+' 格':'拍下此刻')
   $('sunShutter').title=$('sunShutter').getAttribute('aria-label')+'（空格）'
   $('sunHint').textContent=choose<0?'三格已满，点照片可重拍':choose<images.length?'将重拍第 '+(choose+1)+' 张':'拖动取景　滚轮推近　空格拍照'
 }
 function speed(fast){
   walk.fast=fast
   $('sunSpeed').setAttribute('aria-pressed',String(fast))
   $('sunSpeed').textContent=fast?'×3 快进':'×1 原速'
 }
 function enter(){
   if(!at()||walk)return
   const moving=glass.getAttribute('aria-pressed')==='true'
   workingHours.clear()
   walk={from:lens.frame(),where:null,age:0,time:0,yaw:0,scale:1,tick:live.tick,fast:false,hold:false}
   lens.interrupt(false)
   panel.hidden=false;go.hidden=true
   document.body.classList.add('sunWalking')
   choose=roll.items().length===3?-1:roll.items().length
   tag=null;last='';updateFilm();speed(moving)
   $('sunShutter').focus({preventScroll:true});Oi('fold',.18,1.14)
 }
 function leave(now=false){
   if(!walk)return
   walk=null;lastTouch=null;panel.hidden=true;clearTimeout(timer)
   document.body.classList.remove('sunWalking');$('sunHint').classList.remove('imprint')
   panel.removeAttribute('data-shot')
   if(now)lens.reset(true)
   else $('home').click()
 }
 function take(){
   if(printing||!walk||!tag||paused()||walk.age<.09&&!lens.calm)return
   if(choose<0){roll.show();return}
   walk.hold=true
 }
 function aim(n,row,s){
   const [job,p]=row,r=n.runtime,f=r.farm,w=n.water,k=n.night
   const worker=id=>lens.subject?.(id)||n.people[id]
   const still=lens.calm
   const t=still?0:Math.sin(s.time*.31)
   const site=r.town.builder||(k.granary.start===n.tick?'granary':k.station.start===n.tick?'station':null)
   let shot
   const frame=(key,name,title,x,z,h,zoom,az,angle)=>{
     const aspect=limit(1.34/lens.camera.aspect,1,2.55)
     shot={key,name,title,pose:wr(x,z,h,zoom*aspect,az+t*3,angle+t*1.2,32)}
   }
   if(site&&k.invited<0){
     const loc=k[site].pose,u=worker('artisan'),m=k[site].progress
     const name=site==='station'?'驿站':'粮仓'
     const dist=Math.hypot(loc.x-u.x,loc.z-u.z)
     const rise=limit((m-920)/770,0,1)
     const weight=still?0:Math.min(.38,1.55/Math.max(.05,dist))*(1-rise)
     frame('roof'+site,name,m<360?'给新门量一量':m<1360?'一捆捆木头':m<1650?'一块块钉好木板':'屋顶升起来了',loc.x+(u.x-loc.x)*weight,loc.z+(u.z-loc.z)*weight-.24,1.02+rise*.28,still?12:9.7+weight*dist,site==='station'?-19:23,28+rise*3)
   }else if(job.startsWith('点亮第')){
     const a=worker('bun'),b=worker('artisan'),together=r.relay<165
     const x=together?(a.x+b.x)*.5:a.x,z=together?(a.z+b.z)*.5:a.z
     frame(together?'firstLight':'relay',together?'大胡子与高发髻':'高发髻',together?'第一盏村灯':'把灯一盏盏点亮',still?6.25:x,still?.02:z,.68,still?20.3:together?9:6.32,still?11:28,still?39:28)
   }else if(/车|过桥|回村|装粮|入篮|出发/.test(job)){
     const a=worker(n.cart.driver),u=Number.isFinite(a.shaft)?Math.cos(a.shaft)*.68:0,v=Number.isFinite(a.shaft)?Math.sin(a.shaft)*.68:0
     const title=/装粮/.test(job)?'装满这一车':/回村/.test(job)?'满载过桥':/入篮/.test(job)?'一篮新粮':'出发去对岸'
     frame('cart',T1[n.cart.driver],title,still?4.9:a.x+u,still?.36:a.z+v,still?.6:(a.h||0)+.51,still?20.8:6.55,still?7:-16,still?39:29)
   }else if(/麦|脱壳|新种/.test(job)){
     const crops=w.plots,ripe=crops.findIndex(q=>q.planted&&q.growth>=(q.first?1200:1500))
     let index=ripe>=0?ripe:crops.findIndex(q=>q.planted&&q.water>=2*ke)
     if(index<0)index=crops.findIndex(q=>q.sow>0)
     const a=Jt[Math.max(0,index)]
     const growth=limit((crops[index]?.growth||0)/(crops[index]?.first?1200:1500),0,1)
     frame('wheat'+index,n.cart.driver==='farmer'?'红头巾':'宽檐帽',ripe>=0?'镰刀下的丰收':growth>.65?'风吹麦穗':'一畦新绿',a.x-.23,a.z-.44,.49+growth*.14,6.6+growth*.94,still?23:10+18*growth,25+9*growth)
   }else{
     const a=worker(f.carrier),cap=w.cap,target=Jt[f.field]||Jt[0]
     const scoop=/舀|走去/.test(job)
     const x=still?(cap.x+target.x)*.5:a.x,z=still?(cap.z+target.z)*.5-1.68:a.z
     frame('water',T1[f.carrier],scoop?'来舀一碗水':'把水送到苗根',x,z,(a.h||0)+.51,still?Math.max(15.1,Math.hypot(cap.x-target.x,cap.z-target.z)*1.74):5.75,still?-5:-13,still?39:24)
   }
   return shot
 }
 function frame(n,dt){
   if(!walk)return false
   const s=walk,row=workingHours.work(n)
   if(n!==live||paused()||!row||n.tick<s.tick){leave(paused()||n!==live);return false}
   s.tick=n.tick
   s.time+=dt
   tag=aim(n,row,s)
   if(last!==row[0]){
     last=row[0];$('sunWord').textContent=last
   }
   $('sunTrack').style.setProperty('--at',String(limit(row[1],0,1)))
   if(lens.calm){
     if(!s.tripod||s.tripod.key!==tag.key)s.tripod={key:tag.key,pose:tag.pose}
     else if(s.tripod.pose)s.tripod.pose.focus=tag.pose.focus
     tag.pose={...s.tripod.pose}
   }
   const dest=tag.pose
   dest.yaw+=s.yaw;dest.zoom*=s.scale
   if(!s.where){s.where=dest;s.key=tag.key}
   else if(s.key!==tag.key){
     s.key=tag.key;s.from=lens.frame();s.age=0;s.where=dest
   }
   s.age+=dt
   if(lens.calm)s.where=dest
   else s.where=Zg(s.where,dest,1-Math.exp(-dt*8))
   const travel=lens.calm?1:eased(limit(s.age/1.12,0,1))
   const pose=travel<1?ad(s.from,s.where,travel):s.where
   lens.settle(pose)
   return true
 }
 function present(n){
   if(!ready)return
   if(first){first=false;roll.restore()}
   if(walk){
     if(walk.hold){
       walk.hold=false
       if(choose<0||!tag)return
       const session=walk,at=choose,photo=tag
       const request=roll.capture(screen,photo,at)
       printing=request
       // Confirm the shutter on this draw. Let the game and camera continue.
       clearTimeout(timer)
       panel.setAttribute('aria-busy','true')
       slots[at].setAttribute('data-exposing','')
       $('sunHint').textContent='正在冲印…'
       $('sunHint').classList.add('imprint')
       panel.dataset.shot='yes'
       Oi('wood',.29,1.48)
       request.then(ok=>{
         if(printing!==request)return
         printing=null;panel.removeAttribute('aria-busy')
         slots[at].removeAttribute('data-exposing')
         if(ok)choose=roll.items().length===3?-1:roll.items().length
         updateFilm()
         if(walk!==session){panel.removeAttribute('data-shot');return}
         $('sunHint').textContent=ok?'已拍下 · '+photo.title:'这次没拍到，试试重新取景'
         timer=setTimeout(()=>{panel.removeAttribute('data-shot');$('sunHint').classList.remove('imprint');if(walk)updateFilm()},1250)
       })
     }
     return
   }
   live=n
   go.hidden=paused()||root.hidden||glass.hidden||!lens.atTable()||!workingHours.work(n)
   const size=innerWidth+'x'+innerHeight+' '+glass.textContent
   if(!go.hidden&&dialSize!==size){
     dialSize=size
     const width=glass.offsetWidth+9
     if(go.style.left!==width+'px')go.style.left=width+'px'
   }
 }
 function clock(dt,clock,step,n){
   if(!walk)return false
   clock.advance(dt,step)
   for(let i=0;i<2&&walk?.fast&&workingHours.work(n);i++){
     clock.advance(dt,()=>{if(workingHours.work(n))step()})
   }
   return true
 }
 function bind(view,canvas,owner,isPaused,pause,open){
   lens=view;screen=canvas;paused=isPaused
   root=$('mealTrail');glass=$('sundial');roll=sunPaper(owner,pause,open)
   const camera='<svg width="23" height="20" viewBox="0 0 32 26" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h6l2-4h8l2 4h6q2 0 2 2v14q0 2-2 2H4q-2 0-2-2V8q0-2 2-2Z"/><circle cx="16" cy="15" r="6"/><path d="M24 10h3"/></svg>'
   go=document.createElement('button');go.type='button';go.id='sunGo';go.hidden=true;go.innerHTML=camera+'跟着拍'
   go.title='跟着正在忙碌的村民，拍下三张喜欢的画面。'
   root.append(go);go.onclick=enter
   panel=document.createElement('section');panel.id='sunWalk';panel.hidden=true
   panel.setAttribute('aria-label','跟着拍')
   panel.innerHTML='<div id="sunLens" aria-hidden="true"><i></i><i></i><i></i><i></i></div><button id="sunPause" aria-label="暂停">Ⅱ</button><div id="sunTrack"><span id="sunWord"></span><i></i></div><button id="sunExit">回到全桌　×</button><div id="sunKeys"><button id="sunSpeed"></button><button id="sunShutter">'+camera+'</button><button id="sunRoll">看相簿</button></div><div id="sunHint" role="status"></div><div id="sunSlots">'+[1,2,3].map(i=>'<button><b>'+i+'</b><img alt="" hidden></button>').join('')+'</div>'
   document.body.append(panel)
   slots=[...$('sunSlots').children]
   slots.forEach((b,i)=>b.onclick=()=>{if(printing)return;choose=i;updateFilm();$('sunShutter').focus({preventScroll:true})})
   $('sunPause').onclick=pause
   $('sunExit').onclick=()=>leave()
   $('sunSpeed').onclick=()=>speed(!walk.fast)
   $('sunShutter').onclick=take
   $('sunRoll').onclick=roll.show
   const area=$('sunLens')
   area.onpointerdown=e=>{
     if(e.button===2){leave();return}
     if(e.button!==0||lastTouch)return
     lastTouch={id:e.pointerId,x:e.clientX,yaw:walk.yaw,drag:false}
     area.setPointerCapture(e.pointerId)
   }
   area.onpointermove=e=>{
     if(!walk||!lastTouch||e.pointerId!==lastTouch.id)return
     const d=e.clientX-lastTouch.x
     if(Math.abs(d)>4)lastTouch.drag=true
     if(lastTouch.drag)walk.yaw=limit(lastTouch.yaw-d*.16,-32,32)
   }
   area.onpointerup=e=>{
     if(!lastTouch||e.pointerId!==lastTouch.id)return
     if(!lastTouch.drag)take()
     lastTouch=null
   }
   area.onlostpointercapture=()=>lastTouch=null
   area.onwheel=e=>{e.preventDefault();if(walk)walk.scale=limit(walk.scale*Math.exp(limit(e.deltaY,-170,170)*.0014),.71,1.32)}
   area.oncontextmenu=e=>e.preventDefault()
   window.addEventListener('keydown',e=>{
     if(!walk||paused()||e.altKey||e.metaKey||e.ctrlKey)return
     e.stopImmediatePropagation()
     if(e.code==='Tab'){
       e.preventDefault()
       const all=[...panel.querySelectorAll('button:not([disabled])')]
       const i=all.indexOf(document.activeElement)
       all[(i+all.length+(e.shiftKey?-1:1))%all.length].focus({preventScroll:true})
       return
     }
     if(e.code==='Enter'&&panel.contains(e.target)&&e.target.matches('button'))return
     e.preventDefault()
     if(e.code==='Escape'||e.code==='Home')leave()
     else if(e.code==='Space'&&!e.repeat)take()
     else if(e.code==='KeyF'&&!e.repeat)speed(!walk.fast)
     else if(e.code==='ArrowLeft'||e.code==='ArrowRight')walk.yaw=limit(walk.yaw+(e.code==='ArrowLeft'?4:-4),-32,32)
     else if(e.code==='ArrowUp'||e.code==='ArrowDown')walk.scale=limit(walk.scale*(e.code==='ArrowUp'?.92:1.09),.71,1.32)
   },true)
   ready=true
 }
 return {bind,frame,present,clock,leave,active:has,clear:()=>{roll?.clear();if(ready){
   printing=null;panel.removeAttribute('aria-busy');panel.removeAttribute('data-shot')
   for(const b of slots)b.removeAttribute('data-exposing')
   choose=-1;updateFilm()
 }}}
})()
