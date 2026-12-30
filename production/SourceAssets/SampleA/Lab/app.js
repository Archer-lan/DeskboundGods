import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
const $=id=>document.getElementById(id)
const DB=JSON.parse($('models').textContent),canvas=$('desk'),loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,preserveDrawingBuffer:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
renderer.autoClear=false
const V=(...v)=>new T.Vector3(...v),fmt=n=>n.toLocaleString('en-US')
const log={},geom=new Map()
let lean=false
let model='CH05',pose='Rest',az=0,el=.11,zoom=1,reverse=false,drag,ready=false
const stage=i=>{
 const world=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,80)
 world.background=new T.Color(i?0xede4d4:0xe2e6e0)
 const ambient=new T.HemisphereLight(0xfffcf8,0xffe5cc,1.75)
 const main=new T.DirectionalLight(0xfffaf5,2.3)
 const edge=new T.DirectionalLight(0xfff6e9,1.12)
 main.castShadow=true;main.shadow.mapSize.set(1536,1536)
 edge.position.set(1,2,-3)
 const floor=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({color:0x493e30,opacity:.21}))
 floor.receiveShadow=true;floor.rotation.x=-Math.PI/2;floor.position.y=-.001
 const content=new T.Group()
 world.add(content,ambient,main,edge,floor)
 return {world,camera,main,content}
}
const scenes=[stage(0),stage(1)]
function add(group,geo,color,x,y,z){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.78}))
 m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;group.add(m);return m
}
function lathe(g,table,color){
 return add(g,new T.LatheGeometry(table.map(v=>new T.Vector2(...v)),48),color,0,0,0)
}
function prop(row){
 const g=new T.Group()
 if(row.name==='Bowl'){
   add(g,new T.LatheGeometry([[0,-.112],[.107,-.112],[.171,-.071],[.219,.018],[.24,.105],[.207,.105],[.179,.014],[.14,-.053],[.101,-.07],[0,-.07]].map(v=>new T.Vector2(...v)),24),0xb95534,0,0,0)
   add(g,new T.CylinderGeometry(.197,.195,.01,32),0x559fa3,0,.084,0)
   const ring=add(g,new T.TorusGeometry(.227,.018,12,48),0xffdfa9,0,.098,0)
   ring.rotation.x=Math.PI/2
 }else if(row.name==='Basket'){
   const r=row.diameter/2,h=row.height/2
   lathe(g,[[0,-h],[.26,-h],[.293,-.142],[.36,.055],[r-.016,h-.028],[r,h],[r-.031,h],[.323,.018],[.25,-.148],[0,-.148]],0xb67239)
   for(const [y,ra] of [[-.149,.287],[-.085,.302],[-.03,.32],[.034,.341],[.102,.365],[.172,.384]]){
     const ring=add(g,new T.TorusGeometry(ra,.011,9,48),0xd39651,0,y,0)
     ring.rotation.x=Math.PI/2
   }
   const print=(x,z,w,d,rot=0)=>{
     const pad=add(g,new T.SphereGeometry(1,24,14),0xffefd5,x,-h-.001,z)
     pad.scale.set(w,.006,d);pad.rotation.y=rot
   }
   print(0,.041,.118,.093)
   for(const [x,z,size,rot] of [[-.105,-.073,.058,.35],[-.042,-.103,.079,.10],[.028,-.107,.087,-.05],[.098,-.078,.075,-.21],[.144,.016,.069,-.7]])print(x,z,.026,size,rot)
   g.rotation.x=row.rotationX
 }else if(row.name==='Sack'){
   const bag=lathe(g,[[0,-.145],[.079,-.143],[.106,-.071],[.104,.04],[.068,.084],[.057,.096],[.09,.145],[.073,.14],[.04,.118],[0,.112]],0xc58c48)
   bag.scale.z=1.09
   const c=add(g,new T.TorusGeometry(.063,.013,10,32),0x815337,0,.087,0)
   c.rotation.x=Math.PI/2
 }else{
   const arm=Math.abs(row.left[0]-row.right[0])/2
   for(const f of [-1,1]){
     const bar=add(g,new T.CylinderGeometry(.0225,.024,.47,18),0x805334,f*arm,0,.145)
     bar.rotation.x=Math.PI/2
   }
   add(g,new T.BoxGeometry(2*arm+.054,.078,.054),0xb78345,0,0,.37)
 }
 g.position.fromArray(row.name==='Bowl'?DB.correctedCentre:row.center)
 return g
}
function comparisonCart(){
 const g=new T.Group()
 for(const z of [-.31,.31]){
   const wheel=add(g,new T.CylinderGeometry(.17,.17,.08,32),0x4b5651,.25,.47,z)
   wheel.rotation.x=Math.PI/2
   const rim=add(g,new T.CylinderGeometry(.127,.127,.083,32),0xad7644,.25,.47,z)
   rim.rotation.x=Math.PI/2
 }
 const shaft=add(g,new T.CylinderGeometry(.035,.035,.70,16),0x4b4032,.25,.47,0)
 shaft.rotation.x=Math.PI/2
 return g
}
function draw(){
 if(!ready)return
 const w=canvas.clientWidth,h=canvas.clientHeight,half=Math.floor(w/2),aspect=half/h
 const character=model==='CH05'
 if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
 renderer.setScissorTest(true)
 for(const [i,s] of scenes.entries()){
  const {camera:cam,world,main}=s
  const target=character?V(0,.52,0):V(0,.40,0)
  const span=character?pose==='Basket'?Math.max(1.65,2.3/aspect):Math.max(1.41,1.41/aspect):Math.max(2.65,9.65/aspect)
  cam.top=span/(2*zoom);cam.bottom=-cam.top;cam.left=-aspect*cam.top;cam.right=-cam.left
  cam.position.copy(target).addScaledVector(V(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)),character?3:14)
  cam.lookAt(target);cam.updateProjectionMatrix()
  main.position.set(reverse?3:-3,5,3)
  const limit=character?1.24:5.12
  Object.assign(main.shadow.camera,{left:-limit,right:limit,top:limit,bottom:-limit,near:.2,far:16})
  main.shadow.camera.updateProjectionMatrix()
  main.shadow.bias=-.00045;main.shadow.normalBias=character?.003:.017
  renderer.setScissor(half*i,0,i?w-half:half,h);renderer.setViewport(half*i,0,i?w-half:half,h)
  renderer.clear();renderer.render(world,cam)
 }
 renderer.setScissorTest(false)
}
const props=new Map(DB.poses.map(row=>[row.name,prop(row)])),wheels=comparisonCart()
const labels={Rest:'空手 T Pose',Basket:'翻篮底',Bowl:'托碗',Sack:'捧粮袋',Push:'握车把',Plain:'笔身',Test:'试轮距'}
let clockFrame=0,controller=null
function stop(){
 cancelAnimationFrame(clockFrame);clockFrame=0
 $('play').textContent='播放'
}
function seek(time){
 if(!controller)return
 const {right,act,row}=controller
 act.paused=false;act.enabled=true
 right.mixer.setTime(Math.min(.999999,time));right.group.updateMatrixWorld(true)
 $('phase').value=Math.round(time*1000)
 $('clock').textContent=time.toFixed(2)+' 秒'
 const deviations=['Grip_L','Grip_R'].map((bone,i)=>right.group.getObjectByName(bone).getWorldPosition(V()).distanceTo(V(...(i?row.right:row.left))))
 const value=Math.max(...deviations)
 $('qa').textContent=(time<.75?'到握持终点的最大距离 ':'握点最大偏差 ')+(value<.0001?'小于 0.0001':value.toFixed(4))+' H'
 draw()
}
$('phase').oninput=()=>{stop();seek(+$('phase').value/1000)}
$('play').onclick=()=>{
 if(clockFrame){stop();return}
 const v=+$('phase').value
 const start=performance.now()-(v>=999||v===900?0:v)
 $('play').textContent='暂停'
 const tick=now=>{
   const t=Math.min(1,Math.max(0,(now-start)/1000))
   seek(t)
   if(t>=1)stop()
   else clockFrame=requestAnimationFrame(tick)
 }
 clockFrame=requestAnimationFrame(tick)
}
function switchPose(which){
 stop();controller=null
 pose=which
 if(!ready)return
 const person=model==='CH05'
 const stage=person&&lean?'lean':'fit'
 $('lean').hidden=!person
 $('lean').textContent=lean?'九材质版':'轻量版'
 $('variant').textContent=lean&&person?'顶点色试装':'Blender 试装'
 const file=model+'-'+stage
 $('glb').href=geom.get(file).url;$('glb').download=file+'.glb'
 $('glb').textContent=lean&&person?'轻量 GLB':'试装 GLB'
 const left=geom.get(model+'-raw'),right=geom.get(file)
 for(const [i,v] of [left,right].entries()){
   const content=scenes[i].content
   content.clear()
   content.add(v.group)
   const text=fmt(v.tris)+' 面　·　'+(person?'高 '+v.size.y.toFixed(2):'厚 '+v.size.y.toFixed(2))+' H'
   $(i?'fit':'raw').textContent=text
   if(v.mixer){v.mixer.stopAllAction();v.mixer.setTime(0)}
 }
 const row=DB.poses.find(p=>p.name===which)
 $('timeline').hidden=!row
 $('prop').hidden=!row
 $('prop').textContent='隐藏道具'
 if(row){
   const clip=right.animations.find(c=>c.name===which)
   if(!clip)throw Error('找不到试装动作 '+which)
   const act=right.mixer.clipAction(clip)
   act.reset().setLoop(T.LoopOnce,1);act.clampWhenFinished=true;act.play()
   right.mixer.setTime(row.time);right.group.updateMatrixWorld(true)
   controller={right,act,row}
   $('phase').value=Math.round(row.time*1000)
   $('clock').textContent=row.time.toFixed(2)+' 秒'
   const test=props.get(which)
   test.visible=true
   if(az===0&&el===.09&&which!=='Basket'){az=.78;el=.28}
   if(which==='Basket'&&az===0&&el===.09){az=.38;el=.32}
   scenes[1].content.add(test)
   const leftGrip=right.group.getObjectByName('Grip_L'),rightGrip=right.group.getObjectByName('Grip_R')
   if(!leftGrip||!rightGrip)throw Error('缺少握点')
   const a=leftGrip.getWorldPosition(V()),b=rightGrip.getWorldPosition(V())
   const max=Math.max(a.distanceTo(V(...row.left)),b.distanceTo(V(...row.right)))
   log[lean?'lean-'+which:which]={time:row.time,actual:[a.toArray(),b.toArray()],targets:[row.left,row.right],max}
   $('detail').textContent=labels[which]+'　/　'+row.prop
   $('desc').textContent=({Basket:'看篮底的白掌纹。翻转终点用直径 0.80 H 的圆篮，侧面检查双手抓住哪一侧。',Bowl:'碗位沿用实机修正，向上 0.012 H、向前 0.013 H。切到侧面检查手腕。',Sack:'看袋底是否落在两手之间，扎口处要露出。',Push:'只放两根平行车把和连接木，转到侧面检查腕部与车把交接。'})[which]
   $('qa').textContent='握点最大偏差 '+(max<.0001?'小于 0.0001':max.toFixed(4))+' H'
   $('check').textContent='仅测握点骨到目标的距离，参考值 0.02 H。隐藏道具可查看连指手型和腕部。'
 }else if(person){
   $('detail').textContent='CH05　/　双辫子'
   $('desc').textContent='同一个 Tripo 原件。右侧在 Blender 中简化、试色并绑定，切换姿势查看同一副骨架的四种握持终点。'
   $('qa').textContent='首样预算　8,000–12,000 三角形'
   $('check').textContent='对照肩膀和发辫之间的留白，再看手腕、腿和鞋。左边保持原始姿势。'
 }else{
   if(which==='Test')scenes[1].content.add(wheels)
   $('detail').textContent='PR03　/　扁六棱黄铅笔'
   $('desc').textContent='左右总长均为 8 H。右侧把原网格的直段校平，保留两端。旋转观察厚度，切换灯向检查阴影。'
   $('qa').textContent=which==='Test'?'双轮外宽 0.70 H　/　平顶 0.90 H':'首样预算　1,500–2,500 三角形'
   $('check').textContent=which==='Test'?'按轮距放置静态量具。两边各余 0.10 H，实际通车另看桥面试装。':'以整笔中点为零，木尖在左，杆身可承托段从 −3 到 +3.5 H。'
 }
 document.querySelectorAll('[data-pose]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.pose===which)))
 draw()
}
function home(){az=model==='CH05'?0:-.13;el=model==='CH05'?.09:.69;zoom=1;reverse=false;draw()}
function select(id){
 model=id
 $('name').textContent=(id==='CH05'?'双辫子':'黄铅笔')
 const choices=id==='CH05'?['Rest','Basket','Bowl','Sack','Push']:['Plain','Test']
 $('tools').replaceChildren(...choices.map(k=>{
  const b=document.createElement('button');b.dataset.pose=k;b.textContent=labels[k];b.onclick=()=>switchPose(k);return b
 }))
 document.querySelectorAll('[data-model]').forEach(e=>e.setAttribute('aria-pressed',String(id===e.dataset.model)))
 for(const [link,key] of [['orig','raw'],['glb','fit']]){
  const f=id+'-'+key
  $(link).href=geom.get(f).url;$(link).download=f+'.glb'
 }
 home();switchPose(choices[0])
}
async function read(key,b64){
 const [id,version]=key.split('-')
 const bytes=Uint8Array.from(atob(b64),ch=>ch.charCodeAt(0))
 const data=await loader.parseAsync(bytes.buffer,'')
 const obj=data.scene,group=new T.Group()
 group.add(obj)
 let tris=0
 const raw=version==='raw'
 obj.traverse(n=>{
   if(!n.isMesh)return
   n.frustumCulled=false;n.castShadow=n.receiveShadow=true
   if(raw)n.material=new T.MeshStandardMaterial({color:0xe6ded0,roughness:.71,side:T.DoubleSide})
   tris+=(n.geometry.index||n.geometry.getAttribute('position')).count/3
 })
 if(raw){
  obj.rotation.y=-Math.PI/2
  if(id==='PR03')obj.rotation.x=-Math.PI/2
  const bbox=new T.Box3().setFromObject(obj,true),s=bbox.getSize(V())
  const scale=id==='CH05'?1.02/s.y:8/s.x
  obj.scale.multiplyScalar(scale)
  const center=bbox.getCenter(V())
  obj.position.set(-center.x*scale,-bbox.min.y*scale,-center.z*scale)
 }
 group.updateMatrixWorld(true)
 const size=new T.Box3().setFromObject(group,true).getSize(V())
 geom.set(key,{group,tris,size,animations:data.animations,mixer:data.animations.length?new T.AnimationMixer(obj):null,url:URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}))})
 log[key]={tris,size:size.toArray(),clips:data.animations.map(c=>c.name)}
}
async function start(){
 await Promise.all(Object.entries(DB.models).map(([k,v])=>read(k,v)))
 ready=true
 $('loading').hidden=true
 for(const b of document.querySelectorAll('[data-model]'))b.onclick=()=>select(b.dataset.model)
 $('side').onclick=()=>{az=Math.PI*.5;el=.07;zoom=model==='CH05'?1.05:1.95;draw()}
 $('lean').onclick=()=>{lean=!lean;switchPose(pose)}
 $('prop').onclick=()=>{
   const g=props.get(pose)
   if(!g)return
   g.visible=!g.visible;$('prop').textContent=g.visible?'隐藏道具':'显示道具';draw()
 }
 $('angle').onclick=()=>{az=.83;el=model==='CH05'?.28:.45;zoom=1;draw()}
 $('reset').onclick=home
 $('lighting').onclick=()=>{reverse=!reverse;draw()}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}}
 canvas.onpointermove=e=>{if(drag?.id!==e.pointerId)return;az-=(e.clientX-drag.x)*.009;el=T.MathUtils.clamp(el+(e.clientY-drag.y)*.008,-.24,1.54);drag.x=e.clientX;drag.y=e.clientY;draw()}
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null}
 canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.65,4);draw()}
 window.onresize=draw
 window.sampleMetrics=log
 if(location.search.includes('inspect')){
   window.measureModel=()=>{
     const s=scenes[1],c=s.content,stats={position:pose,lean}
     const vis=s.world.children.map(e=>e.visible)
     const props=c.children.slice(1).map(e=>[e,e.visible])
     for(const e of s.world.children)if(e.isMesh)e.visible=false
     for(const [e] of props)e.visible=false
     renderer.shadowMap.enabled=false
     renderer.info.reset()
     renderer.setScissorTest(false);renderer.setViewport(0,0,canvas.clientWidth,canvas.clientHeight)
     renderer.clear();renderer.render(s.world,s.camera)
     stats.calls=renderer.info.render.calls
     stats.tris=renderer.info.render.triangles
     renderer.shadowMap.enabled=true
     s.world.children.forEach((e,i)=>e.visible=vis[i])
     for(const [e,v] of props)e.visible=v
     draw()
     return stats
   }
 }
 select(location.hash==='#PR03'?'PR03':'CH05')
}
start().catch(e=>{$('loading').hidden=false;$('loading').textContent='未能读取样件。'+e.message;console.error(e)})

