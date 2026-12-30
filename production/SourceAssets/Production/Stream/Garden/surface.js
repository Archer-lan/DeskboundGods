import * as T from 'three'
import {Clay,along,across,clamp,place,paint,rng,contour,slab} from './clay.js'

// Terrain uses render coordinates: X across the desk, Z toward the player.
// A broad village green and a smaller tongue around the far cart road.
const west=[
 [-9.36,-.35],[-9.15,-1.7],[-8.32,-2.55],[-7.15,-2.76],[-6.65,-3.26],[-6.91,-4.55],
 [-6.34,-5.59],[-5.14,-6.21],[-4.76,-7.25],[-3.59,-7.85],[-1.88,-7.73],[-.85,-8.28],
 [.41,-8.28],[1.77,-7.86],[3.84,-7.91],[5.09,-7.4],[5.56,-6.4],[5.27,-5.54],
 ...[[9.32,3.07],[8.5,3.56],[7.48,3.51],[6.35,3.54],[5.65,3.52],[4.69,3.04],[4.37,2.38],
 [3.58,2.27],[3.07,2.2],[3.12,1.35],[3.13,0],[3.15,-1.5],[3.06,-2.28],[3.72,-2.51],[4.36,-2.75],[4.72,-3.83]].map(v=>along(...v)),
 [5.00,4.99],[4.11,5.95],[2.66,6.27],[1.33,5.8],[.11,5.62],[-1.51,5.84],[-3.02,5.64],[-4.82,5.42],
 [-6.61,5.28],[-7.57,4.44],[-7.81,3.38],[-7.48,2.06],[-7.93,1.36],[-8.91,.88]]
const east=[[9.46,2.31],[10.48,2.29],[10.93,2.11],[10.91,.85],[10.91,-1.39],[10.97,-2.31],
 [10.22,-2.33],[9.61,-2.45],[9.51,-3.16],[10.3,-3.86],[11.58,-3.58],[12.83,-2.95],
 [13.24,-2.27],[14.74,-2.45],[16.46,-1.96],[17.89,-1.08],[18.26,.07],[17.42,1.08],
 [16.13,1.48],[14.84,1.29],[13.9,1.72],[12.65,1.72],[11.88,2.26],[10.65,2.96]].map(v=>along(...v))

function mask(){
 const c=document.createElement('canvas')
 c.width=1280;c.height=896
 const ctx=c.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)
 ctx.setTransform(40,0,0,40,640,448)
 const texture=new T.CanvasTexture(c)
 const stamp=(x,z,w,h,weight=.42,angle=0)=>{
   ctx.save();ctx.translate(x,z);ctx.rotate(angle);ctx.scale(w,h)
   const g=ctx.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,'rgba(0,0,0,'+weight+')');g.addColorStop(.51,'rgba(0,0,0,'+weight*.64+')');g.addColorStop(1,'rgba(0,0,0,0)')
   ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 function contourShadow(points){
   ctx.save()
   ctx.beginPath();ctx.moveTo(points[0].x,points[0].z)
   for(const {x,z} of points)ctx.lineTo(x,z)
   ctx.closePath();ctx.lineJoin='round'
   for(const [width,opacity] of [[.42,.036],[.32,.055],[.217,.092],[.14,.125],[.08,.17]]){
     ctx.strokeStyle='rgba(0,185,185,'+opacity+')';ctx.lineWidth=width;ctx.stroke()
   }
   ctx.restore()
 }
 return {stamp,texture,contourShadow}
}
const grass=String.raw`
 vec2 groundUV=tablePos.xz;
 vec2 rootUv=vec2(.5)+groundUV*vec2(1./32.,-1./22.4);
 float drift=texture2D(lawnWool,groundUV/23.).r;
 float rootShade=texture2D(rootMask,rootUv).g;
 float tufts=texture2D(lawnWool,groundUV/62.).r;
 float speck=texture2D(lawnWool,groundUV/5.1).r;
 float hair=texture2D(lawnWool,groundUV/2.5).r;
 float sward=smoothstep(.08,.93,.635*tufts+.248*drift+.117*speck);
 float warm=texture2D(lawnWool,.182+groundUV/142.).r;
 outgoingLight*=mix(vec3(.68,.731,.834),vec3(.99,1.048,1.19),sward)*(.931+.13*hair);
 outgoingLight*=mix(vec3(.85,.93,1.16),vec3(1.11,1.03,.83),warm)*rootShade;
`
export function lawn(scene,base){
 const ao=mask()
 const wood=scene.getObjectByName('desk').material
 const pre=wood.onBeforeCompile,key=wood.customProgramCacheKey()
 wood.customProgramCacheKey=()=>key+'-wood-under-turf'
 wood.onBeforeCompile=function(shader,...args){
   pre.call(this,shader,...args)
   shader.uniforms.rootMask={value:ao.texture}
   // Omit Stage/clay's flat grass ellipses but keep its wood fibres, lamp,
   // sunset tint, house and village lighting, and moving contact shadows.
   shader.fragmentShader='uniform sampler2D rootMask;\n'+shader.fragmentShader
     .replace(/float green=oval[\s\S]*?float edgeShade=/,
       'vec3 field=timber*texture2D(rootMask,clamp(.5+w*vec2(1./32.,-1./22.4),.001,.999)).r;\n float edgeShade=')
 }
 wood.needsUpdate=true
 const random=rng()
 const tex=new T.DataTexture(Uint8Array.from({length:256*256},()=>random()*256),256,256,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 const material=paint(base,'grass',shader=>{
   shader.uniforms.rootMask={value:ao.texture}
   shader.uniforms.lawnWool={value:tex}
   shader.fragmentShader='uniform sampler2D rootMask;\nuniform sampler2D lawnWool;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',grass+'\n#include <opaque_fragment>')
 })
 const g=new Clay(55),edges=[]
 for(const [a,b] of [[.4,3.15],[10.85,17.9]]){
   for(let i=a+.16;i<b;i+=.68){
     const [x,z]=along(i)
     ao.stamp(x,z,.721,1.43,.402,-.723)
   }
 }
 ao.stamp(-5.01,.868,3.287,.368,.291)
 ao.stamp(.126,1.03,3.166,.37,.239)
 for(const [id,shape] of [west,east].entries()){
   const outline=contour(shape,5)
   ao.contourShadow(outline);edges.push(outline)
   // Keep every usable plane at the desk. The margin rolls upward only on
   // a free edge, never across a wheel, the channel floor or bridge shelf.
   const rim=(x,z)=>{
      const [s,t]=across(x,z)
      if(Math.abs(t)<1.21&&s>2.33&&s<11.4)return .0021
      let drop=clamp((Math.abs(t)-1.18)*1.83)
      if(!id){
        const clearance=Math.min(Math.abs(z-1.03)+Math.max(0,-6-x),Math.abs(z-5.45)+Math.max(0,x-.24,-5.25-x))
        drop*=clamp((clearance-.16)*1.45)
        if(s>3&&s<5&&Math.abs(t)<2.56)drop*=.28
        if(Math.abs(z-1.026)<.54&&x>-3)return .002
        if(z<-5.6&&x<-5.35)drop*=.17
      }else{
        if(s>11&&t>1.3)drop*=clamp((15-s)*2)
        if(s<11&&Math.abs(t)<2.5)drop*=.36
      }
      return .046+drop*(.199+.051*Math.sin(x*2+z*4)+.024*Math.sin(z*7-x))
   }
   // Taper the raised fringe to desk height at the overflow channel.
   const yEdge=(k,f)=>.0021+f*(k-.0021)
   slab(g,outline,[
    [-.017,-.024,0x6f4226,.57],[0,k=>yEdge(k,.23),0x9a6135,.8],[-.011,k=>yEdge(k,.56),0xa57e41],
    [-.028,k=>yEdge(k,.74),0x6a853d],[-.068,k=>yEdge(k,.905),0x809a47],[-.135,k=>k,0x87a24a],
    [-.216,k=>yEdge(k,.815),0x81a252],[-.316,k=>yEdge(k,.27),0x7c9c4d],[-.396,.0021,0x83a15a]
   ],rim)
 }
 place(scene,'Pasture · rolled turf',g.geo(),material)
 return {stamp:ao.stamp,tex,edges,contact:ao.texture}
}

