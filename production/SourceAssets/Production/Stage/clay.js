import * as T from 'three'
// Colour and texture remain in world space while the camera moves. The desk
// shader follows the original lamp, shadows and night-time reveal.
const TAU=Math.PI*2
let seed=831
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function noiseField(){
 const a=new Uint8Array(256*256)
 for(let i=0;i<a.length;i++)a[i]=random()*256
 const t=new T.DataTexture(a,256,256,T.RedFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.needsUpdate=true
 return {value:t}
}
const map=noiseField(),clock={value:0}
const prefix=`
 uniform sampler2D fibers;
 uniform float slowTime;
 float nap(vec2 p){return texture2D(fibers,p/256.).r;}
 float oval(vec2 q, vec2 c,vec2 dia){return length((q-c)/dia);}
`
const walnut=`
 vec2 w=tablePos.xz;
 float macro=nap(w*.55);
 vec2 v=vec2(w.x,w.y+.11*sin(.58*w.x+sin(w.y*.79))+.13*macro);
 float drag=nap(v*vec2(.62,4.5));
 float threads=nap(v*vec2(2.5,47.));
 float n=nap(w*41.);
 float band=sin(v.y*38.+4.*drag);
 float striae=.74+.13*drag+.12*threads+.025*band+.09*n;
 float cloud=nap(.31*w+.7);
 vec3 timber=vec3(.76,.685,.64)*striae*(.965+.09*cloud);
 float green=oval(w,vec2(-1.65,-5.19),vec2(5.29,2.46));
 green=min(green,oval(w,vec2(2.8,-4.82),vec2(2.62,2.01)));
 green=min(green,oval(w,vec2(-6.32,-1.16),vec2(2.93,2.12)));
 green=min(green,oval(w,vec2(-1.72,-1.96),vec2(4.55,1.83)));
 green=min(green,oval(w,vec2(-2.11,2.89),vec2(4.18,2.39)));
 green=min(green,oval(w,vec2(7.36,-3.89),vec2(2.77,1.11)));
 float flock=nap(2.65*w),edge=green+.125*(macro-.5)+.085*(flock-.5)+.02*(n-.5);
 float soil=1.-smoothstep(.963,1.012,edge);
 vec3 grass=mix(vec3(.23,.69,.324),vec3(.53,1.24,.66),.17+.46*cloud+.22*flock+.14*n);
 grass*=.86+.23*n+.076*nap(16.*w);
 grass*=.84+.16*(1.-smoothstep(.78,.993,edge));
 vec3 field=mix(timber,grass,soil);
 field*=1.-.24*exp(-abs(edge-1.014)*42.);
 float shade=1.-.23*smoothstep(7.,20.,length(w*vec2(.87,1.3)));
 float sunPatch=smoothstep(.29,.82,nap(w*.205)+.19*(macro-.5));
 field*=shade*(.945+.086*sunPatch);
 outgoingLight*=mix(vec3(.86,.79,.72),field,smoothstep(-.05,.0,tablePos.y));
`.replace('float shade=', 'float edgeShade=').replace('field*=shade','field*=edgeShade')
const glints=`
 vec2 w=tablePos.xz;
 float ripple=nap(w*1.35+slowTime*vec2(.19,.11));
 float r=nap(w*vec2(1.08,4.)+vec2(ripple,.17*slowTime));
 float fine=nap(w*vec2(3.2,16.)+vec2(.1*slowTime,.7*ripple));
 float sparkle=smoothstep(.739,.98,.53*fine+.47*r);
 float sheen=.79+.14*ripple+.07*fine;
 outgoingLight*=sheen*vec3(1.1,.98,.98);
 outgoingLight+=vec3(.33,.49,.51)*(sparkle+.08*ripple);
`
function surface(o,source,label){
 const m=o.material,orig=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>key+'-clay-'+label
 m.onBeforeCompile=function(shader,...rest){
    orig.call(m,shader,...rest)
    shader.uniforms.fibers=map;shader.uniforms.slowTime=clock
    shader.fragmentShader=prefix+shader.fragmentShader.replace('#include <opaque_fragment>',source+'\n#include <opaque_fragment>')
 }
}
function contactShadow(scene){
 // A single instanced pass for resting objects. Every actor has its own
 // contact patch in actors/pose, so lifting somebody never leaves a mark.
 const instances=[]
 function track(key,rx,rz,power,x=0,z=0){
   const o=scene.getObjectByName(key)
   if(o)instances.push([o,rx,rz,power,x,z])
 }
 track('relief basket',.71,.59,.44);track('public basket',.92,.72,.43)
 track('striped cup',3.1,2.62,.43);track('bottle cap',1.7,1.48,.30)
 track('house0',2.53,2.29,.61);track('house1',2.43,2.25,.61);track('house2',2.43,2.3,.61)
 track('granary',2.76,2.7,.52);track('station',2.92,2.7,.52)
 track('open biscuit tin · fixed',3.18,2.96,.54)
 track('book · fixed',5.3,3.37,.37)
 track('yellow pencil',5.87,.92,.35)
 track('eraser',1.35,1.18,.35)
 track('Handcart',1.29,.66,.36,.41)
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [p,a] of [[0,.96],[.36,.84],[.58,.61],[.79,.20],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false})
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),material,instances.length)
 mesh.name='Soft contact · desk';mesh.renderOrder=-7;mesh.frustumCulled=false;mesh.raycast=()=>{}
 const lightness=new T.Color(),sc=new T.Vector3(),pos=sc.clone(),q=new T.Quaternion(),m=new T.Matrix4(),v=new T.Object3D()
 mesh.material.opacity=.53
 scene.add(mesh)
 for(const [i,[o,a,b,k]] of instances.entries())mesh.setColorAt(i,lightness.setRGB(.105,.050,.021))
 return ()=>{
   for(let i=0;i<instances.length;i++){
    const [o,a,b,p,x,z]=instances[i]
    let visible=true
    for(let c=o;c&&visible;c=c.parent)visible=c.visible
    o.updateWorldMatrix(true,false)
    o.matrixWorld.decompose(pos,q,sc)
    if(!visible||pos.y>1.30||pos.y<-.04){mesh.setMatrixAt(i,m.makeScale(0,0,0));continue}
    v.position.set(pos.x,.0055,pos.z)
    v.quaternion.copy(q)
    v.rotation.set(0,new T.Euler().setFromQuaternion(q,'YXZ').y,0)
    v.translateX(x);v.translateZ(z)
    v.scale.set(a,1,b)
    v.updateMatrix();mesh.setMatrixAt(i,v.matrix)
   }
   mesh.instanceMatrix.needsUpdate=true
 }
}
function gardens(scene){
 const yard=scene.getObjectByName('yards')
 const base=new T.IcosahedronGeometry(1,0).getAttribute('position')
 const fine=new T.IcosahedronGeometry(1,1).getAttribute('position')
 const pts=[],colors=[],m=new T.Matrix4(),v=new T.Vector3(),color=new T.Color(),rot=new T.Euler(),q=new T.Quaternion()
 function puff(x,y,z,w,h,d,tint,zrot=0,large=false){
   const p=large?fine:base
   m.compose(new T.Vector3(x,y,z),q.setFromEuler(rot.set(.12*random(),.6*random(),zrot)),new T.Vector3(w,h,d))
   color.setHex(tint).multiplyScalar(.92+random()*.12)
   for(let j=0;j<p.count;j++){
     v.fromBufferAttribute(p,j).applyMatrix4(m);pts.push(v.x,v.y,v.z)
     const k=T.MathUtils.clamp(.8+.24*(v.y-y)/h,.60,1)
     colors.push(color.r*k,color.g*k,color.b*k)
   }
 }
 const greens=[0x91aa53,0x759347,0x96ae50,0xa8b65d,0x849e50]
 for(const [x,y,z] of [[-2.36,1.9,-6.6],[1.47,1.65,-6.48],[3.65,1.29,-6.61]]){
  for(let i=0;i<27;i++){
   const a=i*2.39996,f=i/25.8,r=.838*Math.sqrt(f*(2-f))
   puff(x+Math.sin(a)*r,y+.88*(1-f),z+Math.cos(a)*r,.34,.315,.38,greens[i%5],-.76*Math.sin(a),true)
  }
 }
 for(const [x,z] of [[-5.5,-3.3],[-3.14,-3.22],[-5.96,-5.1],[-1.38,-3.98],[.84,-3.94],[1.79,-3.19],[4.33,-3.66],[4.7,-5.3],[-8.9,-1.84],[-8.83,.33],[-5.4,-1.94],[-4.21,-2.32]]){
  for(let j=0;j<11;j++){
   const a=TAU*j/11,k=.062+random()*.114
   puff(x+.31*Math.cos(a),k*.61,z+.27*Math.sin(a),k*1.3,k,k,greens[j%5])
  }
  for(let j=0;j<3;j++){
   const u=x+.19*Math.cos(j*2),w=z+.148*Math.sin(j*2),h=.118+.144*random()
   for(let i=0;i<5;i++)puff(u+.083*Math.cos(i*TAU/5),h,w+.084*Math.sin(i*TAU/5),.069,.052,.067,0xfff8db)
   puff(u,h+.017,w,.064,.071,.063,0xf9ba33)
  }
 }
 for(const [s,t] of [[5.65,-3.45],[6,-3.55],[6.36,-3.56],[8.53,3.47],[7.9,3.64],[7.45,3.6],[7.1,3.61]]){
  const x=s*.75-t*.661,z=4-s*.661-t*.75
  const k=.15+.16*random()
  puff(x,k*.30,z,k*1.27,k*.78,k,0x958075,.21,true)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,yard.material)
 mesh.name='Petals · field edges'
 mesh.castShadow=mesh.receiveShadow=true
 mesh.raycast=()=>{}
 scene.add(mesh)
}
let contact
export function setupClay(scene){
 const desk=scene.getObjectByName('desk')
 surface(desk,walnut,'wood')
 surface(scene.getObjectByName('channel · static water'),glints,'pool')
 gardens(scene)
 contact=contactShadow(scene)
}
export function moveClay(t){clock.value=t;contact()}
