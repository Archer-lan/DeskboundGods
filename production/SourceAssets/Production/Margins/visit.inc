// All positions here are render-space, with game Z mirrored by view.project.
// This layer never registers a gameplay pick, or dispatches a simulation command.
function bindTableVisits(view,controls,canvas,director){
 const $=id=>document.getElementById(id)
 const tour=$('edgeWalk'),ribbon=$('edgeRibbon'),hint=$('edgeTip')
 const spots=[
   ['Robin','书顶的蓝鸟','三枚蛋，三颗还没睡醒的星星。',-5.08,3.12,-10.04,6.42,11,26,.83,.8],
   ['Paint paws','画家的脚印','它把春天踩到了调色盘外面。',-14.52,.62,-1.54,4.85,62,29,.5,.61],
   ['Last post','最后一班邮车','小旗一抬，风就捎来一封信。',-6.76,1.13,9.82,6.76,11,32,1.04,.84],
   ['Crumb catcher','果酱小偷','有谁看见它藏起的那一口？',17.01,.56,2.14,4.92,-87,28,.51,.63]
 ].map(([name,title,line,x,y,z,zoom,yaw,pitch,offset,radius],id)=>{
   const object=view.scene.getObjectByName('Desk · '+name)
   return {id,title,line,object,x,y,z,zoom,yaw,pitch,offset,radius}
 })
 if(!spots.every(s=>s.object))return
 const eggs=view.scene.getObjectByName('Desk · Robin eggs')
 const act=tableChoreography(view,spots,eggs)
 const targets=spots.map(s=>[s.object,s,s.offset,s.radius])
 if(eggs)targets.push([eggs,spots[0],2.76,.68])
 const state={place:-1,origin:null,travel:null,age:0}
 let over=null,hoverStart=0,shown=-1,lastW=0,lastH=0
 const ready=()=>!controls.isPaused()&&!director.filming()&&!view.seated&&!view.roll&&!view.follow&&!view.returning&&controls.state().night.review<0
 const visible=s=>s?.object.visible&&(s.id!==0||eggs?.visible)
 const frame=s=>wr(s.x,-s.z,s.y,s.zoom*Math.max(1,1.41/view.camera.aspect),s.yaw,s.pitch)
 const overview=a=>wr(0,0,.48,view.surveyFit(a,60),a,60)
 const overlay=(id)=>{
   if(id===shown)return
   shown=id
   ribbon.hidden=id<0
   if(id>=0){
     $('edgeName').textContent=spots[id].title
     $('edgeStory').textContent=spots[id].line
   }
 }
 const hover=s=>{
   if(over!==s){over=s;hoverStart=performance.now();hint.hidden=true;canvas.toggleAttribute('data-visit',!!s)}
 }
 function release(){
   if(state.origin||state.travel){
     state.place=-1;state.travel=null;state.origin=null;state.age=0;overlay(-1)
   }
   hover(null)
 }
 function hit(x,y){
   if(!ready()||state.travel||view.atTable())return null
   let best=1,result=null
   for(const [obj,s,h,r] of targets){
     if(!visible(s)||!obj.visible)continue
     const a=view.project({x:obj.position.x,z:-obj.position.z},obj.position.y+h)
     if(view.p.z>1||view.p.z< -1||a.x<0||a.y<0||a.x>innerWidth||a.y>innerHeight)continue
     const dist=Math.hypot(view.camera.position.x-obj.position.x,view.camera.position.z-obj.position.z,view.camera.position.y-obj.position.y-h)
     const reach=Math.max(13,r*innerHeight/(2*dist*Math.tan(view.camera.fov*Math.PI/360)))
     const d=Math.hypot(a.x-x,a.y-y)/reach
     if(d<best){best=d;result=s}
   }
   return result
 }
 function move(id,back=false){
   if(!ready()||(!back&&!visible(spots[id])))return false
   const start=view.frame()
   if(!state.origin)state.origin={frame:start,framed:view.framed,detail:!!view.lensDetail}
   const dest=back?state.origin.frame:frame(spots[id])
   const hop=state.place>=0&&!back&&state.place!==id
   const across=Math.hypot(start.focus.x-dest.focus.x,start.focus.z-dest.focus.z)>9
   const bridge=(hop||across&&start.zoom<26&&dest.zoom<26)?overview(qg(start.yaw+qg(dest.yaw-start.yaw)*.5)):null
   state.travel={start,bridge,dest,time:0,duration:bridge?2.18:sd(start,dest,.86),back}
   state.place=back?-1:id;state.age=0
   view.home=false;view.framed=true;view.lensDetail=true;view.lensMoving=false
   view.target={...view.focus};view.wanted=view.zoom
   controls.lastBlank.time=-1000
   hover(null)
   tour.hidden=true
   overlay(state.place)
   lastW=innerWidth;lastH=innerHeight
   canvas.focus({preventScroll:true})
   if(view.calm||(!back&&Math.abs(start.zoom-dest.zoom)<.015&&!across&&Math.abs(start.yaw-dest.yaw)<.01))advance(10)
   return true
 }
 function step(delta){
   if(controls.active||!ready())return
   for(let i=1;i<=spots.length;i++){
     const id=(state.place+i*delta+spots.length*2)%spots.length
     if(visible(spots[id])){move(id);return}
   }
 }
 function back(){
   if(!state.origin||controls.active||!ready())return false
   if(!state.travel?.back)move(-1,true)
   return true
 }
 function advance(dt){
   const f=state.travel
   if(!f)return
   const u=view.calm?1:Math.min(1,(f.time+=dt)/f.duration)
   if(u<1){
     const t=f.bridge?(u<=.5?ad(f.start,f.bridge,cl(u,0,.5)):ad(f.bridge,f.dest,cl(u,.5,1))):ad(f.start,f.dest,cl(u,0,1))
     view.take(t)
   }else{
     view.settle(f.dest)
     if(f.back){
       view.framed=state.origin.framed
       view.lensDetail=state.origin.detail
       release()
     }else{
       view.lensDetail=true;state.travel=null
     }
   }
 }
 function update(dt){
   if(state.origin){
     if(view.roll||view.follow||director.filming()||view.returning||view.seated){release();return}
     if(state.place>=0&&(lastW!==innerWidth||lastH!==innerHeight)){
       lastW=innerWidth;lastH=innerHeight
       const dest=frame(spots[state.place])
       if(state.travel)state.travel.dest=dest
       else view.take(dest)
     }
     if(!controls.isPaused()){
       if(state.travel)advance(dt)
       else state.age+=dt
     }
   }
 }
 function ui(){
   act.clean()
   if(state.place>=0&&!state.travel)act.pose(state.place,view.calm?1.41:state.age)
   act.light(!controls.state().on)
   const eligible=ready()&&!controls.active&&!state.travel
   const idle=eligible&&state.place<0&&view.atSurvey()&&$('atlas').hidden&&view.zoom>=40&&spots.some(visible)
   if(tour.hidden===idle)tour.hidden=!idle
   if(!eligible||controls.ui.hover||!visible(over)||!Sf(controls.mouse.x,controls.mouse.y)){
      hover(null);return
   }
   if(over&&performance.now()-hoverStart>140){
     hint.textContent=over.id===state.place?'再看一次':over.title+' · 走近看'
     hint.style.left=Ee.clamp(controls.mouse.x,92,innerWidth-92)+'px'
     hint.style.top=(controls.mouse.y<106?controls.mouse.y+64:controls.mouse.y-20)+'px'
     hint.hidden=false
   }
 }
 tour.onclick=()=>step(1)
 $('edgeBack').onclick=back
 $('edgePrev').onclick=()=>step(-1)
 $('edgeNext').onclick=()=>step(1)
 window.addEventListener('keydown',e=>{
   if(state.place<0||controls.active||!ready()||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
 })
 const valid=v=>v&&Cl(v,view.frame())&&v.zoom>0&&v.zoom<=280&&v.fov>1&&v.fov<90&&Math.abs(v.yaw)<=181&&v.pitch>0&&v.pitch<=90&&Math.abs(v.focus.x)<=20&&Math.abs(v.focus.z)<=14
 const save=()=>state.origin?{...state}:null
 function restore(b){
   release()
   if(!b||!valid(b.origin?.frame)||!Number.isInteger(b.place)||b.place< -1||b.place>=spots.length||!Number.isFinite(b.age)||b.age<0)return
   if(b.travel&&(!valid(b.travel.start)||!valid(b.travel.dest)||b.travel.bridge&&!valid(b.travel.bridge)||!Number.isFinite(b.travel.duration)||b.travel.duration<.1||b.travel.duration>6||!Number.isFinite(b.travel.time)||b.travel.time<0))return
   if(b.place<0&&!b.travel?.back)return
   Object.assign(state,b)
   lastW=lastH=0
   overlay(b.place)
 }
 view.visit={hover,hit,move,ui,update,release,back,restore,save,state}
}
