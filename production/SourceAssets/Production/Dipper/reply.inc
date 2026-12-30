// Bind a reply to the exact prayer we have heard. A reply requests a
// position from the village guide. Only the player can move a prop.
function wishReply(view,path,notes){
 const get=id=>document.getElementById(id)
 const panel=document.createElement('section')
 panel.id='vow';panel.hidden=true;panel.setAttribute('aria-label','回应村民')
 panel.innerHTML='<div class="face" aria-hidden="true"></div><div class="voice"><strong></strong><span role="status"></span><div class="promises"></div></div><button type="button" aria-label="收起，自己想想" class="shelve">×</button>'
 const line=panel.querySelector('span'),name=panel.querySelector('strong'),buttons=panel.querySelector('.promises')
 const water=document.createElement('div')
 water.id='bowls';water.hidden=true
 const bowl=(k)=>'<svg viewBox="0 0 40 29" aria-hidden="true"><defs><clipPath id="wCup'+k+'"><path d="M3 6L37 6Q35 24 20 24T3 6Z"/></clipPath></defs><path d="M3 6H37Q35 24 20 24T3 6Z" fill="#82654d"/><g clip-path="url(#wCup'+k+')"><rect x="1" y="6" width="38" height="19" fill="#43c9d3"/><path stroke="#c5ffff" stroke-width="2.1" d="M6 6H34"/></g><path fill="none" stroke-width="2.5" stroke-linecap="round" stroke="#ffe3ac" d="M3 6Q5 24 20 24T37 6M2 5H38M14 26H26"/><path class="ok" d="M14 13l4 4 8-8" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#0e4949" stroke-width="3"/></svg>'
 water.innerHTML=bowl(1)+bowl(2)+'<span role="status"></span>'
 const levels=[...water.querySelectorAll('g')],notice=water.querySelector('span')
 // The clip stays still while the meniscus moves.
 const fill=levels.map(g=>{const e=document.createElementNS('http://www.w3.org/2000/svg','g');while(g.firstChild)e.appendChild(g.firstChild);g.append(e);return e})
 document.body.append(panel,water)
 let now=null,scene=null,request=null,lastAmount=-1,mark='',ready=false
 function hide(){
   if(!panel.hidden){panel.hidden=true;get('chapterNote').removeAttribute('data-speaking')}
   scene=null;mark=''
 }
 function cancel(){request=null;hide()}
 function refocus(){get('desk').focus({preventScroll:true})}
 panel.querySelector('.shelve').onclick=()=>{cancel();refocus()}
 const outside=e=>{if((scene||request)&&!panel.contains(e.target))cancel()}
 addEventListener('pointerdown',outside,true)
 addEventListener('wheel',outside,{passive:true,capture:true})
 addEventListener('keydown',e=>{
   if(!request&&!scene)return
   if(e.code==='Escape'){
     if(panel.contains(e.target)||request){e.preventDefault();e.stopImmediatePropagation();refocus()}
     cancel();return
   }
   if(e.code==='Home'||e.code==='KeyV')cancel()
   if(!panel.hidden&&!e.isComposing&&!e.metaKey&&!e.altKey&&!e.ctrlKey&&e.code==='KeyG'&&!e.repeat){
      e.preventDefault();e.stopImmediatePropagation();buttons.firstElementChild?.click()
   }
 },true)
 panel.addEventListener('keydown',e=>{if(['Enter','Space'].includes(e.code))e.stopPropagation()})
 function hear(n,id){
   cancel()
   if(![2,3,4,5,6,'kindle'].includes(id))return
   scene={n,id,seen:n.runtime.lastPrayer,at:n.tick}
 }
 function outline(n,lane){
   const row=notes.ask(n,lane)
   if(!row)return
   const kind=path.plan(n,lane,row)
   if(kind)return {n,lane,kind,row}
 }
 function valid(n){
   return n.eaten===6&&!n.independent&&n.night.invited<0&&!n.hazard.joint&&!n.runtime.closed&&!n.water.danger&&!n.gifts.length&&!n.runtime.giftInHand&&!n.pending&&!n.water.rulerPending
 }
 function select(choice){
   if(!scene||!ready||panel.hidden||now!==scene.n||!valid(now)||path.busy())return
   const fresh=outline(now,choice.lane)
   if(!fresh||fresh.kind!==choice.kind){cancel();return}
   request={...fresh,at:now.tick}
   hide();refocus()
   if(!view.atTable()||!get('home').hidden)get('home').click()
 }
 const phrases={
   cup:['宽檐帽','给我留两碗水，这一畦我来浇。','带我找水','water'],
   pencil:['红头巾','两岸都有车辙，还缺一截路。','一起搭桥','wheel'],
   cap:['双辫子','我端着碗，够不到那一盖水。','看看水路','water'],
   cropLight:['宽檐帽','小苗喝过水了，还想晒晒太阳。','去找阳光','sprout'],
   lamp:['红头巾','桥搭好了，对岸的车辙还在暗处。','借一束光','lamp'],
   return:['大胡子','把光还给麦田吧，下一趟我们来照。','把光还给麦田','lamp'],
   switch:['红头巾','天黑了，看不清脚下的路。','去点灯','dark']
 }
 function paint(n,choice){
   const item=phrases[choice.kind]
   if(!item){hide();return}
   const other=choice.kind==='cup'&&scene.id===2&&outline(n,'road')
   const second=other?.kind==='pencil'?other:null
   const token=choice.kind+(second?'+road':'')+choice.row[2]+'-'+n.cart.driver
   if(mark===token)return
   mark=token
   let who=choice.kind==='pencil'||choice.kind==='lamp'?n.cart.driver||'driver':choice.kind==='return'?'artisan':choice.kind==='cap'?'braids':choice.lane==='field'?'farmer':'driver'
   panel.querySelector('.face').innerHTML=M4(who)
   name.textContent=T1[who]+(second?'　·　选一条路帮忙':'')
   line.textContent=second?'给我们留两碗水，或帮小车过河吧。':item[1]
   buttons.replaceChildren()
   for(const [i,q] of (second?[choice,second]:[choice]).entries()){
     const b=document.createElement('button')
     const word=phrases[q.kind]
     b.type='button';b.dataset.kind=q.kind
     b.innerHTML='<svg viewBox="0 0 34 34" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">'+ar(17,17,16,$u)+(aP[word[3]]||aP.lamp)+'</svg><span>'+word[2]+'</span> <i>›</i>'
     b.setAttribute('aria-label',word[2]+'，请村民指路')
     if(!i){b.setAttribute('aria-keyshortcuts','G');b.title='请村民指路（G）'}
     b.onclick=()=>select(q)
     buttons.appendChild(b)
   }
   panel.hidden=false
   get('chapterNote').setAttribute('data-speaking','')
 }
 function measure(n,held,preview){
    const w=n.water
    if(!held||held.target!=='cup'||!preview?.pose||t4(w,preview.pose)!==2||n.eaten!==6||n.night.taken>=0){
      if(!water.hidden){water.hidden=true;lastAmount=-1}
      return
    }
    const cap=o4(w,w.cap)
    if(!cap||cap.into!==2){water.hidden=true;lastAmount=-1;return}
    const amount=Math.min(2,w.capLeft/ke),pending=cap.due>=.8,full=amount>=2
    const fetching=w.bowl>0||['back','pour'].includes(n.runtime.farm.phase)
    const text=pending&&w.tilting?'水够了 · 松开空格':full?'两碗齐了':pending?'等水落下':fetching?'正在送水去田里':amount>=1?'接够一碗了':amount?'再添些水':'一畦苗要两碗水'
    if(lastAmount!==amount||notice.textContent!==text){
      lastAmount=amount
      for(let i=0;i<2;i++){
        const f=Math.min(1,Math.max(0,amount-i))
        fill[i].setAttribute('transform','translate(0 '+(18.9*(1-f)).toFixed(2)+')')
        levels[i].parentElement.classList.toggle('full',f>=1)
      }
      notice.textContent=text
      water.classList.toggle('full',full)
    }
    water.hidden=false
 }
 function draw(n,flight,muted,held,preview){
   now=n
   ready=!muted&&!document.hidden
   measure(n,ready&&held,preview)
   if(!request&&!scene)return
   if(!ready||held||path.busy()||!valid(n)){cancel();return}
   if(request){
     if(n!==request.n||n.tick<request.at||n.tick-request.at>95){cancel();return}
     if(flight||!view.atTable())return
     const check=outline(n,request.lane)
     if(check&&check.kind===request.kind)path.start(n,check.lane,check.row)
     request=null;return
   }
   const {id,at,seen}=scene
   if(scene.n!==n||n.tick<at||n.tick-at>270&&!panel.matches(':hover,:focus-within')||
      (id==='kindle'?n.runtime.signal<0||n.runtime.relay>0:id!==n.prayer||seen!==n.runtime.lastPrayer)){hide();return}
   if(id==='kindle'&&n.tick-at<12)return
   const choice=outline(n,id==='kindle'||id===5||id===6?'road':'field')
   if(!choice){hide();return}
   paint(n,choice)
 }
 return {draw,hear}
}
