// Use a measured rendering cadence, never the name of the GPU. Leave a manual
// preference alone. Returning to automatic mode starts a new observation.
const deskResolution=(()=>{
 let lite=false,prev=-1,grace=8,valid=0,late=0,slow=0,ready=false,span=0,pending=0,fresh=0
 let paint=()=>{}
 const manual=()=>typeof ha.lite==='boolean'
 const usesLite=()=>manual()?ha.lite:lite
 function restart(){
   prev=-1;grace=8;valid=0;late=0;slow=0;ready=false;span=0;pending=0;fresh=0
 }
 function automatic(){
   delete ha.lite
   lite=false
   restart()
 }
 function choose(){
   ha.lite=!usesLite()
   restart()
 }
 function sample(now,locked,change){
   if(lite||manual())return
   const dt=now-prev,first=prev<0
   if(first||dt>200||dt<=0||!document.hasFocus()){
     restart();prev=now;return
   }
   prev=now
   if(grace>0){grace--;return}
   // A single slow frame, a short upload or the pause dialog can't trigger it.
   // Require two successive blocks with a clear majority above 20ms.
   // Require a sustained spell. After an interaction, check ten fresh
   // samples before committing so a drag-only slowdown cannot change quality.
   if(locked){pending=10;fresh=0}
   else if(pending>0){
     if(dt>20.05)fresh++
     if(--pending===0&&fresh<7){restart();return}
   }
   span+=Math.min(50,dt)
   if(dt>20.05)late++
   if(++valid===20){
     if(late>=13)slow++
     else {slow=0;ready=false;span=0;pending=0;fresh=0}
     valid=0;late=0
     if(slow>=2&&span>=1200)ready=true
   }
   if(!ready||locked||pending||dt<=20.05)return
   lite=true
   // Resize before this frame is painted. No CSS, picking or camera changes.
   change()
   paint()
 }
 return {sample,restart,automatic,choose,manual,usesLite,bind:fn=>{paint=fn}}
})()
