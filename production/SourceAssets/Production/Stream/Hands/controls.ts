// RC3 interaction layer. A grip belongs to one pointer, one item and (for a
// crumb) one persistent piece id. No preview is a speculative simulation step.
import { type Target, type Intent, type State, type UiFrame, type Point, type Pose } from './contract'
import { DeskView, person } from './view'
import { evaluate,valid } from './sim'
import type {Hit} from './view'
import {validHome} from './housing'
import {isBuilding,homePose} from './night'
import {canPlace,canShine,extra,cupBase} from './water'
import {axis,wet,distance,local} from './sim/geometry'
import {PLOTS,SHOAL,U} from './hydro'
import {rulerBridge} from './sim/farm'

type Press=Omit<Hit,'y'> & {
  surfaceHeight:number
  id:number; button:number; down:number; x:number;y0:number;cx:number;cy:number
  crossed:boolean; lift:boolean; angle:number; start:Point; original:Pose; light:Point; giftId?:number
}
const rotatable=(t:Target|null)=>t==='pencil'||t==='eraser'||t==='ruler'||t==='paper'||t==='cup'||isBuilding(t)
const draggable=(t:Target|null)=>t==='cookie'||rotatable(t)||t==='lamp'||extra(t)||t==='sun'
const inside=(x:number,y:number)=>x>=0&&y>=0&&x<innerWidth&&y<innerHeight
const now=()=>performance.now()
type Preview=NonNullable<UiFrame['preview']>
type Bearing='ok'|'weak'|'short'
type Guide={
  // An unsuccessful landing can still be a perfectly good *pour*.
  conflict:string; step:string; bank?:[Bearing,Bearing]
  aim?:string; surface?:number; base?:Point; shape?:[number,number]
}
const within=(pose:Pose,w:number,d:number)=>{
  for(const x of [-w,w])for(const z of [-d,d]){
    const q=axis(pose,x,z)
    if(Math.abs(q.x)>19||Math.abs(q.z)>13)return false
  }
  return true
}
const here=(q:Point)=>within({...q,angle:0},0,0)
// Read-only descriptions of existing predicates. No suggestions for locations,
// no attraction to the road centre, and no shortcut around the release check.
function describe(s:State,p:Preview):Guide{
  const w=s.water,q=p.pose,id=p.id
  const pair:Partial<Record<Target,[number,number]>>={
    pencil:[4,.55],eraser:[.8,.7],cookie:[.32,.26],paper:[1.275,1.05],ruler:[2,.625]
  }
  const shape=pair[id]??(isBuilding(id)?[1.18,1.12] as [number,number]:undefined)
  const guide:Guide={shape,conflict:'',step:''}
  if(id==='cup'){
    const lid=distance(q,w.cap)<=1.06
    const i=PLOTS.findIndex(t=>Math.abs(t.x-q.x)<=1.14&&Math.abs(t.z-q.z)<=1.42)
    const bay=local(SHOAL,q)
    guide.base=cupBase(q)
    guide.surface=lid?.5:i!==-1?.27:.061
    guide.aim=!here(q)?'桌外':lid?(w.capLeft>=2.5*U?'瓶盖已满':'瓶盖'):
      i!==-1?(w.plots[i].water>=2*U?'田已浇透':'田畦'):
      Math.abs(bay.x)<=1.5&&Math.abs(bay.z)<=.75?'浅滩':wet(q)?'水沟':'桌面'
  }
  if(!p.valid){
    const off=shape?!within(q,...shape):!within({...q,...guide.base,angle:0},id==='cup'?1.7:id==='cap'?1.03:0,id==='cup'?1.7:id==='cap'?1.03:0)
    if(id==='cookie'&&p.giftIndex===-1)guide.conflict='已被村民拿走'
    else if(off)guide.conflict='伸出桌沿了'
    else if(id==='cookie'&&wet(q,.32))guide.conflict='饼干会落水'
    else if(id==='cup')guide.conflict='杯底放不下'
    else if(id==='cap'&&wet(q,.91))guide.conflict='这里是水面'
    else if(id==='sun')guide.conflict='光落不到这里'
    else if(isBuilding(id))guide.conflict='地基或门前太挤'
    else if(shape&&id!=='cookie'&&id!=='paper'&&Object.values(s.people).some(a=>{
      const v=local(q,a)
      return id==='ruler'?(Math.abs(v.x)<=2.1&&Math.abs(v.z)<=.72):
        Math.hypot(Math.max(0,Math.abs(v.x)-shape[0]),Math.max(0,Math.abs(v.z)-shape[1]))<.21
    }))guide.conflict='有人经过'
    else guide.conflict='这里放不下'
  }else if(id==='pencil'&&p.bridge){
    const b=p.bridge,center=axis(q,.25)
    if(b.stable||wet(center,.32)||b.near>0&&b.far>0){
      // One end can overlap a bank without having enough area for a support.
      // An amber dot says "overlap", two ticks mean full support was tested.
      const bearing=(n:number):Bearing=>b.stable?'ok':n+.00000001>=.4?'weak':'short'
      guide.bank=[bearing(b.near),bearing(b.far)]
      guide.step=b.cart?'两端稳了':!b.stable?
        (b.near<.4&&b.far<.4?'两头没搭稳':b.near<.4?'近岸没搭稳':b.far<.4?'对岸没搭稳':'支撑面太小'):
        b.reason==='入口高差过大'?'桥头有台阶':b.reason
    }
  }else if(id==='ruler'){
    const bay=local(SHOAL,q)
    if(rulerBridge(s,q))guide.step='两端稳了'
    else if(Math.abs(bay.x)<1.5&&Math.abs(bay.z)<.95)guide.step='尺端没搭稳'
  }else if(id==='eraser'&&wet(q))guide.step='会沉入水中'
  else if(id==='eraser'&&p.bridge?.supported)guide.step='垫稳了'
  return guide
}
type Stamp={at:number;id:Target;point:Point;x:number;y:number;conflict:string;pending:boolean}

export class Controls {
  active:Press|null=null
  guide:Guide|null=null
  stamp:Stamp|null=null
  turnedAt=-1e4
  grabbedAt=-1e4
  private checked=-1
  private lastBlank={x:0,y:0,time:-1000}
  private mouse={x:-1,y:-1}
  private overAt=0
  private hoverCheck=0
  private taught=new Set<string>()
  private hint=document.querySelector<HTMLDivElement>('#hint')!
  private progress=document.querySelector<HTMLDivElement>('#hold')!
  private cover=document.getElementById('cover')
  private wheelRest=0
  private wheelScale=5
  get pointing(){return this.mouse}
  get hoverAge(){return now()-this.overAt}
  known(id:string){return this.taught.has(id)}
  turns(){return rotatable(this.active?.target??null)}
  constructor(readonly el:HTMLCanvasElement,readonly view:DeskView,readonly ui:UiFrame,
    readonly state:()=>State,readonly command:(cmd:Intent)=>void,
    readonly isPaused:()=>boolean,readonly pause:()=>void,
    readonly event:(kind:string,data?:object)=>void){
    el.oncontextmenu=e=>e.preventDefault()
    el.addEventListener('pointerdown',this.down)
    el.addEventListener('pointermove',this.move)
    el.addEventListener('pointerup',this.end)
    el.addEventListener('lostpointercapture',this.interrupt)
    el.addEventListener('pointercancel',this.interrupt)
    el.addEventListener('pointerleave',()=>{if(!this.active)this.hover(-1,-1)})
    el.addEventListener('wheel',this.wheel,{passive:false})
    window.addEventListener('keydown',this.space)
    window.addEventListener('keyup',this.space)
  }
  get frozen(){return this.active?.button===0}
  private hit(x:number,y:number):Hit{
    const direct=this.view.hit(x,y)
    if(direct.target)return direct
    // Pick the exposed silhouettes of tiny people and the pull-cord on small screens.
    const close=Object.entries(this.view.anchors()).filter(([id,a])=>
      (person(id)||id==='switch'||id==='altar'||id==='sun'||id==='gift')&&Math.hypot(x-a.x,y-a.y)<12)
    close.sort(([,a],[,b])=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))
    return close.length?{target:close[0][0] as Target,y:close[0][1].height}:direct
  }
  private hover(x:number,y:number){
    if(this.cover&&!this.cover.hidden)return
    this.mouse={x,y}
    const hit=inside(x,y)?this.hit(x,y):{target:null,giftIndex:undefined}
    if(hit.target!==this.ui.hover||hit.giftIndex!==this.ui.hoverGift){
      this.overAt=now();this.hint.hidden=true
    }
    this.ui.hover=hit.target;this.ui.hoverGift=hit.giftIndex
    this.el.toggleAttribute('data-grab',draggable(hit.target))
    this.el.toggleAttribute('data-touch',!!hit.target&&!draggable(hit.target))
  }
  tick(t:number){
    if(this.isPaused())return
    const a=this.active
    if(a){
      if(person(a.target)&&!a.crossed){
        this.longPress(a,t)
        const f=(t-a.down)/400
        if(!a.lift&&f>.22){
          this.progress.hidden=false
          const focus=this.view.project(this.state().people[a.target],.65)
          this.progress.style.left=focus.x+'px';this.progress.style.top=focus.y+'px'
          this.progress.style.setProperty('--progress',Math.min(1,f)*360+'deg')
        }
      }
      if(a.lift&&person(a.target)){
        const p=this.view.project(this.state().people[a.target],.6)
        if(!inside(p.x,p.y))this.cancel()
      }
      // A character may walk under the preview or pick up the crumb while the
      // mouse is stationary. Re-read only the preview, never reissue a drop.
      if(a.crossed&&this.ui.preview&&this.checked!==this.state().tick)this.preview(a)
      return
    }
    if(t-this.hoverCheck>100&&inside(this.mouse.x,this.mouse.y)){
      this.hoverCheck=t;this.hover(this.mouse.x,this.mouse.y)
    }
  }
  private longPress(a:Press,t:number){
    if(!a.lift&&!a.crossed&&person(a.target)&&t-a.down>=400){
      this.ui.lifted=a.target;a.lift=true;this.progress.hidden=true
      this.el.toggleAttribute('data-lift',true)
      this.event('lift',{target:a.target,ms:t-a.down})
    }
  }
  private down=(e:PointerEvent)=>{
    if(this.isPaused()||this.active||!e.isPrimary||e.button>2)return
    e.preventDefault(); const x=e.clientX,y=e.clientY
    const hit:Hit=e.button===0?this.hit(x,y):{target:null,y:0}
    const s=this.state(),id=hit.target
    if(s.night.review>=0)this.command({type:'interrupt'})
    const pose=(id==='pencil'||id==='eraser')?{...s[id]}:extra(id)?{...s.water[id]}:isBuilding(id)?{...homePose(s.night,id)}:{x:0,z:0,angle:0}
    this.wheelRest=0
    this.mouse={x,y};this.hint.hidden=true
    this.stamp=null;this.turnedAt=-1e4
    this.active={target:id,surfaceHeight:hit.y,id:e.pointerId,button:e.button,down:e.timeStamp,x,y0:y,cx:x,cy:y,
      crossed:false,lift:false,angle:id==='cup'?this.view.inspect().yaw*Math.PI/180:pose.angle,
      start:this.view.ground(x,y,hit.y),original:pose,light:{...s.light},
      giftId:hit.giftIndex===undefined?undefined:s.runtime.giftIds[hit.giftIndex]}
    this.ui.hover=id;this.ui.hoverGift=hit.giftIndex
    if(id||e.button!==0)this.lastBlank.time=-1000
    this.event('down',{target:id,x,y,button:e.button,index:hit.giftIndex})
    if(e.isTrusted)this.el.setPointerCapture(e.pointerId)
  }
  private move=(e:PointerEvent)=>{
    if(this.isPaused())return
    const a=this.active,x=e.clientX,y=e.clientY
    if(!a){this.hover(x,y);return}
    if(e.pointerId!==a.id)return
    if(!inside(x,y)){this.cancel();return}
    const mask=[1,4,2][a.button]
    if(!(e.buttons&mask)){
      // Pointerup is delivered only for the last button released.
      if(e.button===a.button)this.end(e)
      else{this.cancel();this.pause()}
      return
    }
    this.track(a,x,y,e.timeStamp)
  }
  private track(a:Press,x:number,y:number,t:number){
    this.mouse={x,y}
    if(!a.lift&&!a.crossed&&Math.hypot(x-a.x,y-a.y0)>=6){
      a.crossed=true;this.progress.hidden=true;this.lastBlank.time=-1000
      if(a.button===0&&draggable(a.target)){
        this.grabbedAt=now()
        this.view.stop();this.el.toggleAttribute('data-drag',true);this.taught.add(a.target!)
        if(this.state().pending||this.state().water.rulerPending)this.command({type:'cancel'})
        if(extra(a.target))this.command({type:'liftTool',id:a.target})
      }
    }
    this.longPress(a,t)
    if(a.button===2)this.view.spin(x-a.cx,y-a.cy)
    if(a.button===1)this.view.pan(a.cx,a.cy,x,y)
    a.cx=x;a.cy=y
    if(a.button===0&&a.crossed)this.preview(a)
    if(a.button!==0&&a.crossed&&!this.el.dataset.hand)this.el.dataset.hand=a.button===2?'spin':'pan'
  }
  private display(p:Preview){
    const s=this.state()
    this.checked=s.tick
    this.ui.preview=p
    this.guide=describe(s,p)
  }
  private preview(a:Press){
    const id=a.target,s=this.state()
    if(id==='sun'||extra(id)){
      const angle=a.angle
      const surface=this.view.ground(a.cx,a.cy)
      let pose={...surface,angle}
      if(id==='ruler'||id==='cap'||id==='paper'){
        const ground=this.view.ground(a.cx,a.cy,id==='cap'?.42:id==='ruler'?.05:.075)
        const dx=a.start.x-a.original.x,dz=a.start.z-a.original.z
        const c=Math.cos(angle-a.original.angle),d=Math.sin(angle-a.original.angle)
        pose={x:ground.x-dx*c+dz*d,z:ground.z-dx*d-dz*c,angle}
      }
      if(id==='cup'&&s.water.tilting&&(s.water.aim.x!==pose.x||s.water.aim.z!==pose.z))
        this.command({type:'tilt',on:true,at:surface})
      const ok=id==='sun'?canShine(s,pose):canPlace(s,id,id==='cup'?cupBase(pose):pose)
      this.display({id,pose,valid:ok})
      return
    }
    if(id==='lamp'){
      const p=this.view.ground(a.cx,a.cy)
      const at={x:Math.max(-19,Math.min(19,p.x)),z:Math.max(-13,Math.min(13,p.z))}
      if(at.x!==s.light.x||at.z!==s.light.z)this.command({type:'aim',at})
    }
    if(id==='pencil'||id==='eraser'||id==='cookie'||isBuilding(id)){
      const p=this.view.ground(a.cx,a.cy,id==='cookie'?0:a.surfaceHeight)
      const dx=a.start.x-a.original.x,dz=a.start.z-a.original.z
      const c=Math.cos(a.angle-a.original.angle),d=Math.sin(a.angle-a.original.angle)
      const pose={x:id==='cookie'?p.x:p.x-dx*c+dz*d,z:id==='cookie'?p.z:p.z-dx*d-dz*c,angle:a.angle}
      if(isBuilding(id)){
        this.display({id,pose,valid:validHome(s,id,pose)})
        return
      }
      const bridge=id==='cookie'?undefined:evaluate(s,id==='pencil'?pose:s.pencil,id==='eraser'?pose:s.eraser)
      const giftIndex=a.giftId===undefined?undefined:s.runtime.giftIds.indexOf(a.giftId)
      const ok=valid(s,id,pose)&&(giftIndex===undefined||giftIndex>=0)
      this.display({id,pose,valid:ok,bridge,giftIndex})
    }
  }
  private end=(e:PointerEvent)=>{
    const a=this.active
    if(!a||e.pointerId!==a.id)return
    if(!inside(e.clientX,e.clientY)){this.cancel();return}
    this.track(a,e.clientX,e.clientY,e.timeStamp)
    const p=this.ui.preview,id=a.target
    if(a.crossed&&p&&extra(p.id)){
      if(p.valid)this.command({type:'putTool',id:p.id,pose:p.id==='cup'?cupBase(p.pose):p.pose})
      else this.command({type:'dropTool'})
    }else if(a.crossed&&p?.valid){
      const at={x:p.pose.x,z:p.pose.z}
      if(p.id==='cookie')this.command(p.giftIndex===undefined?{type:'feed',at}:{type:'refeed',index:p.giftIndex,at})
      else if(p.id==='sun')this.command({type:'sunlight',at})
      else if(isBuilding(p.id))this.command({type:'relocate',id:p.id,pose:p.pose})
      else if(p.id==='pencil'||p.id==='eraser')this.command({type:'place',id:p.id,pose:p.pose})
    }else if(a.button===0&&!a.crossed&&!a.lift){
      if(id==='switch')this.command({type:'switch'})
      else if(id==='cup')this.command({type:'cupTap'})
      else if(id==='altar')this.command({type:'pray'})
      else if(id==='gift')this.command({type:'take'})
      else if(isBuilding(id))this.command({type:'knock',id})
      else if(person(id))this.view.toggle(id)
      else if(id===null){
        const last=this.lastBlank
        if(e.timeStamp-last.time<=300&&Math.hypot(last.x-a.x,last.y-a.y0)<=6){this.view.reset();last.time=-1000}
        else this.lastBlank={time:e.timeStamp,x:a.x,y:a.y0}
      }
    }
    if(a.crossed&&a.button===0&&id&&(p||id==='lamp')){
      const s=this.state()
      const pending=!!(s.pending||s.water.rulerPending)
      const point=this.guide?.base??p?.pose??s.light
      this.stamp={at:now(),id,point:{x:point.x,z:point.z},x:a.cx,y:a.cy,
        conflict:this.guide?.conflict??'',pending}
    }
    this.event('release',{target:id,ms:e.timeStamp-a.down,drag:a.crossed,lifted:a.lift,x:e.clientX,y:e.clientY})
    this.clear()
  }
  private wheel=(e:WheelEvent)=>{
    if(e.ctrlKey||e.metaKey||e.altKey||this.isPaused())return
    e.preventDefault()
    const a=this.active,mode=e.deltaMode,dy=e.deltaY||(a&&e.shiftKey?e.deltaX:0),dir=Math.sign(dy)
    if(!dir||a&&(!a.crossed||!rotatable(a.target)))return
    if(this.state().night.review>=0)this.command({type:'interrupt'})
    const scale=a&&e.shiftKey?1:5
    if(this.wheelRest*dy<0||this.wheelScale!==scale)this.wheelRest=0
    this.wheelScale=scale
    const pixels=mode===0&&Math.abs(dy)%120===0?120:100
    this.wheelRest+=dy/(mode===2?1:mode===1?3:pixels)
    const turns=Math.min(36,Math.floor(Math.abs(this.wheelRest)+1e-7))
    this.wheelRest-=dir*turns
    if(!turns)return
    if(!a){this.view.wheel(dir*turns,e.clientX,e.clientY);return}
    const degrees=dir*turns*scale
    this.turn(a,degrees)
    this.event('wheel',{target:a.target,dir,turns,angle:a.angle})
  }
  private turn(a:Press,degrees:number){
    a.angle+=degrees*Math.PI/180
    this.turnedAt=now()
    this.taught.add('turn')
    this.preview(a)
  }
  private space=(e:KeyboardEvent)=>{
    if(this.isPaused())return
    const a=this.active
    if(e.type==='keydown'&&(e.code==='KeyQ'||e.code==='KeyE')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&
      !e.isComposing&&a?.crossed&&a.button===0&&rotatable(a.target)){
      e.preventDefault()
      if(e.repeat)return
      this.turn(a,e.code==='KeyQ'?-45:45)
      this.event('turnKey',{target:a.target,key:e.code,angle:a.angle})
      return
    }
    if(e.code!=='Space')return
    e.preventDefault()
    if(!a?.crossed||a.target!=='cup'||e.repeat)return
    const on=e.type==='keydown'
    if(this.state().water.tilting===on)return
    this.command({type:'tilt',on,at:this.view.ground(a.cx,a.cy)})
    if(on)this.taught.add('pour')
  }
  private interrupt=(e:PointerEvent)=>{
    if(this.active?.id===e.pointerId){this.cancel();this.pause()}
  }
  private clear(){
    const a=this.active
    this.active=null;this.wheelRest=0
    if(a&&this.el.hasPointerCapture(a.id))this.el.releasePointerCapture(a.id)
    this.ui.preview=null;this.ui.hover=null;this.ui.hoverGift=undefined;this.ui.lifted=null
    this.guide=null;this.progress.hidden=true;this.hint.hidden=true;this.overAt=now()
    this.el.removeAttribute('data-hand')
    for(const key of ['data-drag','data-touch','data-grab','data-lift'])this.el.removeAttribute(key)
  }
  cancel(){
    const a=this.active
    if(this.state().water.held)this.command({type:'dropTool'})
    if(a?.target==='lamp'&&a.crossed)this.command({type:'aim',at:a.light})
    if(a)this.event('cancel',{target:a.target})
    this.clear()
    this.stamp=null;this.mouse={x:-1,y:-1}
    this.lastBlank.time=-1000
  }
  bookmark(){return [...this.taught]}
  restore(seen:string[]){this.taught=new Set(seen)}
  reset(){this.cancel();this.taught.clear()}
  escape(){
    if(this.active||this.state().water.held)this.cancel()
    else if(this.state().pending||this.state().water.rulerPending)this.command({type:'cancel'})
    else if(this.state().night.review>=0)this.command({type:'interrupt'})
    else if(this.view.follow)this.view.stop()
    else this.pause()
  }
}
