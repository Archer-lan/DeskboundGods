import * as T from 'three'
import {installRoom} from './room.js'
import {makeLens} from './lens.js'

const rigs=new WeakMap(),prepared=new WeakMap()

// Soft window illumination. Project the same blurred muntins onto the whole
// table, so a moved prop and the desk beneath it stay in the same light.
function panes(){
 const c=document.createElement('canvas')
 c.width=c.height=384
 const g=c.getContext('2d')
 g.fillStyle='black';g.fillRect(0,0,384,384)
 g.fillStyle='white'
 for(const x of [23,90,157,224,291])for(const y of [18,113,208,303])g.fillRect(x,y,55,83)
 const n=document.createElement('canvas')
 n.width=n.height=384
 const h=n.getContext('2d',{alpha:false})
 h.filter='blur(4px)';h.drawImage(c,0,0)
 const map=new T.CanvasTexture(n)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearFilter
 map.generateMipmaps=false
 return map
}
const finish=`
 {
  // Work in world space even with skinned, instanced and batched materials.
  vec3 streamP = cameraPosition-vViewPosition*mat3(viewMatrix);
  vec3 streamN = normal*mat3(viewMatrix);
  vec3 streamV = normalize(cameraPosition-streamP);
  vec2 tableLight = streamP.xz-streamP.y*vec2(.68,-.49);
  vec2 poolUV=vec2(dot(tableLight,vec2(.94,.34)),dot(tableLight,vec2(-.34,.94)));
  float windowSun=texture2D(streamPanes,.51+poolUV/vec2(41.,39.)).r;
  float litSide=smoothstep(-14.,16.,tableLight.x*.73-tableLight.y*.83);
  float sash=windowSun*(.42+.58*litSide);
  vec3 keyDir=normalize(vec3(.68,1.,-.49));
  float wrap=clamp(.2+.81*dot(streamN,keyDir),0.,1.);
  vec3 pastel=mix(vec3(.54,.59,.72),vec3(1.37,1.28,1.13),sash);
  outgoingLight*=mix(vec3(1.),pastel,streamDay*(.12+.88*wrap));
  // A tall white reflector to the left fills the side facing the player.
  float bounce=clamp(.22+dot(streamN,vec3(-.57,.32,.66)),0.,1.);
  outgoingLight+=diffuseColor.rgb*bounce*mix(vec3(.091,.073,.10),vec3(.22,.176,.143),streamDay);
  // Broad edge reflection on modelling clay, with a small warm accent on
  // sunward crests. Do not put an all-over white outline on the figures.
  float facing=clamp(dot(streamV,streamN),0.,1.);
  float rim=(1.-facing)*(1.-facing);
  vec3 reflected=reflect(-streamV,streamN);
  float edge=clamp(dot(reflected,keyDir),0.,1.);
  edge*=edge;edge*=edge;
  float sparkle=.19*rim*wrap+.038*edge*(.26+.74*sash);
  sparkle*=1.-.73*smoothstep(.83,1.,streamN.y);
  outgoingLight+=sparkle*mix(vec3(.42,.64,.91),vec3(1.,.81,.55),streamDay);
  #ifdef ATELIER_PUPPET
    float amber=max(0.,dot(normal,vec3(.90,.41,-.26)));
    outgoingLight+=(.11*amber+.97*amber*amber)*vec3(.94,.53,.149)*mix(.13,1.,streamDay);
    outgoingLight+=diffuseColor.rgb*vec3(.242,.208,.144)*(.5+.5*bounce);
  #endif
  if(streamDay<.5){
    float hearth=0.;
    for(int j=0;j<5;j++){
      vec3 distanceToGlass=streamP-streamGlass[j];
      float reach=clamp(1.-.266*dot(distanceToGlass,distanceToGlass),0.,1.);
      hearth+=reach*reach*reach;
    }
    outgoingLight+=vec3(1.,.44,.111)*hearth*(.61*diffuseColor.rgb+.073);
  }
  float neutralY=dot(outgoingLight,vec3(.299,.587,.114));
  outgoingLight=max(vec3(0.),mix(vec3(neutralY),outgoingLight,1.075)-.006);
  outgoingLight*=.92+.19*smoothstep(.048,.52,neutralY);
  // Daylight and moonlight share a gradual highlight shoulder. Keep colour on
  // yellow tools and white faces when the table lamp and window overlap.
  float hot=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
  float excess=max(0.,hot-.65);
  float raised=.65+.35*excess/(excess+.35);
  vec3 compressed=outgoingLight*(raised/max(hot,.001));
  outgoingLight=mix(outgoingLight,mix(compressed,vec3(raised),.14*excess/(excess+.95)),step(.65,hot));
  outgoingLight+=vec3(.008,.0048,.005);
  #ifdef ATELIER_DIRECT
    float remote=smoothstep(1.08,1.88,vViewPosition.z/max(streamFocus,1.));
    float veil=remote*(1.-smoothstep(5.,14.,streamFocus));
    vec3 reflectedRoom=mix(vec3(.041,.052,.104),vec3(.265,.151,.081),streamDay);
    outgoingLight=mix(outgoingLight,reflectedRoom,.44*veil);
  #endif
 }
`

function dress(m,day,windows,glass,focus){
 if(!m.isMeshStandardMaterial)return
 const prior=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+'-stream'
 m.roughness=Math.min(.79,m.roughness*.87)
 m.onBeforeCompile=function(shader,renderer){
   prior.call(this,shader,renderer)
   shader.uniforms.streamDay=day
   shader.uniforms.streamPanes=windows
   shader.uniforms.streamGlass=glass
   if(focus)shader.uniforms.streamFocus=focus
   // Preserve the original coverage, palm light, route and feast masks.
   // Shape the diffuse wash by the actual normal instead of adding a flat
   // amber veil to both sides of every hat, lamp and ceramic.
   let fragment=shader.fragmentShader.replace(
    '(.40*mainPool+.83*smallPool+.18*mainPool*(1.-smoothstep(0.,9.8,d)))',
    `(.32+.68*max(0.,dot(normal,mat3(viewMatrix)*normalize(vec3(beam.x-p.x+1.5,6.0,p.y-beam.y+1.5)))))*
    (.29*mainPool+.89*smallPool+.18*mainPool*(1.-smoothstep(0.,9.8,d)))`)
   shader.fragmentShader=(shader.skinning?'#define ATELIER_PUPPET\n':'')+
     (focus?'#define ATELIER_DIRECT\nuniform float streamFocus;\n':'')+
     'uniform float streamDay;\nuniform sampler2D streamPanes;\nuniform vec3 streamGlass[5];\n'+fragment.replace('#include <opaque_fragment>',finish+'\n#include <opaque_fragment>')
 }
 m.needsUpdate=true
}

function lampGlow(scene){
 const n=96,pixels=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){
   const x=2*(i%n+.5)/n-1,y=2*(Math.floor(i/n)+.5)/n-1
   const d=Math.max(0,1-Math.hypot(x,y))
   pixels.set([255,255,255,Math.floor(250*d*d*d)],i*4)
 }
 const tex=new T.DataTexture(pixels,n,n)
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 const bulb=scene.getObjectByName('lamp bulb')
 if(!bulb)return ()=>{}
 const glow=new T.Sprite(new T.SpriteMaterial({
   map:tex,color:0xffb746,blending:T.AdditiveBlending,opacity:.55,
   transparent:true,depthTest:true,depthWrite:false,toneMapped:false
 }))
 glow.name='Stream · lamp diffusion';glow.raycast=()=>{}
 glow.position.y=-1.06;glow.scale.setScalar(6.7)
 bulb.add(glow)
 return s=>{glow.visible=s.on}
}

// Tight shadow under each supporting shoe. Larger existing shadows still
// supply the diffuse penumbra. A lifted foot quickly loses the narrow patch.
function shoes(scene){
 const actors=['child','braids','artisan','farmer','bun','driver'].map(id=>scene.getObjectByName(id)).filter(Boolean)
 const base=actors[0]?.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.material.map)
 if(!base)return ()=>{}
 const mat=base.material.clone()
 mat.color.setHex(0x2b1413);mat.opacity=.69
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat,12)
 mesh.frustumCulled=false;mesh.renderOrder=-6
 mesh.name='Stream · shoe contact';mesh.raycast=()=>{}
 const pos=new T.Vector3(),v=new T.Object3D()
 scene.add(mesh)
 let feet=[]
 return s=>{
   if(feet.length<actors.length*2){
     feet=actors.flatMap(o=>['Foot_L','Foot_R'].map(k=>({o,bone:o.getObjectByName(k)}))).filter(x=>x.bone)
   }
   let count=0
   for(const {o,bone} of feet){
     if(!o.visible||['drift','cling','climb','sit','toast'].includes(s.people[o.name].motion))continue
     bone.getWorldPosition(pos)
     const h=pos.y-o.position.y
     const f=1-T.MathUtils.smoothstep(h,.088,.171)
     if(f<.03||h<0)continue
     const r=(o.name==='child'?.87:1)*Math.sqrt(f)
     v.scale.set(.33*r,1,.257*r)
     v.position.set(pos.x,o.position.y+.016,pos.z)
     v.rotation.y=o.rotation.y;v.translateX(.032)
     v.updateMatrix()
     mesh.setMatrixAt(count++,v.matrix)
   }
   mesh.count=count
   mesh.instanceMatrix.needsUpdate=true
 }
}
export function install({scene,desk,renderer,sun,ambient,low}){
 const first=prepared.get(renderer)
 prepared.delete(renderer)
 const day=first?.day??{value:1},windows={value:panes()}
 const directFocus=low?{value:32}:null
 const hearths=['house0','house1','house2','station','granary'].map(id=>{
   const window=scene.getObjectByName(id+' · window')
   const haze=window?.parent.children.find(o=>o.isSprite)
   if(haze&&id.startsWith('house'))haze.scale.setScalar(1.83)
   return haze
 })
 const glass={value:hearths.map(()=>new T.Vector3(0,-20,0))}
 renderer.toneMapping=T.NoToneMapping
 const materials=new Set()
 scene.traverse(o=>{
   if(!o.isMesh)return
   for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)materials.add(m)
 })
 for(const m of materials)dress(m,day,windows,glass,directFocus)
 installRoom(scene,day)
 const lamp=lampGlow(scene),feet=shoes(scene)
 const contact=scene.getObjectByName('Soft contact · desk')
 if(contact){
   contact.position.y=.009
   contact.material.opacity=low?.74:.59
 }
 sun.position.set(11.56,17,-8.33)
 sun.shadow.radius=3.25
 sun.shadow.bias=-.00033
 sun.shadow.normalBias=.022
 sun.shadow.intensity=.84
 const lens=low?null:first?.lens??makeLens(desk,day)
 if(lens)rigs.set(renderer,lens)
 const sky=new T.Color(0xfff3ea),wood=new T.Color(0xcda197),warm=new T.Color(0xffebcd)
 let prev,phase=1,at=0
 return (s,ui)=>{
   const dt=ui.time-at
   if(s!==prev||dt<0||dt>.82||desk.calm)phase=Number(s.on)
   else phase=T.MathUtils.clamp(phase+dt*(s.on?2.3:-1.48),0,1)
   day.value=phase*phase*(3-2*phase)
   at=ui.time;prev=s
   if(directFocus)directFocus.value=desk.inspect().zoom
   lamp(s)
   feet(s)
   if(!s.on)hearths.forEach((h,i)=>{
     const point=glass.value[i]
     if(h?.visible&&h.parent.visible&&h.parent.parent.visible)h.getWorldPosition(point)
     else point.set(0,-20,0)
   })
   // The cool sky and warm table below act as a pair of large reflectors.
   const v=day.value
   ambient.color.setHex(0x91baff).lerp(sky,v)
   ambient.groundColor.setHex(0x9273a3).lerp(wood,v)
   ambient.intensity=1.14+.16*v
   sun.color.setHex(0x8ebdff).lerp(warm,v)
   sun.intensity=1.53+1.36*v
   sun.shadow.intensity=.62+.33*v
 }
}
export function paint(renderer,scene,camera){
 const present=rigs.get(renderer)
 if(present)present(renderer,scene,camera)
 else renderer.render(scene,camera)
}
export function prepare(renderer,scene,camera){
 const present=rigs.get(renderer)
 return present?present.prepare(renderer,scene,camera):renderer.compileAsync(scene,camera)
}
// Start shader translation during transfer. Use a private copy of the
// material callbacks. The original materials will still be used to make
// props, so we must leave them completely untouched.
export function readySet(scene,renderer,desk,low){
 if(low||document.readyState!=='loading'||!/^https?:/.test(location.protocol))return ()=>{}
 const target=renderer.getRenderTarget(),scratch=new T.WebGLRenderTarget(2,2)
 const copies=new Map(),swaps=[],tone=renderer.toneMapping
 const day={value:1},windows={value:null},glass={value:[]}
 function copy(m){
   if(copies.has(m))return copies.get(m)
   const tmp=m.clone()
   tmp.onBeforeCompile=m.onBeforeCompile
   tmp.customProgramCacheKey=()=>m.customProgramCacheKey()
   dress(tmp,day,windows,glass,null)
   copies.set(m,tmp)
   return tmp
 }
 try{
   renderer.toneMapping=T.NoToneMapping
   renderer.setRenderTarget(scratch)
   scene.traverse(o=>{
     const orig=o.material
     if(!o.isMesh||!orig)return
     swaps.push([o,orig])
     o.material=Array.isArray(orig)?orig.map(copy):copy(orig)
   })
   renderer.compile(scene,desk.camera)
   const lens=makeLens(desk,day)
   lens.prime(renderer)
   prepared.set(renderer,{lens,day})
   renderer.getContext().flush()
   for(const program of renderer.info.programs){program.getUniforms();program.getAttributes()}
 }finally{
   for(const [o,orig] of swaps)o.material=orig
   renderer.toneMapping=tone
   renderer.setRenderTarget(target)
   scratch.dispose()
 }
 return ()=>{for(const tmp of copies.values())tmp.dispose();copies.clear()}
}
