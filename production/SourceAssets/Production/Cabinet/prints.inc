// Six original illustrations share one transparent atlas and one draw call.
// A flat print is expressed in the local space of its mount.
const prints=[]
function imprint(tile,w,h,x,y,z,pitch=0,angle=0){
 const g=new $n(w,h),uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,(tile%3+.012+.976*uv.getX(i))/3,1-(((tile/3)|0)+.988-.976*uv.getY(i))/2)
 g.rotateX(pitch);g.rotateY(angle);g.translate(x,y,z)
 prints.push(g)
}
function hangPictures(){
 const atlas=document.createElement('canvas')
 atlas.width=1536;atlas.height=1024
 const keep=c
 c=atlas.getContext('2d')
 c.lineJoin='round';c.lineCap='round'
 function tile(j){
   c.setTransform(1,0,0,1,256+j%3*512,256+(j/3|0)*512)
 }
 function path(color,pts,width=0){
   c.beginPath()
   for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
   if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
   else {c.fillStyle=color;c.fill()}
 }
 function loop(color,x,y,r,w){
   c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 const gold='#ffcd6b',ivory='#fff3c9',navy='#203650',rouge='#ba4532',rose='#ff8b65',pine='#226863'
 // Twilight clock with a scattering of stars and a resting crescent.
 tile(0)
 oval(navy,0,0,246,246)
 for(let r of [238,178,163])loop(r===163?'#547485':gold,0,0,r,r===238?8:4)
 for(let i=0;i<60;i++){
   c.save();c.rotate(tau*i/60)
   if(i%15===0)star(ivory,0,-207,25)
   else if(i%5===0)rect(gold,0,-207,12,34,6)
   else rect('#dbac66',0,-217,4,11,2)
   c.restore()
 }
 oval(gold,0,-82,56,56);oval(navy,21,-99,55,55)
 for(let i=0;i<17;i++){
  let x=cos(3*i)*130,y=sin(3*i)*119
  if(y>0||Math.abs(x)>53)star(i%3?ivory:gold,x,y,i%3?7:13)
 }
 path('#43778b',[-122,107,-92,52,-54,89,9,29,71,98,104,61,129,95,87,132,39,149,-28,153,-86,134])
 for(let i=-1;i<2;i++)star(gold,i*41,108-i*i*10,i?7:16)
 for(let [theta,len] of [[-.93,103],[.89,152]]){
  c.save();c.rotate(theta)
  path('#9c4630',[-14,36,-8,-len+20,0,-len,13,-len+20,12,36])
  path(ivory,[-7,36,-7,-len+24,0,-len,7,-len+24,7,36])
  c.restore()
 }
 oval(rouge,0,0,23,23);oval(gold,0,0,14,14)
 // A pocket almanac. Left leaf records orbits, right leaf records the dipper.
 for(let j=1;j<=2;j++){
   tile(j)
   rect('#f7d798',0,0,512,512)
   rect('#a15a35',0,0,460,455,17,5)
   rect(j===1?'#24495e':'#304060',0,-36,427,345,19)
   for(let k=0;k<53;k++)oval(ivory,186*cos(2.7*k),-36+147*sin(1.71*k),2+k%2,2+k%2)
   if(j===1){
    for(let i=0;i<4;i++){
     let r=40+33*i
     loop('#baa572',0,-36,r,3)
     oval([gold,'#8bd5af',rose,ivory][i],cos(i*2.3)*r,-36+sin(i*2.3)*r,14,14)
    }
    star(gold,0,-36,40);oval('#e47c36',0,-36,16,16)
   }else{
    const dip=[-164,31,-96,-38,-31,-37,22,-104,79,-9,169,-33,146,-131,22,-104]
    path(gold,dip,5)
    for(let k=0;k<dip.length;k+=2)star(ivory,dip[k],dip[k+1],k%4?20:27)
    oval(gold,-94,46,42,42);oval('#304060',-79,33,41,41)
   }
   for(let i=0;i<3;i++)rect('#a86240',-26,160+i*22,322-i*26,7,4)
   star(rouge,171,181,30)
 }
 // Travel painting on the easel. A golden sky, lavender peaks, a lake and one boat.
 tile(3)
 const sky=c.createLinearGradient(0,-245,0,245)
 sky.addColorStop(0,'#62bec1');sky.addColorStop(.48,'#ffe3a0')
 sky.addColorStop(.57,'#fbc27c');sky.addColorStop(1,'#366576')
 rect(sky,0,0,512,512)
 oval('#fff19e',87,-103,84,84)
 for(let i=0;i<4;i++)oval(ivory,-127+28*i,-118,39,9+13*sin(.87*i))
 path('#8282a0',[-256,24,-168,-42,-112,-9,-35,-143,134,45,198,-65,256,-8,256,80,-256,80])
 path(ivory,[-81,-63,-35,-143,33,-67,-12,-76,-28,-55,-44,-83])
 path('#396371',[-256,-106,36,66,256,-59,256,83,-256,90])
 path('#5c9785',[-256,-35,-96,59,256,106,-256,109])
 rect('#47b6b2',0,166,512,169)
 for(let k=0;k<15;k++)rect(k%3?'#87e3cb':gold,67+cos(k*1.23)*72,89+k*11,22+46*cos(.66*k)**2,5,3)
 path('#963827',[42,173,157,173,138,193,66,193])
 path(ivory,[96,63,96,163,29,163]);path(rose,[105,116,147,164,105,164])
 for(let d of [-1,1])for(let i=0;i<5;i++){
   let x=d*(236-i*25),y=41+i*34
   for(let j=0;j<3;j++)path(j%2?'#194650':'#287062',[x-51,y+78+j*44,x,y-31+j*44,x+51,y+78+j*44])
 }
 // Stitches around a rose on linen.
 tile(4)
 oval('#ffdfb2',0,0,247,247)
 loop('#a87351',0,0,213,6)
 for(let j=0;j<68;j++){
   const a=j*tau/68
   oval(rouge,190*cos(a),190*sin(a),6,3,a)
 }
 for(let s of [-1,1]){
   path(pine,[0,157,s*92,44,s*117,-76],10)
   for(let k=0;k<4;k++)oval(k%2?'#689143':pine,s*(67+k*21),107-k*47,46,19,s*(k%2?.9:-.73))
 }
 for(let j=0;j<3;j++)for(let k=0;k<6;k++){
  let a=k*tau/6+j*.63,r=75-j*27
  oval(['#ae3744','#e45443','#ff9462'][j],r*cos(a),r*sin(a)-42,52-j*9,37-j*7,a+1.8)
 }
 oval('#ffc55e',0,-42,24,24)
 for(let j=0;j<70;j++){
   let y=j*6.8-234,w=Math.sqrt(242*242-y*y)
   path('#894b3629',[-w,y,w,y],2)
 }
 // Postal enamel sign with red wax.
 tile(5)
 rect('#275755',0,0,512,512)
 rect(gold,0,0,468,460,35,13)
 rect(ivory,0,12,372,249,15)
 path('#964230',[-182,-97,0,41,182,-97],15)
 path('#bd844b',[-182,128,-52,12],9);path('#bd844b',[182,128,52,12],9)
 oval(rouge,0,32,58,58);star(gold,0,32,38)
 for(let j=-1;j<=1;j++)star(gold,j*65,-165,j?16:29)
 c=keep
 const map=new Ur(atlas)
 map.colorSpace=In
 const mat=new Mn({
  uniforms:{day,shimmer,printMap:{value:map}},side:kr,
  vertexShader:`varying vec2 page;varying vec3 point;
   void main(){point=position;page=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:light+`
   uniform sampler2D printMap;varying vec2 page;varying vec3 point;
   void main(){
     vec4 pixel=texture2D(printMap,page);
     if(pixel.a<.5)discard;
     vec3 col=indoors(pixel.rgb,point);
     gl_FragColor=vec4(col+pixel.rgb*mix(vec3(.14,.1,.064),vec3(.13,.1,.082),day),1.);
     #include <colorspace_fragment>
   }`
 })
 const mesh=new et(Za(prints),mat)
 mesh.name='Study • hand painted leaves';mesh.raycast=()=>{}
 scene.add(mesh)
}
