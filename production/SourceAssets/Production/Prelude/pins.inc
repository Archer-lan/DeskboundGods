// The map uses the same targets as a hand click. Keep labels off the
// objects they point to, the tool buttons and one another.
const marks=$('postmarks'),keyPin=$('pinKey')
let pinned=false,stamp=''
const chips=route.map((id,i)=>{
 const el=document.createElement('button'),spot=spots[id]
 el.type='button'
 el.innerHTML='<b>'+(i+1)+'</b><span>'+['蓝鸟','脚印','绣绷','邮筒','小站长','星象仪','小鼠','城堡'][i]+'</span>'
 el.setAttribute('aria-label',(i+1)+' '+spot.title)
 el.setAttribute('aria-keyshortcuts',String(i+1))
 el.title=spot.title+' · '+(i+1)
 el.onclick=()=>{if(!controls.active&&ready())move(id)}
 marks.append(el)
 return el
})
function markLayout(){
 const vw=innerWidth,vh=innerHeight
 const coords=route.map(k=>{
  const a=spots[k],o=a.object.position,p=view.project({x:o.x,z:-o.z},o.y+a.offset)
  return [Math.round(p.x),Math.round(p.y),visible(a)]
 })
 const hash=[vw,vh,...coords,!$('attention').hidden].join()
 if(hash===stamp)return
 stamp=hash
 const compact=vw<820||vh<500
 marks.classList.toggle('small',compact)
 const zones=[tour,keyPin,$('pause'),$('home'),$('attention')].filter(n=>n&&!n.hidden).map(n=>n.getBoundingClientRect())
 const fits=(x,y,w,h)=>x>4&&x+w<=vw-4&&y>=5&&y+h<=vh-6&&!zones.some(a=>x+w+4>a.left&&x<a.right+4&&y+h+5>a.top&&y<a.bottom+5)
 chips.forEach((el,i)=>el.hidden=!coords[i][2])
 const sizes=chips.map(e=>[e.offsetWidth,e.offsetHeight])
 chips.forEach((el,i)=>{
  if(el.hidden)return
  const [cx,cy]=coords[i],[w,h]=sizes[i]
  let left,top,up=false
  outer:for(let shift of [0,8,18,31,49,70]){
   for(let flip of [false,true]){
    for(let dx of [0,-shift,shift]){
     const x=Ee.clamp(Math.round(cx-w/2)+dx,6,vw-w-6)
     const gap=(compact?10:17)+(dx?0:shift)
     const y=cy+(flip?gap:-gap-h)
     if(!fits(x,y,w,h))continue
     left=x;top=y;up=flip;break outer
    }
   }
  }
  if(left==null){el.hidden=true;return}
  zones.push({left,top,right:left+w,bottom:top+h})
  el.style.left=left+'px';el.style.top=top+'px'
  el.style.setProperty('--spotX',cx-left-1+'px')
  el.style.setProperty('--spotY',cy-top-1+'px')
  el.style.setProperty('--tagX',Ee.clamp(0,36-left-w/2,vw-left-w/2-36)+'px')
  el.classList.toggle('up',up)
 })
}
function pins(idle){
 keyPin.hidden=!idle
 marks.hidden=!idle||!pinned
 if(!idle&&document.activeElement===keyPin)keyPin.blur()
 if(!marks.hidden)markLayout()
 else stamp=''
}
function togglePins(){
 pinned=!pinned
 keyPin.setAttribute('aria-pressed',String(pinned))
 keyPin.title=pinned?'收起标记 · Esc':'标出桌边八景 · M'
 keyPin.lastChild.textContent=pinned?'收起':'寻景'
 hover(null)
 pins(!tour.hidden)
}
marks.oncontextmenu=e=>e.preventDefault()
marks.onpointerdown=e=>{if(e.button===1||e.button===2)controls.down(e)}
marks.addEventListener('wheel',controls.wheel,{passive:false})
keyPin.onclick=togglePins
keyPin.setAttribute('aria-keyshortcuts','M')
window.addEventListener('keydown',e=>{
 if(controls.active||!ready()||e.altKey||e.metaKey||e.ctrlKey||e.isComposing||e.repeat)return
 if(!tour.hidden&&e.code==='KeyM'){e.preventDefault();togglePins();return}
 if(!marks.hidden||state.place>=0){
  if(e.key>='1'&&e.key<='8'&&e.key.length===1){
   const id=route[+e.key-1]
   if(visible(spots[id])){e.preventDefault();move(id)}
  }
 }
})

