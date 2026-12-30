// A soft shaft built in world space. Lighting is still evaluated by the game's own coverage texture.
// Only the central core and the floating flecks are additive. The depth buffer clips both.
const daylightHand={value:0}
function sunbeam(scene){
const ground={value:new O},time={value:0},calm=matchMedia('(prefers-reduced-motion: reduce)')
const material=new Mn({transparent:true,depthWrite:false,side:kr,blending:Br,uniforms:{ground,time,power:daylightHand},
vertexShader:`
uniform vec3 ground;
varying vec2 vp;
void main(){
vec3 start=vec3(7.7,4.8,-6.4),ray=ground-start;
vec3 normal=cross(normalize(ray),normalize(cameraPosition-start));
float t=uv.y;
vec3 edge=normal/max(.27,length(normal));
vec3 at=start+ray*mix(1.0/length(ray),1.,t)+edge*(uv.x-.5)*(2.34+3.5*t);
vp=uv;
gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
}`,
fragmentShader:`
uniform float time,power;
varying vec2 vp;
void main(){
float s=vp.y,x=abs(vp.x*2.-1.);
float veil=(1.-smoothstep(.0,.98,x))*(1.-smoothstep(.0,.99,s));
float fleck=0.;
for(int i=0;i<17;i++){
float f=float(i),t=fract(f*.618+time*(.074+.004*f));
vec2 xy=vec2(.49+.34*sin(f*27.59+1.4*t),t);
vec2 d=abs(vp-xy)*vec2(1.,1.85);
float glow=1.-smoothstep(.0,.042,length(d));
fleck+=glow*glow*(.75+.46*sin(f+time*3.));
}
gl_FragColor=vec4(1.,.72,.28, power*smoothstep(0.,.08,s)*(.103*veil+fleck*(1.-s*s)));
}`})
const mesh=new et(new $n(1,1),material)
mesh.name='PR02 · sunbeams'
mesh.visible=mesh.frustumCulled=false
mesh.raycast=()=>{}
scene.add(mesh)
return (state,controls,ui,ms)=>{
const a=controls.active,held=a?.target==="lamp"&&a.crossed
const linger=controls.stamp
const pulse=calm.matches?0:linger?.id==="lamp"?1-Ee.smoothstep(ms-linger.at,65,525):0
daylightHand.value=!state.on?0:held?1:!a&&ui.hover==="lamp"&&controls.hoverAge>240?.65:pulse
mesh.visible=daylightHand.value>0
if(!mesh.visible)return
time.value=calm.matches?0:ui.time
ground.value.set(state.light.x,0,-state.light.z)
}
}
function handLight(state,hand){
return hand?.draft?{...state,light:hand.draft}:state
}
function guideLight(state,t,ms){
const place=t.draft??state.light
const dark=!state.on,shade=!dark&&!Ni({...state,light:place},place)
const first=t.free&&Math.hypot(t.cx-t.x,t.cy-t.y0)<6
const word=dark?"灯未点亮":shade?"这里背光":first?"转动灯头":t.free?"轻点照这里":"移动光圈"
return ["light",word,t.free?(first?"移向桌面":dark||shade?"轻点定向":Ku):Ku,shade?"warn":""]
}