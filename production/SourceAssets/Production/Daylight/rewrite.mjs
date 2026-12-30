// Transform original TS/JS sources before bundling, never the delivered HTML.
export function updateDirector(source,edit,read){
 let s=edit(source,"  function start(story){",read('../Daylight/arrive.inc')+'\n  function start(story){')
 s=edit(s,'activate(); cover.hidden=true;timeAtStart=time','activate(); leaveCover(story);timeAtStart=time')
 s=edit(s,"frame.stop=()=>{mode='';cover.hidden=true}","frame.stop=()=>{finishCover();mode='';cover.hidden=true}")
 return s
}
export function updateSound(source,edit,read){
 let s=source
 const put=(a,b)=>s=edit(s,a,b)
 put('function activate(){',read('../Daylight/voice.inc')+'\nfunction activate(){')
 put('ctx=new AudioContext()','ctx=openOutput()')
 put("const on=()=>wanted()&&ctx?.state==='running'","const on=()=>wanted()&&!routing&&ctx?.state==='running'")
 put("  dial.lastElementChild.textContent=unavailable?'关 · 暂不可用':enabled?'开':'关'",`  dial.lastElementChild.textContent=unavailable?'关 · 暂不可用':enabled?'开':'关'
  const title=document.getElementById('titleAudio')
  if(title){
    title.setAttribute('aria-pressed',String(enabled))
    title.title=dial.title
  }`)
 put("  canvas.addEventListener('pointerdown',activate",`  const soundButton=document.getElementById('titleAudio')
  if(soundButton){
    soundButton.hidden=false
    soundButton.onclick=()=>dial.click()
  }
  canvas.addEventListener('pointerdown',activate`)
 put("if(e.code==='Space'&&!e.repeat)activate()", "if(e.code==='Space'&&!e.repeat&&document.getElementById('cover').hidden)activate()")
 return s
}
export function updateCover(page,edit,read){
 page=edit(page,'<div id="storymark">',read('../Daylight/sound-button.html')+'\n  <div id="storymark">')
 page=edit(page,'#cover:not([hidden])) :is(#pause','#cover:not([hidden]):not(.leaving)) :is(#pause')
 page=edit(page,'</head>','<style>'+read('../Daylight/morning.css')+'</style></head>')
 return page
}
