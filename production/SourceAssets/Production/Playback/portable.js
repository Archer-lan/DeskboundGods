// Local diagnostics only. Export counts and timings, never key names, pointer coordinates,
// screenshots, URLs, stored snapshots, cookies, account identifiers or computer names.
(()=>{
 'use strict'
 const by=id=>document.getElementById(id)
 const round=x=>Math.round(x*10)/10, now=()=>performance.now()
 
 const numeric=a=>a.filter(Number.isFinite).sort((x,y)=>x-y)
 function stats(a){
   const v=numeric(a),n=v.length
   if(!n)return {n}
   return {n,median:round((v[(n-1)>>1]+v[n>>1])/2),p95:round(v[Math.ceil(n*.95)-1]),max:round(v[n-1]),over50:v.filter(x=>x>50).length,over100:v.filter(x=>x>100).length}
 }
 const stageNames={meal:'第一只空碟',choice:'选择帮忙',fields:'麦田与粮仓',road:'小车与桥',camera:'跟拍',tools:'拿起物件',invitation:'月亮信',supper:'晚餐',gift:'回礼与入座'}
 const intro=by('testWelcome'),screen=by('testScreen'),trigger=by('testOpen')
 let time=0,lastStage='',prev=0,lastSubmit=0,style='',bucket=null,region=null,first=0,lastTick=-1,skips=0,stream=false,origin=null,drag=null,up=null,left=0,pause=0,segments=0
 const tracks=[],counts=[],lag=[],breaks=[],grabs=[],water=[],sizes=[],summaryByStage={},buckets=[],issues={exceptions:0,rejections:0,lost:0}
 const hooks=window.__localGauge={
    cut(){
      if(prev)segments++
      prev=lastSubmit=0;style='';bucket=null
      origin=drag=up=null
      stream=false
    },
    paint(t,submit,world,ui,low,skipped,watch,canvas){
      if(!time||document.hidden||!document.hasFocus()||screen.open||intro.open||by('note').open)return
      if(world.tick<lastTick){this.cut();left++;skips+=pause;pause=0}
      if(!first)first=submit
      lastTick=world.tick
      const n=world.night
      const stage=n.taken>=0?'gift':n.served>=0?'supper':n.invited>=0?'invitation':watch?'camera':ui.preview||world.water.held?'tools':world.eaten<6?'meal':world.bridge.cart?'road':(world.water.capLeft>0||world.stock>0)?'fields':'choice'
      lastStage=stage
      if(up!==null&&world.water.stream===0&&!world.water.tilting){
        water.push(Math.max(0,submit-up));up=null
      }
      stream=world.water.held==='cup'&&world.water.tilting&&world.water.stream>0
      if(drag!==null&&ui.preview?.id==='cookie'){grabs.push(Math.max(0,submit-drag));drag=null}
      const idx=low?'light':'full'
      const dim=canvas.width*10000+canvas.height
      const draw=innerWidth*10000+innerHeight
      const resized=!region||region.d!==dim||region.c!==draw||style!==idx
      if(resized){
        region={d:dim,c:draw}
        sizes.push({at:round(submit-time),view:[innerWidth,innerHeight],buffer:[canvas.width,canvas.height],mode:idx})
        bucket=null
      }
      const delta=t-prev
      if(prev&&delta>0&&lastSubmit>0){
        const wall=submit-lastSubmit
        const track=summaryByStage[stage]??=[]
        track.push(delta)
        tracks.push(delta);counts.push(wall)
        if(delta>50||wall>50)lag.push([round(submit-time),stage,round(delta),round(wall)])
        if(style===idx&&!resized){
          if(!bucket){bucket={mode:idx,dim,ms:0,values:[]}}
          bucket.ms+=delta;bucket.values.push(delta)
          if(bucket.ms>=30000){
            buckets.push({mode:idx,span:round(bucket.ms),...stats(bucket.values)})
            bucket=null
          }
        }
      }
      if(skipped>pause)breaks.push([round(submit-time),stage,skipped-pause])
      pause=skipped
      prev=t;lastSubmit=submit;style=idx
    }
 }
 const cut=()=>hooks.cut()
 document.addEventListener('visibilitychange',cut,true)
 window.addEventListener('blur',cut)
 window.addEventListener('pagehide',cut)
 window.addEventListener('error',()=>issues.exceptions++)
 window.addEventListener('unhandledrejection',()=>issues.rejections++)
 document.addEventListener('webglcontextlost',()=>issues.lost++,true)
 const listener=(event,fn)=>window.addEventListener(event,fn,{capture:true,passive:true})
 listener('pointerdown',e=>{
    origin=e.target.id==='desk'&&e.button===0?[e.clientX,e.clientY]:null
    drag=null
 })
 listener('pointermove',e=>{
    if(origin&&e.buttons===1&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>=6){
      origin=null;drag=e.timeStamp
    }
 })
 for(const ev of ['pointerup','pointercancel'])listener(ev,()=>{origin=null;drag=null})
 listener('keyup',e=>{if(stream&&e.code==='Space')up=e.timeStamp})
 listener('click',e=>{
    if(!time&&e.target.closest?.('#whole,#begin,#resume,#reset'))time=now()
 })
 function info(){
    const all=window.__costs75||{saves:[],steps:[]}
    const q={steps:all.steps.filter(x=>time&&x[1]>=time),saves:all.saves.filter(x=>time&&x[1]>=time)}
    const browser=(navigator.userAgent.match(/(Edg)\/(\d+)/)||navigator.userAgent.match(/(Firefox|Chrome)\/(\d+)/)||[]).slice(1)
    const test={schema:'DeskboundGods/benchmark/1',game:'RC75',reference:'9e16fd1ce9dc759bdbf36d7738fff9c434c8c37901fba1c28fadb39af3489fd9',scope:'Local, instrumented, no determination of first play or physical pairing',browser,
      frames:stats(tracks),submissions:stats(counts),activeSeconds:round(tracks.reduce((n,x)=>n+x,0)/1000),firstMs:first?round(first-time):null,
      cookie:stats(grabs),cup:stats(water),tick:stats(q.steps.map(x=>x[2])),storage:stats(q.saves.map(x=>x[2]+x[3])),saveTotal:stats(q.saves.map(x=>x[4])),
      lastTick,lastStage,restarts:left,skippedMs:skips+pause,partitions:segments,tail:lag,dropped:breaks,sizes,windows:buckets,
      stages:Object.fromEntries(Object.entries(summaryByStage).map(([k,v])=>[k,stats(v)])),issues:{...issues}}
    if(by('includeModel').checked){
      try{
        const c=by('desk').getContext('webgl2'),ex=c.getExtension('WEBGL_debug_renderer_info')
        if(ex)test.renderer=c.getParameter(ex.UNMASKED_RENDERER_WEBGL)
      }catch{}
    }
    return test
 }
 function show(){
    const data=info(),size=data.sizes.at(-1)
    by('testSpec').textContent=size?size.view.join(' × ')+' 窗口　·　'+size.buffer.join(' × ')+' 绘制　·　'+(size.mode==='full'?'精细':'轻量'):'还没有前台画面'
    by('testTime').textContent=data.activeSeconds+' 秒'
    by('testSlow').textContent=data.tail.length
    by('testLoss').textContent=data.skippedMs+' 毫秒'
    const labels=[['相邻画面','frames'],['提交间隔','submissions'],['拖起饼干','cookie'],['停止出水','cup'],['模拟一步','tick'],['临时保存','storage']]
    by('testTable').replaceChildren(...labels.map(([label,k])=>{
      const v=data[k],row=document.createElement('tr')
      for(const s of [label,v.n,v.median??'—',v.p95??'—',v.max??'—']){
        const td=document.createElement('td');td.textContent=s;row.append(td)
      }
      return row
    }))
    const count=data.windows.length
    const next=count<3?'还差 '+(3-count)+' 段，每段连续玩 30 秒。':'已有 '+count+' 段完整样本。'
    by('testNext').textContent=next+' 拖饼干 '+data.cookie.n+' 次，收水 '+data.cup.n+' 次。每种动作建议至少 20 次。'
    const longest=data.tail.reduce((a,b)=>Math.max(b[2],b[3])>(a?Math.max(a[2],a[3]):0)?b:a,null)
    by('testInc').textContent=longest?'最长间隔 '+Math.max(longest[2],longest[3])+' 毫秒，出现在「'+stageNames[longest[1]]+'」。详情见本机报告。':'本次没有超过 50 毫秒的画面或提交间隔。'
    by('testStatus').textContent=''
    if(!screen.open)screen.showModal()
    screen.scrollTop=0
 }
 function leave(){if(screen.open){screen.close();trigger.focus({preventScroll:true})}}
 trigger.onclick=show
 by('testBack').onclick=leave
 by('testProceed').onclick=()=>intro.close()
 by('testExport').onclick=()=>{
   const a=document.createElement('a')
   const url=URL.createObjectURL(new Blob([JSON.stringify(info(),null,2)],{type:'application/json'}))
   a.href=url;a.download='DeskboundGods-RC75-report.json'
   document.body.append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),30000)
   by('testStatus').textContent='已请求保存报告，请查看下载记录。'
 }
 window.addEventListener('keydown',e=>{
   if(!(screen.open||intro.open))return
   e.stopImmediatePropagation()
   if(e.code==='Escape'){
      e.preventDefault()
      if(intro.open)intro.close()
      else leave()
   }
 },true)
 screen.addEventListener('cancel',e=>{e.preventDefault();leave()})
 new MutationObserver(()=>{
   if(by('note').open){cut();if(intro.open)intro.close()}
   else if(!time)time=now()
 }).observe(by('note'),{attributes:true,attributeFilter:['open']})
 document.title='空碟 · RC75 本地验机'
 intro.showModal()
})()
