export function lightKit(api,{resolve,text,edit,additions}){
 for(const name of ['post','lantern','reflection','spill'])additions.push(resolve('../Hearth/'+name+'.inc'))
 api.onResolve({filter:/^lamp-pin$/},()=>({path:resolve('../../../Game/Prayer/src/sim/board.ts')}))
 api.onLoad({filter:/[\\/]Assembly[\\/]tools[\\/]index\.js$/},({path})=>{
   let body="import {peg as pin} from 'lamp-pin'\n"+text(path)
   body=edit(body,' const moves=[]',' let lampCount=0\n const moves=[]')
   const segment='subset(ref.geometry,(p,c,i)=>p.getY(i)<1.005)'
   body=edit(body,segment,'shaft')
   body=edit(body,'     const shade=post?flatten([','     const shaft=post?flatten(['+segment+',...footings()]):null\n     const shade=post?flatten([')
   body=edit(body,'     warm.castShadow=false',text('../Hearth/post.inc')+'\n     warm.castShadow=false')
   return {loader:'js',contents:body+'\n'+text('../Hearth/lantern.inc')}
 })
 api.onLoad({filter:/[\\/]Stream[\\/]Light[\\/]index\.js$/},({path})=>{
   let s="const fire={value:new T.Vector4(0,0,0,0)}\n"+text(path)
   s=edit(s,'   shader.uniforms.streamDay=day','   shader.uniforms.roadFire=fire\n   shader.uniforms.streamDay=day')
   s=edit(s,'uniform float streamDay;', 'uniform vec4 roadFire;uniform float streamDay;')
   s=edit(s,'  float neutralY=',text('../Hearth/spill.inc')+'\n  float neutralY=')
   s=edit(s,' const lamp=lampGlow(scene),feet=shoes(scene)',` const lamp=lampGlow(scene),feet=shoes(scene)
 const lanterns=['artisan','bun'].map(k=>scene.getObjectByName(k).getObjectByName('Lantern'))
 const center=new T.Vector3()`)
   s=edit(s,'   feet(s)',`   feet(s)
   fire.value.w=0
   if(s.runtime.signal>=0&&s.runtime.relay<600){
     for(const light of lanterns){
       if(!light.visible||!light.children.some(v=>v.isSprite&&v.visible))continue
       light.localToWorld(center.set(0,.188,0))
       fire.value.set(center.x,center.y,center.z,.96)
       break
     }
   }`)
   return {loader:'js',contents:s}
 })
 api.onLoad({filter:/[\\/]Stream[\\/]Garden[\\/]stream\.js$/},({path})=>{
   const s=edit(text(path),'  float moon=',text('../Hearth/reflection.inc')+'\n  float moon=')
   return {loader:'js',contents:s}
 })
 api.onLoad({filter:/[\\/]Stream[\\/]Garden[\\/]orchard\.js$/},({path})=>{
   // Give the tiny edge buds a buried base. Preserve the seed sequence
   // and the apex of each leaf, including all player-movable patches.
   let s=edit(text(path),'     patch.bud(j===0',`     const start=patch.xyz.length
     patch.bud(j===0`)
   s=edit(s,' const grove=new Clay(717)',' const buried=[];const grove=new Clay(717)')
   // Leave the baked canopy unchanged from above. Extend the undersides
   // only at low grazing angles where silhouettes become visible.
   s=edit(s,"const earth=paint(base,'flowerbed')",`const earth=paint(base,'flowerbed',shader=>{
     shader.vertexShader='attribute float mossRoot;\\n'+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\\n transformed.y-=mossRoot*(1.-smoothstep(3.0,8.,cameraPosition.y))*(position.y+.092);')
   })`)
   s=edit(s,"patch.geo(),earth)",`patch.geo(),earth)
   const underside=new Uint8Array(b.geometry.attributes.position.count)
   for(const base of buried)underside[(base-1)/3]=1
   b.geometry.setAttribute('mossRoot',new b.geometry.attributes.position.constructor(underside,1))`)
   return {loader:'js',contents:edit(s,'sc*1.1,sc*.739,sc,0,0,6)',`sc*1.1,sc*.739,sc,0,0,6)
     buried.push(start+19)`)}
 })
}
