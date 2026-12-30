// Trigger these shots from what the crew has actually accomplished. In
// particular, learning and completing an independent delivery are distinct.
export function passing(s,moment){
  const r=s.runtime,c=s.cart
  const at=s.tick
  if(r.signal>=0 && !r.relay && c.borrowed && r.phase==='unload' && s.on && s.people.artisan.motion==='lit')
    return moment('kindle','看大胡子举灯','一大一小两盏灯','车上的粮还在往下搬。大胡子举起小灯，抬头望着台灯。','kindle',true)
  if(r.town.builder){
    const site=r.town.builder,b=s.night[site],job=r.town.sites[site]
    if(b.blocked || b.progress<360 || b.progress>=1300 || !job.porter)return
    const lifting=job.journey>=81&&job.journey<228&&s.people[job.porter].motion==='timber'
    if(lifting)return moment('timber','跟着木料走','木料从哪里来','有人把木料从屋前扛起，正沿着小路走向'+(site==='station'?'驿站。':'粮仓。'),'timber'+site,b.materials===1)
    return
  }
  const recent=s.sun&&s.log.findLast(e=>e.kind==='learned'||e.kind==='waterLearned')
  if(s.sun&&recent&&at-recent.step>=84&&at-recent.step<330)
    return moment('sunmark','看看太阳纹','祭坛旁的一束光',!s.on?'村民点起了沿路的小灯。祭坛边的太阳纹还留着一点光。':recent.kind==='learned'?'他们用自己的灯走过了暗处。祭坛旁，太阳纹托着一束光。':'他们自己把水送到了苗根。祭坛旁的太阳纹亮了。','sun'+recent.step,true)
  if(!s.bridge.foot||r.closed||r.obstructed||r.unlit||r.cartIndependent||r.mode!=='cart')return
  if(r.relay>=600 && r.phase==='out' && !r.cartLearned && c.distance>r.route.length-5.65)
    return moment('dock','去对岸接车','最后一盏灯','最后一盏小灯亮在铁盒旁。车轮正朝它滚去。','dock'+c.trip,true)
  if(r.cartLearned && ['out','load','back','unload'].includes(r.phase)){
     const help=c.borrowed
     const nearing=r.phase==='back' && c.distance<=r.route.exit+1.6 && c.distance>r.route.entry+.8
     const again=r.phase==='out' && c.distance>=r.route.entry-.9 && c.distance<r.route.exit-1.55
     const first=again&&s.log.findLast(e=>e.kind==='learned')
     const another=first&&first.trip!==c.trip
     const text=help?'他们会自己点灯了。这趟路上，有一段仍借过你的光。':'从村口出发到现在，照路的都是村民的小灯。'
     const id=(r.phase==='back'?'return':'forward')+c.trip
     const active=(nearing&&!help||again&&!help&&another)&&c.trip<=4
     return moment('lanterns',r.phase==='back'?'接他们回家':'看村灯照路',help?'一程两种光':'一路都是村灯',text,id,!!active)
  }
}
