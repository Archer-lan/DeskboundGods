import * as T from 'three'
import {along,sin,cos,clamp,rng} from './clay.js'

// Tiny light sources, depth-tested in the world pass. The core and soft
// fall-off are drawn from one point rather than a pair of layered planes.
const vertexShader=`
  uniform float pixelHeight;
  attribute vec3 mote;
  varying vec2 glow;
  void main(){
    vec4 view=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*view;
    float pixels=.5*pixelHeight*projectionMatrix[1][1]*mote.x/max(.1,-view.z);
    float minSize=mote.z>.5?3.0:8.0;
    gl_PointSize=clamp(pixels,minSize,56.);
    glow=vec2(mote.y*min(1.,pixels/minSize),mote.z);
  }
`
const fragmentShader=`
  varying vec2 glow;
  void main(){
    vec2 xy=2.*gl_PointCoord-1.;
    float r2=dot(xy,xy);
    if(r2>1.)discard;
    float halo=1.-smoothstep(.06,1.,r2);
    vec3 colour;
    float light;
    if(glow.y>.5){
      colour=vec3(1.,.846,.48);
      light=.86*exp(-10.6*r2)+.087*halo;
    }else{
      float core=exp(-92.*r2);
      colour=mix(vec3(.606,.982,.131),vec3(1.,.989,.541),core);
      light=1.36*core+.321*exp(-15.*r2)+.062*halo;
    }
    gl_FragColor=vec4(colour,glow.x*light);
    #include <colorspace_fragment>
  }
`
const ease=(start,end,u)=>{const k=clamp((u-start)/(end-start));return k*k*(3-2*k)}
const near=(p,x,z)=>Math.hypot(x-p.x,z+p.z)
const down=new T.Vector3(0,-1,0)

export function air(scene,renderer,low){
 if(low)return ()=>{}
 const shade=scene.getObjectByName('pivoting shade')
 const heading=new T.Vector3()
 const random=rng(480)
 const fireflies=[
    [5.58,2.76,.434],[6.04,3.24,.622],[6.78,2.56,.294],[7.89,2.763,.41],
    [10.215,-2.79,.564],[10.79,-3.02,.301],
    [5.17,-3.804,.476],[5.688,-4.06,.471],[6.32,-3.784,.668]
 ].map(([s,t,y],i)=>{
    const [x,z]=along(s,t)
    return {x,y,z,phase:2.39996*i,rate:[1.466,1.506,1.448,1.511,1.895,1.924,1.756,1.685,1.714][i],r:.225+random()*.147}
 })
 // Fixed clouds of dust in desk coordinates. The cone turns past them,
 // so revolving the lamp cannot fling particles around the room.
 const dust=Array.from({length:34},(_,i)=>{
   const a=i*2.39996
   const b=.26+random()*1.286
   const d=1.995+random()*1.807
   return {x:d*cos(a)*sin(b),y:-d*cos(b),z:d*sin(a)*sin(b),phase:a,d:.084+random()*.059}
 })
 const max=Math.max(fireflies.length,dust.length)
 const geo=new T.BufferGeometry()
 const attribute=()=>new T.BufferAttribute(new Float32Array(max*3),3).setUsage(T.DynamicDrawUsage)
 const xyz=attribute(),mote=attribute()
 geo.setAttribute('position',xyz)
 geo.setAttribute('mote',mote)
 geo.setDrawRange(0,0)
 const pixelHeight={value:renderer.domElement.height}
 const mat=new T.ShaderMaterial({uniforms:{pixelHeight},vertexShader,fragmentShader,
    transparent:true,depthWrite:false,depthTest:true,toneMapped:false,blending:T.AdditiveBlending})
 const points=new T.Points(geo,mat)
 points.name='Riverbank · fireflies and dust'
 points.frustumCulled=false
 points.renderOrder=3
 points.raycast=()=>{}
 scene.add(points)
 let n=0,daylight=1,previous=null,at=0
 function add(x,y,z,size,energy,kind){
    if(energy<.025)return
    xyz.setXYZ(n,x,y,z)
    mote.setXYZ(n++,size,energy,kind)
 }
 return (s,ui,quiet)=>{
   pixelHeight.value=renderer.domElement.height
   const t=ui.time,h=s.hazard,night=s.night
   const elapsed=t-at
   if(s!==previous||elapsed<0||elapsed>.82)daylight=+s.on
   else daylight=clamp(daylight+elapsed*(s.on?2.3:-1.48))
   at=t;previous=s
   const opening=ease(10.1,12,t)
   const busy=ui.preview||ui.lifted||ui.follow||night.review>=0||
     h.start>=0&&h.end<0||s.water.flood>=32000
   n=0
   if(!quiet&&!busy&&opening>0){
     if(s.on){
       const o=shade.position
       heading.copy(down).applyQuaternion(shade.quaternion)
       for(const p of dust){
         const a=p.phase
         const x=p.x+.171*sin(.431*t+a)+.061*sin(.977*t+a)
         const y=p.y+.193*sin(.367*t+a*2)
         const z=p.z+.117*cos(.658*t+a*2)
         const axial=heading.x*x+heading.y*y+heading.z*z
         const r=Math.sqrt(Math.max(0,x*x+y*y+z*z-axial*axial))
         const aoi=ease(1.11,1.76,axial)*(1-ease(.72+.22*axial,1.43+.308*axial,r))
         const glint=.47+.53*(.5+.5*cos(.746*t+2.13*a))
         add(x+o.x,y+o.y,z+o.z,p.d,opening*daylight*aoi*glint*.421,1)
       }
     }else{
       const dim=night.served>=0?.46:1
       const twilight=ease(0,.975,1-daylight)
       for(const p of fireflies){
         const a=p.phase
         const x=p.x+p.r*sin(.738*t+a)+.101*cos(1.29*t-a)
         const z=p.z+p.r*.72*cos(.527*t+a)+.073*sin(1.01*t+a)
         const y=p.y+.105*sin(1.157*t+a)+.073*sin(.58*t+a*2.9)
         let fade=dim*opening*twilight
         for(const post of s.lamps)fade*=ease(1.39,3.17,near(post,x,z))
         for(const id in s.people)fade*=ease(.74,1.527,near(s.people[id],x,z))
         const blink=Math.pow(.5+.5*sin(t*p.rate+a),2.19)
         add(x,y,z,.414+.111*blink,fade*(.036+.794*blink),0)
       }
     }
   }
   points.visible=n>0
   geo.setDrawRange(0,n)
   if(n)xyz.needsUpdate=mote.needsUpdate=true
 }
}
