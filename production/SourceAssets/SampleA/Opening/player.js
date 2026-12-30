import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {makeOpening} from './scene.js'
import {makeGesture} from './gesture.js'
import {measurePalm} from './visibility.js'

const $=s=>document.getElementById(s)
const all=s=>[...document.querySelectorAll(s)]
const probe=new URLSearchParams(location.search).has('check')
const {clamp,smoothstep:smooth,degToRad}=T.MathUtils
const startFrame=0,endFrame=200
const V=(...x)=>new T.Vector3(...x)
const mark=(query,pred)=>all(query).forEach(b=>b.setAttribute('aria-pressed',String(pred(b))))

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
 const sun=new T.DirectionalLight(0xfff0dc,1.88)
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

 }
 lighting(true)
 const route=makeOpening(scene,fit,pencil,(body,basket)=>makeGesture(body,animations,basket))
 stack.position.set(-.8,0,-1.6)
 stack.traverse(o=>{if(o.isMesh)o.receiveShadow=o.castShadow=true})
 scene.add(stack)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let frame=36,enabled=true,fed=false,view='stage',yaw=0,tilt=0,zoom=1,drag=null,playing=false,speed=1
 let cue,prev=0,loop=0,active=false
 const marks=[
   [[0,4,'空篮','两手托着空篮'],[9,18,'翻转','翻过篮口'],[27,38,'掌纹','篮底朝上，轻轻晃动'],[53,63,'回正','篮口重新朝上'],[100,137,'再举','还没有食物，再举一次']],
   [[0,32,'举篮','双辫子举起空篮'],[40,40,'饼干','饼干落到桌上'],[41,54,'离开','篮子放回原位，走向饼干'],[64,76,'带回','带回这一块饼干'],[93,104,'分食','六人吃到第一餐']]
 ]
 const branch=b=>{
   fed=b
   mark('[data-branch]',node=>!!Number(node.dataset.branch)===b)
   $('hint').textContent=b?'饼干落在左侧。离开篮子后，切回灰盒观察分食。':'双辫子举起救济篮。转动镜头，看篮底的手掌。'
   for(const [i,node] of all('#marks button').entries()){
     const [,t,label]=marks[+b][i]
     node.innerHTML='<b>0'+(i+1)+'</b>'+label
     node.setAttribute('title','跳到 '+(t/20).toFixed(2)+' 秒')
   }
 }
 branch(false)
 const resize=()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   renderer.setSize(w,h,false)
   camera.aspect=w/h
   camera.updateProjectionMatrix()
   if(active)draw()
 }
 function cameraAt(c){
  const target=c.position.clone()
  const margin=Math.max(1,1.09/camera.aspect)
  const widening=fed?smooth(frame,29,46)-smooth(frame,82,108):0
  let a,b,d
  if(view==='desk'){
    target.set(.45,.35,-.45);d=clamp(54/camera.aspect,32,48)
    a=0;b=degToRad(38)
  }else if(view==='follow'){
    target.y+=.52
    d=12;a=0;b=degToRad(38)
  }else if(view==='front'){
    target.y+=.48;target.z+=.31
    a=0;b=.39;d=2.91*margin
  }else{
    target.set(-1.86-.95*widening,.523-.12*widening,4.49+.21*widening)
    a=-.80+.57*widening;b=.46+.17*widening
    d=(3.31+1.59*widening)*margin
  }
  a+=yaw;b=clamp(b+tilt,.05,1.53);d=clamp(d/zoom,.84,100)
  camera.position.set(target.x+d*Math.cos(b)*Math.sin(a),target.y+d*Math.sin(b),target.z+d*Math.cos(b)*Math.cos(a))
  camera.lookAt(target);camera.updateMatrixWorld()
 }
 function draw(){
  cue=route.sample(frame,enabled,fed)
  cameraAt(cue)
  renderer.render(scene,camera)
  $('scrub').value=frame
  $('now').textContent=(frame/20).toFixed(2).padStart(5,'0')
  $('step').textContent='第 '+cue.tick+' 步'
  const phase=marks[+fed].findLastIndex(([t])=>frame>=t)
  $('flow').textContent=(cue.motion==='basket'?'手持救济篮':'救济篮归位')+'　余粮 '+cue.aid+' 份　已分食 '+cue.eaten+' 份'
  $('tag').textContent=(cue.usingFit?'试装':'灰盒')+'　0'+(phase+1)
  $('caption').textContent=fed&&cue.tick>=158?'第一餐后，双辫子停下来':marks[+fed][phase][3]
  const buttons=all('#marks button')
  mark('#marks button',b=>b===buttons[phase])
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
 const mode=(isSample)=>{enabled=isSample;lighting(enabled);mark('[data-fit]',b=>!!Number(b.dataset.fit)===enabled);draw()}
 const lens=(cam)=>{view=cam;mark('[data-camera]',b=>b.dataset.camera===view);home()}
 for(const [i,b] of all('#marks button').entries())b.onclick=()=>seek(marks[+fed][i][1])
 for(const b of all('[data-branch]'))b.onclick=()=>{
   const next=b.dataset.branch==='1'
   if(fed===next)return
   halt()
   branch(next)
   frame=0;draw()
   if(!reduced)go()
 }
 for(const b of all('[data-camera]'))b.onclick=()=>lens(b.dataset.camera)
 for(const b of all('[data-fit]'))b.onclick=()=>mode(b.dataset.fit==='1')
 $('speed').onclick=()=>{speed=({1:.5,.5:.25,.25:1})[speed];$('speed').textContent=speed+' ×'}
 $('scrub').oninput=e=>seek(+e.target.value)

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
 const autoplay=!probe&&!reduced
 if(autoplay)frame=startFrame
 resize();active=true;draw()
 if(autoplay){
   await new Promise(requestAnimationFrame)
   await new Promise(requestAnimationFrame)
 }
 if(probe)window.qa={route,scene,camera,renderer,fit,seek,mode,lens,draw,go,halt,
   branch(b){halt();branch(b);draw()},
   measure(){return measurePalm(renderer,scene,camera,cue.usingFit?route.basket:route.original)},
   get value(){return {frame,playing,cue,view,enabled,fed}}}
 $('loading').hidden=true
 if(autoplay)go()
}
main().catch(error=>{console.error(error);$('loading').textContent='回放加载失败。'+error.message})

