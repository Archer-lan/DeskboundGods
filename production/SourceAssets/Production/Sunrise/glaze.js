// Applied to all three RT01 sockets. Only the single shared plate can draw.
// Its local +Y axis is up and its measured outer radius is .425 H.
const enamel=`
 { 
  vec2 enamelUV=sunGlaze.xz;
  float radius=length(enamelUV);
  float px=max(.00036,fwidth(radius));
  float close=1.-smoothstep(.004,.014,px);
  float glaze=smoothstep(.042,.057,sunGlaze.y)*close;
  vec2 p=enamelUV/max(.001,radius);
  float a=atan(p.y,p.x+.00001);
  float stepSize=6.283185307/14.;
  float u=(fract((a+.11)/stepSize+.5)-.5)*stepSize*.357;
  float v=radius-.357;
  vec2 q=vec2(u,v);
  vec2 leaf=vec2(abs(q.x)-.028,q.y+.001);
  vec2 r=vec2(dot(leaf,vec2(.8,-.6)),dot(leaf,vec2(.6,.8)));
  float sprig=1.-smoothstep(.77,1.17,length(r/vec2(.015,.006)));
  float seed=1.-smoothstep(.006-px,.006+px,length(vec2(abs(u)-.057,v)));
  float spark=1.-smoothstep(.82,1.13,dot(abs(q),vec2(81.,58.)));
  float ink=max(max(sprig,seed),spark);
  float lip=1.-smoothstep(.0014,.0014+px,abs(radius-.402));
  float line=1.-smoothstep(.001,.001+px,abs(radius-.315));
  float blue=smoothstep(.045,.12,diffuseColor.b-diffuseColor.r);
  vec3 honey=mix(vec3(.69,.338,.064),vec3(1.,.716,.224),.84*ink);
  diffuseColor.rgb=mix(diffuseColor.rgb,honey,glaze*max(max(1.*lip,.80*line),blue*ink));
 }
`
export function gild(material){
 const before=material.onBeforeCompile,key=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>key+'-wheat'
 material.onBeforeCompile=function(shader,renderer){
   before.call(this,shader,renderer)
   shader.vertexShader='varying vec3 sunGlaze;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsunGlaze=position;')
   shader.fragmentShader='varying vec3 sunGlaze;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+enamel)
 }
}
