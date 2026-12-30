// Only remeasure when a control changes size or the viewport changes.
// Align the narration with the table controls before a new frame paints.
function fitTableLine(root) {
 const note=document.getElementById('chapterNote')
 const items=[...root.querySelectorAll('.news,#sundial,#sunGo,#vaneButton')]
 let previous=''
 function fit(){
   if(root.hidden)return
   let edge=0,band=0
   for(const b of items){
     if(b.hidden)continue
     const rect=b.getBoundingClientRect()
     if(!rect.width)continue
     edge=Math.max(edge,rect.right)
     band=Math.max(band,innerHeight-rect.top)
   }
   edge=Math.ceil(edge)+12;band=Math.ceil(band)+11
   const key=[edge,band,innerWidth,innerHeight].join(':')
   if(key===previous)return
   previous=key
   note.style.setProperty('--line-edge',edge+'px')
   note.style.setProperty('--line-band',band+'px')
   note.toggleAttribute('data-stack',innerWidth-edge<284)
 }
 const observer=new ResizeObserver(fit)
 for(const item of items)observer.observe(item)
 addEventListener('resize',fit)
 fit()
}
