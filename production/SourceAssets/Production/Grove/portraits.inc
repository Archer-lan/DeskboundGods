// One frozen moment. Keep the original invitation untouched under the preview.
// A scene represents a tool or an occupation; only the text reports this tick.
function locationOf(s,id){
 const p=s.people[id],night=s.night
 const by=(spot,dist)=>spot&&Math.hypot(p.x-spot.x,p.z-spot.z)<=dist
 if(s.bridge.stable&&Bu(ki(Pg(s.pencil),3.25,.55),p))return "铅笔桥上"
 if(s.runtime.farm.path?.lane==="ruler"&&Bu(ki(s.water.ruler,2,.625),p))return "短尺上"
 if(["drift","cling","climb","pull"].includes(p.motion))return "水边"
 if(night.setup>0&&["sit","eat","toast","offer","serve","set","pat"].includes(p.motion))return "长桌旁"
 if(by(ve.altar,1.38))return "祭坛旁"
 if(by(s.water.cap,1.85)&&s.water.held!=="cap")return "瓶盖边"
 if(Jt.some(t=>by(t,2.14)))return "麦田边"
 if(by(Sd,1.56))return "木料堆旁"
 if(night.homes.some(t=>by(t,1.76)))return "小屋旁"
 for(const [k,v] of [["granary","粮仓"],["station","驿站"]]){
   const a=night[k]
   if(a.start>=0&&by(a.pose,2.05))return a.done>=0?v+"旁":"建造场地"
 }
 if(p.x>9)return "河对岸"
 if(p.x>2.4)return "河畔"
 if(p.x< -7.8)return "村西"
 if(p.z< -4)return "村前空地"
 return "村子里"
}
function pageForPerson(s,id){
 const p=s.people[id],m=p.motion,f=s.runtime.farm
 const [icon,atWork,visiting]={
   child:['wind','跑起来，风车就追着我转。','蝴蝶停在哪儿，我就往哪儿跑。'],
   braids:['flowers','长的放中间，矮的围一圈。','这朵也能扎进花束里。'],
   farmer:['grain','这排麦苗又长高了一点。','我沿着田埂，再看一圈。'],
   driver:['wheel','拧紧了，车轮就不晃了。','我去看看粮路那头。'],
   bun:['lamp','擦掉烟灰，光能透得更远。','灯芯要留这么长才好。'],
   artisan:['hammer','把木头边上的小刺磨掉。','挑一块纹路直的木头。']
 }[id]
 const line=(art,words,task='')=>({art,words,title:task||duty(s,p)||'歇一歇'})
 if(p.job)return line(!p.doing&&id==='artisan'?'timber':icon,p.doing?atWork:visiting)
 if(id===f.carrier&&['water','bowl','pour','scoop','dry','blocked','walk'].includes(m)){
   const filled=s.water.bowl>0
   if(m==='blocked'||m==='dry')return line(filled?'water':'bowl',({缺光:'前面太暗了，我看不清路。',缺水:'碗里还空着呢。',瓶盖未放稳:'我等瓶盖放稳。',等人车先过桥:'让他们先过，我不急。'})[f.wait]||'从这里暂时走不过去。')
   if(m==='scoop')return line(filled?'water':'bowl','碗沿压低一点，慢慢舀。')
   if(m==='pour')return line(filled?'water':'bowl','往根边倒，一滴也别浪费。')
   if(filled)return line('water','慢慢走，别让水洒出来。','送水去麦田')
   if(m==='bowl')return line('bowl','空碗轻，去时能走快一点。')
 }
 if(m==='load'&&s.night.couriers.some(c=>c.id===id))return line('meal','两只手端着，稳当。')
 if(m==='push')return s.cart.food?line('cart','回去的车比来时重多了。'):line('emptyCart','空车上路，车轮转得欢。')
 if(m==='walk'&&s.night.couriers.some(c=>c.id===id&&c.food))return line('meal','这份还热着，赶快送过去。','端着餐点')
 if(m==='eat')return line('meal',{
   child:'我吃完这口，就去追风。',
   braids:'明天摘一朵花，放在桌子中间。',
   farmer:'闻见了吗？有太阳的味道。',
   driver:'车轮歇了，我也坐下啦。',
   artisan:'这桌子稳得很，胳膊放上来吧。',
   bun:'这点光，刚好照见每个人。'
 }[id])
 const jobs={
   sow:['seed','种子一粒一粒，排成一行。'],
   reap:['grain','麦穗低下了头，该收了。'],
   thresh:['grain','听，麦粒都跳出来了。'],
   load:['cart','一袋一袋码稳了再走。'],
   unload:['cart','搭把手，把粮食搬下来。'],
   wheel:['wheel','推两步，听听轮子响不响。'],
   shade:['lamp','让我看清前面那一段路。'],
   hammer:['hammer','我正把木料钉在一起。'],
   timber:['timber','这捆木头我来搬。'],
   lamp:['lamp','试试这盏灯。'],lit:['lamp','沿着亮的地方走。'],
   place:['lamp','把这盏灯安稳地立好。','安放提灯'],
   drift:['rescue','水带着我往前漂。'],
   cling:['rescue','我还抓得住！'],climb:['rescue','再往岸边挪一点。'],
   pull:['rescue','抓紧，我拉你上来。'],recover:['rescue','好在有人伸了把手。'],
   dish:['dish','我把小碟子捧来了。'],tap:['dish','听，空碟子在响。'],
   hungry:['dish','肚子比小碟子响得还厉害。'],
   serve:['meal','大家都有份。'],set:['meal','我把这份摆在这里。'],
   offer:['meal','这一份，特意给你留的。'],toast:['meal','来，一起吃！'],
   invite:['meal','给你留了一个位子。','招手相邀'],
   sit:['meal','坐在一起，正好。'],rejoice:['meal','太好啦！','欢呼']
 }
 if(jobs[m])return line(...jobs[m])
 const status=duty(s,p)||({walk:'赶路',inspect:'仔细查看',point:'指向远处',carry:'搬东西',pat:'轻轻拍一拍',trial:'试一试'})[m]||'稍歇片刻'
 const words=({walk:'我正赶过去。',inspect:'让我再仔细看看。',point:'你也看见那边了吗？',rest:'让我在这里歇一会儿。',carry:'东西在这儿，我来拿。'})[m]
 return line(icon,words||'我就在这儿。',status)
}
function placePortraits(){
 const panel=eo('people'),leaf=eo('leaf'),index=[...panel.querySelectorAll('button')]
 const picture=eo('miniScene'),title=eo('whoNow'),words=eo('voiceNow')
 const menu=eo('menu'),pause=eo('note')
 let current=null,mouse=null,cache=new Map,byKey=false
 function show(button){
   if(!pause.open||button?.disabled||(button&&!cache.has(button.dataset.villager)))button=null
   if(current===button)return
   current?.removeAttribute('data-open')
   current=button
   leaf.classList.toggle('previewPerson',!!current)
   if(!current){
      title.textContent=words.textContent=eo('whereNow').textContent=''
      return
   }
   const id=button.dataset.villager
   const card=cache.get(id)
   eo('whereNow').textContent=card.place
   current.dataset.open=''
   title.textContent=T1[id]+' · '+card.title
   words.textContent=card.words
   picture.innerHTML=card.plate??=pictureAtWork(id,card.art,!i().on)
 }
 function refresh(state){
   mouse=null;byKey=false;show(null);cache.clear()
   for(const button of index){
     const id=button.dataset.villager,card=pageForPerson(state,id)
     card.place=locationOf(state,id)
     cache.set(id,card)
     button.setAttribute('aria-label','跟随'+T1[id]+'，'+card.place+'，'+card.title)
     button.removeAttribute('title')
   }
 }
 for(const button of index){
   button.addEventListener('pointerenter',event=>{
     if(event.pointerType==='touch')return
     mouse=button;byKey=false;show(button)
   })
   button.addEventListener('pointerleave',()=>{
     if(mouse===button)mouse=null
     if(!byKey&&current===button)show(null)
   })
   button.addEventListener('focus',()=>{
     byKey=button.matches(':focus-visible')
     show(button)
   })
   button.addEventListener('blur',()=>{
     byKey=false
     show(mouse)
   })
 }
 pause.addEventListener('keydown',event=>{
   if(menu.hidden||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey||event.defaultPrevented)return
   const advance=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0
   if(!advance||!index.length||index[0].disabled)return
   const j=index.indexOf(event.target)
   if(j<0&&event.target!==eo('resume'))return
   event.preventDefault()
   event.stopPropagation()
   const next=index[j<0?(advance>0?0:index.length-1):(j+advance+index.length)%index.length]
   mouse=null
   next.focus()
   byKey=true
   show(next)
 })
 pause.addEventListener('close',()=>{if(!pause.open){mouse=null;show(null)}})
 return refresh
}
const refreshPeople=placePortraits()
