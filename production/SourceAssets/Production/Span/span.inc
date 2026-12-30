// Only a player who asked for directions gets an earlier follow-up from
// the next villager. It belongs to this run, not the village save.
let nextHelp=null
function sooner(n,kind){
 if(!nextHelp)return false
 if(n!==nextHelp.n||n.tick<nextHelp.t||n.tick-nextHelp.t>2100||!n.on||
    !n.bridge.cart||n.independent||n.night.invited>=0||n.runtime.relay>0){
    nextHelp=null;return false
 }
 return nextHelp.kind===kind
}
function afterGrip(n,run){
 if(n!==run.n||!n.on||n.tick<run.t||!n.bridge.cart||n.pending||n.runtime.relay>0)return
 if(run.kind==='pencil'&&!run.already)nextHelp={n,t:n.tick,kind:'lamp'}
 if(run.kind==='lamp'&&(n.light.x!==run.x||n.light.z!==run.z))nextHelp={n,t:n.tick,kind:'return'}
}
// The little pencil mirrors the actual grip. Use the placement preview
// for success even when the player finds a different working bridge.
function pencilNote(input,preview,guide){
 const put=input.free?'轻点放下':'松手放下'
 const angle=input.angle||0
 const raw=45-angle*180/Math.PI
 let delta=raw-180*Math.floor((raw+90)/180)
 if(delta < -89.999)delta=90
 const d=Math.abs(delta)
 const key=delta>0?'E':'Q'
 function say(kind,line){
   if(pane.dataset.span!==kind)pane.dataset.span=kind
   const a=preview?.pose
   if(a){
     const at=view.project(a,.3),b=view.project({x:a.x+Math.cos(angle),z:a.z+Math.sin(angle)},.3)
     const spin=Math.round(Math.atan2(b.y-at.y,b.x-at.x)*180/Math.PI)
     if(run.spin!==spin){tag.style.setProperty('--pencil',spin+'deg');run.spin=spin}
   }
   return line
 }
 if(preview?.valid&&preview.bridge?.cart)return say('ready','两端搭稳 · '+put)
 if(d>=22.51)return say('turn','按 '+key+(d>67.51?' 两次':'')+' 转向')
 if(d>5.01)return say('turn',delta>0?'滚轮向下转':'滚轮向上转')
 const gap=preview?.pose?Math.hypot(preview.pose.x-5.06,preview.pose.z-.46):Infinity
 if(gap<.24&&d>.05)return say('turn',(d<3?'Shift + ':'')+'滚轮向'+(delta>0?'下':'上'))
 if(guide?.conflict&&gap<.58)return say('wait',guide.conflict+' · 等一下')
 if(guide?.bank?.[0]==='ok'&&guide.bank[1]!=='ok')return say('move','往对岸挪一点')
 if(guide?.bank?.[1]==='ok'&&guide.bank[0]!=='ok')return say('move','往近岸挪一点')
 if(gap<.24&&guide?.step)return say('wait',guide.step)
 return say('move','把手移到星星上')
}
