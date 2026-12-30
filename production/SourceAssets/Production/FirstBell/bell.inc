// This small script must run before the main bundle. If the connection
// ends inside that script, a DOMContentLoaded listener in it never runs.
window.firstBell=(()=>{
 const sums=__FINGERPRINTS__
 const el=id=>document.getElementById(id)
 const text=['铺开桌布','摆好小村庄','打开针线篮','叫醒小村民','收好桌边的小物件','点亮桌灯','准备好了']
 const cards={
   webgl:['画面没能点亮','需要 WebGL 2 才能显示村庄。请在浏览器中开启硬件加速。'],
   browser:['浏览器需要更新','请用新版 Chrome、Edge 或 Firefox 重新打开游戏。'],
   file:['游戏文件不完整',location.protocol==='file:'?'请重新解压完整的游戏文件，再打开游戏。':'请检查网络，再试一次。'],
   model:['村庄没能拼起来','模型没有正确打开。请重新载入完整的游戏。'],
   scene:['画面还没准备好','请关闭占用显卡的其他页面，然后重新载入。']
 }
 let signal,finished=false,sealed=false,stage=0,timer=0,owner=false
 const stopKeys=e=>{
   if(e.target?.closest?.('#bellWait,#retry'))return
   if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.key==='Tab')return
   if(['Space','Enter','NumpadEnter','Escape','Home','End','KeyV','KeyQ','KeyE','KeyF','KeyT','KeyR','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.code)){
     e.preventDefault()
     e.stopImmediatePropagation()
   }
 }
 document.addEventListener('DOMContentLoaded',()=>{if(!sealed)api.fail('file')},{once:true})
 const later=()=>{
   if(finished||api.stopped||!el('bellWait'))return
   const box=el('bellWait')
   box.firstElementChild.textContent=sealed?'画面还在准备，可以继续等候':'仍在接收游戏文件，收到后会自动继续'
   box.hidden=false
   el('bellRetry').onclick=()=>location.reload()
 }
 const clear=()=>{
   clearTimeout(timer)
   if(el('bellWait'))el('bellWait').hidden=true
 }
 const api={
   assets:new Promise(ok=>signal=ok),
   stopped:false,
   part(n){
     if(finished||api.stopped||n<stage)return
     stage=n;clear()
     const b=el('boot')
     if(b){
       if(!owner){
          owner=true
          for(const k of ['keydown','keyup'])window.addEventListener(k,stopKeys,true)
       }
       b.dataset.step=n
       b.querySelectorAll('.ribbon i').forEach((node,i)=>node.classList.toggle('lit',i<n))
       if(el('worklight'))el('worklight').textContent=text[n]
     }
     timer=setTimeout(later,5200)
   },
   receive(i,data){
     const [length,sum]=sums[i]
     let value=0
     if(data?.length===length){
       for(let j=0;j<length;j++)value=(Math.imul(value,31)+data.charCodeAt(j))>>>0
       if(value===sum){api.part(i+2);return true}
     }
     api.fail('file');return false
   },
   seal(){
     if(api.stopped)return
     if(stage!==4||typeof window.saveFolioPNG!=='function'||!api.receive(3,el('cues')?.textContent)){
        api.fail('file');return
     }
     sealed=true
     signal(true)
   },
   fail(kind){
     if(api.stopped||finished)return
     api.stopped=true
     signal(false);clear()
     if(!window.DecompressionStream&&kind==='model')kind='browser'
     const [title,help]=cards[kind]||cards.scene
     let b=el('boot')
     if(!b){
       b=document.createElement('div');b.id='boot';document.body.append(b)
     }
     b.hidden=false;b.className='bellError';b.setAttribute('role','alert')
     const mini=b.querySelector('.miniature'),hills=el('dawnHills')
     b.innerHTML='<section class="daybreak"><h1></h1><p></p><button type="button" id="retry">再试一次</button></section>'
     if(mini)b.firstElementChild.prepend(mini)
     if(hills)b.prepend(hills)
     b.querySelector('h1').textContent=title
     b.querySelector('p').textContent=help
     el('retry').onclick=()=>location.reload()
     for(const k of ['keydown','keyup'])window.removeEventListener(k,stopKeys,true)
   },
   finish(){
     api.part(6)
     finished=true;clear()
     for(const k of ['keydown','keyup'])window.removeEventListener(k,stopKeys,true)
     delete window.firstBell
   }
 }
 // The parser may be waiting in the middle of the first bundle.
 timer=setTimeout(later,5200)
 return api
})()
