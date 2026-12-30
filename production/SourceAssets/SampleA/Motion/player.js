import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {makeRig} from './rig.js'
import {makeWater} from './water.js'
import {makeRoute} from './route.js'

const $=s=>document.getElementById(s)
const all=s=>[...document.querySelectorAll(s)]
const probe=new URLSearchParams(location.search).has('check')
const {clamp,smoothstep:smooth,degToRad}=T.MathUtils
const startFrame=132,endFrame=389
const V=(...x)=>new T.Vector3(...x)
const mark=(query,pred)=>all(query).forEach(b=>b.setAttribute('aria-pressed',String(pred(b))))
const nr=x=>Number(x.toFixed(3))
async function main(){
 const raw=JSON.parse($('data').textContent),loader=new GLTFLoader()
 const load=k=>loader.parseAsync(Uint8Array.from(atob(raw[k]),c=>c.charCodeAt(0)).buffer,'')
 const [{scene:fit,animations},{scene:pencil},{scene:stack}]=await Promise.all(['body','pencil','stack'].map(load))
 const canvas=$('desk'),renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:probe})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.04,120)
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.toneMapping=T.NeutralToneMapping
 renderer.toneMappingExposure=.92
 renderer.setPixelRatio(Math.min(1.65,devicePixelRatio))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 const sky=document.createElement('canvas')
 sky.width=2;sky.height=512
 const ctx=sky.getContext('2d'),wash=ctx.createLinearGradient(0,0,0,512)
 wash.addColorStop(0,'#314952');wash.addColorStop(.26,'#9a7360');wash.addColorStop(1,'#583626')
 ctx.fillStyle=wash;ctx.fillRect(0,0,2,512)
 scene.background=new T.CanvasTexture(sky)
 scene.background.colorSpace=T.SRGBColorSpace
 const ambient=new T.HemisphereLight(0xffecd2,0xdfc0a2,1.78)
 const sun=new T.DirectionalLight(0xfff3db,1.95)
 sun.position.set(6,18,-8)
 sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 sun.shadow.bias=-.00025;sun.shadow.normalBias=.022
 Object.assign(sun.shadow.camera,{left:-20,right:20,top:19,bottom:-19,near:1,far:56})
 sun.shadow.camera.updateProjectionMatrix()
 scene.add(ambient,sun)
 // Lighting study on the exact same pose. Keep the original pools shader
 // and the sun's world-space direction, intensity and shadow in R4a mode.
 const edge=new T.DirectionalLight(0xffecce,1.08)
 edge.position.set(-5,3.5,1.25)
 const fill=new T.DirectionalLight(0xe1f2ff,.86)
 fill.position.set(3,1.8,5)
 scene.add(edge,fill)
 function lighting(soft){
   ambient.intensity=soft?1.23:1.78
   ambient.color.set(soft?0xfff9f2:0xffecd2)
   ambient.groundColor.set(soft?0xf6dbc6:0xdfc0a2)
   edge.visible=fill.visible=soft
   renderer.toneMappingExposure=soft?.85:.92
   $('light').setAttribute('aria-pressed',String(soft))
 }
 lighting(true)
 const route=makeRoute(scene,fit,raw.inputs)
 const {bowl,anchor}=route
 stack.position.set(-.8,0,-1.6)
 stack.traverse(o=>{if(o.isMesh)o.receiveShadow=o.castShadow=true})
 scene.add(stack)
 const pen=scene.getObjectByName('yellow pencil')
 const cover=pen.material
 pencil.traverse(o=>{
  if(o.isMesh){
   o.castShadow=o.receiveShadow=true
   o.material.onBeforeCompile=cover.onBeforeCompile
   o.material.customProgramCacheKey=cover.customProgramCacheKey
  }
 })
 pencil.position.y=-.15
 pen.add(pencil)
 const animate=makeRig(fit,animations,bowl)
 const water=makeWater(scene,bowl)
 let frame=244,enabled=true,view='stage',yaw=0,tilt=0,zoom=1,drag=null,playing=false,speed=1
 let cue,pose,effect,prev=0,loop=0,active=false
 const resize=()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   renderer.setSize(w,h,false)
   camera.aspect=w/h
   camera.updateProjectionMatrix()
   if(active)draw()
 }
 function cameraAt(c){
  const t=c.frame,target=c.position.clone()
  const bowlFocus=anchor.localToWorld(V(0,.52,.28))
  const margin=Math.max(1,1.08/camera.aspect)
  let a,b,d
  if(view==='desk'){
    target.set(.45,.35,-.45)
    d=32*Math.max(1,1.68/camera.aspect)
    a=0;b=degToRad(38)
  }else if(view==='follow'){
    target.y+=.45
    d=12;a=0;b=degToRad(38)
  }else if(view==='hand'){
    target.copy(bowlFocus)
    a=c.yaw+1.06;b=.38;d=1.85*margin
  }else{
    const byCap=smooth(t,139,164)-smooth(t,191,215),byPlot=smooth(t,312,344)-smooth(t,374,389)
    const walking=smooth(t,191,227)-smooth(t,300,344)
    target.y+=.49-.045*byCap
    target.x+=.14*walking-.1*(1-smooth(t,132,150))
    target.z-=.32*byCap+.26*byPlot
    // Wide side arc at the inlet. Cut to the path when the full bowl turns.
    if(t<195)a=4.54-.35*smooth(t,132,192)
    else if(t<333)a=1.92-1.24*smooth(t,197,243)-.64*smooth(t,286,329)
    else a=4.59-.34*smooth(t,334,372)+.31*smooth(t,377,389)
    b=.33+.215*byCap+.25*byPlot
    d=(3.28+.62*byCap+.5*byPlot)*margin
  }
  a+=yaw;b=clamp(b+tilt,.05,1.53);d=clamp(d/zoom,.84,100)
  camera.position.set(target.x+d*Math.cos(b)*Math.sin(a),target.y+d*Math.sin(b),target.z+d*Math.cos(b)*Math.cos(a))
  camera.lookAt(target);camera.updateMatrixWorld()
 }
 const flow=n=>nr(n/32000)
 function draw(){
  cue=route.sample(frame,enabled)
  pen.material.visible=!enabled;pen.castShadow=!enabled;pencil.visible=enabled
  if(enabled)pose=animate(cue)
  else pose=null
  anchor.updateMatrixWorld(true)
  effect=water(cue,enabled)
  cameraAt(cue)
  renderer.render(scene,camera)
  $('scrub').value=frame
  $('now').textContent=((frame-startFrame)/20).toFixed(2).padStart(5,'0')
  $('step').textContent='第 '+cue.tick+' 步'
  $('flow').textContent='瓶盖 '+flow(cue.capUnits)+' 碗　手中 '+flow(cue.bowlUnits)+' 碗　第一畦 '+flow(cue.plotUnits)+' 碗'
  const phase=frame<155?0:frame<195?1:frame<337?2:frame<377?3:4
  $('tag').textContent=(enabled?'试装':'灰盒')+'　0'+(phase+1)
  $('caption').textContent=['空碗走向瓶盖','蹲下，碗沿探入水面','一碗水端回田边','倾碗浇向苗根','第一畦收到一碗水'][phase]
  mark('#marks button',b=>b===all('#marks button')[phase])
 }
 function halt(){
  cancelAnimationFrame(loop)
  playing=false
  $('play').innerHTML=frame>=endFrame?'<span>↺</span> 重播':'<span>▶</span> 播放'
 }
 function seek(t){frame=clamp(t,startFrame,endFrame);halt();draw()}
 function go(){
  if(playing){halt();return}
  if(frame>=endFrame)frame=startFrame
  playing=true;prev=performance.now()
  $('play').innerHTML='<span>Ⅱ</span> 暂停'
  const tick=now=>{
    if(!playing)return
    frame=Math.min(endFrame,frame+Math.max(0,Math.min(100,now-prev))*.02*speed)
    prev=now;draw()
    if(frame>=endFrame)halt()
    else loop=requestAnimationFrame(tick)
  }
  loop=requestAnimationFrame(tick)
 }
 const home=()=>{zoom=1;tilt=yaw=0;draw()}
 const mode=(isSample)=>{enabled=isSample;mark('[data-fit]',b=>!!Number(b.dataset.fit)===enabled);draw()}
 const lens=(cam)=>{view=cam;mark('[data-camera]',b=>b.dataset.camera===view);home()}
 for(const b of all('[data-t]'))b.onclick=()=>seek(+b.dataset.t)
 for(const b of all('[data-camera]'))b.onclick=()=>lens(b.dataset.camera)
 for(const b of all('[data-fit]'))b.onclick=()=>mode(b.dataset.fit==='1')
 $('speed').onclick=()=>{speed=({1:.5,.5:.25,.25:1})[speed];$('speed').textContent=speed+' ×'}
 $('scrub').oninput=e=>seek(+e.target.value)
 $('light').onclick=()=>{lighting(!edge.visible);draw()}
 $('reset').onclick=canvas.ondblclick=home
 $('play').onclick=go
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(e.code==='Space'){
   if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
   e.preventDefault();if(!e.repeat)go()
  }
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();seek(Math.round(frame)+(e.key==='ArrowLeft'?-1:1))}
 })
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}}
 canvas.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return
  yaw-=(e.clientX-drag.x)*.009;tilt=clamp(tilt+(e.clientY-drag.y)*.008,-1.3,1.35)
  drag.x=e.clientX;drag.y=e.clientY;draw()
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null}
 canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.48,4);draw()}
 window.onresize=resize
 document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})
 const autoplay=!probe&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(autoplay)frame=startFrame
 resize();active=true;draw()
 if(probe)window.qa={lighting,route,scene,camera,renderer,fit,anchor,bowl,animate,water,seek,mode,lens,draw,go,halt,
   get value(){return {frame,playing,cue,pose,effect,view,enabled}}}
 // Keep startup shader compilation outside the playback clock. Present the
 // empty bowl before accepting input or starting the timeline.
 if(autoplay){
  await new Promise(requestAnimationFrame)
  await new Promise(requestAnimationFrame)
 }
 $('loading').hidden=true
 if(autoplay)go()
}
main().catch(error=>{console.error(error);$('loading').textContent='回放加载失败。'+error.message})

