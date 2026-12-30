// RC14 transforms isolated at build time. Neither the simulation nor the
// frozen playtest entries consume these additions.
export function installDew(api,{text,edit,resolve,additions,supportDetail}){
 api.onLoad({filter:/[\\/]src[\\/]water\.ts$/},({path})=>({loader:'ts',contents:edit(text(path),'const patch=','export const patch=')}))
 for(const name of ['build.py','parts.mjs','shade.inc','measure.inc','level.inc','rain.inc','fall.inc','rock.inc'])
   additions.push(resolve('../Dewfall',name))
 api.onLoad({filter:/[\\/]src[\\/]sim[\\/]geometry\.ts$/},({path})=>{
   const original=supportDetail(text(path),edit)
   // Extract the very same slab test as the simulation. Build the fixed
   // rectangle once per placement. The gameplay function is left intact.
   const a=original.indexOf('  const hit=clip(lampOrigin,at,solid(s.water.cup')
   const b=original.indexOf('\n}',a)
   if(a<0||b<a)throw Error('cup shadow signature')
   const body=edit(original.slice(a,b),'solid(s.water.cup,1.65,1.65)','wall')
   const mask='\nexport function tableCupTest(c:Point){const wall=solid(c,1.65,1.65);return (at:Point)=>{\n'+body+'\n}}\n'
   return {loader:'ts',contents:original+mask}
 })
 api.onLoad({filter:/[\\/]src[\\/]world[\\/]light\.ts$/},({path})=>{
   let s=edit(text(path),'import { lightOnly }','import { lightOnly, tableCupTest }')
   const a=s.indexOf('  function update(s:State)'),b=s.indexOf('    uniforms.beam.value.set',a)
   if(a<0||b<a)throw Error('mask signature')
   return {loader:'ts',contents:s.slice(0,a)+text('../Dewfall/shade.inc')+'\n'+s.slice(b)}
 })
 api.onLoad({filter:/[\\/]src[\\/]world[\\/]vessels\.ts$/},({path})=>{
   let s=edit(text(path),'  scene.add(...drops)','  scene.add(...drops)\n  const sprinkle=makeSpray(scene,paint)')
   s=edit(s,'  const water=freeSurface(paint)',text('../Dewfall/rock.inc')+'\n  const water=freeSurface(paint)')
   s=edit(s,'const pressure=drag?w.tilt/8:0','const pressure=visualPressure(s,ui,!!drag)')
   s=edit(s,'      const start=releaseAt.get(d)!,floor=surfaceAt(s,d.at),t=(5-d.left)/5\n      const hi=start-(start-floor)*t,lo=hi-(start-floor)/5',text('../Dewfall/fall.inc'))
   s=edit(s,'    aim.visible=!!drag','    aim.visible=!!drag&&!w.tilting')
   s=edit(s,'    lid(s,ui)','    lid(s,ui)\n    sprinkle(s,ui)')
   return {loader:'ts',contents:s+'\n'+text('../Dewfall/rain.inc')}
 })
}
export function armGuide(source,edit,text){
 let s=edit(source,'function previewHint(s,p,hand,now){',text('../Dewfall/measure.inc')+'\nfunction previewHint(s,p,hand,now){')
 const a=s.indexOf("  if(id==='cup'){",s.indexOf('function previewHint(')), b=s.indexOf('  const controls=',a)
 if(a<0||b<a)throw Error('cup help')
 s=s.slice(0,a)+"  if(id==='cup')return cupHint(s.water,g,measurePour(s.water,p.pose),angle,rotating)\n"+s.slice(b)
 s=edit(s,'const palette={warm:',"const palette={wave:['#064853','#63f0f6'],warm:")
 s=edit(s,'  function corners(',text('../Dewfall/level.inc')+'\n  function corners(')
 s=edit(s,"      arc(q,.425,'water',g.surface,a)",`      const level=measurePour(s.water,q)
      if(level&&s.water.cupLeft)rim(q,level,g.surface)
      else arc(q,.425,'water',g.surface,a)`)
 // Reserve the foreground for the water. Side arcs belong to the cup's base.
 s=edit(s,'        arc(g.base,1.77,tone,.04,front-.815,.8,true)',`        if(level){
          for(const shift of [-1.26,1.26])arc(g.base,1.77,tone,.04,front-.815+shift,.65,true)
        }else arc(g.base,1.77,tone,.04,front-.815,.8,true)`)
 return s
}
