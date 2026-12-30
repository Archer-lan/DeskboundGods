import * as T from 'three'
const {sin,cos,PI}=Math
const cap=x=>Math.max(0,Math.min(1,x))
const ease=x=>{x=cap(x);return x*x*(3-2*x)}
const lerp=(a,b,f)=>a+(b-a)*f
// Right and left pages fold about a separate hinge. Facets carry a second
// inset colour so the wings stay readable when a butterfly turns edge-on.
function wing(){
 const xyz=[],rgb=[],v=new T.Color()
 const vertex=(p,c)=>{xyz.push(...p);v.setHex(c);rgb.push(v.r,v.g,v.b)}
 const leaf=(a,b,c,col)=>{vertex(a,col);vertex(b,col);vertex(c,col)}
 const o=[.015,.012,0],a=[.12,.22,.02],b=[.36,.29,.02],c=[.28,.028,.065],d=[.24,-.155,0],e=[.094,-.19,-.02],f=[.012,-.035,0]
 leaf(o,a,b,0xffedb5);leaf(o,b,c,0xffa227);leaf(o,c,d,0xf77b31)
 leaf(o,d,e,0xffbc38);leaf(o,e,f,0xffea9b)
 leaf([.17,.124,.037],[.296,.227,.036],[.238,.094,.063],0xfffad0)
 leaf([0,-.14,0],[.035,.085,.024],[0,.14,.018],0x9d381e)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 return g
}
export function installMagic(scene,desk,low,controls){
 const m=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(),axis=new T.Vector3(0,1,0)
 const euler=new T.Euler(),rot=new T.Quaternion(),col=new T.Color()
 const pack=(name,g,mat,n)=>{
   const o=new T.InstancedMesh(g,mat,n)
   o.name=name;o.frustumCulled=false;o.raycast=()=>{}
   o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0;scene.add(o);return o
 }
 const birds=pack('Folded paper · wings',wing(),new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),12)
 const drops=pack('Mill · rain',new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.17,emissive:0x0c5566}),36)
 const stars=pack('Lantern trail · gilded motes',new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 pos;varying vec3 tint;
      void main(){pos=position.xy;tint=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 pos;varying vec3 tint;
      void main(){
        vec2 p=abs(pos);float r=length(p);
        float rays=pow(max(0.,1.-min(p.x,p.y)*17.),2.)*max(0.,1.-r);
        float aura=pow(max(0.,1.-r),3.);
        gl_FragColor=vec4(tint*(.42*aura+1.6*rays+1.35*(1.-smoothstep(.055,.19,r))),1.);
      }`
 }),92)
 for(const o of [stars,drops,birds])o.setColorAt(0,col.set(0xffffff))
 const put=(o,x,y,z,sx,sy,sz,color,bright=1)=>{
   const index=o.count++
   m.compose(v.set(x,y,-z),q,scale.set(sx,sy,sz))
   o.setMatrixAt(index,m);o.setColorAt(index,col.setHex(color).multiplyScalar(bright))
 }
 const glint=(x,y,z,size,power,color=0xffd267)=>{
   if(power<=.005||size<=0)return
   q.copy(desk.camera.quaternion)
   put(stars,x,y,z,size,size,size,color,power)
 }
 const flutter=(x,y,z,size,phase,roll,tone=0xffffff)=>{
   if(size<=.003)return
   for(const sign of [-1,1]){
     rot.setFromEuler(euler.set(0,0,roll))
     q.copy(desk.camera.quaternion).multiply(rot).multiply(rot.setFromAxisAngle(axis,sign*(.55+.73*sin(phase))))
     put(birds,x,y,z,sign*size,size,size,tone)
   }
 }
 const discover=[['mill',-8.08,2.57,4.12],['storybook',-9.66,1.93,-5.65],['bell',13.21,1.81,.02]]
 const detail=document.getElementById('detail'),cover=document.getElementById('cover')
 return (s,ui)=>{
   const t=ui.time,d=s.life,h=desk.camera
   const quiet=desk.calm||low||detail?.getAttribute('aria-pressed')==='false'
   for(const o of [stars,birds,drops])o.count=0
   const full=h.position.distanceTo(v.set(-1,0,0))>17&&s.night.review<0&&cover.hidden
   if(full&&!ui.preview&&s.night.invited<0){
     for(const [i,[id,x,y,z]] of discover.entries()){
       const over=ui.hover===id
       const period=(t+8.1-i*2.8)%8.4
       const a=over?.94:quiet?0:.74*Math.pow(Math.max(0,1-Math.abs(period-.92)/.92),2)
       glint(x-.37,y+.36,z,.43,a)
       glint(x+.21,y+.52,z,.21,a*.83)
     }
   }
   // Small local flights only. The storybook always releases a larger group.
   if(!quiet&&s.on&&full&&!ui.preview){
     const phase=t*.86
     flutter(-6.48+1.26*cos(phase*.54),1.23+.28*sin(phase*1.34),1.42+.62*sin(phase),.58,15*t,.5*sin(phase),0xfff3e9)
     flutter(10.61+.88*cos(phase),.69+.34*cos(phase*1.26),4.28+.53*sin(phase*1.4),.56,19*t,.54*cos(phase),0xffdce2)
   }
   // A small playmate stays ahead of the child's hand, even in portrait.
   const child=s.people.child
   if(child.job&&!child.doing&&!quiet){
     const k=.84+.23*sin(t*4.4)
     const x=child.x+cos(child.angle)*k,z=child.z+sin(child.angle)*k
     flutter(x,1.04+.17*sin(4.6*t),z,.49,17*t,.41*cos(3.1*t),0xfffaf4)
   }
   const age=t-d.storybook*.05
   if(age>=0&&age<6.25){
     const a=s.people.child
     const [x,y,z]=({cookie:[13.5,1.86,7.9],lamp:[8.1,3.9,7.8],field:[-4,1,.5],switch:[5.94,3.66,8.11],seat:[-2.5,1.38,-7.96],cup:[s.water.cup.x,4.2,s.water.cup.z],pencil:[s.pencil.x,.7,s.pencil.z]})[d.hint]||[a.x,1.62,a.z]
     for(let i=0;i<(quiet?1:3);i++){
       const k=age-i*.28
       if(k<0)continue
       const u=quiet?1:ease(k/3.3),flight=sin(u*PI),fade=ease(k/.32)*(1-ease((age-5.29)/.95))
       const ang=i*2.1+(quiet?0:2.63*k)
       const xx=lerp(-9.75,x,u)+.54*cos(ang)*u
       const zz=lerp(-5.62,z,u)+.51*sin(ang)+flight*(.42-i*.51)
       const yy=lerp(2.2,y+.41,u)+2.03*flight+.22*sin(ang*1.7)
       flutter(xx,yy,zz,(i===0?1.31:.88)*fade,quiet?0:16*t+i,.45*sin(ang))
       glint(xx,yy,zz,.68,.55*fade)
       if(!quiet)for(let j=1;j<=5;j++){
         const f=ease((k-.049*j)/3.3)
         glint(lerp(-9.75,x,f)+.25*cos(ang-j*.18),lerp(2.2,y+.41,f)+2.03*sin(f*PI)+.16*sin(ang+j),lerp(-5.62,z,f)+.24*sin(ang),.15,.61*fade)
       }
     }
   }
   const wind=t-d.mill*.05
   if(wind>=0&&wind<3.16&&(d.pump>0||d.amount>0)){
     const x=d.target?-6.5:-4,fall=d.pump?1:1-ease((wind-.7-d.amount/20000)/.47)
     if(!quiet){
       for(let i=0;i<12;i++){
         const f=(wind*1.5+i/12)%1
         if(wind*1.5<f||fall<.01)continue
         const y=lerp(1.6,.27,f)+1.26*sin(PI*f)
         const xx=lerp(-8.17,x,f),z=lerp(4.61,.5,f)
         const k=fall*(.052+.044*sin(PI*f))
         q.setFromEuler(euler.set(.16,0,Math.atan2(x+8.17,1.2-3.96*cos(PI*f))))
         put(drops,xx,y,z,k,k*1.57,k,0x56eaff)
         glint(xx-.038,y+.038,z-.054,.136,fall*.68,0xdcffff)
       }
     }
     for(let j=0;j<7;j++)glint(x+.49*sin(j*3.1+t),.35+.34*sin(t*4+j)**2,.5+.48*cos(j*1.2+t),.22,fall*.83,0x8cffff)
   }
   const bell=t-d.bell*.05
   if(d.light&&s.on&&bell>=0&&bell<=12){
     const rise=ease(bell/.65)*(1-ease((bell-10.9)/1.1))
     for(let i=0;i<(quiet?12:40);i++){
       const u=i/(quiet?12:40)
       const k=quiet?1:ease(bell/(.75+1.41*(1-u)))
       const dx=quiet?0:sin(i*37+t*1.23),dz=quiet?0:cos(i*29.32+t*.92)
       const glow=quiet?.8:.67+.33*cos(t*3.83+i*4)
       const x=lerp(13.21,13.5*u+.66*dx,k),z=lerp(.02,-4+11.9*u+.76*dz,k)
       const y=lerp(1.7,.83+.41*dz,k)+sin(PI*k)
       glint(x,y,z,.22+glow*.26,glow*rise,0xffdc59)
     }
   }
   for(const o of [stars,birds,drops]){
      o.visible=!!o.count
      if(o.visible){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
   }
 }
}
