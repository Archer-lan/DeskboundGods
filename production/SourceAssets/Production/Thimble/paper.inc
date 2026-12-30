// A villager can offer one hint when a particular job stalls. Never move
// the lamp, change the path, start a camera move, or write to village state.
function paperPlea(view,trail) {
 const b=document.createElement('button')
 b.type='button';b.id='littleLetter';b.hidden=true
 b.innerHTML='<svg aria-hidden="true" viewBox="0 0 34 34"></svg><span><strong></strong><small>给我指路 <i>›</i></small></span>'
 document.body.appendChild(b)
 const glyph=b.querySelector('svg'),line=b.querySelector('strong')
 const desk=()=>document.getElementById('desk').focus({preventScroll:true})
 let world,step=0,old='',began=0,used=false,action=null,findAgain=null
 const close=()=>{b.hidden=true;action=null}
 const dismiss=()=>{if(!b.hidden){used=true;close()}}
 b.onclick=()=>{
   if(!action||b.hidden||!findAgain)return
   const {n,key,row}=action
   const next=findAgain(n)
   if(!next||next.id!==old||trail.busy()){close();return}
   dismiss();desk();trail.start(n,key,row)
 }
 b.addEventListener('keydown',e=>{
   if(e.code==='Space'||e.code==='Enter')e.stopPropagation()
   if(e.code==='Escape'){e.preventDefault();e.stopPropagation();dismiss();desk()}
 })
 window.addEventListener('pointerdown',e=>{if(!b.contains(e.target))dismiss()},true)
 let pins=[],stamp='',position=-1
 // World anchors are refreshed on a new offer or a framing change. Keep
 // controls, prayer items and movable tools clear throughout the gesture.
 function place(n,person){
   const actor=n.people[person]
   if(!actor)return false
   const q=view.project(actor,1.41),feet=view.project(actor,0)
   const compact=innerWidth<880||innerHeight<500
   const width=compact?112:133,height=compact?44:52
   const mid=Math.round((feet.y+q.y)*.5)
   const table=view.project({x:-3,z:-3},0),id=[innerWidth,innerHeight,table.x,table.y].join('|')
   if(b.hidden||id!==stamp){
     position=-1;stamp=id
     pins=Object.entries(view.anchors()).filter(([k])=>!n.people[k]).map(([k,a])=>({...a,margin:(k==='altar'?19:13)*(compact?.72:1)}))
   }
   const people=Object.entries(n.people).map(([k,v])=>({...view.project(v,.63),margin:compact?10:16}))
   const side=compact?19:28
   // The farmer walks the length of a furrow. Keep the note still on
   // the low fence and move only its little point along the edge.
   const fence=view.project({x:-6.8,z:0},0).x-width*.5
   const fixed=compact&&person==='farmer'&&q.x-fence>8&&q.x-fence<width-8
   const options=[
     fixed?[fence,Math.round(innerHeight*.36),'up',Math.min(.85,Math.max(.15,(q.x-fence)/width))]:[q.x-width*.5,q.y-height-11,'up',.5],
     [q.x+side,mid-height*.5,'right',.5],
     [q.x-width-side,mid-height*.5,'left',.5],
     [feet.x-width*.5,feet.y+11,'down',.5],
     [q.x-width*.23,q.y-height-11,'up',.23],
     [q.x-width*.77,q.y-height-11,'up',.77]
   ]
   function fits(option,points){
      const [x,y]=option
      if(x<9||x+width+9>innerWidth||y<59||y+height+55>innerHeight)return false
      for(const a of points)if(a.x>=x-a.margin&&a.x<=x+width+a.margin&&a.y>=y-a.margin&&a.y<=y+height+a.margin)return false
      return true
   }
   const ok=option=>fits(option,pins)&&fits(option,people)
   if(position===-1||!ok(options[position]))position=options.findIndex(ok)
   if(position===-1)position=options.findIndex(x=>fits(x,pins)&&fits(x,people.map(a=>({...a,margin:7}))))
   if(position===-1)return false
   // Keep a moving character's card still while the reader reaches for it.
   if(!b.hidden&&b.matches(':hover,:focus-visible'))return true
   const [left,top,sideName,arrow]=options[position]
   b.style.left=Math.round(left)+'px';b.style.top=Math.round(top)+'px'
   b.dataset.side=sideName;b.style.setProperty('--tip',arrow*100+'%')
   return true
 }
 function status(n,field,road,situation){
   const r=n.runtime,w=n.water,k=n.night
   if(n.eaten!==6||n.independent||k.invited>=0||r.closed||w.danger||n.pending||
      w.rulerPending||n.hazard.joint||n.gifts.length||r.giftInHand||situation(n))return
   const light=r.signal>=0&&!r.relay&&!r.unlit&&n.bridge.foot
   const key=light||n.prayer===5||n.prayer===6||r.unlit&&n.bridge.foot?'road':'field'
   if(!light&&key==='field'&&![2,3,4].includes(n.prayer))return
   const row=(key==='road'?road:field)(n),kind=trail.plan(n,key,row)
   const topUp=w.capLeft>0||w.plots.some(v=>v.planted&&v.water>0)
   const s=kind==='cup'?['farmer',topUp?'还差一点水':'小苗渴了','water',topUp?170:300]:
     kind==='pencil'?[n.cart.driver||'driver','车轮过不去','wheel',205]:
     kind==='cap'?[r.farm.carrier||'braids','水碗过不去','water',190]:
     kind==='cropLight'?['farmer','麦田冷飕飕','sprout',170]:
     kind==='lamp'?[n.cart.driver||'driver','对岸太暗了','dark',205]:
     kind==='return'?['artisan','换我来掌灯','lamp',200]:
     kind==='switch'?[key==='field'?'farmer':n.cart.driver||'driver','看不清路了','lamp',180]:null
   if(!s)return
   return {n,key,row,kind,s,id:kind+'-'+key+'-'+(kind==='cup'?w.capLeft:0)}
 }
 return (n,visible,field,road,situation)=>{
   if(world!==n||n.tick<step){world=n;old='';used=false;close()}
   step=n.tick
   if(!visible||trail.busy()||document.hidden||innerWidth<555||innerHeight<335){
     if(!b.hidden)dismiss()
     return
   }
   const item=status(n,field,road,situation)
   if(!item){old='';close();return}
   if(old!==item.id){
     old=item.id;began=step;used=false;close()
   }
   if(used)return
   const [person,title,icon,after]=item.s
   if(step-began<after)return
   if(step-began>after+320&&!b.matches(':hover,:focus-visible')){used=true;close();return}
   if(!place(n,person))return close()
   if(b.hidden){
     b.dataset.kind=item.kind
     glyph.innerHTML=ar(17,17,16,$u)+'<g stroke-linecap="round" stroke-linejoin="round">'+aP[icon]+'</g>'
     line.textContent=title
     b.setAttribute('aria-label',item.row[2]+'说，'+title+'。点击请村民指路')
     b.hidden=false
   }
   action=item;findAgain=x=>status(x,field,road,situation)
 }
}
