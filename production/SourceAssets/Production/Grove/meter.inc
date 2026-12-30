// This observer belongs to the optional local performance copy only.
// The retail HTML and Web ZIP do not import it. No network or game API.
(()=>{
 const source='__GAME_DIGEST__'
 const sets=[],cuts=[],node=id=>document.getElementById(id)
 let last=null,segment=null,running=false,desk,menu,quality,observer,ready=false
 const tool=new EventTarget()
 window.__THREE_DEVTOOLS__=tool
 const round=n=>Math.round(n*100)/100
 const grouped=(a)=>{
    if(!a.length)return null
    const v=Array.from(a).sort((a,b)=>a-b),n=v.length
    return {samples:n,median:round((v[(n-1)>>1]+v[n>>1])/2),p95:round(v[Math.ceil(.95*n)-1]),max:round(v.at(-1)),above50:v.filter(n=>n>50).length,atLeast100:v.filter(n=>n>=100).length}
 }
 // Keep only time differences and action names. Never persist pointer positions.
 let press=null,stop=null,pouring=false
 const active=()=>ready&&running&&!menu.open&&!document.hidden&&document.hasFocus()
 const release=()=>{press=null;stop=null;pouring=false}
 const names={cookie:'饼干',cup:'水杯',pencil:'铅笔',eraser:'橡皮',sun:'日光',paper:'吸水纸',cap:'瓶盖',ruler:'尺子'}
 const events=[]
 const note=(kind,t,at)=>{
   const ms=at-t.stamp
   if(!segment||!Number.isFinite(ms)||ms<0||t.seen<t.stamp-.05||t.seen>at)return
   const row={kind,at:round(segment.duration),ms:round(ms),dispatch:round(Math.max(0,t.seen-t.stamp))}
   ;(segment.actions??=[]).push(row)
   events.push({row,mode:segment.mode,window:segment.window,width:segment.width,height:segment.height})
 }
 addEventListener('pointerdown',e=>{
   if(e.target===desk&&e.isPrimary&&e.isTrusted&&e.button===0&&active())
     press={pointer:e.pointerId,x:e.clientX,y:e.clientY}
 },true)
 addEventListener('pointermove',e=>{
   if(!press||press.pointer!==e.pointerId||press.edge||press.counted||!e.isTrusted||!(e.buttons&1))return
   if(Math.hypot(press.x-e.clientX,press.y-e.clientY)>=6)press.edge={stamp:e.timeStamp,seen:performance.now()}
 },true)
 for(const kind of ['pointerup','pointercancel','lostpointercapture'])addEventListener(kind,e=>{
    if(press?.pointer===e.pointerId)release()
 },true)
 addEventListener('keydown',e=>{if(e.code==='Escape')release()},true)
 addEventListener('keyup',e=>{
   if(e.isTrusted&&e.code==='Space'&&pouring&&!stop&&active())stop={stamp:e.timeStamp,seen:performance.now()}
 },true)
 // The page can sit still for seconds while paused. Start at the actual
 // trusted click, never at the previous frame of that static page.
 let turn=null
 const turns=[]
 document.addEventListener('click',e=>{
   if(!e.isTrusted||!ready||!running||document.hidden||!document.hasFocus()||!menu.open)return
   const b=e.target.closest?.('button')
   if(!b||b.disabled)return
   const type=b.dataset.villager?'从手记跟随村民':({resume:'继续游戏',historyLive:'从村史看现场',inspect:'查看祈愿'})[b.id]
   if(!type)return
   turn={type,stamp:e.timeStamp,seen:performance.now(),width:desk.width,height:desk.height,window:[innerWidth,innerHeight],quality:quality.getAttribute('aria-pressed')==='true'?'精细':'轻量'}
 },true)
 function resolved(end){
   if(!turn)return
   if(turn.first==null){
     turn.first=end
     return
   }
   const {type,stamp,seen,first,...values}=turn
   turn=null
   if(!(first>=seen&&end>=first&&stamp>0&&stamp<=seen+.05))return
   turns.push({...values,type,dispatch:round(Math.max(0,seen-stamp)),first:round(first-stamp),next:round(end-first)})
 }
 tool.afterHearth=(item,tilt)=>{
   if(!active())return
   const end=performance.now()
   resolved(end)
   if(press?.edge&&desk.hasAttribute('data-drag')&&Object.hasOwn(names,item)){
     note('拿起'+names[item],press.edge,end)
     press.edge=null;press.counted=true
   }
   if(stop&&!tilt){
     if(item==='cup')note('松开空格停水',stop,end)
     stop=null
   }
   pouring=item==='cup'&&tilt
 }
 const batches=()=>{
   const parts=new Map()
   for(const {row,mode,window:viewport,width,height} of events){
     const key=[row.kind,mode,...viewport,width,height].join('-')
     if(!parts.has(key))parts.set(key,{kind:row.kind,quality:mode==='true'?'精细':'轻量',window:viewport,width,height,values:[],dispatch:[]})
     const group=parts.get(key)
     group.values.push(row.ms);group.dispatch.push(row.dispatch)
   }
   return Array.from(parts.values(),({values,dispatch,...keys})=>({...keys,timing:grouped(values),dispatch:grouped(dispatch)}))
 }
 function cut(reason){
    turn=null
    release()
    if(segment)cuts.push({after:sets.length,reason})
    segment=null;last=null
 }
 function record(){
    if(!ready||!running||document.hidden||menu.open||!document.hasFocus())return
    const now=performance.now()
    if(segment&&(desk.width!==segment.width||desk.height!==segment.height||segment.mode!==quality.getAttribute('aria-pressed')))cut('display')
    if(!segment){
      segment={width:desk.width,height:desk.height,mode:quality.getAttribute('aria-pressed'),window:[innerWidth,innerHeight],duration:0,intervals:[]}
      sets.push(segment)
    }
    if(last!==null){segment.intervals.push(now-last);segment.duration+=now-last}
    last=now
 }
 tool.addEventListener('observe',e=>{
   const r=e.detail
   if(!r.isWebGLRenderer||r.domElement.id!=='desk')return
   const render=r.render
   r.render=function(){
     const result=render.apply(this,arguments)
     if(!this.getRenderTarget())record()
     return result
   }
 })
 function prepare(){
   desk=node('desk');menu=node('note');quality=node('detail')
   const shell=document.createElement('div')
   shell.id='readingRoom'
   const shadow=shell.attachShadow({mode:'open'})
   shadow.innerHTML=`<style>
   :host{font:15px/1.6 "Microsoft YaHei",sans-serif}
   .tag{position:fixed;left:10px;bottom:8px;background:#143d39e8;color:#fff1d5;font:12px/23px "Microsoft YaHei",sans-serif;padding:0 10px;border-radius:12px;pointer-events:none;z-index:8}
   dialog{max-width:min(92vw,600px);width:calc(100vw - 64px);box-sizing:border-box;max-height:86vh;overflow:auto;background:#fff4db;color:#4a2e1e;border:1px solid #9f6c38;border-radius:18px;padding:clamp(16px,3vw,32px);box-shadow:0 12px 55px #200d0950}
   dialog::backdrop{background:#1b100ca6}
   h3{color:#15574e;font-size:17px;margin:14px 0 6px}
   .latency{display:flex;align-items:baseline;flex-wrap:wrap;justify-content:space-between;gap:3px 12px;padding:5px 0;border-bottom:1px solid #d5b783;font-size:13px;font-variant-numeric:tabular-nums}
   h2{margin:0;color:#185448;font:700 26px/1.25 KaiTi,serif}
   p{margin:13px 0}
   .info{padding:12px;background:#f5dfb9;border-radius:10px;font-variant-numeric:tabular-nums;white-space:pre-line}
   small{display:block;color:#6d4934;line-height:1.7}
   footer{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;margin-top:15px}
   button{font:inherit;padding:9px 16px;border-radius:24px;cursor:pointer;background:#f8e0ae;border:1px solid #c0875b;color:#502b1d}
   button.primary{background:#15574e;color:white;border-color:#17463f}
   button:disabled{opacity:.55;cursor:default}button:focus-visible{outline:3px solid #d58c36;outline-offset:3px}
   </style>
   <div class="tag">性能复测　F8 查看</div>
   <dialog aria-labelledby="heading"><h2 id="heading">这台电脑上的一局</h2>
   <p>从封面进入游戏后开始记录。连续试玩 30 秒以上，试试抓放饼干、跟随粮车和夜宴接礼。暂停、切走或切换画质后单独计时。</p>
   <div class="info" role="status"></div>
   <h3>从手记回到桌面</h3>
   <div id="turns"></div>
   <small>从点击到提交第一帧，再看与第二帧的间隔。只列出最近三次，完整数据可下载。暂停前的静止时间不计入响应。</small>
   <h3>拿起物品与松手停水</h3>
   <div id="responses"></div>
   <p>拿起从指针移出 6 像素算起。停水从松开空格算起，保留已在空中的水滴。同一场景、窗口和画质下，每种动作尽量做 20 次，分三段各玩 30 秒。导出后再关闭页面。</p>
   <small>记录游戏向显卡提交相邻画面的间隔。未测显示器延迟。只在本地保存窗口尺寸、画质、动作名称、分段原因和时间统计，随页面关闭清空。下载文件不会自动发送。</small>
   <footer><button class="back">返回</button><button class="primary">下载本机记录</button></footer>
   </dialog>`
   document.body.appendChild(shell)
   const dialog=shadow.querySelector('dialog'),info=shadow.querySelector('.info'),download=shadow.querySelector('.primary')
   const totals=()=>sets.filter(s=>s.intervals.length).map(s=>{
     const {intervals,mode,...meta}=s,blocks=[]
     let elapsed=0,start=0,blockMs=0
     const slow=[]
     for(let i=0;i<intervals.length;i++){
       const v=intervals[i]
       if(v>50)slow.push({at:round(elapsed),gap:round(v)})
       elapsed+=v;blockMs+=v
       if(blockMs>=30000){
         blocks.push({start:round(elapsed-blockMs),duration:round(blockMs),...grouped(intervals.slice(start,i+1))})
         start=i+1;blockMs=0
       }
     }
     return {...meta,duration:round(elapsed),quality:mode==='true'?'精细':'轻量',summary:grouped(intervals),blocks,slow}
   })
   const snapshot=()=>({version:'RC29',source,scope:'Foreground final WebGL render submissions, milliseconds. Separate diagnostic copy. Manual test. No device classification or pass/fail verdict.',sets:totals(),cuts,interactions:batches(),turns})
   function show(){
     if(dialog.open||!node('boot').hidden)return
     if(running&&!menu.open)node('pause').click()
     if(running&&!menu.open)return
     cut('report')
     const all=totals(),r=all.at(-1)
     info.textContent=r?
       '最近一段　'+r.quality+'　'+r.width+' × '+r.height+'　'+(r.duration/1000).toFixed(1)+' 秒\n中位数 '+r.summary.median+' ms　P95 '+r.summary.p95+' ms　最长 '+r.summary.max+' ms\n超过 50 ms 共 '+r.summary.above50+' 次　达到 100 ms 共 '+r.summary.atLeast100+' 次\n全部记录含 '+all.reduce((n,row)=>n+row.blocks.length,0)+' 个完整的 30 秒片段。':'尚未记录连续画面。请先进入游戏。'
     const recent=shadow.getElementById('turns')
     recent.replaceChildren()
     if(!turns.length)recent.textContent='暂停后选择一位村民，或从村史去看现场。'
     for(const item of turns.slice(-3)){
       const row=document.createElement('div')
       row.className='latency'
       const label=document.createElement('strong'),dur=document.createElement('span')
       label.textContent=item.type
       dur.textContent='首帧 '+item.first+' ms　帧间隔 '+item.next+' ms'
       row.append(label,dur);recent.append(row)
     }
     const lines=batches(),box=shadow.getElementById('responses')
    box.replaceChildren()
    if(!lines.length)box.textContent='拿起饼干，或拖动水杯按住空格，倒水后再松开。'
    for(const b of lines){
      const p=document.createElement('div'),m=b.timing
      p.className='latency'
      const title=document.createElement('strong'),score=document.createElement('span')
      title.textContent=b.kind+' · '+b.quality+' '+b.window.join(' × ')
      score.textContent=m.samples+' 次　'+(m.samples>=20?'P95 '+m.p95+' ms':'还差 '+(20-m.samples)+' 次')+'　最长 '+m.max+' ms'
      p.append(title,score);box.append(p)
    }
    download.disabled=!r
     dialog.showModal()
   }
   const btn=document.createElement('button')
   btn.type='button';btn.className='quiet';btn.id='viewSamples';btn.textContent='查看性能记录'
   btn.onclick=show
   node('resume').after(btn)
   shadow.querySelector('.back').onclick=()=>dialog.close()
   download.onclick=()=>{
      const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}))
      a.href=url;a.download='空碟-RC29-本机记录.json';a.click()
      setTimeout(()=>URL.revokeObjectURL(url),3000)
   }
   window.addEventListener('keydown',e=>{
     if(dialog.open){e.stopImmediatePropagation();if(e.code==='Escape'||e.code==='F8'){e.preventDefault();dialog.close()}return}
     if(e.code==='F8'&&!e.repeat){e.stopImmediatePropagation();e.preventDefault();show()}
   },true)
   const cover=node('cover')
   observer=new MutationObserver(()=>{
     running=cover.hidden&&node('boot').hidden
     if(!running||menu.open)cut(menu.open?'pause':'cover')
   })
   for(const n of [cover,node('boot'),menu])observer.observe(n,{attributes:true,attributeFilter:['hidden','open']})
   addEventListener('blur',()=>cut('focus'))
   addEventListener('resize',()=>cut('resize'))
   document.addEventListener('visibilitychange',()=>cut('visibility'))
   node('reset').addEventListener('click',()=>cut('restart'))
   running=cover.hidden&&node('boot').hidden
   ready=true
 }
 addEventListener('DOMContentLoaded',prepare,{once:true})
})()
