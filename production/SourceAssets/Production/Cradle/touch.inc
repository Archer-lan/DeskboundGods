// Pin the intent to the person chosen on pointerdown. A concluded hold
// may be released, but never becomes a tap or a new hold until the next press.
longPress(t,now){
 if(t.crossed||!yc(t.target)||now-t.down<400)return
 const who=t.target,state=this.state(),actor=state.people[who]
 const inside=this.view.project(actor,.6)
 const reply=document.getElementById('greeting')
 const stop=()=>{
    t.handled=true;t.lift=false
    this.ui.lifted=null;this.progress.hidden=true
    this.el.removeAttribute('data-lift')
    this.el.removeAttribute('data-grab')
 }
 if(!t.handled){
   t.handled=true
   t.checkSight=0
   this.progress.hidden=true
   const busy=handsFull(state,who)
   if(busy){
     stop()
     if(busy!=='danger'){
       t.words=busy
       reply.textContent=busy
       this.event("occupied",{target:who,motion:actor.motion})
     }
   }else{
     this.ui.lifted=who;t.lift=true
     this.el.toggleAttribute("data-lift",true)
     this.event("lift",{target:who,ms:now-t.down})
   }
 }
 const busy=handsFull(state,who)
 if(!Sf(inside.x,inside.y)||busy==='danger'||(t.lift&&busy)){
    stop();t.words=null;reply.hidden=true;return
 }
 if(t.words){
    if(now-t.down>=2420||busy!==t.words){
      reply.hidden=true;t.words=null;return
    }
    reply.hidden=false
    const w=reply.offsetWidth/2,h=reply.offsetHeight
    const head=this.view.project(actor,1.25)
    const feet=this.view.project(actor,0)
    const y=head.y-h-14
    reply.style.left=So(inside.x,w+10,innerWidth-w-10)+'px'
    reply.style.top=So(y<57?feet.y+11:y,8,innerHeight-h-9)+'px'
    return
 }
 if(!t.lift||now<t.checkSight)return
 t.checkSight=now+(t.covered?50:106)
 let seen=false
 const root=Cradle.bodies[who]
 if(!root)return
 const py=root.position.y
 const a={x:root.position.x,z:-root.position.z}
 for(const level of [.61,.85,.38,1.02,.22]){
   const q=this.view.project(a,py+level)
   if(Sf(q.x,q.y)&&this.view.hit(q.x,q.y).target===who){seen=true;break}
 }
 if(seen){t.covered=0;Cradle.veil=null}
 else{
   t.covered||=now
   Cradle.veil=who
   if(now-t.covered>=200)stop()
 }
}
