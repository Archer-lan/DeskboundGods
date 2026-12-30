// The player hand is tied to the actor, and is never added to the list of targets.
const Cradle={view:null,shape:null,bodies:{},epoch:0,veil:null}
function honeySculpt(){
 if(Cradle.shape)return Cradle.shape
 const bytes=Uint8Array.from(atob('__HONEY__'),c=>c.charCodeAt(0))
 const stream=new DataView(bytes.buffer),count=stream.getUint16(0,true),faces=stream.getUint16(2,true)
 let k=4
 const p=new Float32Array(3*count),index=[]
 for(let j=0;j<p.length;j++,k+=2)p[j]=stream.getInt16(k,true)/16000
 for(let j=0;j<faces;j++,k+=8){
   const a=stream.getUint16(k,true),b=stream.getUint16(k+2,true),c=stream.getUint16(k+4,true),d=stream.getUint16(k+6,true)
   index.push(a,b,c,a,c,d)
 }
 const g=new Mt()
 g.setAttribute('position',new ht(p,3));g.setIndex(index);g.computeVertexNormals()
 return Cradle.shape=g
}
function SI(){
 const group=new st(),cast=new st()
 group.name='A gentle hold'
 const wax=new an({color:0xffcd79,roughness:.48,metalness:.04,transparent:true,depthWrite:true,emissive:0xff9632,emissiveIntensity:.35})
 const closing={value:0},phase={value:0}
 wax.customProgramCacheKey=()=>'warm hold 1'
 wax.onBeforeCompile=code=>{
    code.vertexShader='varying vec3 warmPos; uniform float palmClose;\n'+code.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     warmPos=position;
     float freeTip = (1.-smoothstep(.01,.42,position.y)) * (1.-palmClose);
     transformed.x+=freeTip*.093*sign(position.x);
     transformed.y+=freeTip*.031;`)
    code.fragmentShader='varying vec3 warmPos; uniform float palmTime;\n'+code.fragmentShader.replace('#include <opaque_fragment>',`
      float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.15);
      float glint=1.-smoothstep(.01,.076,abs(warmPos.x*.6+warmPos.y*.46-palmTime));
      float palm=smoothstep(.14,.56,warmPos.y);
      float fade=1.-smoothstep(1.02,1.57,warmPos.x+.42*warmPos.y);
      float seam=1.-smoothstep(.016,.027,abs(warmPos.x+.53*warmPos.y-1.27));
      outgoingLight=mix(outgoingLight,vec3(1.6,.93,.23),.18)+vec3(1.,.79,.34)*(.94*edge+.34*glint+.62*seam);
      diffuseColor.a*=fade*(.87-.195*palm+.31*edge+.22*seam);
      if(diffuseColor.a<.01)discard;
      #include <opaque_fragment>`)
    code.uniforms.palmClose=closing;code.uniforms.palmTime=phase
 }
 const hand=new et(honeySculpt(),wax)
 hand.name='Warm wax, collar pinch';hand.raycast=()=>{};hand.renderOrder=4
 const motif=new ie()
 function star(g,x,y,z,r,ink){
   const pts=[[0,1],[.245,.287],[.755,0],[.245,-.287],[0,-1],[-.245,-.287],[-.755,0],[-.245,.287]]
   g.add(new qi(new sn(pts.map(([u,v])=>new ue(u*r,v*r))),{depth:.004,steps:1,bevelEnabled:false}),ink,x,y,z)
 }
 star(motif,.612,.718,-.157,.109,0xfffaab)
 for(const [x,y] of [[.48,.699],[.573,.563],[.703,.802]])motif.ball(0xffea91,x,y,-.176,.016)
 const glaze=new an({vertexColors:true,transparent:true,depthWrite:false,emissive:0xffce5f,emissiveIntensity:1.23})
 const jewel=motif.mesh('Cuff stars',glaze,false)
 jewel.renderOrder=5;jewel.receiveShadow=false;jewel.raycast=()=>{}
 cast.add(hand,jewel)
 group.add(cast)
 const flecks=[]
 for(let i=0;i<3;i++){
   const form=new ie()
   star(form,0,0,0,i===0?.059:.036,0xfff6a4)
   const mesh=form.mesh('Gleam',glaze,false)
   mesh.renderOrder=5;mesh.receiveShadow=false;mesh.raycast=()=>{}
   flecks.push(mesh);group.add(mesh)
 }
 let start=-1,side=1
 group.visible=false
 let twist=0,epoch=-1
 group.turn=(a,dt)=>{
   const cam=Cradle.view
   if(!cam||epoch!==Cradle.epoch||a.urgent){epoch=Cradle.epoch;twist=0}
   if(!cam||cam.calm||a.urgent)return
   const free=!a.held.visible&&!a.lamp.visible&&!a.wheel.visible&&!a.farm.props.visible&&!a.feast.props.visible&&
      ['idle','walk','hungry','rejoice','dish','tap'].includes(a.motion)
   const angle=ym(cam.yaw)-Math.PI/2-a.root.rotation.y-a.figure.rotation.y
   const diff=Math.atan2(Math.sin(angle),Math.cos(angle))
   const target=free&&a.lift>0&&a.ui.lifted===a.id?diff:0
   const cap=(target===0?6.5:4.9)*dt
   let move=target-twist
   if(target!==0)move=Math.atan2(Math.sin(move),Math.cos(move))
   if(!free||Math.abs(move)>3.2)twist=0
   else twist+=Ee.clamp(move*(1-Math.exp(-dt*11)),-cap,cap)
   if(Math.abs(twist)<.001)twist=0
   a.figure.rotation.y+=twist
 }
 group.place=(a,amount)=>{
   const cam=Cradle.view,up=a.lift,kid=a.id==='child',scale=a.figure.scale.y
   group.visible=!!(amount>0&&cam&&Cradle.veil!==a.id)
   if(!group.visible){start=-1;group.userData.started=null;return}
   if(start<0||start>a.now){
     group.userData.started=start=a.now
     const pt=cam.project(a.p,.55)
     const facing=Math.cos(a.root.rotation.y-ym(cam.yaw))
     side=pt.x>innerWidth*.73?-1:pt.x<innerWidth*.27?1:facing>.26?-1:1
   }
   const age=Math.max(0,a.now-start),q=cam.calm?1:up
   const f=(cam.calm?1:hn(amount,0,1))
   const relax=cam.calm?0:hn(age,.75,1.43)
   const bend=cam.calm?0:.04*Math.sin(age*3.7)*up
   const rot=ym(cam.yaw)-a.root.rotation.y-a.figure.rotation.y
   const size=(kid?.814:.965)/scale
   group.scale.set(side*size,size,size);group.rotation.y=rot
   group.position.set(0,((kid?.38:.498)+a.bob*scale+.011)/scale,0)
   cast.position.set(.159*(1-f),.166*(1-f),.012-.069*(1-f))
   cast.rotation.z=.14*(1-q)+bend
   closing.value=hn(up,0,.78)
   phase.value=cam.calm?-2:age*1.23-.17
   wax.opacity=f*(1-.46*relax)
   glaze.opacity=f*(1-.72*relax)
   for(let j=0;j<flecks.length;j++){
     const m=flecks[j],s=cam.calm?0:(age*.8+j*.3)%1,k=.68*Math.sin(3.1416*s)
     m.position.set([-.54,.58,-.45][j]+.037*k,.03+s*.47-j*.085,.017)
     m.rotation.z=.41*s
     m.scale.setScalar(Math.max(.002,k*1.37))
     m.visible=!cam.calm&&k>.04&&age<2.3
   }
 }
 return group
}
