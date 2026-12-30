// Opt-in hints. All endpoints come from the current scene, including moved
// tools. No fake picking, no changed world state and no automatic camera.
function wishPath(view){
 const pane=document.createElement('div')
 pane.id='wishPath';pane.hidden=true;pane.setAttribute('aria-hidden','true')
 pane.innerHTML='<svg width="100%" height="100%"><g fill="none" stroke-linecap="round"><path stroke="#602c15" stroke-width="4" opacity=".54"/><path stroke="#fff2a4" stroke-width="2.3"/><path stroke="#fffbe2" stroke-width="1.8" opacity=".83"/></g><g class="pin"><ellipse stroke="#743a1a" stroke-width="5" fill="none"/><ellipse stroke="#ffe99b" stroke-width="2.5" fill="#fff0a6" fill-opacity=".13"/></g><g class="spark"><circle r="13" fill="#ffce59" opacity=".43"/><path d="M0 -12 Q2 -2 11 0 Q2 2 0 12 Q-2 2 -11 0 Q-2 -2 0 -12Z" fill="#fff6b7" stroke="#bd631d" stroke-width="1.3"/><circle r="3" fill="white"/></g></svg><span></span>'
 document.body.appendChild(pane)
 const tag=pane.querySelector('span'),pin=pane.querySelector('.pin'),star=pane.querySelector('.spark'),arc=[...pane.querySelectorAll('svg>g:first-child path')]
 let run=null,stop=null
 const cache=new Map()
 const clear=()=>{pane.hidden=true;run=null;cache.clear()}
 function plan(n,key,row){
  const [mark,label]=row,r=n.runtime,k=n.night
  if(k.taken>=0||r.closed||n.pending||n.water.rulerPending||n.prayer===8)return null
  if(k.served>=0)return 'gift'
  if(mark==='letter'||!n.on&&supperGap(n)&&!r.cartIndependent)return 'switch'
  if(k.invited>=0&&!supperGap(n))return null
  if(mark==='wheel')return 'pencil'
  if(mark==='dark'){
    const field=key==='field'||!key&&k.invited>=0&&!r.cartIndependent
    return n.on?(field?'cropLight':'lamp'):'switch'
  }
  if(mark==='lamp'&&r.signal>=0&&!r.relay)return n.on?'return':'switch'
  if(mark==='water'&&/路断/.test(label))return 'cap'
  if((key==='field'||!key)&&['water','sprout','crop'].includes(mark)&&!n.water.bowl&&r.farm.phase==='idle'&&n.water.capLeft<2*ke&&n.water.cupLeft&&n.water.plots.some(q=>q.planted&&q.water<2*ke))return 'cup'
  return null
 }
 function start(n,key,row){
   clear()
   const kind=plan(n,key,row)
   if(!kind)return
   run={kind,n,t:n.tick,day:n.on,used:false};Oi('fold',.23,1.12)
 }
 const fixed=(id,read)=>{if(!cache.has(id))cache.set(id,read());return cache.get(id)}
 function draw(n,input,quiet,preview){
   if(!run)return
   const {kind}=run,tool=kind==='return'||kind==='cropLight'?'lamp':kind
   const held=input?.target===tool
   if(quiet||n.on!==run.day||n!==run.n||n.tick<run.t||n.tick-run.t>280||input&&!held||run.used&&!held||n.night.taken>=0||n.pending||$r(n)||n.prayer===8)return clear()
   if(held&&!run.used){run.used=true;run.t=n.tick;cache.clear()}
   const frame=[innerWidth,innerHeight,view.camera.aspect]
   if(String(frame)!==stop){stop=String(frame);cache.clear()}
   if(!held&&(kind==='pencil'&&n.bridge.cart||kind==='cup'&&n.water.capLeft>=2*ke||kind==='return'&&n.runtime.relay>0))return clear()
   const desk=(at,h=0)=>view.project(at,h)
   const anchor=id=>fixed(id,()=>view.anchors()[id])
   // The same preview that draws the level in the vessel includes drops
   // already in flight. Never prompt more pouring when the cap will fill.
   function cupCue(){
     const w=n.water,level=o4(w,w.cap)
     if(level?.due>=1)return w.tilting?'水够了 · 松开空格':'右键收杯'
     if(!w.cupLeft)return '空杯 · 右键收回'
     if(!preview?.pose||t4(w,preview.pose)!==2)return w.tilting?'松开空格再移杯':'对准蓝瓶盖'
     if(w.tilting)return '正在接水'
     return '按住空格倒水'
   }
   // Compute where the hand must land, including an off-centre grip and
   // any rotation since pickup. The two spoke marks stay on the banks.
   function bridgeGrip(){
     const t=input,dx=t.start.x-t.original.x,dz=t.start.z-t.original.z
     const delta=t.angle-t.original.angle,c=Math.cos(delta),s=Math.sin(delta)
     return desk({x:5.06+dx*c-dz*s,z:.46+dx*s+dz*c},t.surfaceHeight)
   }
   function bridgeCue(){
     if(preview?.valid&&preview.bridge?.cart)return '桥已搭稳 · 放下'
     const a=input.angle||0
     const delta=(Math.PI/4-a)-Math.round((Math.PI/4-a)/Math.PI)*Math.PI
     if(Math.abs(delta)>.113)return Math.abs(Math.abs(delta)-Math.PI/4)<.036?'沿车辙搭桥 · '+(delta>0?'E':'Q')+' 转向':'滚轮微调方向'
     return '手移到星星上'
   }
   const points=held?{
    pencil:()=>[desk({x:2.91,z:-1.61},.15),desk({x:7.24,z:2.75},.15),bridgeCue(),16],
    cup:()=>[desk(n.water.cap,.19),desk(n.water.cap,.19),cupCue(),36],
    lamp:()=>[desk({x:6.75,z:1.95}),desk({x:6.75,z:1.95}),'点亮对岸车辙',38],
    cropLight:()=>[desk({x:-5.3,z:.1}),desk({x:-5.3,z:.1}),'照亮两块麦田',38],
    return:()=>[desk({x:-5.3,z:.1}),desk({x:-5.3,z:.1}),'把光留在田间',44],
    cap:()=>[desk({x:-9.2,z:.2}),desk({x:-9.2,z:.2}),'把盖放在田边',29]
   }:{
    pencil:()=>[desk({x:4.8,z:.4},.06),anchor('pencil'),'拿起黄铅笔',28],
    cup:()=>[desk(n.water.cap,.19),anchor('cup'),'拿起条纹杯',32],
    lamp:()=>[desk({x:6.75,z:1.95}),anchor('lamp'),'点台灯罩',31],
    cropLight:()=>[desk({x:-5.3,z:.1}),anchor('lamp'),'点台灯罩',31],
    return:()=>[desk({x:-5.3,z:.1}),anchor('lamp'),'点台灯罩',31],
    cap:()=>[desk({x:-5.3,z:.1}),anchor('cap'),'挪动蓝瓶盖',27],
    switch:()=>[desk({x:-2.8,z:-6.9},.53),anchor('switch'),n.on?'拉红绳关灯':'拉红绳开灯',16],
    gift:()=>[desk({x:-2.8,z:-6.9},.6),anchor('gift'),'点蓝边小碟',21]
   }
   if(!points[kind])return clear()
   const [a,b,label,r]=points[kind]()
   if(!b||!a||b.x<3||b.y<3||b.x>innerWidth-3||b.y>innerHeight-3)return clear()
   const still=document.body.classList.contains('still')||matchMedia('(prefers-reduced-motion: reduce)').matches
   const time=(n.tick-run.t+Math.min(1,view.subframe||0))/20
   const t=still?1:Math.min(1,time/1.25),scale=Math.max(.63,Math.min(1.3,innerWidth/1280)),radius=r*scale
   const dist=Math.hypot(a.x-b.x,a.y-b.y),bridge=held&&kind==='pencil'
   const bend=bridge?0:Math.min(72,dist*.22,Math.max(0,Math.min(a.y,b.y)-42))
   const trace='M'+a.x+' '+a.y+' Q'+(a.x+b.x)*.5+' '+((a.y+b.y)*.5-bend)+' '+b.x+' '+b.y
   const mix=(x,y,p)=>x+(y-x)*p,z=still?1:1+.068*Math.sin(time*4)
   pane.hidden=false;pane.dataset.tool=kind;pane.dataset.phase=held?'place':'take'
   tag.textContent!==label&&(tag.textContent=label)
   const top=bridge?(a.y+b.y)*.5:b.y,left=bridge?(a.x+b.x)*.5:b.x
   tag.style.top=Math.max(12,Math.min(innerHeight-86,top-radius-38<55?top+radius+10:top-radius-38))+'px'
   tag.style.left=Math.max(74,Math.min(innerWidth-74,left))+'px'
   const dot=bridge?bridgeGrip():b
   pin.setAttribute('transform','translate('+dot.x+','+dot.y+') scale('+z+')')
   for(const el of pin.children){el.setAttribute('rx',radius);el.setAttribute('ry',radius*(held||kind==='pencil'||kind==='cap'?.65:1))}
   for(const path of arc){path.setAttribute('d',trace);path.setAttribute('stroke-dasharray',bridge?'8 5':'2 8');path.setAttribute('opacity',dist<8?0:bridge?.95:.68)}
   if(bridge){arc[2].setAttribute('d','M'+(a.x-10)+' '+a.y+'a10 7 0 1 0 20 0a10 7 0 1 0 -20 0');arc[2].setAttribute('d',arc[2].getAttribute('d')+' M'+(b.x-10)+' '+b.y+'a10 7 0 1 0 20 0a10 7 0 1 0 -20 0');arc[2].removeAttribute('stroke-dasharray')}
   const u=dist<8||t>=1?1:t*t*(3-2*t)
   const sx=mix(a.x,b.x,u),sy=mix(a.y,b.y,u)-2*bend*u*(1-u)-(u===1?radius*.72:0)
   if(bridge){star.setAttribute('transform','translate('+dot.x+','+dot.y+') scale('+scale+')');return}
   star.setAttribute('transform','translate('+sx+','+sy+') scale('+z*scale+')')
 }
 document.addEventListener('keydown',e=>{if(run&&e.key==='Escape'&&!run.used){e.preventDefault();e.stopImmediatePropagation();clear()}},true)
 return {start,draw,plan,clear,busy:()=>!!run}
}
