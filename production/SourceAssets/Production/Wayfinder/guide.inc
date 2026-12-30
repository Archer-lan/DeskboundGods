(get,go,open,blocked)=>{
 const tabs=Array.from(get('mapTabs').children)
 const link=get('mapGo')
 const copy=get('mapCopy'),thread=get('starThread')
 const bottom=()=>copy.classList.toggle('more',copy.scrollHeight>copy.scrollTop+copy.clientHeight+2)
 copy.onscroll=bottom
 new ResizeObserver(bottom).observe(copy)
 function nextPlace(){
   const strip=thread.querySelector('span'),text=thread.querySelector('small')
   let n=0,first=''
   strip.replaceChildren()
   for(const item of get('postmarks').querySelectorAll('button')){
      const dot=document.createElement('i'),label=item.getAttribute('aria-label'),done=item.classList.contains('stitched')
      dot.textContent=done?'✦':'✧'
      dot.title=label+(done?' · 已看过':'')
      dot.className=done?'lit':''
      strip.append(dot)
      if(done)n++
      else if(!first)first=label
   }
   thread.querySelector('strong').textContent='本局足迹　'+n+' / 8'
   text.textContent=first?'在寻景图按 '+first[0]+'，去看「'+first.slice(2)+'」。':'八颗星，都寄给你。'
 }
 function show(current,focus){
    for(const tab of tabs){
       const on=tab===current
       tab.setAttribute('aria-selected',String(on))
       tab.tabIndex=on?0:-1
       get(tab.getAttribute('aria-controls')).hidden=!on
    }
    link.hidden=current!==tabs[2]||!!blocked()
    get('mapBack').classList.toggle('main',link.hidden)
    if(current===tabs[2])nextPlace()
    copy.scrollTop=0
    bottom()
    if(focus)current.focus({preventScroll:true})
 }
 for(const [i,tab] of tabs.entries()){
   tab.onclick=()=>show(tab,true)
 }
 get('manual').addEventListener('keydown',event=>{
   if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.isComposing)return
   if(event.key==='PageDown'||event.key==='PageUp'){
     event.preventDefault()
     copy.scrollTop+=(event.key==='PageDown'?1:-1)*Math.max(36,copy.clientHeight-25)
     return
   }
   let i=tabs.findIndex(tab=>tab.tabIndex===0)
   if(event.key==='ArrowRight')i=(i+1)%3
   else if(event.key==='ArrowLeft')i=(i+2)%3
   else if(event.target.getAttribute('role')==='tab'&&event.key==='Home')i=0
   else if(event.target.getAttribute('role')==='tab'&&event.key==='End')i=2
   else return
   event.preventDefault()
   event.stopPropagation()
   show(tabs[i],true)
 })
 get('guide').onclick=()=>{show(tabs[0],false);open();copy.scrollTop=0;bottom()}
 link.onclick=()=>{if(!blocked()&&!link.hidden)go()}
}