const by=id=>document.getElementById(id)
const key='DeskboundGods-display-v1'
function read(){
  try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}
}
const prefs=read()
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
export function density(low=false){
 const target=low||prefs.lite===true?921600:2073600
 return Math.min(low||prefs.lite===true?1:Math.max(1.3,devicePixelRatio),Math.sqrt(target/Math.max(1,innerWidth*innerHeight)))
}
export function display({desk,controls,low,resize,onCalm}){
 const full=by('screenSize'),calm=by('calm'),quality=by('detail'),tip=by('displayTip'),corner=by('expand')
 const allowed=document.fullscreenEnabled
 const hint='画面卡顿时可以试试轻量模式。开启减少镜头移动后，切换视角会直接到达。'
 const push=(el,active,label=active?'开':'关')=>{
   el.lastElementChild.textContent=label
   el.setAttribute('aria-pressed',String(active))
 }
 const sync=()=>{
   const wide=!!document.fullscreenElement
   const quiet=prefs.calm??reduce.matches
   desk.calm=quiet
   document.body.classList.toggle('still',quiet)
   push(calm,quiet)
   push(quality,!low&&!prefs.lite,low||prefs.lite?'轻量':'精细')
   push(full,wide)
   corner.title=wide?'退出全屏 (F)':'全屏 (F)'
   corner.setAttribute('aria-label',corner.title)
   corner.hidden=!allowed
   full.disabled=!allowed
   quality.disabled=low
   if(!allowed)full.lastElementChild.textContent='窗口模式'
   tip.textContent=low?'当前设备使用轻量模式。开启减少镜头移动后，切换视角会直接到达。':hint
 }
 function save(){
   sync()
   try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}
 }
 calm.onclick=()=>{prefs.calm=!desk.calm;save();if(desk.calm)onCalm()}
 quality.onclick=()=>{prefs.lite=!prefs.lite;save();resize()}
 async function expand(){
   if(!allowed||controls.active)return
   try{
     if(document.fullscreenElement)await document.exitFullscreen()
     else await document.documentElement.requestFullscreen({navigationUI:'hide'})
   }catch{tip.textContent='这个窗口暂时无法全屏。可以在浏览器中单独打开游戏。'}
 }
 full.onclick=corner.onclick=expand
 window.addEventListener('keydown',e=>{
   if(e.code==='KeyF'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing&&allowed){
     e.preventDefault();expand()
   }
 })
 document.addEventListener('fullscreenchange',sync)
 reduce.addEventListener('change',sync)
 sync()
}
