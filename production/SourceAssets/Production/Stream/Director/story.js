// Only observations derived from the current village and confirmed events.
// No story text dispatches a command, decides success, or changes a timer.
const by=id=>document.getElementById(id)
export const names={child:'黄帽子',braids:'双辫子',farmer:'宽檐帽',driver:'红头巾',artisan:'大胡子',bun:'高发髻'}
const painted={
 child:'<path fill="#bd6512" d="M8 25Q8 9 23 6Q39 5 42 20L38 24L26 17L12 26Z"/><path fill="#ffb539" d="M6 21Q10 4 24 5Q38 5 43 20Q21 11 6 21Z"/><path d="M8 21Q19 13 39 19" fill="none" stroke="#ef9423" stroke-width="5" stroke-linecap="round"/>',
 braids:'<g fill="#4f271c"><circle cx="9" cy="30" r="6"/><circle cx="7" cy="38" r="4"/><circle cx="39" cy="30" r="6"/><circle cx="42" cy="38" r="4"/></g><path fill="#68321d" d="M11 22Q10 10 19 9Q32 4 38 20Q22 15 21 13Q21 21 11 22"/><path stroke="#ffb343" stroke-width="3" d="M4 35l6 1m28-1 6-1"/>',
 farmer:'<ellipse fill="#bd761f" cx="24" cy="17" rx="23" ry="6"/><path fill="#ffd679" d="M11 15Q12 2 24 3Q36 2 37 15Z"/><path stroke="#a05e21" stroke-width="4" d="M11 13H37"/><ellipse fill="#ffbf3f" cx="24" cy="16" rx="23" ry="4"/>',
 driver:'<path fill="#cc4227" d="M7 19L4 9L15 13Q18 4 26 5Q39 4 41 24Q28 13 11 23L3 27Z"/><path d="M11 20Q23 12 39 20" stroke="#fc7142" stroke-width="4" fill="none"/>',
 artisan:'<path fill="#e3c7a0" d="M9 18Q9 6 24 8Q42 6 40 26Q35 14 29 18Q23 21 18 17L9 23L9 18M11 29Q23 39 37 28Q40 42 25 43Q10 43 11 29"/><path d="M14 34Q18 27 24 32Q29 27 34 34Q25 36 24 33Q20 36 14 34" fill="#fff0d4"/>',
 bun:'<circle cx="24" cy="9" r="8" fill="#45211d"/><path d="M16 13H32" stroke="#4dad9b" stroke-width="4" stroke-linecap="round"/><path d="M9 24Q11 11 24 12Q39 12 40 24Q28 24 23 16Q18 22 9 24" fill="#432219"/>'
}
export function face(p){
 const shirt={child:'#6b883c',braids:'#6aafb9',farmer:'#598950',driver:'#445b9f',bun:'#974661',artisan:'#925331'}[p]
 return '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="'+shirt+'" d="M9 50Q10 34 24 34Q38 34 39 50"/><circle fill="'+(p==='artisan'?'#c5a58a':'#542319')+'" cx="24" cy="24" r="16"/><g fill="#ffc284"><ellipse cx="24" cy="27" rx="14" ry="12"/><circle cx="10" cy="28" r="3.3"/><circle cx="38" cy="28" r="3.3"/></g><g fill="#402019"><ellipse cx="18" cy="27" rx="1.6" ry="2.5"/><ellipse cx="30" cy="27" rx="1.6" ry="2.5"/></g><path d="M22 32Q24 34 26 32" fill="none" stroke="#87391a" stroke-width="1.5" stroke-linecap="round"/>'+painted[p]+'</svg>'
}
function wish(s){
 const road=s.runtime.closed || s.hazard.joint&&!s.hazard.roadResolved
 return [
  null,
  s.runtime.ritual.placed?['第一只空碟','小碟放上了祭坛。孩子抬起头，等你回应。']:['小小的脚步','孩子两手捧着一只空碟。'],
  ['一颗种子','祭坛上放着嫩芽。运粮的小车还没能走完第一趟。'],
  ['垂头的嫩芽','土块和水滴摆在一起。田里的小苗还在等。'],
  ['空着的碗','碗口朝向你，村里取水的路出了岔子。'],
  road?['湿漉漉的粮袋','袋底留了一道水印。运粮的车还过不去。']:['停下的车轮','车轮摆上了祭坛。车夫在等一条能走稳的路。'],
  ['看不清的路','车轮停了下来，祭坛上多了一盏没点亮的灯。'],
  ['门前的难处','村民们试了好一会儿，还是没能顺利通过新门。'],
  ['同一场雨','一边是蔫了的苗，一边是湿了的粮。两样东西摆在一起。']
 ][s.prayer]
}
const notes={
 emptyDish:['两声轻响','孩子把空碟摆在了你面前。'],
 learned:['第一盏村灯','这一次，他们提着自己的灯走过了暗处。'],
 waterLearned:['学会取水','他们把水一碗一碗地送到了田边。'],
 farmIndependent:['田里的第一餐','这次收成，是他们自己照料出来的。'],
 independent:['小车回来了','这趟粮路，他们已经能自己走完了。'],
 jointMural:['雨后的画','村民把田里的事和路上的事，画在了同一块木板上。'],
 invite:['月亮信','灯绳上挂了一封邀请。'],
 feast:['第七个位置','那只蓝边小碟盛满了，正对着你的方向。'],
 allSafe:['都回来了','岸边的人终于松了口气。'],
 growing:['新绿','小苗重新长了起来。'],
 reviewEnd:['桌边的客人','“你也坐下吧。”']
}
function keepsake(s){
 const foods=[...s.night.plates,s.night.gift].filter(Boolean)
 const farm=foods.some(x=>x.source==='plot'), road=foods.some(x=>x.source==='trip')
 return ['给你的那一份',farm&&road?'麦穗从田里来，饼干从桥那头来。最靠近你的一份，盛在最初那只小碟里。':farm?'这一次，小碟里盛着他们亲手种出来的收成。':'小车来来回回，终于运够了这一桌。那只空碟盛着留给你的第七份。']
}
const distress=s=>s.hazard.victims.some(x=>x.stage==='water'||x.stage==='climb')
function line(s){
 if(distress(s))return ['岸边的呼声','有人还在水边，正等着伙伴接应。']
 if(s.night.taken>=0)return keepsake(s)
 if(s.night.served>=0)return notes.feast
 if(s.night.setup>0)return ['长桌摆开了','村民把攒下来的粮食，一份一份端往桌边。']
 if(s.night.invited>=0)return notes.invite
 if(s.prayer)return wish(s)
 for(let i=s.log.length-1;i>=0;i--){
  const e=s.log[i]
  if(e.kind==='collect'&&e.served===6)return ['六个人的第一餐','分完这一餐，他们又开始忙自己的事情了。']
  if(notes[e.kind]&&e.kind!=='emptyDish')return notes[e.kind]
 }
 return ['村里的日常','从这里，可以挨个儿跟着他们走一走。']
}
export function story({desk,controls,resume,state,paused,visit,see,lab,observe}){
 const note=by('chapterNote'),watch=by('watching'),label=by('journal')
 const styleKey='DeskboundGods-observations'
 let enabled=true
 try{enabled=localStorage.getItem(styleKey)!=='off'}catch{}
 function paint(){
  label.setAttribute('aria-pressed',String(enabled))
  label.lastElementChild.textContent=enabled?'开':'关'
  note.hidden=true
 }
 label.onclick=()=>{enabled=!enabled;paint();try{localStorage.setItem(styleKey,enabled?'on':'off')}catch{}}
 paint()
 const list=Object.keys(names)
 for(const p of list){
   const button=document.createElement('button')
   button.dataset.villager=p;button.title='跟随'+names[p];button.setAttribute('aria-label',button.title)
   button.innerHTML=face(p)
   button.onclick=()=>{resume();visit(p)}
   by('people').append(button)
 }
 const inspect=by('inspect')
 function page(section,s){
   if(section!=='menu')return
   by('leaf').classList.toggle('dark',!s.on)
   const [title,copy]=line(s)
   by('moment').textContent=title
   by('diary').textContent=copy
   const action=distress(s)?'rescue':s.night.served>=0||s.night.setup>0?'feast':s.night.invited>=0?'invite':s.prayer?'wish':null
   inspect.hidden=!action||s.night.review>=0
   inspect.textContent={rescue:'看向岸边',feast:'看看长桌',invite:'看看月亮信',wish:'走近祭坛'}[action]||''
   inspect.onclick=()=>{resume();see(action)}
   by('people').querySelectorAll('button').forEach(b=>b.disabled=s.night.review>=0)
 }
 let following=null
 function arrows(d){
   if(!paused()&&!controls.active)visit(list[(list.indexOf(desk.follow)+d+list.length)%list.length])
 }
 function follow(p){
   following=p
   if(!p)return
   watch.innerHTML='<button title="上一位" aria-label="上一位"><svg viewBox="0 0 24 24"><path d="M15 5 8 12 15 19"/></svg></button><i>'+face(p)+'</i><b>'+names[p]+'</b><button title="下一位" aria-label="下一位"><svg viewBox="0 0 24 24"><path d="M9 5 16 12 9 19"/></svg></button>'
   watch.firstElementChild.onclick=()=>arrows(-1)
   watch.lastElementChild.onclick=()=>arrows(1)
 }
 const allow=(!lab||new URLSearchParams(location.search).has('intro'))&&!observe
 const attention=by('attention')
 let activeTag='',closedTag='',taught=false
 function observeDesk(s,ui,mode){
   const t=ui.time,n=s.night
   let action='',title='',tag=''
   const notice=(k,label,key)=>{action=k;title=label;tag=k+key}
   const epilogue=by('epilogue')
   const age=s.tick-n.taken-n.reviewLength
   const end=allow&&enabled&&n.taken>=0&&n.review<0&&age>=87&&age<310&&!controls.active&&desk.seated&&!mode&&!ui.debug
   if(end&&epilogue.hidden){
     const harvest=[...n.plates,n.gift].filter(x=>x?.source==='plot').length
     epilogue.querySelector('strong').textContent=harvest===7?'一穗麦，七份饭':harvest===0?'灯火过桥':'同桌'
   }
   epilogue.hidden=!end
   if(end)epilogue.style.opacity=String(Math.min(1,(age-87)/18,(310-age)/23))
   if(n.taken>=0){
     if(n.review<0&&s.tick-n.taken>=n.reviewLength+90&&s.tick-n.taken<n.reviewLength+400)
       notice('snap','留张明信片',n.taken)
   }
   else if(n.served>=0)notice('feast','看看你的座位',n.served)
   else if(n.setup>0&&s.tick-n.invited>90)notice('feast','去看夜宴',n.invited)
   else if(n.invited>=0&&s.on)notice('invite','月亮信',n.invited)
   else if(s.prayer>1&&s.tick-s.runtime.lastPrayer>=30&&s.tick-s.runtime.lastPrayer<245)
     notice('wish',wish(s)[0],s.runtime.lastPrayer)
   else if(s.prayer===1&&t>19&&t<32&&s.runtime.ritual.placed&&s.replay<0)
     notice('wish','再看一眼祈愿',s.runtime.lastPrayer)
   const off=!allow||!enabled||!!mode||!!controls.active||!!ui.follow||distress(s)||s.pending||s.water.rulerPending||s.night.review>=0||ui.debug
   if(!taught&&t>=10.8&&!off&&t<14&&s.prayer===1&&s.eaten===0&&s.pieces===0){
     taught=true;tell('拖动桌上的物件，轻点小人跟随。',t,'new')
   }
   attention.hidden=!!(off||!action||tag===closedTag)
   if(!attention.hidden&&tag!==activeTag){
     activeTag=tag
     attention.querySelector('span').textContent=title
     attention.onclick=()=>{
       if(controls.active||paused())return
       closedTag=tag;attention.hidden=true
       if(action==='snap'){by('pause').click();by('snap').click()}
       else see(action)
     }
   }
 }
 let old=null,cursor=0,start=-10,memo='',speaker='',visits=new Set(),meal=false
 function tell(text,t,tag=''){
   if(!allow||!enabled||!text||controls.active)return
   memo=text;speaker=tag;start=t;note.textContent=text
 }
 function tick(s,ui,mode){
   if(desk.follow!==following)follow(desk.follow)
   watch.hidden=!following||!!controls.active||s.night.review>=0
   if(s!==old){old=s;cursor=s.log.length;start=-10;visits.clear();meal=s.runtime.meal>=0;activeTag=closedTag='';taught=false}
   observeDesk(s,ui,mode)
   const t=ui.time
   for(;cursor<s.log.length;cursor++){
     const e=s.log[cursor]
     if(t-e.step/20>.4)continue
     if(e.kind==='pray'){
       const line=wish(s)
       if(line)tell(line[1],t,'prayer')
     }else if(notes[e.kind]&&!visits.has(e.kind)){
       visits.add(e.kind)
       if(e.kind==='emptyDish'&&mode==='intro')continue
       tell(notes[e.kind][1],t,e.kind)
     }
   }
   if(!meal&&s.runtime.meal>=0&&s.tick>=s.runtime.meal+22){
     meal=true;tell('正好够六个人分。',t)
   }
   if(speaker==='prayer'&&!s.prayer||speaker==='emptyDish'&&s.runtime.meal>=0||controls.active||distress(s)||mode==='title'||mode==='look')start=-10
   const age=t-start
   const visible=allow&&enabled&&!!memo&&age>=0&&age<3.9&&!ui.debug&&s.night.review<0
   note.hidden=!visible
   if(visible)note.style.opacity=String(Math.min(1,age/.24,(3.9-age)/.65))
 }
 return {page,tick}
}
