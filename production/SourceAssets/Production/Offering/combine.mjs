// Compile local overrides into this candidate only. All replacements are
// unique, checked against the frozen source by the same edit() as RC3.
export function offering(api,{resolve,edit,text,additions,local}){
  const inc=n=>{const f=resolve('../Offering',n+'.inc');additions.push(f);return text(f).trimEnd()}
  api.onResolve({filter:/^offering-surface$/},()=>({path:resolve('../Offering/surface.js')}))
  api.onResolve({filter:/^offering-watch$/},()=>({path:resolve('../Offering/watch.js')}))
  const hook=(re,imports,fn,source)=>api.onLoad({filter:re},({path})=>{
    const file=source||path
    if(source)additions.push(file)
    let s=text(file)
    fn((a,b)=>s=edit(s,a,b))
    return {loader:path.endsWith('.ts')?'ts':'js',resolveDir:resolve(path,'..'),
       contents:(imports?"import {"+imports+"} from 'offering-surface'\n":"")+s}
  })
  hook(/[\\/]Stream[\\/]Director[\\/]index\.js$/,'',put=>{
    put("const shots={wish:", "const shots={serving:shot(-2.41,-3.08,.72,4.64*Math.max(1,1.72/desk.camera.aspect),2,25),wish:")
  })
  hook(/[\\/]Stream[\\/]Director[\\/]story\.js$/,'',put=>{
    put("const by=id=>", "import {offering} from 'offering-watch'\nconst by=id=>")
    put("function wish(s){", "function wish(s){\n if(offering(s)&&s.prayer===1)return ['第一块饼干','她会把这一块分给谁呢？']")
    put("   let action='',title='',tag=''", "   let action='',title='',tag=''\n   const first=offering(s)")
    put("   else if(s.prayer>1", "   else if(first)notice('serving','走近看看',first.piece)\n   else if(s.prayer>1")
  })
  hook(/[\\/]src[\\/]controls\.ts$/,'placement',put=>{
    // A travelling camera can sweep a villager under a still pointer.
    // Drop only the passive hover. Pointer-down and wheel keep priority.
    put('  get frozen(){',"  quietTransit(){\n    if(!this.active&&inside(this.mouse.x,this.mouse.y))this.hover(-1,-1)\n  }\n  get frozen(){")
    put("const p=this.view.ground(a.cx,a.cy,id==='cookie'?0:a.surfaceHeight)",
       "const target=id==='cookie'?placement(s,this.view,a.cx,a.cy,a.giftId===undefined?undefined:s.runtime.giftIds.indexOf(a.giftId)):null\n      const p=target?.at??this.view.ground(a.cx,a.cy,a.surfaceHeight)")
    put('this.display({id,pose,valid:ok,bridge,giftIndex})',
      "this.display({id,pose,valid:ok&&!target?.reason,bridge,giftIndex})\n      if(target?.reason&&ok&&this.guide)this.guide.conflict=target.reason")
  },local('Hands','controls.ts'))
  hook(/[\\/]Stream[\\/]Hands[\\/]index\.js$/,'shelf,height',put=>{
    put("if(id==='cookie')return ['land','松手放下',cancel]",
      "if(id==='cookie'){\n    const v=shelf(p.pose)\n    if(v)return ['heart',v.key==='plate'?'放到碟里':'放进掌纹篮',cancel,'good']\n    return ['land','松手放下',cancel]\n  }")
    put("arc(q,.53,tone,.05,.38)","arc(q,.53,tone,height(q)??.05,.38)")
    put("'warm',.04,.5+u*.43","'warm',stamp.id==='cookie'?height(stamp.point)??.04:.04,.5+u*.43")
  })
  hook(/[\\/]src[\\/]world[\\/]tools\.ts$/,'height',put=>{
    put('at(o,gift,groundY(s,gift)+.08)','at(o,gift,(height(gift,s)??groundY(s,gift)+.002)+.078)')
    put('let floor=groundY(s,pose)',"let floor=id==='cookie'?height(pose,s)??groundY(s,pose):groundY(s,pose)")
    put('+(drag?.id===id?.26:.07)',"+(id==='cookie'&&height(pose)!=null?.069:drag?.id===id?.26:.07)")
  })
  hook(/[\\/]src[\\/]sim[\\/]village\.ts$/,'shelf,reachSteps,liftSteps,turnSteps',put=>{
    put("if(ritual.placed&&(t<224", "if(ritual.placed&&(s.gifts.some(g=>shelf(g))||r.offering||t<224")
    put('  if (r.giftInHand) {',inc('collect')+'\n  if (r.giftInHand) {')
    put('  if (distance(p,at) > .44) {',inc('approach'))
    put("act(s,'braids','carry',heading(p,homes.braids))","act(s,'braids','carry',v?r.offering.yaw:heading(p,homes.braids))")
  })
  hook(/[\\/]Polish[\\/]crumb\.js$/,'handoff,shelf',put=>{
    put("    const eating=m==='eat'",inc('pickup')+"\n    const eating=m==='eat'")
    put('if(groundGift){','if(groundGift&&!shelf(groundGift)){')
    put("   held.rotation.set(0,stamp,-biscuitPitch(a),'ZYX')",
      "   if(k.offer){\n     const {lift,angle}=k.offer\n     held.rotation.set(0,-angle*(1-lift),-.126*lift,'ZYX')\n     return\n   }\n   held.rotation.set(0,stamp,-biscuitPitch(a),'ZYX')")
  })
  hook(/[\\/]Polish[\\/]body\.js$/,'',put=>{
    put('const lean=mix(clamp','let lean=mix(clamp')
    put('    const torso=spin(Y,-.064','    const reach=k.offer?.grasp||0\n    lean=mix(lean,.43,reach)\n    const torso=spin(Y,-.064')
    put('    const carryY=shift.y','    shift.z+=.083*reach\n    shift.y-=.036*reach\n    const carryY=shift.y')
    put('    const nod=mix(clamp','    const nod=reach*.34+mix(clamp')
    put('      toFigure(held.position,food)',inc('lift')+'\n      toFigure(held.position,food)')
    put('      if(k.holdingCrumb || scoop>0 && !carry){',inc('grip')+'\n      else if(k.holdingCrumb || scoop>0 && !carry){')
  })
}
