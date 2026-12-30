// The sound track reads the live desk. It neither owns input nor delays a frame.
const pref='DeskboundGods-sound-1',clips={},playing=new Set()
let muted=false,paused=false,unavailable=false,dial,ctx,bus,decoding,air,pour
const musicPref='DeskboundGods-music-2'
let musicOff=false,musicDial,tune,cue='',lastAxle=-20,lastDistance=0,reprise=-1,seen=0
const cooldown=new Map()
try{musicOff=localStorage.getItem(musicPref)==='quiet'}catch{}
let prior,tip=0,lastLog=0,listening=false
try{muted=localStorage.getItem(pref)==='quiet'}catch{}
const wanted=()=>dial&&!paused&&!muted&&!unavailable&&!document.hidden
const on=()=>wanted()&&ctx?.state==='running'

function label(){
  musicDial.disabled=muted||unavailable
  musicDial.setAttribute('aria-pressed',String(!musicOff))
  musicDial.title=musicDial.disabled?'请先打开总声音':musicOff?'开启配乐':'关闭配乐，保留音效'
  musicDial.lastElementChild.textContent=musicOff?'关':'开'
  const enabled=!muted&&!unavailable
  dial.setAttribute('aria-pressed',String(enabled))
  dial.title=unavailable?'暂时无法播放，点击后继续游戏重试':enabled?'关闭游戏声音':'打开游戏声音'
  dial.lastElementChild.textContent=unavailable?'关 · 暂不可用':enabled?'开':'关'
}
function release(sound){
  if(!sound||!playing.delete(sound))return
  sound.n.onended=null
  try{sound.n.stop()}catch{}
  sound.n.disconnect()
  sound.amp.disconnect()
}
function clear(){
  for(const sound of playing)release(sound)
  air=pour=tune=null
  cue=''
  listening=false
}
function silent(){
  clear()
  unavailable=true
  label()
}
function fire(key,gain=1,pitch=1,loop=false,offset=0){
  if(!on()||!clips[key])return
  try{
    const n=ctx.createBufferSource(),amp=ctx.createGain(),sound={n,amp}
    n.buffer=clips[key];n.playbackRate.value=pitch;n.loop=loop
    if(key==='flow'){n.loopStart=.39;n.loopEnd=2.12}
    amp.gain.value=gain
    n.connect(amp).connect(bus)
    playing.add(sound)
    n.onended=()=>release(sound)
    n.start(0,offset)
    return sound
  }catch{silent()}
}
async function decode(c){
  const data=JSON.parse(document.getElementById('cues').textContent)
  // A single corrupt effect need not silence the rest of the desk.
  await Promise.allSettled(Object.entries(data).map(async ([key,encoded])=>{
    const bytes=Uint8Array.from(atob(encoded),x=>x.charCodeAt(0))
    clips[key]=await c.decodeAudioData(bytes.buffer)
  }))
  if(!Object.keys(clips).length)throw Error('No playable clips')
}
function activate(){
  if(!wanted())return
  try{
    if(!ctx||ctx.state==='closed'){
      clear()
      ctx=new AudioContext()
      bus=ctx.createGain();bus.gain.value=.90
      const limiter=ctx.createDynamicsCompressor()
      limiter.threshold.value=-6;limiter.knee.value=5;limiter.ratio.value=12
      limiter.attack.value=.003;limiter.release.value=.15
      bus.connect(limiter).connect(ctx.destination)
    }
    // Resume within this gesture. Decode later, outside the pointer handler.
    // No promise ever starts a source, even if it settles after a restart.
    const c=ctx
    if(c.state!=='running')c.resume().catch(()=>{if(ctx===c&&c.state!=='running')silent()})
    if(!decoding)decoding=new Promise(resolve=>setTimeout(resolve,0)).then(()=>decode(c)).catch(()=>{
      decoding=null
      if(ctx===c)silent()
    })
  }catch{silent()}
}
export function hush(value){
  paused=value
  if(paused)clear()
  else activate()
}
export async function sit(canvas,restored,skip){
  if(skip||dial)return
  paused=!!restored||paused
  dial=document.createElement('button')
  dial.type='button';dial.id='audio'
  dial.innerHTML='<span>总声音</span><span></span>'
  musicDial=document.createElement('button')
  musicDial.type='button';musicDial.id='music'
  musicDial.innerHTML='<span>配乐</span><span></span>'
  musicDial.onclick=()=>{
    musicOff=!musicOff
    try{localStorage.setItem(musicPref,musicOff?'quiet':'sound')}catch{}
    label()
  }
  label()
  const row=document.createElement('div')
  row.id='mixer';row.append(dial,musicDial)
  document.querySelector('#note #menu #find').after(row)
  dial.onclick=()=>{
    muted=!(muted||unavailable);unavailable=false
    try{localStorage.setItem(pref,muted?'quiet':'sound')}catch{}
    clear()
    label()
    // The pause note stays quiet. Continuing activates the chosen setting.
  }
  canvas.addEventListener('pointerdown',activate,{passive:true})
  canvas.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')activate()},{passive:true})
  window.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat)activate()},{passive:true})
}
// Cue time lives on the same 20 Hz timeline as the actors. Pause and
// restoration seek into a piece. A stale sound effect never catches up.
function score(s,t){
  const meal=s.runtime.meal,served=s.night.served
  const first=meal<0?-1:Math.max(7,meal/20+1.25)
  for(;seen<s.log.length;seen++){
    const e=s.log[seen]
    if(reprise<0&&first>=0&&e.step/20>first+55&&['learned','waterLearned','farmIndependent','independent','built'].includes(e.kind))reprise=e.step/20+.5
  }
  const start=served>=0?served/20:reprise>=0&&t>=reprise?reprise:first
  const key=served>=0?'gift':'day',age=t-start,id=key+':'+start
  if(musicOff||start<0||age<0||!clips[key]||age>=clips[key].duration){
    release(tune);tune=null;cue='';return
  }
  const danger=s.hazard.start>=0&&s.hazard.end<0
  const gain=danger?.064:key==='gift'?.42:start===first?.34:.24
  if(cue!==id){
    release(tune)
    tune=fire(key,.001,1,false,age)
    if(tune){tune.amp.gain.setTargetAtTime(gain,ctx.currentTime,age>.35?.22:.06);tune.gain=gain;cue=id}
  }else if(tune&&tune.gain!==gain&&playing.has(tune)){
    tune.amp.gain.setTargetAtTime(gain,ctx.currentTime,.11)
    tune.gain=gain
  }
}
function accent(key,amp,rate,t,space=.4){
  if(t-(cooldown.get(key)??-99)<space)return
  cooldown.set(key,t);fire(key,amp,rate)
}
export function listen(s,t){
  if(!dial)return
  if(prior!==s||t<tip){clear();prior=s;seen=0;reprise=-1;cooldown.clear();lastAxle=-20}
  if(on()){
    if(!air)air=fire('garden',.58,1,true)
    score(s,t)
    if(listening&&t-tip<.42&&t-lastAxle>7&&Math.abs(s.cart.distance-lastDistance)>.002&&s.night.served<0){
      lastAxle=t
      accent('axle',.18,.76,t)
    }
    const bowl=s.people.child.motion
    if(listening&&(bowl==='tap'||bowl==='dish')&&t-tip<.40){
      for(const hit of [3.25,3.75])if(tip<hit&&t>=hit)fire('porcelain',.85,hit<3.4?1.08:.97)
    }
    // Keep ordinary droplets local to this draw. An all-clear in the same
    // batch has priority, without a timer that could outlive a restart.
    let endPour=false,scooped=false
    if(s.water.tilting&&s.water.cupLeft>0&&s.water.tilt>0){
      if(!pour)pour=fire('flow',.28,.98,true)
      if(pour)pour.amp.gain.setTargetAtTime(.16+.046*s.water.tilt,ctx.currentTime,.083)
    }else if(pour){release(pour);pour=null;endPour=true}
    if(listening&&t-tip<.42)for(let i=lastLog;i<s.log.length;i++){
      const event=s.log[i]
      switch(event.kind){
        case 'feed':accent('snap',.55,.95,t,.14);break
        // An offered biscuit can still be on the way. Only the actual
        // landing of the child's dish cues the soft contact.
        case 'emptyDish':if(t-tip<.40&&(bowl==='tap'||bowl==='dish'))fire('place',.48,.79);break
        case 'eat':accent('wood',.34,.87,t);break
        case 'harvest':case 'sown':accent('seed',event.kind==='sown'?.28:.48,.75,t);break
        case 'distress':accent('splash',.67,.83,t);break
        case 'allSafe':accent('drop',.59,1.09,t,0);break
        case 'built':accent('clip',.42,.76,t);break
        case 'waterLearned':case 'learned':accent('porcelain',.43,1.18,t);break
        case 'load':case 'sackOut':accent('wood',.36,.72,t,1.2);break
        case 'scoop':scooped=true;break
        case 'take':fire('porcelain',.70,.86);break
        case 'feast':fire('place',.29,.78);break
        // The first cart can also complete the meal in this very step.
        case 'deliver':if(event.step!==s.runtime.meal)fire('wood',.26,.72);break
        case 'tray':fire('place',.20,.9+.03*(i%4));break
        case 'invite':accent('fold',.52,.86,t);break
      }
    }
    if(scooped)accent('drop',.46,1.13,t,.12)
    else if(endPour)accent('drop',.44,1,t,.12)
  }
  listening=!!on()
  lastDistance=s.cart.distance;lastLog=s.log.length;tip=t
}
export function gesture(intent){
  if(!on())return
  switch(intent.type){
    case 'switch':fire('knock',.5,.89);break
    case 'knock':fire('wood',.43,1.05);break
    case 'cupTap':fire('porcelain',.47,.74);break
    case 'relocate':case 'putTool':case 'place':fire('place',.37,intent.id==='pencil'?.73:.9952);break
  }
}
