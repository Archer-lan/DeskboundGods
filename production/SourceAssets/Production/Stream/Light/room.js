import * as T from 'three'

// The distant window is painted once, on a shallow panorama. Its glass and
// out-of-focus leaves carry no picking data, lights or shadow-map draws.
function roomTexture(){
 const c=document.createElement('canvas'),w=c.width=1200,h=c.height=460
 const g=c.getContext('2d',{alpha:false})
 let seed=802021
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function grad(x,y,a,b,...colors){
   const k=g.createLinearGradient(x,y,a,b)
   colors.forEach((v,i)=>k.addColorStop(i/(colors.length-1),v))
   return k
 }
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function oval(x,y,rx,ry,a,c){
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,Math.PI*2);g.fill()
 }
 const glow=(x,y,r,a,b)=>{
   const k=g.createRadialGradient(x,y,0,x,y,r)
   k.addColorStop(0,a);k.addColorStop(1,b)
   rect(x-r,y-r,r*2,r*2,k)
 }
 rect(0,0,w,h,grad(0,0,0,h,'#edd5ae','#d79960','#734433','#512e23'))
 // Books just at the left edge. No writing or high contrast detail.
 for(let x=32;x<521;){
   const bw=18+rand()*42,bh=136+rand()*106
   const color=['#915841','#3a5d61','#be8754','#827154','#476061','#854234'][Math.floor(rand()*6)]
   rect(x,332-bh,bw,bh,color);rect(x+1,336-bh,bw-4,7,'#ce9c59')
   rect(x+2,281,bw-4,4,'#e7b464');rect(x,332-bh,bw,bh,grad(x,0,x+bw,0,'#100b077d','#d3904c20','#2b140d59'))
   x+=bw+3
 }
 rect(23,327,535,40,grad(0,327,0,367,'#ad7954','#8b593c','#603119'))
 // Distant sunlit foliage behind the upper panes.
 rect(532,-2,436,354,grad(0,44,0,347,'#d8f0e6','#eaeace','#acbd87','#f1d090'))
 for(let i=0;i<132;i++){
   const x=544+rand()*412,y=120+rand()*192
   oval(x,y,9+rand()*33,10+rand()*41,rand()*3,
     ['#547c5b66','#ebb64547','#6b875f6e','#c5da9d55','#fcf6b97b'][i%5])
 }
 for(let i=0;i<80;i++){
   const x=535+rand()*423,y=rand()*319,r=2+11*rand()
   oval(x,y,r,r,0,'#ffffe070')
 }
 for(const x of [523,655,811,957]){
   rect(x-9,0,24,333,grad(x-9,0,x+15,0,'#876352','#ba7d4f','#eebb85','#fff1be'))
 }
 for(const y of [130,239,319]){
   rect(520,y,460,14,grad(0,y,0,y+14,'#fff0c1','#d19a6f','#935d3c'))
 }
 rect(515,331,470,23,grad(0,331,0,354,'#ffe7bd','#c4824e','#784331'))
 rect(488,354,520,87,grad(0,354,0,441,'#945439','#be8153','#6e402f'))
 glow(719,215,241,'#ffdf9b80','#ffdf9b00')
 // Soft silhouette of a potted plant under the sill.
 for(const [x,y,s] of [[483,347,1],[968,345,1.3],[352,363,.74]]){
   for(let i=0;i<22;i++){
     const a=rand()*Math.PI,r=(31+rand()*105)*s
     oval(x+r*Math.cos(a)*.69,y-43-r*Math.sin(a),s*(19+rand()*24),s*(9+rand()*10),-a,
       ['#6b7944','#4a613a','#888745','#aca14f','#39604f'][i%5])
   }
   rect(x-35*s,y-63*s,70*s,64*s,grad(x-35*s,0,x+35*s,0,'#854231','#cc703f','#e88c56'))
   rect(x-39*s,y-69*s,78*s,13*s,'#da8354')
 }
 glow(667,257,230,'#ffeaa163','#fff3b500')
 // A soft falloff instead of a black void at low camera angles.
 const out=document.createElement('canvas')
 out.width=w;out.height=h
 const ctx=out.getContext('2d',{alpha:false})
 ctx.drawImage(c,0,0)
 ctx.filter='blur(4.5px)'
 ctx.drawImage(c,-22,-10,w+44,h+20)
 const tex=new T.CanvasTexture(out)
 tex.colorSpace=T.SRGBColorSpace
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.generateMipmaps=false
 return tex
}

export function installRoom(scene,day){
 const mat=new T.ShaderMaterial({
   depthWrite:false,depthTest:true,side:T.FrontSide,
   uniforms:{room:{value:roomTexture()},day},
   vertexShader:`
     varying vec3 ray;
     void main(){
       ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
       gl_Position=vec4(position.xy,1.,1.);
     }`,
   fragmentShader:`
     varying vec3 ray;
     uniform sampler2D room;
     uniform float day;
     void main(){
       vec3 dir=normalize(ray);
       vec2 uv=vec2(.5+.47*atan(dir.x,-dir.z),.79+.93*dir.y);
       vec3 c=texture2D(room,uv).rgb;
       vec3 daylight=c*.74+vec3(.079,.047,.031);
       vec3 evening=c*vec3(.048,.103,.22)+vec3(.028,.023,.042);
       gl_FragColor=vec4(mix(evening,daylight,day),1.);
       #include <colorspace_fragment>
     }`
 })
 const bg=new T.Mesh(new T.PlaneGeometry(2,2),mat)
 bg.frustumCulled=false
 bg.renderOrder=9000
 bg.name='Stream · out of focus room'
 bg.raycast=()=>{}
 scene.background?.dispose()
 scene.background=null
 scene.add(bg)
}
