// Paint the existing clay surfaces in bind coordinates. The eyelids span
// the boundary of the original eye material and the cheek without seams.
import {MathUtils,Vector4,Vector2} from 'three'
const {smoothstep:rise}=MathUtils
const {sin,PI}=Math
const band=(t,a,b,c,d)=>rise(t,a,b)-rise(t,c,d)
const shaderFace = `
   #include <color_fragment>
   vec3 pt=faceBind;
   // Same original skin pigment on either side of the shared boundary.
   if(pt.z>.098 && abs(pt.x)<.119 && pt.y>.74 && pt.y<.86 && (isEye || diffuseColor.r>.75 || (abs(pt.x)<.021 && abs(pt.y-.77)<.011))){
      vec2 p=pt.xy;
      float closed=mood.x, worry=mood.y, joy=mood.z, bite=mood.w;
      float blush=length((vec2(abs(p.x),p.y)-vec2(.078,.78))/vec2(.027,.0135));
      vec3 skin=mix(cheek,vec3(1.,.177,.099),(.27+.37*joy)*(1.-smoothstep(.39,1.14,blush)));
      vec2 uv=p-vec2(sign(p.x)*.052,.824)-attention;
      vec2 radius=mix(vec2(.0147,.029),vec2(.023,.0053),closed);
      radius.y*=1.-.085*joy;
      float bend=(uv.x/radius.x)*(uv.x/radius.x);
      float lid=closed*(.008*mix(1.,-1.,joy)*bend-.005+.008*joy);
      float eye=length(vec2(uv.x,uv.y-lid)/radius);
      float feather=clamp(.52*fwidth(eye),.041,.78);
      float fill=1.-smoothstep(.98-feather,.98+feather,eye);
      // The small catchlight follows the current view, sun and skinned head.
      vec2 shine=highlight*vec2(.008,.017);
      float dotDist=length((uv-shine)/.0047);
      float glow=(1.-smoothstep(.50,1.1+min(.8,.4*fwidth(dotDist)),dotDist))*(1.-closed);
      vec3 eyeColor=mix(ink,vec3(1.,.919,.784),.92*glow);
      vec3 finish=mix(skin,eyeColor,fill);
      float halfWidth=.015+.010*joy-.004*bite;
      float u=p.x/halfWidth;
      float lip=.770-.004*joy+.003*worry+u*u*(.0125*joy-.0065*worry);
      float rest=length(vec2(u,(p.y-lip)/(.0038+.0012*joy+.004*bite)));
      float aa=clamp(.5*fwidth(rest),.14,.8);
      float mouth=1.-smoothstep(.96-aa,.96+aa,rest);
      diffuseColor.rgb=mix(finish,vec3(.196,.041,.019),mouth);
   }
`
export function makeFace(fit){
 const body=fit.getObjectByName('CH05_Tripo'), eyes=fit.getObjectByName('CH05_Tripo_1')
 if(eyes.material.name!=='CH05_Eyes')throw Error('CH05 眼睛材质有变')
 const {position,color}=body.geometry.attributes
 let cheek
 for(let i=0;i<position.count;i++){
   if(position.getZ(i)>.105&&Math.abs(position.getY(i)-.82)<.044&&Math.abs(position.getX(i)-.05)<.04&&color.getX(i)>.8){
     cheek=eyes.material.color.clone().fromBufferAttribute(color,i)
     break
   }
 }
 if(!cheek)throw Error('CH05 脸颊颜色有变')
 const mood=new Vector4(0,0,0,0),attention=new Vector2()
 const vars='varying vec3 faceBind; varying vec2 highlight;\n'
 for(const o of [body,eyes]){
    const mat=o.material,old=mat.onBeforeCompile,key=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>key+'-face-a5-'+Number(o===eyes)
    mat.onBeforeCompile=function(shader,r){
      old.call(this,shader,r)
      const u={mood,attention,cheek,ink:eyes.material.color,isEye:o===eyes}
      for(const [k,value] of Object.entries(u))shader.uniforms[k]={value}
      shader.vertexShader=vars+shader.vertexShader.replace('#include <project_vertex>',`
         #include <project_vertex>
         faceBind=position;
         mat3 head=mat3(modelViewMatrix)*mat3(skinMatrix);
         vec3 source=mat3(viewMatrix)*normalize(vec3(6.,18.,-8.));
         vec3 glance=normalize(source-normalize(mvPosition.xyz));
         highlight=vec2(dot(glance,normalize(head[0])),dot(glance,normalize(head[1])));
      `)
      shader.fragmentShader=vars+'uniform vec4 mood; uniform vec2 attention; uniform vec3 ink,cheek; uniform bool isEye;\n'+shader.fragmentShader.replace('#include <color_fragment>',shaderFace)
    }
 }
 function update(k,bow,praying){
    const {now,s,motion,t,cue}=k
    const age=now-s.runtime.meal*.05,meal=s.runtime.meal>=0&&s.eaten>=6
    const eating=motion==='eat'&&meal
    // React only to what the actor has actually seen or received. The
    // decision to eat, to approach, or to accept a gift stays in the sim.
    const sawEmpty=praying?band(now,1.44,2.25,6.45,7.48):0
    const plate=praying?band(now,3.2,3.65,4.84,5.52):0
    const relief=eating?band(age,.38,1.52,2.15,2.66):0
    const greeting=motion==='offer'||motion==='toast'?rise(t,0,.4):0
    const chewing=eating?band(t,.09,.29,.31,.52)+band(t,.81,1.,1.04,1.22):0
    const joy=Math.max(relief,greeting*.75)
    const blink=praying?band(now,1.63,1.71,1.74,1.85)+band(now,4.78,4.86,4.89,5.0):0
    const savor=eating?.91*band(age,.46,.56,.69,.83):0
    const rest=now>11&&!eating&&!praying&&!k.urgent&&!k.moving?band((now+1.72)%4.83,.4,.49,.51,.61):0
    const closed=Math.max(blink,rest,savor,rise(bow,.23,.70))
    mood.set(closed,sawEmpty,joy,chewing)
    attention.set(.0065*plate,praying?.004*cue.gaze-.005*(cue.check+plate):-.003*chewing)
    return {closed,worry:sawEmpty,joy,bite:chewing,plate}
 }
 return update
}
