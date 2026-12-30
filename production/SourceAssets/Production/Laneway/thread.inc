// Eight stops embroidered on the bookmark. No changes to village inputs.
// Bits follow the order on the map rather than the internal scene IDs.
(buttons,dots,order,places,button,strip,bar,view)=>{
 let mask=0
 const tag=document.createElement('div')
 tag.id='postSeal'
 tag.setAttribute('aria-hidden','true')
 tag.innerHTML='<svg width="24" height="20" viewBox="0 0 26 20" aria-hidden="true"><path fill="#ffefb3" d="M1 5h24v14H1z"/><path d="M1 19l12-9 12 9M1 5l12 10L25 5" fill="none" stroke="#bb6535"/><path fill="#c34832" d="M13 0l2.2 5.5 5.8.6-4.5 4 1.4 5.9-4.9-3.3L8 16l1.4-6L5 6l5.8-.5z"/></svg>八颗星，都寄给你'
 tag.hidden=true
 bar.append(tag)
 function write(value,active=-1){
    mask=Number.isInteger(value)&&value>=0&&value<=255?value:0
    let total=0
    for(let i=0;i<8;i++){
      const has=!!(mask&1<<i)
      total+=Number(has)
      const key=buttons[i],place=places[order[i]]
      const title=(i+1)+' '+place.title
      if(key.classList.toggle('stitched',has)){
         key.title=place.title+' · '+(i+1)+' · 已看过'
      }else key.title=place.title+' · '+(i+1)
      key.setAttribute('aria-label',title)
      if(has)key.setAttribute('aria-description','已看过')
      else key.removeAttribute('aria-description')
      dots[i].toggleAttribute('data-stitched',has)
    }
    strip.dataset.stars=total
    const label=total===8?'八颗星，都寄给你':'已到过 '+total+' 处'
    strip.setAttribute('aria-label',(active<0?'桌边八景':'第 '+(active+1)+' 处')+'，共八处，'+label)
    tag.hidden=total!==8
    button.classList.toggle('stitched',total===8)
    button.setAttribute('aria-description',label)
 }
 write(0)
 function land(id){
   const i=order.indexOf(id)
   if(i<0)return
   const next=mask|(1<<i)
   if(next!==mask){
     write(next,i)
     if(next===255&&!view.calm)tag.classList.add('arrived')
   }else strip.setAttribute('aria-label','第 '+(i+1)+' 处，共八处，'+button.getAttribute('aria-description'))
 }
 tag.addEventListener('animationend',()=>tag.classList.remove('arrived'))
 return {land,read:()=>mask,restore:v=>{tag.classList.remove('arrived');write(v)}}
}