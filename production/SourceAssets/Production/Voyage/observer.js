// Included only in the disposable performance probe. Do not retain state
// references. Keep a raw timeline so that slow-frame totals can be audited.
(()=>{
 const start=performance.now(), f=[], ticks=[], saves=[], skips=[], pauses=[], tasks=[], inputs=[]
 let last=0, frameStart=0, stepStart=0, prior=0, serial=0, lastSkip=0, returned=true
 const round=v=>Math.round(v*100)/100, now=()=>performance.now()-start
 const mark=reason=>{returned=true;pauses.push([round(now()),reason])}
 document.addEventListener('visibilitychange',()=>mark(document.visibilityState))
 if(PerformanceObserver.supportedEntryTypes.includes('longtask')){
   new PerformanceObserver(list=>{for(const t of list.getEntries())tasks.push([round(t.startTime-start),round(t.duration)])}).observe({type:'longtask',buffered:false})
 }
 for(const ev of ['click','pointerdown','pointerup','keyup','keydown'])window.addEventListener(ev,e=>{
   const tag=e.code||e.target.closest?.('button')?.id||e.target.id||e.target.tagName
   inputs.push([round(now()),ev,tag])
 },true)
 const menu=()=>document.getElementById('note')
 document.addEventListener('DOMContentLoaded',()=>{
   if(menu())new MutationObserver(()=>mark(menu().open?'paused':'resumed')).observe(menu(),{attributes:true,attributeFilter:['open']})
 })
 window.__voyage={
   head(){frameStart=performance.now()},
   begin(){stepStart=performance.now()},
   step(){ticks.push([round(now()),round(performance.now()-stepStart)])},
   tail(s,clock,session,ui,view,title,paused){
      if(title||paused||document.hidden){returned=true;return}
      const t=performance.now()
      if(clock.skipped!==lastSkip){skips.push([s.tick,clock.skipped-lastSkip]);lastSkip=clock.skipped}
      if(session.serial!==serial&&session.stats){
        const v=session.stats
        saves.push([s.tick,session.serial,round(v.encode),round(v.write),v.bytes])
        serial=session.serial
      }
      const c=s.cart,n=s.night
      // columns: foreground end, delta, active JS, tick, resumed, state,
      // trip, cargo, x, z, lights, day, gesture, zoom, skipped ms, pitch.
      const part=n.review>=0?'gift':n.taken>=0?'seat':n.served>=0?'offer':n.invited>=0?'feast':
         s.water.tilting?'pour':c.phase==='back'&&c.food>0?'loaded':c.phase==='out'?'empty':
         s.runtime.relay>0&&s.lamps.length<3?'relay':s.eaten>0?'village':'opening'
      f.push([round(t-start),last?round(t-last):0,round(t-frameStart),s.tick,+(returned||s.tick<prior),part,
        c.trip,c.food,round(c.x),round(c.z),s.lamps.length,+s.on,ui.preview?.id||'',round(view.zoom),clock.skipped,round(view.pitch)])
      returned=false;prior=s.tick;last=t
   },
   read(){return {f,ticks,saves,skips,pauses,tasks,inputs}}
 }
})()
