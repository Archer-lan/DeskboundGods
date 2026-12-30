import {story} from './story.js'
import {postcard} from './postcard.js'
import {breathe} from './opening.js'
import {display} from './display.js'
const id=s=>document.getElementById(s)
const ease=(t,a,b)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)}
function shot(x,z,y,zoom,yaw,pitch,fov=30){return {focus:{x,z},y,zoom,yaw,pitch,fov}}
function mix(a,b,k){
  const v=(x,y)=>x+(y-x)*k
  return shot(v(a.focus.x,b.focus.x),v(a.focus.z,b.focus.z),v(a.y,b.y),v(a.zoom,b.zoom),v(a.yaw,b.yaw),v(a.pitch,b.pitch),v(a.fov,b.fov))
}
export function install({desk,controls,canvas,lab,observe,paused,state,command,resume,low,resize}){
  const cover=id('cover'), home=id('home')
  let mode='',time=0,activate,origin,age=0,dest=null
  const journal=story({desk,controls,resume,state,paused,visit,see,lab,observe})
  for(let i=0;i<27;i++){
    const speck=document.createElement('i')
    const d=1+(i*139%5)*.81
    speck.className='mote'
    speck.style.cssText='left:'+(i*67.14%100)+'%;top:'+(i*43.61%115)+'%;--d:'+d+'px;--t:'+(9+i%9)+'s;--delay:-'+(i*10.91%17)+'s'
    cover.prepend(speck)
  }
  display({desk,controls,low,resize,onCalm(){
    if(mode==='intro'||mode==='back')desk.reset(true)
    if(mode==='look')desk.take(dest)
    if(mode!=='title')mode=''
  }})
  const motion=()=>!desk.calm
  const narrow=()=>Math.max(1,1.45/desk.camera.aspect)
  const hero=()=>{
    const aspect=desk.camera.aspect,a=aspect<=1?14:39,k=a*Math.PI/180
    const upright=aspect<=1,w=upright?.06:Math.min(1.15,Math.max(.66,aspect*.4))
    return shot(-1.2-w*Math.cos(k),.155-w*Math.sin(k),upright?.46+.55/aspect:.448,2.52*narrow(),a,upright?12:7,32)
  }
  function start(story){
    if(mode!=='title')return
    activate(); cover.hidden=true;timeAtStart=time
    mode=''; time=0
    if(story && motion()){mode='intro';origin=desk.frame()}
    else desk.reset(true)
    canvas.focus({preventScroll:true})
  }
  let timeAtStart=0
  function visit(person){
    if(controls.active||paused()||state().night.review>=0)return
    mode=''
    desk.interrupt();desk.toggle(person,true)
    canvas.focus({preventScroll:true})
  }
  function see(kind){
    if(controls.active||paused()||!kind||state().night.review>=0)return
    const s=state(), v=s.hazard.victims.find(v=>v.stage==='water'||v.stage==='climb')
    if(kind==='rescue'&&v){visit(v.id);return}
    const shots={wish:shot(-1.69,-2.59,.57,6.25*narrow(),-5,28),feast:shot(-2.8,-6.9,.56,9.4*narrow(),7,37),invite:shot(8.25,7.8,2.15,13,0,36)}
    dest=shots[kind]
    if(!dest)return
    origin=desk.frame();age=0
    desk.interrupt(false)
    if(motion())mode='look'
    else {desk.take(dest);mode=''}
  }
  function overview(){
    if(controls.active||paused())return
    if(state().night.review>=0)command({type:'interrupt'})
    origin=desk.frame();age=0
    if(motion()){desk.interrupt(false);mode='back'}else{mode='';desk.reset(true)}
    canvas.focus({preventScroll:true})
  }
  function grab(){
    if(mode==='title'){start(false);return}
    if(mode){desk.interrupt(false);mode=''}
  }
  canvas.addEventListener('pointerdown',grab,true)
  canvas.addEventListener('wheel',grab,{capture:true,passive:true})
  id('begin').onclick=()=>start(true)
  id('whole').onclick=()=>start(false)
  home.onclick=overview
  window.addEventListener('keydown',e=>{
    if(e.repeat||paused()||e.ctrlKey||e.altKey||e.metaKey||controls.active)return
    if(mode==='title'&&['Space','Enter'].includes(e.code)&&!e.target.closest?.('button')){e.preventDefault();start(true)}
    if(mode!=='title'&&e.code==='Home'){e.preventDefault();overview()}
  })
  function frame(s,ui,dt){
    const centered=!desk.follow&&Math.abs(desk.yaw)<.01&&Math.abs(desk.pitch-38)<.01&&
      Math.abs(desk.zoom-desk.maxZoom())<.02&&Math.hypot(desk.focus.x-.45,desk.focus.z-.45)<.01
    home.hidden=mode==='title'||mode==='back'||!!controls.active||desk.home||centered||!!desk.returning||s.night.review>=0
    journal.tick(s,ui,mode)
  }
  frame.stop=()=>{mode='';cover.hidden=true}
  frame.page=journal.page
  frame.photo=(render,show)=>postcard({canvas,state,render,show})
  frame.filming=()=>!!mode
  frame.title=()=>mode==='title'
  frame.escape=()=>{
    if(mode==='title'){start(false);return true}
    if(mode==='intro'||mode==='look'){overview();return true}
    return false
  }
  // Store the tracking move alongside the world. No side channel, and a
  // player who interrupted the shot never gets pulled back on reload.
  desk.flight=()=>['intro','look','back'].includes(mode)?{mode,origin,dest:mode==='look'?dest:null,age,timeAtStart}:null
  frame.open=(fresh,sound,saved)=>{
    activate=sound
    const move=saved?.flight
    if(move&&!desk.roll&&!desk.follow){
      if(motion()){
        mode=move.mode;origin=move.origin;dest=move.dest;age=move.age;timeAtStart=move.timeAtStart
      }else if(move.mode==='look')desk.take(move.dest)
      else desk.reset(true)
    }
    if(fresh&&(!lab&&!observe||new URLSearchParams(location.search).has('intro'))){
      desk.stop()
      mode='title';cover.hidden=false
      desk.take(hero())
    }
  }
  frame.camera=(s,ui,dt)=>{
    breathe(mode==='title'?time:timeAtStart,mode==='title'&&motion()?1:mode==='intro'?1-ease(ui.time,0,1.55):0)
    if(!mode)return
    if(mode==='title'){
      time+=dt
      const p=hero()
      if(motion()){p.yaw+=Math.sin(time*.39)*1.65;p.y+=Math.cos(time*.72)*.007}
      desk.take(p)
      return
    }
    if(mode==='look'){
      const k=ease(age+=dt,0,.8)
      desk.take(dolly(origin,dest,k))
      if(k>=1)mode=''
      return
    }
    let view,k
    if(mode==='intro'){
      const t=ui.time,d=narrow()
      const track=shot(-1.87,-2.56,.495,3.83*d,8,23,34)
      const wide=shot(-1.88,-2.65,.486,5.9*d,6,20)
      view=mix(mix(origin,track,ease(t,0,3.12)),wide,ease(t,3.76,6.3))
      k=ease(t,7.55,10.3)
    }else {view=origin;k=ease(age+=dt,0,.74)}
    if(k>=1){mode='';desk.reset(true)}
    else desk.take(dolly(view,desk.overview(),k))
  }
  return frame
}
// Interpolate scale uniformly. Cross the larger distances on the wider end of the move.
function dolly(a,b,t){
  const z=a.zoom*Math.pow(b.zoom/a.zoom,t)
  const k=Math.abs(b.zoom-a.zoom)<.001?t:(z-a.zoom)/(b.zoom-a.zoom)
  const v=mix(a,b,t),dist=Math.hypot(a.focus.x-b.focus.x,a.focus.z-b.focus.z)
  v.focus=mix(a,b,k).focus
  v.zoom=z+Math.sin(Math.PI*t)**2*Math.min(5,Math.max(0,dist-5)*.4)
  return v
}
