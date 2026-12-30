import * as T from 'three'
import type { State, UiFrame } from '../contract'
import { makeDish,makeLamp,makeWheel } from '../actors/models'
import { at, Clay, TAU, type Paint } from './clay'

function waterSeal() {
  const c=new Clay()
  // It is the same mark on the farmer's soil, the empty bowl and the sack.
  const shape=new T.Shape()
  shape.moveTo(0,.201)
  shape.bezierCurveTo(-.023,.126,-.159,.016,-.159,-.065)
  shape.bezierCurveTo(-.159,-.257,.159,-.257,.159,-.065)
  shape.bezierCurveTo(.159,.016,.023,.126,0,.201)
  c.add(new T.ExtrudeGeometry(shape,{depth:.038,bevelSize:.009,bevelThickness:.009,bevelSegments:1}),0x2586a3)
  c.ball(0xc0f7ef,-.057,-.051,.046,.031,.049,.012)
  return c
}

function emptyBowl() {
  const b=new Clay()
  const profile=[[0,-.13],[.139,-.13],[.223,-.076],[.283,.017],[.307,.127]]
  const inside=[[.307,.127],[.264,.127],[.201,.011],[.127,-.081],[0,-.081]]
  b.add(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24),0xb95534)
  b.add(new T.LatheGeometry(inside.map(([r,y])=>new T.Vector2(r,y)),24),0xffedc5)
  b.ring(0xffdb94,0,.12,0,.294,.021)
  return b
}

function soil() {
  const c=new Clay()
  c.ball(0x8e4925,0,.092,0,.346,.125,.281)
  for(const side of [-1,1]){
    c.ball(0xbb6a39,side*.151,.184,-.019,.154,.127,.163)
    c.ball(0xce8546,side*.192,.112,.163,.123,.099,.114)
  }
  c.ball(0xac592a,.015,.139,.17,.093,.136,.125)
  // One drooping leaf, pointing down at the gap in the soil.
  c.box(0x737026,.061,.367,0,.042,.271,.056,.019,0,0,-.42)
  c.box(0x929732,.191,.438,0,.204,.079,.123,.039,0,0,-.589)
  c.box(0x839a36,-.059,.346,0,.256,.075,.106,.035,0,0,.16)
  return c
}

function soakedBag() {
  const c=new Clay()
  c.ball(0xe2a054,0,.219,0,.287,.254,.217)
  c.cylinder(0xc38447,0,.508,0,.156,.069,.167,12)
  for(let i=-1;i<=1;i++)c.ball(0xffc058,i*.091,.557,.032,.062,.044,.104)
  c.ring(0xa63a1e,0,.451,0,.119,.038)
  c.box(0xa13921,.15,.386,.049,.176,.058,.078,.028,0,0,-.72)
  for(let i=-1;i<=1;i++)c.ball(0x995029,i*.143,.088,.024,.125,.095,.152)
  // A real tide mark across the bottom seam, not a second water glyph.
  c.ring(0x4fa3a9,0,.101,0,.217,.019)
  return c
}

function doorFrame() {
  const c=new Clay()
  for(const side of [-1,1]){
    c.box(0x96462a,.325*side,.34,0,.126,.67,.146,.038)
    c.box(0xffc871,.325*side,.616,0,.137,.086,.157,.035)
  }
  c.box(0xc6854a,0,.659,0,.847,.132,.147,.036)
  c.box(0xd16931,.038,.227,.142,.968,.127,.158,.042,0,0,.25)
  for(const x of [-.282,.363])c.box(0x873922,x,.226+.25*(x-.038),.14,.068,.146,.169,.025,0,0,.25)
  return c
}

/** Only the central offering is a replay target. The miniature props belong
 * to the same altar mesh for picking. The child handles the opening dish.
 * The seed offering is only present after that first ritual is over. */
export function offerings(altar:T.Object3D,paint:Paint) {
  const tray=new T.Group()
  tray.name='shrine · offerings'
  altar.add(tray)
  const mat=paint()
  const seedDish=makeDish(mat)
  seedDish.position.y=.155
  seedDish.rotation.x=.262
  const seed=new Clay()
  seed.ball(0xf6a023,0,.174,0,.161,.14,.203)
  seed.ball(0xffdb66,-.024,.239,.068,.123,.079,.087)
  for(const side of [-1,1])
    seed.box(side===-1?0x87ae3b:0x68912b,.11*side,.35,-.034,.299,.106,.129,.053,0,0,.553*side)
  seedDish.add(seed.mesh('offering · seed',mat))
  const dry=soil().mesh('offering · dry soil',mat)
  const bowl=emptyBowl().mesh('offering · empty bowl',mat)
  bowl.rotation.x=.89
  bowl.position.y=.207
  const sack=soakedBag().mesh('offering · soaked sack',mat)
  const door=doorFrame().mesh('offering · blocked doorway',mat)
  const seal=waterSeal().mesh('offering · drop',mat,false)
  seal.rotation.x=-.418
  const wheel=makeWheel()
  wheel.name='offering · wheel'
  wheel.material=mat
  wheel.position.y=.313
  wheel.scale.setScalar(1.83)
  const lantern=makeLamp()
  lantern.light(false,0)
  const lamp=lantern.lamp
  lamp.material=mat
  lamp.name='offering · dark lamp'
  lamp.scale.setScalar(1.57)
  tray.add(seedDish,dry,bowl,sack,door,seal,wheel,lamp)

  return (s:State,ui:UiFrame)=>{
    const h=s.hazard
    const active=s.prayer
    tray.visible=active>1&&!(h.start>=0&&h.end<0)&&s.night.setup<300
    if(!tray.visible)return false
    // If the narrative state is updated on the next simulation tick, don't
    // let the completed half reappear for a frame on a replay or resume.
    const joined=active===8
    dry.visible=active===3||joined&&!h.fieldResolved
    bowl.visible=active===4
    sack.visible=joined&&!h.roadResolved||active===5&&(s.runtime.closed||h.joint&&!h.roadResolved)
    seedDish.visible=active===2
    wheel.visible=active===5&&!sack.visible
    lamp.visible=active===6
    door.visible=active===7
    seal.visible=dry.visible||bowl.visible||sack.visible
    const both=dry.visible&&sack.visible
    dry.scale.setScalar(both?.77:1.04)
    dry.position.x=both?-.247:0
    sack.scale.setScalar(both?.848:1)
    sack.position.x=both?.235:0
    seal.scale.setScalar(both||bowl.visible?1:sack.visible?.695:.86)
    seal.position.set(0,both?.629:bowl.visible?.61:sack.visible?.275:.559,both?.063:sack.visible?.25:.186)
    const t=s.tick-Math.max(s.replay,s.runtime.lastPrayer)
    const lift=t>=0&&t<=16?Math.sin(Math.PI*t/16):0
    tray.position.y=.164+lift*.124
    tray.rotation.x=-.063*lift
    tray.rotation.y=.14*lift
    wheel.rotation.z=-lift*.67
    mat.emissive.setHex(ui.hover==='altar'?0x703814:0)
    return dry.visible||bowl.visible||sack.visible||seedDish.visible||wheel.visible||lamp.visible||door.visible
  }
}

// The two halves of the shared memory fit on a single tablet, left of
// the replay surface. The feast's older palm relief remains independent.
export function jointTablet(scene:T.Scene,paint:Paint) {
  const wall=new T.Group(),mat=paint()
  wall.name='shrine · one rain, two wishes'
  // The foreground baskets must remain readable after the joint prayer.
  // Keep this tablet behind them and above the smaller feast relief.
  at(wall,{x:-1.94,z:-1.536},.94,.013)
  scene.add(wall)
  const plinth=new Clay()
  for(const side of [-1,1]){
    plinth.box(0x8f4625,side*.421,-.654,-.074,.14,.572,.17,.047,-.098)
    plinth.box(0x643f37,side*.421,-.876,-.119,.2,.128,.2,.034,.126)
  }
  plinth.box(0xb46b3d,0,-.386,0,1.136,.171,.243,.067)
  plinth.box(0xa14e2a,0,0,0,1.236,.894,.12,.06)
  plinth.box(0xe9b576,0,.013,.073,1.129,.792,.076,.038)
  // The dry track and wheel are present on every completed food journey.
  for(const side of [-1,1]){
    plinth.box(0x834a2d,.219,-.211+.047*side,.12,.586,.026,.022,.009)
    for(let i=0;i<3;i++)plinth.box(0x602b1f,.015+.151*i,-.211+.047*side,.137,.082,.022,.015)
  }
  plinth.ring(0x7a3520,.191,-.047,.15,.126,.027,0)
  for(let j=0;j<3;j++)plinth.box(0x7a3520,.191,-.047,.15,.226,.022,.028,.011,0,0,j*TAU/6)
  plinth.ball(0xf6bb4f,.191,-.047,.179,.047,.047,.028)
  const origin=plinth.mesh('joint memory · wheel tracks',mat)
  const drop=waterSeal().mesh('joint memory · water',mat,false)
  drop.scale.setScalar(.86)
  drop.position.set(-.199,.095,.116)
  wall.add(origin,drop)

  const cup=new Clay()
  cup.ring(0xb45c2c,-.151,-.196,.125,.068,.025,0)
  cup.box(0xf6e5bb,-.284,-.193,.133,.197,.225,.04,.02)
  for(const y of [-.129,-.237])cup.box(0xb83d22,-.284,y,.157,.197,.043,.018)
  const cap=new Clay()
  cap.box(0x32798b,-.259,-.205,.149,.334,.123,.066,.03)
  cap.box(0x8ce8e5,-.259,-.146,.167,.312,.047,.04,.019)
  for(let i=-2;i<=2;i++)cap.box(0x194d66,-.259+i*.053,-.205,.184,.023,.076,.018)
  const sun=new Clay()
  sun.ball(0xf9932d,-.296,-.204,.155,.087,.087,.041)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    sun.box(0xd5761b,-.296+.127*Math.sin(a),-.204+.127*Math.cos(a),.142,.026,.055,.031,.012,0,0,-a)
  }
  const paper=new Clay()
  paper.box(0xfff8dc,.338,.204,.143,.297,.223,.041,.02,0,0,-.18)
  const corner=new T.Shape([new T.Vector2(0,0),new T.Vector2(.133,.014),new T.Vector2(.017,.109)])
  paper.add(new T.ExtrudeGeometry(corner,{depth:.022,bevelEnabled:false}),0x44a3b9,.18,.123,.167)
  const bridge=new Clay()
  for(const side of [-1,1])bridge.box(0x8d4c27,.241+.173*side,.149,.142,.081,.168,.046,.022)
  bridge.box(0xffcd31,.241,.242,.15,.461,.084,.062,.024)
  bridge.box(0xe96e5d,.445,.242,.166,.074,.081,.073,.027)
  const lamp=new Clay()
  lamp.cylinder(0x38627b,.293,.272,.153,.086,.142,.103,10)
  lamp.ball(0xffe276,.293,.213,.16,.088,.073,.041)
  for(let j=-1;j<=1;j++)lamp.box(0xc76916,.294+j*.107,.101,.142,.025,.085,.025,.012,0,0,.57*j)
  const works={
    cup:cup.mesh('joint memory · striped cup',mat),
    cap:cap.mesh('joint memory · bottle cap',mat),
    sun:sun.mesh('joint memory · sunlight',mat),
    paper:paper.mesh('joint memory · folded paper',mat),
    bank:bridge.mesh('joint memory · high bank',mat),
    light:lamp.mesh('joint memory · desk lamp',mat)
  }
  wall.add(...Object.values(works))
  wall.rotation.x=-.126

  return (s:State)=>{
    wall.visible=s.hazard.mural
    if(!wall.visible)return
    const e=s.runtime.emergency
    for(const [what,item] of Object.entries(works))
      item.visible=what===e.fieldMethod||what===e.method
    // A short glint marks the actual final stroke. Replaying a prayer or
    // restoring a save does not restart it.
    let stroke=0
    for(let i=s.log.length-1;i>=0&&s.tick-s.log[i].step<32;i--){
      if(s.log[i].kind==='jointMural'){
        stroke=Math.sin(Math.PI*(s.tick-s.log[i].step)/32)
        break
      }
    }
    mat.emissive.setHex(s.on?0x140700:0x331707)
    mat.emissiveIntensity=1+stroke*8
  }
}
