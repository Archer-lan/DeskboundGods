import {pathDirector,pathView} from './compass.mjs'
import {supper} from './supper.mjs'
import {tradePose} from './trade.mjs'
export const applyTrade=tradePose
export function integrate(api,{text,edit,resolve,additions}){
 const root=resolve('../Compass')
 const entry=k=>resolve(root,k)
 api.onResolve({filter:/^village-glide$/},()=>({path:entry('glide.js')}))
 const load=(filter,fn)=>api.onLoad({filter},({path})=>({loader:'ts',contents:fn(text(path))}))
 api.onResolve({filter:/^village-life$/},()=>({path:entry('living.js')}))
 api.onResolve({filter:/^village-views$/},()=>({path:entry('views.js')}))
 for(const k of ['build.py','patch.mjs','compass.mjs','trade.mjs','fair.css','supper.mjs'])additions.push(entry(k))
 // When growth is running by itself, let the grower alternate beds. A
 // recent watering, a real inspection, a harvest and a request still preempt.
 load(/[\\/]src[\\/]sim[\\/]farm\.ts$/,s=>{
   s=edit(s,'if (free && target>=0 && !f.claimed[worker] && !atDinner(s)) {',`const waiting=f.stuck>0&&f.stuck<64
  const checking=s.tick-f.lastPour<48||s.tick-s.replay<50||s.tick-s.runtime.lastPrayer<48&&s.prayer===3
  const close=target>=0&&w.plots[target].growth>=(w.plots[target].first?1136:1436)
  if ((waiting||checking||close)&&free && target>=0 && !f.claimed[worker] && !atDinner(s)) {`)
   return edit(s,'w.plots[0].growth>0 && !w.plots[1].planted','w.plots[0].growth>=720 && !w.plots[1].planted')
 })
 load(/[\\/]src[\\/]sim[\\/]feast\.ts$/,s=>supper(s,edit))
 load(/[\\/]src[\\/]sim[\\/]state\.ts$/,s=>"import {awaken} from 'village-life'\n"+edit(s,"  record(s, 'start'","  awaken(s)\n  record(s, 'start'"))
 load(/[\\/]src[\\/]sim[\\/]board\.ts$/,s=>{
    s=edit(s,'function peg(s: State','export function peg(s: State')
    s=edit(s,'  const before=s.log.length',"  if(cmd.type==='wonder'){touch(s,cmd.item);return}\n  const before=s.log.length")
    return "import {touch} from 'village-life'\n"+s
 })
 load(/[\\/]src[\\/]water\.ts$/,s=>edit(edit(s,'const patch=','export const patch='),'function soil(s:State','export function soil(s:State'))
 load(/[\\/]src[\\/]sim[\\/]index\.ts$/,s=>{
    s=edit(s,'  s.tick++',`  s.tick++
  for(const p of Object.values(s.people)){p.job='';p.doing=false}`)
    s=edit(s,'  flow(s)','  morning(s,soil)\n  flow(s)')
    s=edit(s,'  gratitude(s)','  gratitude(s)\n  for(const p of Object.values(s.people))if(!p.job){p.doing=false;p.until=-1}')
    return "import {morning} from 'village-life'\nimport {soil} from '../water'\n"+s
 })
 load(/[\\/]src[\\/]actors[\\/]asking\.ts$/,s=>edit(s,'    if(!c.active)return',"    if(!c.active||id!=='child')return"))
 load(/[\\/]src[\\/]sim[\\/]village\.ts$/,s=>{
   const a=s.indexOf('  if (idx < 0) {'),b=s.indexOf('  const at = s.gifts[idx]',a)
   if(a<0||b<a)throw Error('collect signature')
   s=s.slice(0,a)+'  if (idx < 0) return\n'+s.slice(b)
   s=edit(s,'  opening(s)\n  witnesses(s)','  live(s,petition)')
   return "import {live} from 'village-life'\n"+s
 })
}
export function returnDriver(s,edit){
 return edit(s,'  if(s.night.invited>=0) {\n    const start=routePoint', '  if(s.night.invited>=0||s.seed==="normal") {\n    const start=routePoint')
}
export function portraits(s,edit){
 s=pathView(s,edit)
 s=edit(s,'  wheel(direction:number,x:number,y:number){',`  wheel(direction:number,x:number,y:number){
    if(this.zoom>=52.5&&this.framed)this.framed=false`)
 s=edit(s,'    this.camera.position.set(this.focus.x+',`    const close=this.zoom>25?2.5:this.zoom>11?.5:.1
    if(this.camera.near!==close){this.camera.near=close;this.camera.updateProjectionMatrix()}
    this.camera.position.set(this.focus.x+`)
 s=edit(s,'T.MathUtils.clamp(this.yaw-dx*.19,this.yaw< -45?-179:-45,this.yaw>45?179:45)','T.MathUtils.euclideanModulo(this.yaw-dx*.19+180,360)-180')
 s=edit(s,'Math.min(this.pitch,this.seated?3:28),58','Math.min(this.pitch,this.seated?3:28),78')
 s=edit(s,'this.seated?1:this.follow?3.8:Math.min(9,this.wanted),this.maxZoom())','this.seated?1:this.follow?3.8:Math.min(9,this.wanted),Math.max(this.maxZoom(),this.wanted))')
 // Approach a workbench from its open side. Respect any manual orbit.
 return edit(s,'yaw:portrait&&Math.abs(this.yaw)<=60?0:this.yaw',`yaw:(portrait&&Math.abs(this.yaw)<=60||Math.abs(this.yaw)<.01)
         ?({farmer:43,driver:37,braids:-12,artisan:23,bun:-17,child:0}[id]??0):this.yaw`)
}
export function livingStage(s,edit){
 s=edit(s,'  const signal=rescueButton','  const daybook=installViews(scene,world.paint,low,desk,controls)\n  const signal=rescueButton')
 s=edit(s,'    listen(s,ui.time)','    daybook(s,ui)\n    listen(s,ui.time)')
 return "import {installViews} from 'village-views'\n"+s
}
export function livingHands(s,edit){
 return edit(s,"      if(id==='switch')this.command", "      if(['mill','storybook','bell'].includes(id))this.command({type:'wonder',item:id})\n      else if(id==='switch')this.command")
}
export function handInfo(s,edit){
 s=edit(s,"if(actors.has(id))return ['person',name,", "if(actors.has(id))return ['person',name+(s.people[id].job?' · '+tradeName(s.people[id]):''),")
 return "import {tradeName} from 'village-life'\n"+edit(s,'  const id=ui.hover,name=names[id]',`  const id=ui.hover,name=names[id]
  if(id==='mill')return ['pour','风车','轻点从杯里引水']
  if(id==='storybook')return ['heart','蘑菇绘本','轻点放飞纸蝴蝶']
  if(id==='bell')return ['light','花铃','轻点唤来萤火虫']`)
}
export function livingStory(s,edit){
 s=edit(s,"let activeTag='',closedTag='',taught=false","let activeTag='',closedTag='',taught=false,found=false,echo=-1")
 s=edit(s,"closedTag='';taught=false}","closedTag='';taught=false;found=false;echo=-1}")
 s=edit(s,"   if(desk.follow!==following)follow(desk.follow)",`   if(desk.follow!==following)follow(desk.follow)
   if(following){
     const title=watch.querySelector('b'),p=s.people[following]
     const line=names[following]+(p.job?' · '+tradeName(p):'')
     if(title.textContent!==line)title.textContent=line
   }`)
 s=edit(s,"   attention.hidden=!!(off",`   if(!found&&t>16.1&&t<19.5&&!off&&s.life.last<0&&s.eaten===0&&s.prayer===1&&s.pieces===0&&t-start>4){
      found=true;tell('风车、花铃和蘑菇绘本，轻点就会醒来。',t,'secret')
   }
   attention.hidden=!!(off`)
 s=edit(s,"   const age=t-start",`   if(echo!==s.life.last&&s.life.last>=0&&s.tick-s.life.last<14&&!controls.active){
     echo=s.life.last;tell(s.life.remark,t,'desk')
   }
   const age=t-start`)
 s=edit(s,'小碟放上了祭坛。孩子抬起头，等你回应。','蓝边小碟空空的。孩子盼着大家能分到一口吃的。')
 s=edit(s,"再看一眼祈愿","听听黄帽子")
 return "import {tradeName} from 'village-life'\n"+s
}
export function listenHere(s,edit){
 s=pathDirector(s,edit)
 s=edit(s,"  home.onclick=overview",`  const atlas=document.createElement('button')
  atlas.id='atlas';atlas.type='button';atlas.hidden=true
  atlas.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="m2 6 6-2.5L16 6l6-2v14l-6 2.5-8-2.4L2 20zM8 3.5V18m8-12v14"/><path d="m10 10 4 4m0-4-4 4"/></svg><span>俯瞰</span>'
  atlas.title='俯瞰整张书桌  V';atlas.setAttribute('aria-label',atlas.title)
  home.insertAdjacentElement('afterend',atlas)
  const mast=(yaw=0,pitch=60)=>{
    // Round the change of supporting corner near side-on views without
    // ever dropping below the exact projected desk half-extents.
    const envelope=(v,r)=>Math.abs(v)>=r?Math.abs(v):.5*(r+v*v/r)
    const a=yaw*Math.PI/180,c=envelope(Math.cos(a),.32),d=envelope(Math.sin(a),.026)
    const p=pitch*Math.PI/180,z=19*d+13*c,w=19*c+13*d
    return Math.min(95,Math.max(54.8,(4.08*Math.sin(p)+Math.cos(p))*z+1.26,4.022*w/Math.max(.36,desk.camera.aspect)+Math.cos(p)*z+1.1))
  }
  const high=()=>desk.framed&&!desk.follow&&desk.pitch>=27&&Math.abs(desk.focus.x)<.05&&Math.abs(desk.focus.z)<.05&&desk.zoom>=52.5&&Math.abs(desk.wanted-desk.zoom)<.001
  const survey=()=>{
    if(controls.active||paused()||mode==='title'||state().night.review>=0)return
    if(high()||mode==='look'&&dest?.zoom>=52.5){overview();return}
    ride=false;origin=desk.frame();age=0;desk.interrupt(false)
    dest=shot(0,0,.48,mast(),0,60)
    if(motion())mode='look'
    else{desk.settle(dest);mode=''}
    canvas.focus({preventScroll:true})
  }
  atlas.onclick=survey
  home.onclick=overview`)
 s=edit(s,"    if(mode!=='title'&&e.code==='Home')","    if(mode!=='title'&&e.code==='KeyV'){e.preventDefault();survey()}\n    if(mode!=='title'&&e.code==='Home')")
 s=edit(s,"    journal.tick(s,ui,mode)",`    atlas.hidden=!!(mode||paused()||controls.active||s.night.review>=0||desk.seated||desk.returning||high()||desk.follow||desk.zoom<22)
    if(!mode&&high()&&Math.abs(desk.zoom-mast(desk.yaw,desk.pitch))>.015)desk.settle(shot(0,0,.48,mast(desk.yaw,desk.pitch),desk.yaw,desk.pitch))
    journal.tick(s,ui,mode)`)
 return edit(s,"    const shots={wish:shot",`    if(kind==='wish'&&s.prayer===1&&s.runtime.ritual.placed&&s.tick>=211)command({type:'pray'})
    const shots={wish:shot`)
}
export function chime(s,edit){
 return edit(s,"    case 'cupTap':fire",`    case 'wonder':
      if(intent.item==='storybook')fire('fold',.45,1.06)
      else if(intent.item==='bell')fire('porcelain',.51,1.37)
      else fire('drop',.57,.93)
      break
    case 'cupTap':fire`)
}
export function fablePage(page,edit,text){return edit(page,'</head>','<style>'+text('../Compass/fair.css')+'</style></head>')}
