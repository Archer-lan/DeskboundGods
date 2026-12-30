import * as T from 'three'

const vertex=`
 varying vec2 at;
 void main(){
  at=uv;
  gl_Position=vec4(position.xy,0.,1.);
 }
`
const header=`
 varying vec2 at;
 uniform sampler2D plate;
 uniform sampler2D depthMap;
 uniform vec2 texel, slopes, planes;
 float depthAt(vec2 uv){
   float raw=texture2D(depthMap,uv).x;
   return planes.x/(planes.y-raw);
 }
 vec3 pointAt(ivec2 pixel){
   ivec2 pix=clamp(pixel,ivec2(0),textureSize(depthMap,0)-1);
   vec2 uv=(vec2(pix)+.5)*texel;
   float raw=texelFetch(depthMap,pix,0).x;
   return vec3((2.*uv-1.)*slopes,-1.)*(planes.x/(planes.y-raw));
 }
`

// Quarter pixel count. Estimate surface orientation from the more continuous
// of the two depth differences on each axis, avoiding dark silhouette halos.
const contact=header+`
 void main(){
  ivec2 xy=ivec2(2.*gl_FragCoord.xy);
  vec3 p=pointAt(xy);
  vec3 a=p-pointAt(xy-ivec2(1,0)),b=pointAt(xy+ivec2(1,0))-p;
  vec3 c=p-pointAt(xy-ivec2(0,1)),d=pointAt(xy+ivec2(0,1))-p;
  vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)+vec3(0.,0.,1.e-9));
  vec2 viewScale=.5/(slopes*max(-p.z,5.));
  float ao=0.;
  vec2 dir=vec2(.89,.46);
  for(int i=0;i<12;i++){
    float radius=(float(i)+1.)/12.;
    vec2 duv=dir*viewScale*(.048+radius*radius*.56);
    vec3 delta=pointAt(xy+ivec2(round(duv/texel)))-p;
    float span2=dot(delta,delta);
    float opening=max(0.,(dot(n,delta)-.005)*inversesqrt(max(.0001,span2))-.085);
    ao+=opening*max(0.,1.-span2*1.68);
    dir=mat2(-.737,.675,-.675,-.737)*dir;
  }
  gl_FragColor=vec4(texture2D(plate,at).rgb,min(.54,ao*.20));
 }`

// One forward pass, one half-size pass and one full-size pass. A small circle
// of confusion only opens past the active tabletop, or behind a tracked actor.
const grade=header+`
 uniform sampler2D soft;
 uniform float focus,day,screenScale,aperture;
 float lum(vec3 x){return dot(x,vec3(.3,.55,.15));}
 vec3 hot(vec3 x){return x*smoothstep(.44,.90,lum(x));}
 void main(){
   vec3 mainColor=texture2D(plate,at).rgb;
   float z=depthAt(at);
   float overview=smoothstep(12.,31.,focus);
   float dist=abs(z-focus)/max(focus,1.0);
   float macro=(1.-smoothstep(3.,6.,focus))*step(focus,z)*aperture;
   float coc=smoothstep(.24-.108*macro,1.12-.55*macro,dist)*mix(8.30+3.*macro,.76,smoothstep(5.,21.,focus))*screenScale*aperture;
   vec2 dx=texel*.52;
   vec3 a=texture2D(plate,at+dx).rgb;
   vec3 b=texture2D(plate,at-dx).rgb;
   vec3 c=texture2D(plate,at+dx*vec2(-1.,1.)).rgb;
   vec3 d=texture2D(plate,at+dx*vec2(1.,-1.)).rgb;
   float contrast=max(max(abs(lum(a-b)),abs(lum(c-d))),abs(lum(mainColor)-.25*lum(a+b+c+d)));
   vec3 blurred=(a+b+c+d)*.25;
   float weight=.48*smoothstep(.026,.20,contrast);
   vec3 color=mix(mainColor,blurred,weight);
   float haze=smoothstep(.03,1.60,coc);
   if(coc>.04){
     float lod=max(0.,log2(coc)-1.35);
     vec3 blur=textureLod(soft,at,max(lod-.62,0.)).rgb*.65;
     vec2 q=vec2(.73,.19);
     float samples=.65;
     for(int j=0;j<6;j++){
       vec2 t=at+texel*q*coc;
       // Do not spread a sharp cheek or glass rim into the distant room.
       float w=smoothstep(.17,.39,abs(depthAt(t)-focus)/max(focus,1.));
       blur+=textureLod(soft,t,lod).rgb*w;
       samples+=w;
       q=mat2(.50,.866,-.866,.50)*q;
     }
     color=mix(color,blur/samples,haze);
     color=mix(color,color*vec3(.77,.72,.70)+vec3(.062,.035,.022),haze*(1.-overview)*day);
   }
   vec2 tap=texel*1.37;
   vec4 shade=texture2D(soft,at)*.4+.15*(
    texture2D(soft,at+tap)+texture2D(soft,at-tap)+
    texture2D(soft,at+tap*vec2(-1.,1.))+texture2D(soft,at+tap*vec2(1.,-1.)));
   color*=1.-shade.a*vec3(.85,.99,1.10)*(1.-.78*haze);
   // Restrict glare to the brightest ceramics and practical lamps.
   vec2 ray=texel*(3.95*screenScale);
   vec3 glow=.25*(hot(texture2D(soft,at+vec2(ray.x,0.)).rgb)+hot(texture2D(soft,at-vec2(ray.x,0.)).rgb)+
                  hot(texture2D(soft,at+vec2(0.,ray.y)).rgb)+hot(texture2D(soft,at-vec2(0.,ray.y)).rgb));
   vec2 q=at*2.-1.;
   float vig=dot(q,q);
   color*=1.-.125*smoothstep(.25,1.93,vig);
   color+=mix(glow,hot(shade.rgb),.46)*mix(.27,.14,day)*(1.-.8*haze);
   color+=mix(vec3(.002,.002,.006),vec3(.0),day);
   gl_FragColor=vec4(color,1.);
   #include <colorspace_fragment>
 }`

export function makeLens(desk,day){
 const main=new T.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false,samples:0})
 main.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const small=new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false})
 small.texture.generateMipmaps=true
 small.texture.minFilter=T.LinearMipmapLinearFilter
 main.texture.name='Stream · film'
 main.depthTexture.name='Stream · distance'
 small.texture.name='Stream · contact'
 const v=()=>new T.Vector2(),dims=v()
 const uniforms={plate:{value:main.texture},depthMap:{value:main.depthTexture},soft:{value:small.texture},
   texel:{value:v()},slopes:{value:v()},planes:{value:v()},focus:{value:32},aperture:{value:1},screenScale:{value:1},day}
 const material=f=>new T.ShaderMaterial({vertexShader:vertex,fragmentShader:f,uniforms,depthTest:false,depthWrite:false,toneMapped:false})
 const gather=material(contact),finish=material(grade),scene=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),gather)
 quad.frustumCulled=false
 scene.add(quad)
 function paint(renderer,deskScene,camera){
   renderer.getDrawingBufferSize(dims)
   if(dims.x<2||dims.y<2)return
   const w=dims.x,h=dims.y
   if(main.width!==w||main.height!==h){
     main.setSize(w,h)
     small.setSize(Math.ceil(w*.5),Math.ceil(h*.5))
     uniforms.texel.value.set(1/w,1/h)
     uniforms.screenScale.value=T.MathUtils.clamp(h/840,.7,1.4)
   }
   const {near,far}=camera,m=camera.projectionMatrix.elements
   uniforms.slopes.value.set(1/m[0],1/m[5])
   uniforms.planes.value.set(near*far/(far-near),far/(far-near))
   const frame=desk.inspect()
   uniforms.focus.value=frame.zoom
   // Stop down for the table guests, the review mural and the seated shot.
   uniforms.aperture.value=frame.review||frame.seated?.36:1
   const reset=renderer.info.autoReset
   if(reset)renderer.info.reset()
   renderer.info.autoReset=false
   try{
     renderer.setRenderTarget(main)
     if(!paint.ready){renderer.compile(deskScene,camera);paint.ready=true}
     renderer.render(deskScene,camera)
     renderer.setRenderTarget(small)
     quad.material=gather
     renderer.render(scene,eye)
     renderer.setRenderTarget(null)
     quad.material=finish
     renderer.render(scene,eye)
   }finally{
     renderer.info.autoReset=reset
     renderer.setRenderTarget(null)
   }
 }
 paint.prime=renderer=>{
   const target=renderer.getRenderTarget()
   try{
     renderer.setRenderTarget(small)
     quad.material=gather
     renderer.compile(scene,eye)
     renderer.setRenderTarget(null)
     quad.material=finish
     renderer.compile(scene,eye)
   }finally{
     renderer.setRenderTarget(target)
     quad.material=gather
   }
 }
 paint.prepare=(renderer,scene,camera)=>{
   const target=renderer.getRenderTarget()
   try{renderer.setRenderTarget(main);return renderer.compileAsync(scene,camera)}
   finally{renderer.setRenderTarget(target)}
 }
 return paint
}
