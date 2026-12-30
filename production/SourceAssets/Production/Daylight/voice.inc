// Called only by an in-game gesture. A default device can cost tens of
// milliseconds to open synchronously. On compatible browsers let it connect
// in parallel with decoding. No audio source is started by this promise.
let routing=null,classic=false
function openOutput(){
  if(classic||typeof AudioContext.prototype.setSinkId!=='function'||!('sinkId' in AudioContext.prototype))return new AudioContext()
  let c
  try { c=new AudioContext({sampleRate:48000,sinkId:{type:'none'}}) }
  catch { classic=true;return new AudioContext() }
  if(c.sinkId?.type!=='none')return c
  routing=c
  let watchdog
  function retry(){
    if(routing!==c||ctx!==c)return
    clearTimeout(watchdog)
    classic=true; routing=null; ctx=null
    clear()
    c.close().catch(()=>{})
    // A pause or mute cancels this attempt. Resume still uses the normal path.
    if(wanted())activate()
  }
  function ready(){
    clearTimeout(watchdog)
    if(routing===c)routing=null
  }
  try {
    watchdog=setTimeout(retry,1800)
    c.setSinkId('').then(ready,retry)
  }catch{
    clearTimeout(watchdog)
    routing=null;classic=true;c.close().catch(()=>{})
    return new AudioContext()
  }
  return c
}
