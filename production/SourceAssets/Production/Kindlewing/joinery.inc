function villageWorkshop(view,look){
 const link=document.createElement('button')
 link.id='vaneButton';link.type='button';link.hidden=true
 link.innerHTML='<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#195852"/><path d="M15 26V5m0 2 9 3-9 3M6 17h20m-4-3 4 3-4 3M6 14l3 3-3 3m4 3h10" fill="#fcc35d" stroke="#ffe196" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>'
 const panel=document.createElement('section')
 panel.id='windShop';panel.hidden=true;panel.setAttribute('aria-label','给新屋选一枚风向标')
 panel.innerHTML='<div class="windPaper"><strong></strong><button type="button" class="dismiss" aria-label="收起风标">×</button><div class="samples"><button data-art="bird">青鸟</button><button data-art="boat">帆船</button><button data-art="moon">弯月</button></div><button class="gust">吹一吹</button><button class="finish">就选它</button></div>'
 const root=document.getElementById('mealTrail')
 root.append(link);document.body.append(panel)
 const $=selector=>panel.querySelector(selector)
 const options=[...panel.querySelectorAll('[data-art]')]
 let latest=null,next='',said='',part='',age=-1
 const home=()=>document.getElementById('home').click()
 const save=()=>{
  const a=gust.current
  if(!a)return
  const site=a.state.night[a.key]
  site.vane=a.art;site.vaneAt=a.state.tick;site.vaneRoof=a.roof
  Oi('wood',.31,1.04);close(true)
 }
 function close(back){
   if(!gust.current)return
   gust.current=null;gust.spin=-1;panel.hidden=true
   if(back)home()
 }
 const set=art=>{
   const a=gust.current
   if(!a)return
   a.art=art
   for(const el of options)el.setAttribute('aria-pressed',String(el.dataset.art===art))
 }
 function spin(){
   if(!gust.current)return
   gust.spin=gust.current.state.tick
   Oi('porcelain',.26,1.21)
 }
 function choose(){
   if(!latest||!next||gust.current||link.hidden||root.hidden)return
   const site=latest.night[next],roof=site.progress>=1700
   const art=site.vane||(next==='station'?'boat':'bird')
   gust.current={state:latest,key:next,art,roof}
   set(art);gust.spin=-1
   panel.hidden=false;link.hidden=true
   $('strong').textContent=(next==='station'?'驿站':'粮仓')+'的风标'
   $('.finish').textContent=roof?'装上屋顶':'留给新屋'
   look('windvane',true)
   options.find(b=>b.dataset.art===art)?.focus({preventScroll:true})
   Oi('fold',.22,1)
 }
 link.onclick=choose
 for(const b of options)b.onclick=()=>{set(b.dataset.art);gust.spin=-1;Oi('wood',.27,1)}
 $('.finish').onclick=save;$('.dismiss').onclick=()=>close(true);$('.gust').onclick=spin
 window.addEventListener('keydown',ev=>{
   if(!gust.current||panel.hidden||document.querySelector("dialog[open]")||ev.altKey||ev.ctrlKey||ev.metaKey)return
   const code=ev.code
   if(code==='Tab'||(code==='Space'||code==='Enter')&&panel.contains(ev.target)){
       if(code==='Tab'){
         ev.preventDefault()
         const list=[...panel.querySelectorAll('button')]
         list[(list.indexOf(document.activeElement)+(ev.shiftKey?-1:1)+list.length)%list.length].focus({preventScroll:true})
       }
       ev.stopImmediatePropagation();return
   }
   ev.stopImmediatePropagation();ev.preventDefault()
   if(code==='Escape'||code==='Home')close(true)
   if(code==='Space'&&!ev.repeat)spin()
   if(code==='Enter'&&!ev.repeat)save()
   if(code==='ArrowRight'||code==='ArrowLeft'){
     const i=options.findIndex(b=>b.dataset.art===gust.current.art)
     const b=options[(i+(code==='ArrowRight'?1:2))%3]
     b.click();b.focus({preventScroll:true})
   }
 },true)
 document.addEventListener("pointerdown",e=>{
   if(!gust.current||panel.hidden||panel.contains(e.target))return
   if(e.target.closest('#home')){close(false);return}
   if(e.target.closest('#pause')){close(true);return}
   if(e.target.closest("canvas")){e.preventDefault();e.stopImmediatePropagation();spin()}
 },true)
 window.addEventListener('wheel',e=>{if(gust.current&&!panel.hidden&&!e.ctrlKey){e.preventDefault();e.stopImmediatePropagation()}},{capture:true,passive:false})
 return (n,hide,interrupted,flight)=>{
   const r=n.runtime,k=n.night,editing=gust.current
   const pause=!!editing&&document.querySelector('dialog[open]')!=null
   if(editing&&(n!==editing.state||interrupted||!n.on||k.served>=0||k.review>=0||n.prayer===7||pause||n.tick<age))close(!!(n===editing.state&&!pause&&k.review<0))
   age=n.tick
   if(!gust.current){
     const build=r.town.builder||['granary','station'].find(id=>k[id].start>=0&&k[id].done<0)
     next=build&&k[build].progress>=360?build:k.invited>=0&&!supperGap(n)?['granary','station'].find(id=>k[id].done>=0&&!k[id].vane)||['granary','station'].find(id=>k[id].done>=0)||'':''
     latest=n
     const show=!!next&&!hide&&!flight&&!root.hidden&&!pause&&view.atTable()&&n.on&&k.setup===0&&k.served<0&&n.prayer!==7&&!r.closed&&document.getElementById('mealLetter').hidden
     link.hidden=!show
     if(show){
       const title=k[next].vane?k[next].done>=0?'看风标':'换个风标':'选个风标'
       if(said!==title){link.lastElementChild.textContent=said=title}
       if(part!==next){part=next;link.title='给'+(part==='station'?'驿站':'粮仓')+'选一个屋顶风标'}
     }
   }
   return !!gust.current
 }
}
