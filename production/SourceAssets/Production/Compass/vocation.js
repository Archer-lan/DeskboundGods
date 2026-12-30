// Local workshop performances. Never reserve a job, start a timer or make
// inventory here. All four displays yield to the simulation on the same draw.
import * as T from 'three'
import {Clay} from '../../../Game/Prayer/src/world/clay.ts'

const {PI,sin,cos,atan2}=Math, half=PI/2
const {lerp:mix,smoothstep:ease,clamp}=T.MathUtils
const performances=new WeakMap()
const initial={farmer:.45,artisan:.98,bun:1.24,braids:1.68,driver:1.44}
const standX=.50,standZ=-.75
const arc=(x,a,b,c,d)=>ease(x,a,b)-ease(x,c,d)
const v=(...p)=>new T.Vector3(...p)
const ids=['farmer','artisan','bun','braids','driver','child']

export function craftPose(k){
  const {p,id,root,now}=k
  performances.delete(root)
  if(!p.doing||p.job!==id||p.motion!=='idle'||k.motion!=='idle'||k.urgent||k.wet||
     k.lift>0||k.response||k.held.visible||k.lamp.visible||k.wheel.visible||
     k.farm.props.visible||k.feast.props.visible||k.rescue.pole.visible||k.seat||k.sit)return
  // The title opens on work already under way. Later arrivals first
  // release their travelling pose for a few frames before lifting a tool.
  const t=Math.max(0,now-p.since*.05)+(p.since===0?initial[id]||0:0)
  const work={t,hit:0,flick:0,raise:0,pass:0}
  performances.set(root,work)
  // Only this draw's IK inputs use the work pose. p.motion stays idle.
  k.motion='craft'
  k.appeal=null
  k.pointer=null
  const right=k.right,left=k.left
  if(id==='farmer'){
    // Rake, draw in, then pause to examine the furrow.
    const u=t%4.37,stroke=u%1.43
    const pull=arc(stroke,.38,.74,.85,1.30)
    const hit=arc(stroke,.08,.38,.74,1.15)*(1-ease(u,2.86,2.95))
    const bend=arc(u,.06,.4,2.56,3.19)
    work.hit=hit;work.pass=pull
    work.flick=arc(stroke,.41,.53,.66,.98)*bend
    k.lean=.038+.147*bend+.096*hit
    k.bob=-.069*bend-.050*hit
    k.turn=.124*sin(t*2.3);k.look=-.17-.39*bend+.28*arc(u,3.25,3.55,3.78,4.25)
    left.set(.203+.071*hit,.408-.109*bend,-.188)
    right.set(.244+.112*hit-.063*pull,.473+.105*(1-bend)-.122*hit,.131)
  }else if(id==='artisan'){
    // A measured driving stroke and a lighter seating tap. Accelerate
    // toward the peg, let the face rest briefly, then lift the wrist.
    const u=t%3.85,beat=u<1.17?u:u-1.17
    const down=ease(beat,.414,.626)**1.6
    const lift=(ease(beat,.018,.377)-down)*(u<1.17?1:.78)
    const hit=down-ease(beat,.68,.999)
    const recoil=arc(beat,.689,.822,.829,1.097)
    const inspect=arc(u,2.36,2.95,3.32,3.81)
    work.raise=lift+.14*recoil;work.hit=hit
    work.flick=arc(beat,.624,.693,.729,.919)
    k.lean=.032+.114*hit+.069*inspect
    k.bob=-.026*hit+.017*lift-.043*inspect
    k.look=-.135-.209*hit+.086*lift-.223*inspect
    k.turn=-.174+.134*hit+.192*inspect
    // The palm lies behind the striking face, along the axis of the
    // tabletop. Keep the elbow out and the tool in front of the beard.
    right.set(.311+.050*hit+.017*lift,.542+.087*lift+.064*hit+.018*recoil,.111+.011*hit+.006*lift)
    left.set(.338+.051*inspect,.447+.023*lift,-.133)
  }else if(id==='bun'){
    const u=t%4.65,polish=arc(u,.1,.53,3.4,3.95)
    const a=sin(6.3*u),b=cos(6.3*u)
    work.pass=polish;work.flick=arc(u,3.32,3.8,3.91,4.56)
    k.lean=.035+.131*polish;k.bob=-.025+.026*a*polish
    k.look=.102-.119*polish+.106*work.flick
    k.turn=-.13+.162*b*polish
    left.set(.341,.507+.029*a,-.128)
    right.set(.223+.068*polish,.423+(.235+.084*a)*polish,.18+(-.092+.073*b)*polish)
  }else if(id==='braids'){
    const u=t%4.73,reach=arc(u,.07,.83,1.04,1.89)
    const returnToCloth=arc(u,2.98,3.76,4.05,4.65)
    const bend=reach+returnToCloth
    work.pass=arc(u,1.84,2.27,2.32,2.83)
    work.raise=arc(u,.73,1.08,3.76,4.06)
    work.hit=reach;work.flick=returnToCloth
    k.lean=.036+.235*bend
    k.bob=-.124*bend
    k.look=-.124-.554*bend+.181*work.pass
    k.turn=-.269*reach+.267*returnToCloth-.11
    right.set(.239+.127*bend,.423+.145*work.raise-.344*bend,.17-.114*returnToCloth)
    left.set(.182+.123*bend,.368+.136*work.raise-.136*bend,-.132)
  }else if(id==='driver'){
    const u=t%4.29,a=arc(u,.19,.7,3.34,3.92)
    const twist=sin(u*6.7)*a
    work.pass=a;work.hit=twist
    k.lean=.046+.212*a
    k.bob=-.108*a+.024*twist
    k.turn=.15*twist
    k.look=-.19-.344*a
    left.set(.375,.431-.061*a,-.119)
    right.set(.254+.064*a,.493-(p.x<0?.117:.155)*a+.045*twist,.139+.052*twist)
  }else if(id==='child'){
    const u=t%5.27,lift=arc(u,.33,1.16,2.82,3.57)
    const blow=arc(u,.61,.94,1.61,2.06)
    work.raise=lift;work.flick=blow
    k.lean=.036+.108*blow-.057*lift
    k.look=.041+.274*lift-.136*blow
    k.turn=-.39+.118*sin(2.8*t)
    right.set(.258+.096*lift,.467+.181*lift+.029*sin(3*t),.227+.048*sin(t*2.3))
    left.set(.134+.064*blow,.376+.153*blow,-.184)
  }
}

const brown=0x82452e,honey=0xc37b42,light=0xf1bf72,cream=0xffeed1,teal=0x289e9d
const iron=0x568198,red=0xe55235,gold=0xffbd36
function oval(c,color,x,y,z,w,h,d,rz=0,ry=0){
  c.add(new T.SphereGeometry(1,8,4).scale(w,h,d),color,x,y,z,0,ry,rz)
}
function flower(c,x,y,z,color,r=.048){
  for(let i=0;i<5;i++){
    const a=2*PI*i/5
    oval(c,color,x+r*.72*cos(a),y,z+r*.72*sin(a),r*.668,r*.385,r*.668)
  }
  oval(c,gold,x,y+.014,z,.55*r,.52*r,.55*r)
}
function workbench(){
  const c=new Clay()
  // Carpenter's low trestle, striped end grain and pegs.
  const x=-1.23,z=-.94
  for(const s of [-1,1]){
    c.box(brown,x+.21*s,.144,z,.113,.292,.408,.019)
    c.box(honey,x,.308,z+s*.129,.656,.115,.247,.024)
    c.box(light,x+.324*s,.314,z,.014,.059,.439)
    c.cylinder(brown,x+.235*s,.373,z+.172,.028,.029,.025,8)
  }
  c.box(0x99502c,x,.141,z,.443,.053,.066)
  c.box(light,x,.39,z,.536,.057,.211,.012,0,.23)
  c.box(0xffdfa3,x-.014,.418,z+.018,.433,.004,.019,0,0,.23)
  c.cylinder(iron,x,.435,z,.023,.018,.042,8)
  return c
}
function stillLife(){
  const c=new Clay()
  // A shade waits on its hook. The display is independent of road lamps.
  const a=standX,b=standZ
  c.cylinder(0x753821,a,.005,b,.219,.238,.09,10)
  c.cylinder(honey,a,.043,b,.181,.221,.086,10)
  c.cylinder(brown,a,.537,b-.108,.037,.047,1.037,8)
  c.box(honey,a,1.02,b,.105,.093,.421,.017)
  c.cylinder(brown,a,.899,b+.023,.013,.014,.18,7)
  c.cylinder(0xb9311e,a,.771,b+.023,.088,.194,.095,10)
  c.cylinder(0xffc36d,a,.613,b+.023,.139,.133,.242,12)
  for(const s of [-1,1]){
    c.cylinder(0xbf4022,a,.615+s*.099,b+.023,.153,.156,.039,12)
    c.cylinder(gold,a,.613+s*.079,b+.023,.146,.146,.011,12)
  }
  c.cylinder(red,a,.457,b+.023,.034,.049,.092,7)
  // The raised pasture rolls up along z=5. Avoid its fringe and put the
  // woven pad and tassels underneath the hands on the flat part.
  const fx=-6.1,fz=4.684
  c.box(0x2b8185,fx,.018,fz,.772,.116,.471,.026)
  c.box(0x54b6af,fx,.074,fz,.75,.022,.457,.009)
  for(const n of [-1,1]){
    c.box(cream,fx+n*.33,.086,fz,.025,.005,.452)
    c.box(cream,fx,.086,fz+n*.178,.742,.005,.029)
    for(let j=-3;j<=3;j++)c.box(0xffdaa2,fx+n*.402,.042,fz+j*.058,.048,.023,.025)
    for(let j=-1;j<2;j++){
      const py=fz+.094*j
      c.cylinder(0x538143,fx+.124*n,.102,py,.014,.014,.23,6,0,0,half)
      flower(c,fx+.228*n,.138+.011*j,py,n<0?0xff8576:cream,.059)
    }
  }
  return c
}

function hoe(){
  const c=new Clay()
  c.cylinder(honey,0,.098,0,.028,.036,.476,9)
  c.cylinder(brown,0,-.103,0,.036,.036,.051,9)
  c.cylinder(iron,0,.311,0,.045,.037,.084,9)
  c.box(iron,.067,.318,0,.178,.046,.142,.013,0,0,-.18)
  c.box(0xb4d6d1,.146,.302,0,.031,.037,.146)
  return c
}
function spanner(){
  const c=new Clay()
  c.box(iron,0,.035,0,.057,.36,.039,.015)
  c.box(0xed8144,0,-.032,0,.071,.217,.067,.014)
  c.cylinder(iron,0,.20,0,.063,.067,.051,8,half)
  for(const s of [-1,1])c.box(iron,s*.056,.242,0,.044,.096,.052,.012,0,0,s*.21)
  c.cylinder(light,0,-.138,0,.026,.023,.077,7,half)
  return c
}
function rag(){
  const c=new Clay()
  c.box(teal,.034,.034,0,.085,.132,.151,.035,0,.24,-.16)
  c.box(cream,.037,-.032,.068,.101,.143,.032,.014,0,.04,.03)
  c.box(0x73d1c3,.028,-.071,-.023,.091,.148,.109,.032,0,.11,-.04)
  c.box(cream,.029,-.1,-.023,.091,.018,.107,.007,0,.11,-.04)
  return c
}
function posy(){
  const c=new Clay()
  c.cylinder(0x467f38,0,.013,0,.014,.019,.278,8)
  oval(c,0x80ae3d,.027,.064,0,.062,.025,.028,.65)
  oval(c,0x55863b,-.037,.037,0,.058,.021,.031,-.46)
  flower(c,0,.157,0,0xff7268,.074)
  return c
}
function pinwheel(){
  const c=new Clay(),blade=new Clay()
  c.cylinder(0xcd7641,0,.103,0,.015,.023,.426,8)
  c.cylinder(light,0,.252,0,.028,.028,.076,8)
  c.cylinder(honey,0,.288,.033,.027,.025,.081,8,half)
  for(let i=0;i<4;i++){
    const a=i*half
    const p=[[.006,.01,.0],[.056,.18,-.025],[.172,.084,.006],[.087,.083,.048]]
    const xyz=p.map(([x,y,z])=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z])
    for(const [j,k,m] of [[0,2,3],[0,3,1],[1,3,2]]){
      const g=new T.BufferGeometry()
      const points=[...xyz[j],...xyz[k],...xyz[m],...xyz[m],...xyz[k],...xyz[j]]
      g.setAttribute('position',new T.Float32BufferAttribute(points,3))
      g.computeVertexNormals()
      blade.add(g,[[0xf15b37,teal,0xffca41,cream],[0xffac53,0x71e2d4,cream,0xe9865c]][m===3?1:0][i])
    }
  }
  blade.cylinder(gold,0,0,.024,.042,.047,.055,10,half)
  oval(blade,0xffeaa7,0,0,.055,.031,.031,.016)
  return [c,blade]
}

function flecks(color,other){
  const c=new Clay()
  c.box(color,-.079,.072,.049,.042,.092,.036,.008,.16,.52,.49)
  c.box(other,.021,.133,-.038,.035,.095,.031,.008,.12,-.51,-.32)
  c.box(color,.093,.039,.024,.038,.066,.032,.008,.44,.12,-.75)
  return c
}
const pointOnly=()=>{}
export function installTrades(scene,paint,low=false){
  const material=paint()
  const shop=new T.Group()
  shop.name='Village crafts'
  scene.add(shop)
  const place=(name,c,parent=shop,cast=true)=>{
    const mesh=c.mesh(name,material,!low&&cast)
    mesh.raycast=pointOnly
    parent.add(mesh)
    return mesh
  }
  const bench=place('Carpenter trestle',workbench())
  const stations=place('Lampshade and flower cloth',stillLife())
  stations.position.y=.037
  const cover=globalThis.document?.getElementById('cover')
  const agents={}
  for(const id of ids){
    const actor=scene.getObjectByName(id)
    const frame=new T.Group()
    frame.name='Trade · '+id
    frame.visible=false
    shop.add(frame)
    agents[id]={actor,frame}
  }
  const tool=(id,c)=>place(id+' · hand tool',c,agents[id].frame)
  tool('farmer',hoe())
  tool('bun',rag())
  tool('driver',spanner())
  tool('braids',posy())
  const [stick,blades]=pinwheel()
  tool('child',stick)
  const wheel=place('Folded paper',blades,agents.child.frame,false)
  wheel.position.set(0,.288,.081)
  // Reuse the loaded Tripo mallet's immutable buffers. The building action
  // retains its own placement, timing and visibility.
  const hammer=agents.artisan.actor.getObjectByName('Mallet').clone()
  hammer.visible=true
  hammer.scale.setScalar(.81)
  hammer.traverse(o=>{o.raycast=pointOnly;if(low)o.castShadow=false})
  agents.artisan.frame.add(hammer)
  const effects={
    farmer:place('Loose soil',flecks(0xa75329,0xe49946),shop,false),
    artisan:place('Wood curls',flecks(0xffdf90,0xeba14c),shop,false),
    bun:place('Polished edge',flecks(cream,0xffc659),shop,false)
  }
  const palm=v(),up=v(0,1,0)
  return (s,ui)=>{
    const title=cover&&!cover.hidden
    // A single material, no alpha sorting and no double shadow through
    // the title portrait. Raise the trestle while the camera widens.
    const appear=title?0:ease(ui.time,0,.42)
    bench.visible=appear>.005
    bench.scale.y=appear
    for(const id of ids){
      const {frame,actor}=agents[id]
      const p=s.people[id],w=performances.get(actor),effect=effects[id]
      if(effect)effect.visible=false
      frame.visible=false
      if(!w||!p.doing||p.job!==id||p.motion!=='idle'||!actor.visible||ui.lifted===id)continue
      if(id==='artisan'&&!bench.visible)continue
      const hand=agents[id].hand??=actor.getObjectByName('Grip_R')
      if(!hand)continue
      const {t,hit,raise,pass,flick}=w
      const size=ease(t,.056,.279)*(id==='braids'?raise:1)
      if(size<.01)continue
      frame.visible=true
      hand.getWorldPosition(frame.position)
      frame.rotation.set(0,actor.rotation.y,0,'YXZ')
      frame.scale.setScalar(size)
      if(id==='child'){
        frame.rotation.y=.24*cos(1.36*t)
        frame.rotation.z=.41+.109*sin(t*2.1)
        // Continuous rotation even when the wind catches a folded blade.
        wheel.rotation.z=-4.8*t+.95*sin(t*2*PI/5.27)
      }else if(id==='artisan'){
        frame.rotation.z=-1.09+.261*raise-(half-1.09)*hit
      }else if(id==='farmer'){
        frame.rotation.z=-1.39-.068*hit+.12*pass
      }else if(id==='driver'){
        frame.rotation.z=-.32-(p.x<0?1.15:1.47)*pass+.27*hit
        frame.rotation.x=.11*hit
      }else if(id==='bun'){
        frame.rotation.z=-.29+.38*sin(6.3*t)
      }else if(id==='braids'){
        frame.rotation.z=-.25-.59*pass
        frame.rotation.x=.126*sin(t*3.3)
      }
      if(effect&&!low&&flick>.025){
        effect.visible=true
        if(id==='bun')effect.position.set(standX+.066,.737,standZ+.186)
        else if(id==='artisan')effect.position.set(-1.23,.423,-.94)
        else effect.position.copy(frame.position).add(palm.set(.26,0,0).applyAxisAngle(up,actor.rotation.y)).y=.203
        effect.scale.setScalar(flick)
      }
    }
  }
}
