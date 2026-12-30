// Use the same footprint test for the preview and for the simulation. Never
// store display state in a Bridge, save or intent. Reverse directions are
// sorted by deckPose, the same way that evaluate computes from/to.
export function supportDetail(src,edit){
 return edit(src,'export function evaluate(s: State, pencil: Pose, eraser: Pose): Bridge {',`
export function restsOn(pencil:Pose,side:0|1,length:number):boolean{
  return length+EPS>=.4 && bears(banks[side],deckPose(pencil),side?1:-1)
}
export function evaluate(s: State, pencil: Pose, eraser: Pose): Bridge {`)
}
export function describeGrip(src,edit){
 let s=edit(src,'import {axis,wet,distance,local}', 'import {axis,wet,distance,local,restsOn,EPS}')
 s=edit(s,"const bearing=(n:number):Bearing=>b.stable?'ok':n+.00000001>=.4?'weak':'short'",
          "const bearing=(n:number,i:0|1):Bearing=>restsOn(q,i,n)?'ok':n+EPS>=.4?'weak':'short'")
 s=edit(s,'guide.bank=[bearing(b.near),bearing(b.far)]','guide.bank=[bearing(b.near,0),bearing(b.far,1)]')
 return edit(s,"(b.near<.4&&b.far<.4?'两头没搭稳':b.near<.4?'近岸没搭稳':b.far<.4?'对岸没搭稳':'支撑面太小')",
       "(guide.bank[0]==='ok'?'对岸没搭稳':guide.bank[1]==='ok'?'近岸没搭稳':guide.bank.includes('weak')?'支撑面太小':'两头没搭稳')")
}
export function handArt(src,edit,track){
 let s=edit(src,"    el.hidden=false","    if(el.hidden)el.hidden=false\n"+track)
 s=edit(s,"const k=what+title+more+tone","const k=(side==='crumb'?'@':'')+what+title+more+tone")
 s=edit(s,"      signature=k","      signature=k\n      el.toggleAttribute('data-crumb',side==='crumb')")
 s=edit(s,"side=p?.id==='cup'?", "side=p?.id==='cookie'?'crumb':p?.id==='cup'?")
 s=edit(s,"  function seal(at,kind){",`
  // Two reusable enamel pins. Their centres are inset by half the minimum
  // bearing, along the straight part of the shaft, not its decorative ends.
  const pins=[0,1].map(i=>{
    const g=document.createElementNS(svgNS,'g')
    g.dataset.bank=i?'far':'near'
    g.innerHTML='<circle r="10.8" cy="1.6" fill="#512913" opacity=".74"/><circle r="10.2" stroke="#ffebbe" stroke-width="1.9"/><path fill="none" stroke="#fff5d9" stroke-width="2.6"/>'
    svg.append(g)
    g.style.display='none'
    return g
  })
  let stamped=false
  function signal(b,kinds){
    stamped=true
    const dx=(b.to.x-b.from.x)/6.5,dz=(b.to.z-b.from.z)/6.5
    const z=innerWidth<940?.79:1
    for(let i=0;i<2;i++){
      const pin=pins[i],end=i?b.to:b.from,d=i?-.2:.2
      const a={x:end.x+dx*d,z:end.z+dz*d},pt=proj(a,.20)
      const kind=kinds[i],good=kind==='ok',weak=kind==='weak'
      if(pin.dataset.bearing!==kind){
        pin.dataset.bearing=kind
        pin.children[1].setAttribute('fill',good?'#136450':weak?'#995013':'#a5371f')
        pin.children[2].setAttribute('d',good?'M-4.7 .2l3.3 3.3L4.8 -3.4':weak?'M0 -4.6V.2M0 4v.06':'M-4 0h8')
      }
      pin.setAttribute('transform','translate('+xy(pt)+') scale('+z+')')
      if(pin.style.display)pin.style.display=''
    }
  }
  function seal(at,kind){`)
 s=edit(s,"    last=used;used=0",`    if(!stamped&&pins[0].style.display!=='none')for(const pin of pins)pin.style.display='none'
    stamped=false
    last=used;used=0`)
 s=edit(s,"      const unstable=g.step&&(g.bank&& !p.bridge?.stable || id==='ruler'&&g.step!=='两端稳了')",
 `      if(g.bank){
        // Witness marks hug the two flat bearing surfaces. A pencil point
        // touching a rock outside this span does not pass the support check.
        const b=p.bridge,dx=(b.to.x-b.from.x)/6.5,dz=(b.to.z-b.from.z)/6.5
        for(let i=0;i<2;i++){
          const end=i?b.to:b.from,dir=i?-1:1
          const point=(x,v)=>xy(proj({x:end.x+dx*x*dir-dz*v,z:end.z+dz*x*dir+dx*v},.045))
          let d=''
          for(const side of [-1,1])d+='M'+point(0,side*.60)+'L'+point(.40,side*.60)
          line(d,g.bank[i]==='ok'?'ok':g.bank[i]==='weak'?'warm':'bad',2.1,.97)
        }
        signal(b,g.bank)
        return
      }
      const unstable=id==='ruler'&&g.step&&g.step!=='两端稳了'`)
 s=edit(s,"      if(g.bank){\n        seal(p.bridge.from,g.bank[0]);seal(p.bridge.to,g.bank[1])\n      }",'')
 const a=s.indexOf('  function seal(at,kind){'),b=s.indexOf('  function show(s,p,g,t){',a)
 if(a<0||b<a)throw Error('seal')
 // The pointing hand changes immediately. Only the two ornamental rays wait
 // for a deliberate hover, so a sweep or press never paints them for a frame.
 s=edit(s,'        drawing.hover(pt,age)','        if(age>85)drawing.hover(pt,age-85)')
 return s.slice(0,a)+s.slice(b)
}
