import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {openScene} from './scene.js'

const $=s=>document.getElementById(s)
const all=s=>[...document.querySelectorAll(s)]
const probe=new URLSearchParams(location.search).has('check')
const {clamp,smoothstep:smooth,degToRad}=T.MathUtils
const startFrame=0,endFrame=200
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
 // and the sun's world-space direction, intensity and shadow in R4b mode.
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
 const route=openScene(scene,fit,animations,pencil)
 stack.position.set(-.8,0,-1.6)
 stack.traverse(o=>{if(o.isMesh)o.receiveShadow=o.castShadow=true})
 scene.add(stack)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let frame=24,enabled=true,view='stage',yaw=0,tilt=0,zoom=1,drag=null,playing=false,speed=1
 let cue,prev=0,loop=0,active=false
 const marks=[
   [0,24,'探篮','篮里空了'],
   [37,51,'摊手','双辫子摊开两手'],
   [60,65,'轻敲','黄帽子敲了敲碟子'],
   [80,93,'放碟','空碟落到祭坛上'],
   [102,126,'合掌','孩子低头，身旁的人也停下来'],
   [140,153,'抬头','他在看你']
 ]
 $('marks').append(document.createElement('button'))
 $('marks').style.gridTemplateColumns='repeat(6,1fr)'
 for(const [i,b] of all('#marks button').entries()){
    const [,t,label]=marks[i]
    b.innerHTML='<b>0'+(i+1)+'</b>'+label
    b.title='跳到 '+(t/20).toFixed(2)+' 秒'
 }
 const resize=()=>{
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   renderer.setSize(w,h,false)
   camera.aspect=w/h
   camera.updateProjectionMatrix()
   if(active)draw()
 }
 function cameraAt(c){
  const target=new T.Vector3()
  const margin=Math.max(1,1.38/camera.aspect)
  let a,b,d
  if(view==='desk'){
    target.set(.45,.35,-.45);d=clamp(54/camera.aspect,32,58)
    a=0;b=degToRad(38)
  }else if(view==='front'){
    target.set(-2.79,.485,3.02)
    a=.55;b=.50;d=3.35*margin
  }else if(view==='follow'){
    const approach=smooth(frame,0,59)
    target.set(-1.20,.51,.28+2.36*approach)
    a=.92-1.16*approach;b=.37+.25*approach;d=(4.58-1.14*approach)*margin
  }else{
    const n=smooth(frame,20,88),e=smooth(frame,92,160)
    target.set(-2.398+.436*n,.50+.01*n,2.94-.17*n)
    a=.45-.26*n-.17*e;b=.47+.09*n-.038*e
    d=(4.99+.49*n-.16*e)*Math.max(1,1.75/camera.aspect)
  }
  a+=yaw;b=clamp(b+tilt,.05,1.53);d=clamp(d/zoom,.84,100)
  camera.position.set(target.x+d*Math.cos(b)*Math.sin(a),target.y+d*Math.sin(b),target.z+d*Math.cos(b)*Math.cos(a))
  camera.lookAt(target);camera.updateMatrixWorld()
 }
 function draw(){
  cue=route.sample(frame,enabled)
  cameraAt(cue)
  renderer.render(scene,camera)
  $('scrub').value=frame
  $('now').textContent=(frame/20).toFixed(2).padStart(5,'0')
  $('step').textContent='第 '+cue.tick+' 步'
  const phase=marks.findLastIndex(([t])=>frame>=t)
  $('flow').textContent=cue.cues.seated?'空碟在祭坛上':'空碟在黄帽子手里'
  $('tag').textContent=(enabled?'试装':'灰盒')+'　0'+(phase+1)
  $('caption').textContent=marks[phase][3]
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
 const mode=(isSample)=>{enabled=isSample;lighting(true);mark('[data-fit]',b=>!!Number(b.dataset.fit)===enabled);draw()}
 const lens=(cam)=>{view=cam;mark('[data-camera]',b=>b.dataset.camera===view);home()}
 for(const [i,b] of all('#marks button').entries())b.onclick=()=>seek(marks[i][1])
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
   get value(){return {frame,playing,cue,view,enabled}}}
 $('loading').hidden=true
 if(autoplay)go()
}
main().catch(error=>{console.error(error);$('loading').textContent='回放加载失败。'+error.message})
