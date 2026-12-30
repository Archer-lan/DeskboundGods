// Build-time transforms keep the tested RC4a source intact. The only
// targets are the director, its journal and the camera bookmark.
export function director(file,source,edit){
 let s=source
 const put=(from,to)=>s=edit(s,from,to)
 if(file.endsWith('story.js')){
   s="import {cueArt} from 'village-tokens'\n"+s
   put("     activeTag=tag","     cueArt(attention,action,s)\n     activeTag=tag")

   put("const notes={","const notes={\n signal:['一大一小两盏灯','大胡子举起小灯，抬头望着台灯。'],")
   put("}else if(notes[e.kind]&&!visits.has(e.kind)){",[
     "}else if(e.kind==='deliver'&&e.borrowed&&s.runtime.cartLearned&&!s.runtime.cartIndependent&&!s.prayer&&s.night.invited<0&&!visits.has('partly')){",
     "       visits.add('partly');tell('这一车出发时，还借过你的光。',t,'partly')",
     "     }else if(notes[e.kind]&&!visits.has(e.kind)){"
   ].join('\n'))
   put('const by=id=>',"import {observeWork} from 'village-moments'\nconst by=id=>")
   put(' const inspect=by(', ' const work=observeWork()\n const inspect=by(')
   put('   const [title,copy]=line(s)',"   const m=work(s)\n   const [title,copy]=m?[m.heading,m.body]:line(s)")
   put("s.night.invited>=0?'invite':s.prayer?'wish':null","s.night.invited>=0?'invite':m?.lens||(s.prayer?'wish':null)")
   put("inspect.textContent={rescue:", "inspect.textContent=m?.title||{rescue:")
   put("   const notice=(k,label,key)=>", "   const m=work(s)\n   const notice=(k,label,key)=>")
   put("   else if(s.prayer===1&&t>19", "   else if(m?.show)notice(m.lens,m.title,m.id)\n   else if(s.prayer===1&&!m&&t>19")
   put("if(!taught&&t>=10.8", "if(!taught&&(s.replay<0||s.tick-s.replay>=80)&&t>=10.8")
   put("if(e.kind==='pray'){", "if((e.kind==='pray'||e.kind==='prayer'&&e.prayer>1)&&s.prayer===e.prayer){")
   put("if(line)tell(line[1],t,'prayer')", "if(line)tell(line[1],t,'prayer'+e.prayer)")
   put("speaker==='prayer'&&!s.prayer","speaker.startsWith('prayer')&&speaker!=='prayer'+s.prayer")
   put("else if(notes[e.kind]&&!visits.has(e.kind)){", "else if(notes[e.kind]&&!visits.has(e.kind)){\n       if(e.kind==='growing'&&s.prayer>1)continue")
   // A second tap in the cooldown must not consume the first caption.
   // Conceal it while the hand is occupied and keep its original expiry.
   put("||controls.active||distress(s)||mode==='title'", "||controls.active&&!speaker.startsWith('prayer')||distress(s)||mode==='title'")
   put("const visible=allow&&enabled&&!!memo", "const visible=allow&&enabled&&!controls.active&&!!memo")
   put("   if(controls.active||paused())return\n       closedTag", "   if(controls.active||paused()||attention.hidden)return\n       closedTag")
 }
 if(file.endsWith('index.js')){
    // Compose on the final axis before the push. Never swing around the
    // village just to see the far wall. Heading wrap also takes the short way.
    put('function dolly(a,b,t){',[
       'function dolly(a,b,t){',
       '  const yaw=((a.yaw-b.yaw)%360+540)%360-180',
       '  if(Math.abs(yaw)>60){',
       '    const far=b.zoom>=a.zoom',
       '    return {...b,zoom:b.zoom*(1+(far?-.07:.105)*(1-t))}',
       '  }',
       '  a={...a,yaw:b.yaw+yaw}'
    ].join('\n'))
    s="import {workFrame} from 'village-moments'\nimport {procession} from 'village-parade'\n"+s
    put("let mode='',time=0","let ride=false,mode='',time=0")
    put("    if(!dest)return",[
       "    const close=kind==='lanterns'&&motion()&&procession(s,desk.camera.aspect,shot)",
       "    ride=!!close",
       "    if(close)dest=close",
       "    if(!dest)return"
    ].join('\n'))
    put("dest:mode==='look'?dest:null,age","dest:mode==='look'?dest:null,ride:mode==='look'&&ride,age")
    put("mode=move.mode;origin=move.origin","mode=move.mode;ride=move.ride===true;origin=move.origin")
    put("    dest=shots[kind]", "    if(kind==='carrier'||kind==='water'){const who=kind==='water'?s.runtime.farm.carrier:s.cart.driver;if(desk.follow!==who)visit(who);return}\n    dest=workFrame(s,kind,desk.camera.aspect,shot)||shots[kind]")
    put("if(mode==='look')desk.take(dest)", "if(mode==='look')desk.settle(dest)")
    put("else {desk.take(dest);mode=''}", "else {desk.settle(dest);mode=''}")
    put("else if(move.mode==='look')desk.take(move.dest)", "else if(move.mode==='look')desk.settle(move.dest)")
    put("      desk.take(dolly(origin,dest,k))\n      if(k>=1)mode=''", "      if(k<1)desk.take(dolly(origin,dest,k))\n      else {desk.settle(dest);mode=''}")
    // A deliberate visit owns the existing look mode only. Pointer, wheel,
    // Escape, Home, a different subject and reduced motion all cancel it.
    put("      const k=ease(age+=dt,0,.8)",[
       "      if(ride){",
       "        const next=motion()&&procession(s,desk.camera.aspect,shot)",
       "        if(!next)ride=false",
       "        else if(!paused())dest=mix(dest,next,1-Math.exp(-Math.min(.08,dt)*9))",
       "      }",
       "      const k=ease(age+=dt,0,ride?.96:.8)",
       "      if(ride&&k>=1){desk.settle(dest);return}"
    ].join('\n'))
    put("if(mode){desk.interrupt(false);mode=''}","if(mode){const stay=ride&&mode==='look';desk.interrupt(false);if(stay)desk.settle(desk.frame());mode=''}")
 }
 return s
}
export function hold(source,edit){
 let s=source
 const put=(from,to)=>s=edit(s,from,to)
 // Extend a shot's existing limits instead of snapping the first drag
 // from a reverse angle to the normal free orbit. Ordinary views keep
 // their original limits. A near-horizontal ray cannot pan on a floor.
 put('this.yaw-dx*.19,-45,45','this.yaw-dx*.19,this.yaw< -45?-179:-45,this.yaw>45?179:45')
 put('this.pitch+dy*.16,this.seated?3:28,58','this.pitch+dy*.16,Math.min(this.pitch,this.seated?3:28),58')
 put('    const a=this.ground(x,y),b=this.ground(x2,y2)',[
   '    if(this.framed&&this.pitch<14){',
   '      const a=rad(this.yaw),z=2*this.zoom*Math.tan(rad(this.camera.fov*.5))/innerHeight',
   '      const dx=(x-x2)*z,dz=(y2-y)*z',
   '      this.focus.x=T.MathUtils.clamp(this.focus.x+dx*Math.cos(a)-dz*Math.sin(a),-17,17)',
   '      this.focus.z=T.MathUtils.clamp(this.focus.z+dz*Math.cos(a)+dx*Math.sin(a),-11,11)',
   '      this.target={...this.focus};this.sync();return',
   '    }',
   '    const a=this.ground(x,y),b=this.ground(x2,y2)'
 ].join('\n'))
 put('this.stop();this.focus.x=', 'const held=this.framed;this.stop();this.framed=held;this.focus.x=')
 put('if(!immediate&&!this.calm){','if(!immediate&&!this.calm&&Math.abs(this.yaw)<=60){')
 put('yaw:portrait?0:this.yaw','yaw:portrait&&Math.abs(this.yaw)<=60?0:this.yaw')
 put('  private seated=false','  private framed=false\n  settle(f:Frame){this.take(f);this.framed=true}\n  private seated=false')
 put('seated:this.seated,roll:this.roll','framed:this.framed,seated:this.seated,roll:this.roll')
 put('this.take(b.frame);this.follow=', 'this.take(b.frame);this.framed=b.framed;this.follow=')
 for(const key of ['reset(immediate=false)','stop()','toggle(id:ActorId,portrait=false)']){
    put('  '+key+'{','  '+key+'{\n    this.framed=false;')
 }
 put('    if(!this.seated){','    if(!this.seated&&!this.framed){')
 return s
}
