// Show only work that the person has started. Never expose an unchosen route.
const duties={
 sow:"播下麦种",bowl:"端碗去取水",scoop:"舀一碗水",water:"送水去麦田",pour:"给麦苗浇水",
 reap:"收割麦穗",thresh:"打麦子",dry:"等水",blocked:"等路畅通",push:"推车运粮",load:"装车",unload:"卸车",
 hammer:"敲钉子",timber:"搬木料",lit:"提灯照路",lamp:"照看提灯",wheel:"修整车轮",
 dish:"捧起空碟",tap:"轻敲空碟",hungry:"等开饭",eat:"吃饭",toast:"举杯",publicBasket:"照看粮筐",
 serve:"分餐",set:"摆放餐点",offer:"送上礼物",thanks:"道谢",sit:"入席",shade:"遮着眼张望",
 drift:"落水了",cling:"抓紧岸边",climb:"爬上岸",pull:"拉人上岸",rest:"歇一歇",recover:"缓口气"
}
function duty(state,p){
 const farm=state.runtime.farm
 if(p.job)return _1(p)
 if(p.id===farm.carrier){
   if(p.motion==='blocked'&&farm.wait)return {缺光:"在暗处等灯",缺水:"等水",取水路断了:"等路畅通",瓶盖未放稳:"等瓶盖放稳",等人车先过桥:"等着过桥"}[farm.wait]||"在路边等候"
   if(p.motion==='walk'&&state.water.bowl>0)return duties.water
 }
 if(p.motion==='load'&&state.night.couriers.some(c=>c.id===p.id))return "端起餐点"
 if(p.motion==='push'&&!state.cart.food)return "推着小车"
 return duties[p.motion]||""
}
function watchKeys(event){
 if(!n.follow||r()||e.active||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||
    event.target?.closest?.('input,select,textarea,[contenteditable],dialog')||u.hidden)return
 const dir=event.key==="ArrowLeft"?-1:event.key==="ArrowRight"?1:0
 if(!dir)return
 event.preventDefault()
 if(!event.repeat)M(dir)
}
window.addEventListener("keydown",watchKeys)
u.setAttribute('role','group')
u.setAttribute('aria-label','跟随村民')
u.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight')
