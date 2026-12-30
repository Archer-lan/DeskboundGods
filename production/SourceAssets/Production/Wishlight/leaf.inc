// A quiet way back after the timed cue has gone. The letter only reads the
// live prayer. No simulation command is issued until the button is pressed.
(button,desk)=>{
 const el=document.createElement('button')
 el.id='wishStory';el.type='button';el.tabIndex=-1
 el.hidden=true
 el.innerHTML='<span class="sky"></span><strong></strong><span class="say"></span><span class="hear">走近听听　❯</span>'
 button.after(el)
 let leave
 let open=false,armed=false,token='',last='',timer,hover=false
 const hide=()=>{clearTimeout(leave);clearTimeout(timer);el.hidden=true;open=false}
 const layout=()=>{
   if(!open)return
   const b=button.getBoundingClientRect(),pad=10
   el.style.left= Math.max(pad,Math.min(innerWidth-el.offsetWidth-pad,b.left))+'px'
   el.classList.toggle("above",b.top>innerHeight/2)
   el.style.top= Math.max(pad,b.top>innerHeight/2?b.top-el.offsetHeight-9:b.bottom+9)+'px'
 }
 function reveal(){
   if(!armed||button.hidden||document.hidden)return
   if(!hover&&!button.matches(':focus-visible'))return
   open=true;el.hidden=false;layout()
 }
 function ask(){
   clearTimeout(leave);clearTimeout(timer)
   timer=setTimeout(reveal,180)
 }
 button.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hover=true;ask()}})
 const depart=()=>{hover=false;if(!button.matches(':focus-visible'))leave=setTimeout(hide,95)}
 button.addEventListener('pointerleave',depart)
 el.addEventListener('pointerenter',()=>{hover=true;clearTimeout(leave)})
 el.addEventListener('pointerleave',depart)
 el.addEventListener('click',()=>{if(armed&&open&&!button.hidden)button.click()})
 button.addEventListener('focus',ask)
 button.addEventListener('blur',()=>{if(!hover)hide()})
 button.addEventListener('pointerdown',hide)
 button.addEventListener('click',hide)
 window.addEventListener('blur',()=>{hover=false;hide()})
 window.addEventListener('resize',layout)
 const words=(e)=>{
   const wet=e.runtime.closed||e.hazard.joint&&!e.hazard.roadResolved
   const driver=e.cart.driver||'driver'
   switch(e.prayer){
    case 1:return ['child','dish','要是有一口，\n能分给大家就好了。']
    case 2:return ['farmer','seed','这粒小小的种子，\n能长出一桌饭吗？']
    case 3:return ['farmer','seed',e.runtime.farm.wait==='缺光'?'土已经湿了，\n小苗还是冷得抬不起头。':'你听，田里的土\n渴得裂开了。']
    case 4:return [e.runtime.farm.carrier||'braids','bowl','碗在这头，水却没能\n跟我一起回来。']
    case 5:return [driver,'wheel',wet?'连粮袋的底儿都湿透了。':'两岸都有车辙，\n中间这段路呢？']
    case 6:return [driver,'lamp','我看得见脚边，\n却看不清前面的路。']
    case 7:return ['artisan','hammer','门做好了。可大家\n怎么都挤在门外？']
    case 8:return ['farmer','seed','这边的苗还渴着，\n那边的粮袋却湿了。']
   }
 }
 return (e,busy,kind,used,time)=>{
   const a=e.runtime,first=e.prayer===1
   const eligible=!busy&&e.prayer>0&&(!kind||kind==='wish')&&!a.giftInHand&&!e.gifts.length&&e.night.invited<0&&
    (!first||a.ritual.placed&&e.eaten===0)&&!desk.returning&&!desk.seated&&
    (desk.visit?.state.place??-1)<0&&!desk.visit?.state.travel&&eo('postmarks').hidden
   const quiet=eligible&&(first?time>=32:e.tick-a.lastPrayer>=245)&&
     (e.replay<0||e.tick-e.replay>165)
   const show=eligible&&(quiet||kind==='wish'&&!used)
   if(!show){
     if(armed){armed=false;token=last='';button.removeAttribute('aria-describedby');button.removeAttribute('aria-label');delete button.dataset.folio;hide()}
     return false
   }
   const key=[e.prayer,a.lastPrayer,e.on,a.farm.wait,e.cart.driver,a.farm.carrier,a.closed,!!quiet].join('/')
   if(token!==key){
     token=key
     const [person,art,message]=words(e),title=T1[person]+'的心愿'
     const label=quiet?'心愿':first?'听听黄帽子':Kg(e)[0]
     button.dataset.folio=quiet?'quiet':'new'
     button.setAttribute('aria-label',label+' · '+title)
     button.setAttribute('aria-describedby','wishStory')
     el.classList.toggle('dusk',!e.on)
     el.setAttribute('aria-label','走近听听'+title)
     el.querySelector('strong').textContent=title
     el.querySelector('.say').textContent='「'+message+'」'
     const scene=person+art+e.on
     if(last!==scene){
       el.firstChild.innerHTML=pictureAtWork(person,art,!e.on).replaceAll('windowHills','wishHills').replaceAll('almanacSky','wishSky')
       last=scene
     }
     if(open)layout()
     if(!armed&&(hover||button.matches(':focus-visible')))ask()
     armed=true
   }
   return quiet
 }
}