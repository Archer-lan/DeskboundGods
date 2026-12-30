// A tempo control for the close view. The exact same clock, crew, food and
// event log are used at both rates. Nothing here writes to the save.
const serviceBell=(()=>{
 let panel,button,label,marks,view,scene,glow,lit=0,fast=false,started=0,prior=-1,stamp=''
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 const full=n=>n.night.gift&&n.night.plates.every(Boolean)
 const safe=n=>n&&n===scene&&!panel.hidden&&!n.on&&n.night.invited>=0&&
    n.night.setup>=112&&n.night.served<0&&!full(n)&&!supperGap(n)&&!view.atTable()&&
    !view.lensMoving&&!view.follow&&!view.seated&&!document.hidden
 function rate(value){
   if(fast===value)return
   fast=value
   started=performance.now()
   label.textContent=value?'恢复原速':'摇铃加速'
   button.setAttribute('aria-pressed',String(value))
 }
 function clear(){
   rate(false)
   if(!button||button.hidden)return
   button.hidden=true
   glow.forEach(g=>{g.el.hidden=true;g.at=-1})
 }
 function bind(veil,n,camera){
   if(!button){
     panel=veil;view=camera
     button=document.createElement('button')
     button.type='button';button.id='dinnerBell';button.hidden=true
     button.setAttribute('aria-pressed','false')
     button.innerHTML='<svg aria-hidden="true" viewBox="0 0 40 40" fill="none"><g stroke="#63361e" stroke-width="1.4" stroke-linejoin="round"><circle cx="20" cy="7" r="4" fill="#ffe09c"/><circle cx="20" cy="32" r="4" fill="#ffc55d"/><path fill="#f7b643" d="M6 31C6 27 10 28 10 19Q10 9 20 9T30 19C30 28 34 27 34 31Z"/><path d="M9 26H31L34 31H6Z" fill="#ffe198"/><path d="M12 9Q3 10 7 4Q10 1 16 7L20 6C26 0 35 0 32 9L23 8Q23 13 18 10L14 9L7 15L6 11Z" fill="#50b4b7"/></g><path d="M14 20Q14 15 18 14M10 28H25" stroke="#fffad5" stroke-width="2.3" stroke-linecap="round"/><path d="M34 10L35.5 14L39 16L35.5 17L34 22L32.5 17L29 16L32.5 14Z" fill="#fff3ae"/></svg><span>摇铃加速</span><b aria-hidden="true">'+('<i></i>'.repeat(7))+'</b>'
     label=button.querySelector('span')
     marks=Array.from(button.querySelectorAll('b i'))
     button.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.stopPropagation();if(e.repeat)e.preventDefault()}})
     button.onclick=()=>{
       if(button.disabled||button.hidden||!safe(scene))return
       rate(!fast)
       if(H1())Oi("porcelain",.40,fast?1.37:.96)
       draw(scene)
     }
     veil.appendChild(button)
     glow=marks.map(()=>{
       const el=document.createElement('div')
       el.className='traySpark';el.setAttribute('aria-hidden','true');el.hidden=true
       el.innerHTML='<i></i><i></i><i></i>'
       veil.appendChild(el)
       return {el,at:-1}
     })
   }
   if(n!==scene||prior>n.tick){
     clear();scene=n;lit=-1;stamp=''
   }
   prior=n.tick
 }
 function draw(n){
   const k=n.night,complete=full(n)
   if(!complete&&!safe(n)){clear();return}
   if(complete)rate(false)
   let mask=0,count=0
   const t=n.tick+Math.min(1,Math.max(0,view.subframe||0))
   for(let j=0;j<7;j++){
     const m=1<<j,placed=j===6?k.gift:k.plates[j],g=glow[j]
     if(placed){
       mask|=m;count++
       if(lit>=0&&!(lit&m)&&!button.hidden&&!quiet.matches)g.at=t
     }
     if(!!(lit&m)!==!!placed||lit<0)marks[j].classList.toggle('ready',!!placed)
     if(g.at<0)continue
     const p=(t-g.at)/(fast?29:21)
     if(p>=1||quiet.matches){g.el.hidden=true;g.at=-1;continue}
     const center=j===6?ns(n):Zr[j],a=view.project(center,(j===6?center.y:Uu)+.15+.23*p)
     const style=g.el.style
     style.left=a.x.toFixed(1)+'px';style.top=a.y.toFixed(1)+'px'
     style.opacity=String(Math.min(1,p*9,2.2*(1-p)))
     style.transform='translate(-50%,-50%) scale('+(.32+.83*Math.sin(p*Math.PI*.78))+')'
     g.el.hidden=false
   }
   lit=mask
   if(button.disabled!==!!complete){
     button.disabled=!!complete
     label.textContent=complete?'七份到齐':'摇铃加速'
   }
   if(button.hidden)button.hidden=false
   const tag=complete?'七份晚餐都上桌了':(fast?'恢复原速，当前两倍速':'摇铃加速至两倍')+'，已上桌 '+count+' 份，共七份'
   if(tag!==stamp){stamp=tag;button.setAttribute('aria-label',tag)}
 }
 function note(n){
   const k=n.night
   if(k.gift||!k.plates.every(Boolean))return ''
   const hand=k.couriers.find(q=>q.target===6)
   if(!hand)return '六份都齐了，蓝边小碟还空着。'
   const who=T1[hand.id]
   if(hand.phase==='set')return who+'把最后一份轻轻放上蓝边碟。'
   if(!hand.food)return who+'又跑了一趟。这回是给谁的呢？'
   return who+'端着'+(hand.food.source==='plot'?'新麦做的晚餐':'对岸的点心')+'，往蓝边碟走来。'
 }
 function clock(dt,clock,step,n,now){
   if(!fast)return false
   if(!safe(n)){clear();return false}
   const extra=Math.min(Math.max(0,dt),Math.max(0,now-started))
   clock.advance(dt,step)
   if(safe(n)&&extra>0)clock.advance(extra,()=>{if(fast){step();if(!safe(n))rate(false)}})
   if(!safe(n))rate(false)
   return true
 }
 return {bind,draw,clock,clear,note}
})()
