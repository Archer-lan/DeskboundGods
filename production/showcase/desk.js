'use strict'
const q=s=>document.querySelector(s)
const dialog=q('#desk'),film=q('#film'),cc=q('#cc')
const secrets=[
 ['第一餐','黄帽子想要的是一整碟吗？','小人们有办法把同一份食物分开。看看那只蓝边碟，再看看桌子右上角。',[
 ['crumb','给双辫子留一块饼干','从右上角的盒子取一块，移到村前的蓝边小碟上。看到「放到碟里」再松手。','等双辫子把它分给六个人。想早些看到心愿，就先回到全桌。']]],
 ['种子','种子一直摆着，需要等多久？','种子会留在那里等你回应。点左上角「一颗种子」。留水和通车，任选一件就能继续。',[
 ['seed','先听宽檐帽说完','选「带我找水」请他指路。想走另一条路，就选「一起搭桥」。','错过了对话，在全桌点左下角的口信，选「问麦田」或「问粮路」，再点「指给我看」。'],
 ['cup','让村民能自己舀水','拿起左边的条纹杯，移到田边的蓝色瓶盖上。对好星星，按住空格。','直接浇田能救苗。为了让双辫子学会自己种粮，把水留在蓝瓶盖里。'],
 ['bowls','两碗水，浇在同一畦','提示松开时放开空格，等两只碗都亮勾。右键收杯。','双辫子会来回跑两趟。第一畦长起来后，另一畦干着也能继续。']]],
 ['车轮','车轮要装到哪里？','车轮是红头巾带来的线索。缺在两排车辙中间的，是一段能让小车通过的路。',[
 ['wheel','请红头巾在河边带路','听完车轮的心愿，选「一起搭桥」。若还停在种子那一步，也能直接选它。','回到全桌后，先拿桌子下方的黄铅笔。'],
 ['pencil','让铅笔接上两岸的车辙','把握笔处移到星星上。按 E 或 Q 每次转 45°，滚轮微调。别只顾一边。','看见「两端搭稳」再松手。若是点击拿起，就再点一次放下。'],
 ['lamp','把第一车粮照回来','点「借一束光」，拿住台灯罩，把光移到桥对岸。等小车运回第一车粮。','台灯要亮着。想快一点可以点沙漏。别把桥收走。'],
 ['hand','等大胡子举起灯','看到「该我们点灯了」，把台灯的光还给左边麦田。让村里的灯照着小车，独自再运一趟。','保留铅笔桥。等驿站修好，村民就会来送信。']]],
 ['村民接手','村民在动，我还要再给一次吗？','看左下角的沙漏。它会写出村民正在取水、运粮还是搬木料。工作在换，就不用再拿一件东西。',[
 ['pace','留意左上角的口信','点左上角可以去看工地。进度条会从浇地或点灯一步步走到月亮信。点「跟着拍」，可以跟着村民走一段。','倒计时后会自动快进。已手动调速、读档、选择原速或开启减少镜头移动时，可以自己点沙漏。']]],
 ['收到信','月亮信来了，怎么赴约？','先等到村民真的拿来邀请。接着去看台灯。它有两个可以碰的地方。',[
 ['moon','把白天留在身后','收到月亮信后，拉一下台灯的红绳，让桌面入夜。只移灯罩不能关灯。','点「去看夜宴」走近餐桌。席间点餐铃可以加快上菜。'],
 ['guest','留意空出来的那一席','七份送齐，镜头会停在一只熟悉的蓝边小碟旁。看到「座位」再点它。','接过村民的礼物，等他们把信写完。']]]
]
const tabs=q('.tabs')
secrets.forEach(([title],i)=>{
 const b=document.createElement('button')
 b.textContent=title;b.onclick=()=>openNote(i,-1)
 tabs.appendChild(b)
})
function openNote(i,j){
 for(const [index,b] of Array.from(tabs.children).entries())b.setAttribute('aria-pressed',String(i===index))
 const [,title,tease,pages]=secrets[i]
 const v=q('#hint')
 const previous=j<0?'':'<button class="learn" id="back">往前看</button>'
 const next=j+1<pages.length?'<button class="play" id="more">'+(j<0?'拆开图解':'下一张')+' <svg><use href="#go"/></svg></button>':'<button class="play" id="shut">收好纸条</button>'
 const buttons='<div class="actions">'+next+previous+'</div>'
 if(j<0)v.innerHTML='<h3>'+title+'</h3><p>'+tease+'</p>'+buttons
 else{
  const [id,name,clue,check]=pages[j]
  v.innerHTML='<div class="split"><a target="_blank" rel="noopener" href="'+id+'.jpg" title="查看原图"><img src="'+id+'.jpg" alt="'+name+'的游戏画面"></a><div><small>纸条　'+(j+1)+' / '+pages.length+'　·　点图片可放大</small><h3>'+name+'</h3><p>'+clue+'</p><p class="sub">'+check+'</p>'+buttons+'</div></div>'
 }
 if(q('#more'))q('#more').onclick=()=>turn(j+1)
 if(q('#back'))q('#back').onclick=()=>turn(j-1)
 if(q('#shut'))q('#shut').onclick=()=>dialog.close()
 dialog.scrollTop=0
 function turn(k){openNote(i,k);(q('#more')||q('#shut')).focus({preventScroll:true})}
}
const titles={guide:'村民捎来的纸条',controls:'初到桌边',making:'从设定到捧碟',cinema:'桌边放映室'}
let returnTo
function show(name,from){
 if(!dialog.open)returnTo=from
 q('#heading').textContent=titles[name]
 document.querySelectorAll('#desk>section').forEach(s=>s.hidden=s.id!==name)
 q('#before').hidden=false;q('#player').hidden=true
 film.pause()
 if(name==='guide'){
  q('#hint').replaceChildren()
  for(const b of tabs.children)b.setAttribute('aria-pressed','false')
 }
 if(!dialog.open)dialog.showModal()
 q('#heading').focus({preventScroll:true});dialog.scrollTop=0
}
document.querySelectorAll('[data-door]').forEach(b=>b.onclick=()=>show(b.dataset.door,b))
function closeBook(){
 film.pause()
 dialog.close()
}
q('#close').onclick=closeBook
dialog.addEventListener('cancel',()=>film.pause())
dialog.addEventListener('close',()=>{film.pause();returnTo?.focus({preventScroll:true})})
dialog.addEventListener('click',e=>{
 const r=dialog.getBoundingClientRect()
 if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closeBook()
})
window.addEventListener('pagehide',()=>film.pause())
document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause()})
const tracks={}
for(const key of ['zh','en']){
 const track=film.addTextTrack('subtitles',key==='zh'?'中文':'English',key)
 track.mode='hidden'
 for(const [start,end,zh,en] of presentation.captions){
  const cue=new VTTCue(start,end,key==='zh'?zh:en)
  // Leave the prayer card, steering prompt and hourglass legible.
  const topFree=start<24||start>=presentation.parts[5][0]
  cue.line=topFree?0:-2;cue.size=86
  track.addCue(cue)
 }
 tracks[key]=track
}
cc.onchange=()=>{for(const k of Object.keys(tracks))tracks[k].mode=cc.value===k?'showing':'disabled'}
cc.onchange()
for(const [seconds,title] of presentation.parts){
 const b=document.createElement('button')
 b.textContent=Math.floor(seconds/60)+'∶'+String(Math.floor(seconds)%60).padStart(2,'0')+' '+title
 b.onclick=()=>{film.currentTime=seconds;film.play().catch(()=>{})}
 q('.chapters').appendChild(b)
}
film.addEventListener('timeupdate',()=>{
 let idx=0
 presentation.parts.forEach(([time],i)=>{if(film.currentTime>=time)idx=i})
 Array.from(q('.chapters').children).forEach((b,i)=>b.setAttribute('aria-current',String(i===idx)))
})
q('#show').onclick=()=>{
 q('#before').hidden=true;q('#player').hidden=false
 film.play().catch(()=>{});film.focus({preventScroll:true})
}
