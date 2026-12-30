// Only read the actual seat, current courier, and food record. A look
// must never book food, assign a carrier, or accept the seventh plate.
function moonStatus(n){
 const k=n.night,done=k.plates.filter(Boolean).length,moving=k.couriers.filter(a=>a.food).length
 const left=7-done-moving-n.stock-Number(!!k.gift)
 if(left>0){
   const enRoute=n.cart.food+n.runtime.foodOnBack>=left
   return ["dish",enRoute?"等粮回村":"还差"+left+"份粮","红头巾",enRoute?"别收桌，粮食还在路上。":"篮子见底了，还有人没吃上。","拉红绳开灯，看看粮路是否畅通，也可在蓝瓶盖里备水。等新粮入篮再关灯，上过的菜会留在桌上。"]
 }
 if(k.gift&&done===6&&k.wary)return ["dish","留给你的那份","黄帽子","大家把晚餐留在祭坛旁了。","稍等片刻，轻点祭坛上的蓝边小碟。"]
 if(k.gift&&done===6)return ["dish","请你入席","黄帽子","再靠近一点，看看我身边。","等蓝边小碟递到面前，轻点就能收礼。"]
 if(done===6)return ["dish","留给你的那份","黄帽子",k.couriers.some(c=>c.target===6&&c.food)?"嘘，最后一份端过来啦。":"还有一位客人，留着那只蓝边碟。","点左上角「去看夜宴」，等大家把第七份送来。"]
 const how="点左上角「去看夜宴」，再点月牙餐盘，看看这份菜由谁端来。坐着看也能开席。"
 if(!done)return ["dish",k.setup<100?"长桌点灯":"大家在端菜","黄帽子",k.setup<100?"灯笼亮啦，我们来摆碟子。":moving?"小心，小心，头一盘来啦。":"他们到篮子那边取晚饭去啦。",k.setup<100?"等长桌亮起来，留意左上角的「去看夜宴」。":how]
 return ["dish","已上桌 "+done+"/6","黄帽子","一人一盘。我替大家数着呢。",how]
}
function moonTable(view){
 const veil=document.createElement('div')
 veil.id='moonTable';veil.hidden=true
 veil.innerHTML='<svg class="thread" aria-hidden="true" width="100%" height="100%"><path fill="none"/><circle r="4"/></svg><div class="saying" role="status" aria-live="polite"><i aria-hidden="true"></i><span></span></div>'
 document.body.appendChild(veil)
 const ids=['farmer','artisan','bun','braids','driver','child']
 const say=veil.querySelector('span'),line=veil.querySelector('path'),dot=veil.querySelector('circle')
 let state=null,chosen=-1,last=0,stars=0,previous=-1,tick=-1,celebrate=-1
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function light(j){
   if(!state||veil.hidden||state.night.served>=0||keys[j].hidden)return
   chosen=j;last=state.tick
   if(!(stars&(1<<j))){
     stars|=1<<j
     if(stars===63)celebrate=state.tick
     if(H1())Oi("porcelain",.23,1.05)
   }
   paint(state)
 }
 const keys=ids.map((id,j)=>{
    const b=document.createElement('button')
    b.type='button';b.className='place';b.dataset.place=id;b.hidden=true
    b.setAttribute('aria-label','听听'+T1[id]+'这一份的来历')
    b.innerHTML='<i aria-hidden="true"></i>'
    b.onclick=()=>light(j)
    b.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter')e.stopPropagation()})
    veil.appendChild(b)
    return b
 })
 const loc=(el,pos)=>{el.style.left=pos.x.toFixed(1)+'px';el.style.top=pos.y.toFixed(1)+'px'}
 const inside=p=>p.x>12&&p.y>15&&p.x<innerWidth-12&&p.y<innerHeight-22
 // Six projected points follow shallow arcs above the actual plate positions.
 const embers=ids.map(()=>{
    const item=document.createElement('em');item.setAttribute('aria-hidden','true')
    veil.appendChild(item);item.hidden=true;return item
 })
 function twinkle(n){
    const t=n.tick-celebrate+Math.min(1,Math.max(0,view.subframe||0))
    if(celebrate<0||t>104||t<5||reduced.matches||n.night.wary||n.night.gift){
       for(const star of embers)if(!star.hidden)star.hidden=true
       return
    }
    const dish=ns(n),fall=Math.min(1,Math.max(0,(t-70)/31))
    embers.forEach((star,i)=>{
      const h=(t-5-i*2)/39,p=Math.min(1,Math.max(0,h)),from=Zr[i]
      if(h<0){star.hidden=true;return}
      const a=i*Math.PI/3+t*.043,radius=.295+.18*(1-p)
      const x=from.x*(1-p)+(dish.x+Math.cos(a)*radius)*p,z=from.z*(1-p)+(dish.z+Math.sin(a)*radius)*p
      const y=Uu+.21+.12*p+.035*Math.sin(t*.24+i)+p*(1-p)*(2.3+i*.18)-fall*.19
      const xy=view.project({x,z},y)
      star.hidden=!inside(xy);loc(star,xy)
      star.style.opacity=String(Math.min(1,p*6)*(1-fall))
      star.style.transform='translate(-50%,-50%) scale('+(1+.22*Math.sin(t*.39+i))+') rotate('+(t*2+i*30)+'deg)'
    })
 }
 function paint(n){
    const k=n.night
    let words='',end=null,x1=null
    if(n.tick-last>=112||celebrate>=0&&last===celebrate&&n.tick-celebrate>=37)chosen=-1
    if(chosen!==previous||stars!==Number(veil.dataset.stars)){
     keys.forEach((b,j)=>{b.classList.toggle('touched',!!(stars&(1<<j)));b.setAttribute('aria-pressed',String(j===chosen))})
     veil.dataset.stars=stars;previous=chosen
    }
    if(chosen>=0){
      const index=chosen,owner=T1[ids[index]],run=k.couriers.find(q=>q.target===index),food=k.plates[index]||run?.food
      const server=run?.id||(food&&n.log.findLast(x=>x.kind==='plate'&&x.target===index&&x.meal?.id===food.id)?.carrier)
      const origin=food?.source==="plot"?"麦田":food?.source==="trip"?"对岸":""
      const name=T1[server]||"大家"
      const mine=server===ids[index],where=origin==="麦田"?"村里收的麦子":"对岸运来的粮"
      words=k.plates[index]?owner+"这一盘是"+where+"，"+(mine?"自己端来的。":name+"端来的。"):
        run?.food?mine?name+"正端着自己的那份，来自"+origin+"。":name+"正把"+origin+"的晚餐端给"+owner+"。":
        run?mine?name+"去取自己的那份了。":name+"去给"+owner+"取晚餐了。":"这是"+owner+"的位子，等着上菜呢。"
      x1=view.project(Zr[index],Uu+.1)
      if(server&&run)end=view.project(n.people[server],.91)
      if(!end&&k.plates[index])end=view.project(n.people[ids[index]],.91)
    }else if(celebrate>=0&&n.tick-celebrate<200)words="六颗星都亮了。还有一只蓝边碟，留给谁呢？"
    else if(k.gift)words=k.wary?"蓝边碟放在祭坛上，给你留着。":"蓝边小碟装好了，看看桌边的空位。"
    else if(k.plates.every(Boolean))words="第七份，正往蓝边小碟里送。"
    else if(!stars)words="点点餐盘，看看谁来送晚餐。"
    else words="桌边还有"+(6-keys.filter((b,j)=>stars&(1<<j)).length)+"只餐盘，藏着小小的星光。"
    if(stars===63&&chosen<0&&celebrate>=0&&n.tick-celebrate>=200&&!k.gift)words="星光落在桌上，蓝边小碟还等着谁呢？"
    if($h(n)){words="还缺粮食。回到全桌，开灯帮帮他们吧。";end=null}
    if(celebrate>=0&&last===celebrate&&n.tick-celebrate>=37&&n.tick-celebrate<90&&!$h(n)){
       words="六颗星都亮了。还有一只蓝边碟，留给谁呢？";end=null
    }
    if(say.textContent!==words)say.textContent=words
    if(end&&inside(end)&&x1&&inside(x1)&&Math.hypot(end.x-x1.x,end.y-x1.y)>32){
      const X=(x1.x+end.x)/2+Math.sign(end.x-x1.x)*26,Y=Math.max(18,Math.min(x1.y,end.y)-32)
      line.setAttribute('d','M'+x1.x+','+x1.y+' Q'+X+','+Y+' '+end.x+','+end.y)
      dot.setAttribute("cx",end.x);dot.setAttribute("cy",end.y)
      line.parentNode.style.display=''
    }else line.parentNode.style.display='none'
    veil.classList.toggle('chorus',celebrate>=0&&n.tick-celebrate<45)
 }
 return (n,hide)=>{
   if(n!==state||tick>n.tick){celebrate=-1;chosen=-1;stars=0;state=n}
   tick=n.tick
   const k=n.night
   if(hide||k.setup<112||k.invited<0||n.on||k.served>=0||view.atTable()||view.follow||view.seated||view.lensMoving){
     if(!veil.hidden)veil.hidden=true
     return
   }
   const a=view.project(Zr[0],Uu+.05),b=view.project(Zr[2],Uu+.05),mid=view.project($t,Uu)
   const span=Math.hypot(a.x-b.x,a.y-b.y)
   if(!inside(mid)||Math.abs(mid.x-innerWidth/2)>innerWidth*.095||Math.abs(mid.y-innerHeight/2)>innerHeight*.105||span<Math.min(innerWidth,innerHeight)*.21){
      veil.hidden=true;return
   }
   const size=Math.min(100,span*.31)
   veil.hidden=false
   keys.forEach((button,j)=>{
      const pos=view.project(Zr[j],Uu+.065)
      button.hidden=k.setup<112+j*35||!inside(pos)
      if(button.hidden)return
      const width=Math.max(22,size*(j>=3?1.05:1))
      loc(button,pos);button.style.width=width+'px';button.style.height=Math.max(20,width*.63)+'px'
      button.classList.toggle('lit',!!k.plates[j])
   })
   paint(n)
   twinkle(n)
 }
}
