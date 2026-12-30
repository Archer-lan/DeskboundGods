import * as T from 'three'
import { STEP, type ActorId, type State } from '../contract'
import { U } from '../hydro'
import { Clay } from '../world/clay'
import { clay } from './models'

const { sin, cos, PI } = Math
const smooth = T.MathUtils.smoothstep
const mix = T.MathUtils.lerp
const blue = 0x25b7ce

function ceramic() {
  const b=new Clay()
  const outer=[[0,-.112],[.107,-.112],[.171,-.071],[.219,.018],[.24,.105]]
  const inner=[[.24,.105],[.207,.105],[.179,.014],[.14,-.053],[.101,-.07],[0,-.07]]
  b.add(new T.LatheGeometry(outer.map(([r,y])=>new T.Vector2(r,y)),24),0xb95534)
  b.add(new T.LatheGeometry(inner.map(([r,y])=>new T.Vector2(r,y)),24),0xfff1d4)
  b.ring(0xffdfa9,0,.098,0,.227,.018)
  // The dry-soil and obstructed-path gestures show the same drop on the cup.
  b.ball(0x3a8ba2,-.009,-.113,0,.055,.006,.046)
  b.cylinder(0x3a8ba2,.039,-.113,0,0,.046,.083,10,0,0,-PI/2)
  return b.mesh('Water bowl',clay)
}

function sickleModel() {
  const tool=new Clay()
  tool.cylinder(0x884021,0,.088,0,.042,.046,.347,10)
  tool.cylinder(0xf4b648,0,.212,0,.05,.05,.065,10)
  tool.add(new T.TorusGeometry(.214,.041,7,17,PI*1.21),0xcecebd,.128,.384,0,0,0,.24)
  return tool.mesh('Sickle',clay)
}

function sheafModel() {
  const straw=new Clay()
  for(let i=-1;i<=1;i++) {
    straw.cylinder(0xdf8c1a,.042*i,.094,0,.024,.02,.598,8,0,0,-i*.161)
    for(let j=0;j<3;j++) {
      const x=(.07+.019*j)*i
      straw.ball(j%2 ? 0xffb321 : 0xffcf40,x,.284+.054*j,0,.064,.057,.065)
    }
  }
  straw.cylinder(0xac4d2e,0,.018,0,.102,.098,.083,12)
  return straw.mesh('Cut wheat',clay)
}

// Every holder reuses the same local meshes. Only the current pose is visible.
const bowlShape=ceramic(), sickleShape=sickleModel(), sheafShape=sheafModel()
const looseSeed=new Clay()
looseSeed.ball(0xffc14d,0,0,0,.068,.043,.047)
looseSeed.ball(0xd37f23,.037,.026,0,.043,.016,.019)
const seedShape=looseSeed.mesh('Seed',clay)
const soil=new Clay()
soil.ball(0x9b5027,0,0,0,.095,.069,.081)
soil.ball(0xb77842,-.043,.043,.022,.055)
const clodShape=soil.mesh('Dry soil',clay)
const liquid=new Clay()
liquid.cylinder(blue,0,0,0,1,1,.006,24)
liquid.ring(0x99f8fc,0,.003,0,.95,.034)
const surfaceShape=liquid.mesh('Bowl water',clay,false)
const wet=new T.MeshStandardMaterial({color:blue,roughness:.4,emissive:0x095265})
const jet=new T.TubeGeometry(new T.QuadraticBezierCurve3(
  new T.Vector3(),new T.Vector3(.176,-.16,0),new T.Vector3(.247,-1,0),
),9,.038,7,false)
const ripple=new T.TorusGeometry(.23,.013,5,24)
const bright=new T.MeshBasicMaterial({color:0xb5faff})

export function farmKit() {
  const props=new T.Group()
  const bowl=bowlShape.clone(), surface=surfaceShape.clone()
  const sickle=sickleShape.clone(), sheaf=sheafShape.clone(), clod=clodShape.clone()
  const stream=new T.Mesh(jet,wet)
  const ring=new T.Mesh(ripple,bright)
  stream.name='Pouring'
  ring.name='Ripple'
  ring.rotation.x=PI/2
  ring.raycast=stream.raycast=()=>{}
  const seeds=[seedShape.clone(),seedShape.clone(),seedShape.clone()]
  bowl.add(surface)
  props.add(bowl,sickle,sheaf,clod,stream,ring,...seeds)
  props.visible=false

  // The side grips follow the ceramic, including the turn of the wrist.
  function grip(hand:T.Vector3,side:number) {
    hand.set(-.036,-.019,.207*side).applyQuaternion(bowl.quaternion).add(bowl.position)
  }

  function pose(s:State,id:ActorId,t:number,bounce:number,step:number,
    left:T.Vector3,right:T.Vector3,tip:T.Vector3) {
    const motion=s.people[id].motion
    props.visible=true
    for(const item of props.children) item.visible=false
    let bob=bounce, lean=0, look=.047, turn=0, probe=0, pivot=0
    let pointer:T.Vector3|null=null
    const wave=sin(4*t)
    const {carrier,wait,field}=s.runtime.farm
    const water=carrier===id ? s.water.bowl/U : 0
    // Turn the cup towards the village briefly, then face the actual
    // destination again before pointing to the soil or the broken route.
    const delta=-PI/2-s.people[id].angle
    const faceVillage=Math.atan2(sin(delta),cos(delta))
    const wetBowl=water>0
    surface.visible=wetBowl
    const level=mix(-.055,.084,water)
    const radius=mix(.133,.197,water)
    surface.position.set(0,level,0)
    surface.scale.set(radius,1,radius)
    bowl.rotation.set(0,0,0,'YXZ')
    if((motion==='blocked' || motion==='dry') && (s.prayer===3 || s.prayer===4 || s.prayer===8)
      && s.replay>=s.people[id].since) t=(s.tick-s.replay)*STEP
    switch(motion) {
      case 'bowl':
        bowl.visible=true
        bowl.position.set(.108+.098*step,.308+bounce,.422)
        bowl.rotation.z=.24-.14*step
        grip(right,-1)
        break
      case 'scoop': {
        bowl.visible=true
        const reach=smooth(t,0,.71)
        const kneel=smooth(t,.4,1.34)-smooth(t,1.53,2)
        const dip=smooth(t,.76,1.38)-smooth(t,1.64,2)
        const level=.095+.33*s.water.capLeft/(2.5*U)
        // Dip the lip below the actual cap waterline. A ripple is visual
        // only. The bowl stays empty up to the simulation's transfer tick.
        const tilt=1.31*dip
        const rimY=.105*cos(tilt)-.23*sin(tilt)
        const y=mix(.32,.64,reach)
        bowl.position.set(.132+.345*reach+.128*dip,mix(y,level-.046-rimY,dip),
          .422-.243*reach)
        bowl.rotation.z=-tilt
        bob=-.126*kneel
        lean=.098*reach+.105*kneel
        look=-.16-.24*dip
        grip(left,-1)
        grip(right,1)
        if(bowl.position.y+rimY<level && s.water.held!=='cap') {
          ring.visible=true
          ring.position.set(bowl.position.x+.122,level+.008,bowl.position.z)
          ring.scale.setScalar(.71+.65*((t*2)%1))
        }
        break
      }
      case 'walk':
      case 'water':
      case 'pour': {
        // If the player has watered the bed during the trip, the extra
        // water stays in the bowl until a later delivery.
        const needed=field>=0 ? Math.max(0,2*U-s.water.plots[field].water) : 0
        const amount=Math.min(water,needed/U)
        // A loaded bowl stays level while the shoulders move independently.
        bowl.visible=true
        bowl.position.set(.388,.514,.15)
        grip(left,-1)
        grip(right,1)
        lean=.024
        look=.098-.097*sin(t*2)
        if(motion!=='pour' || amount===0) break
        const lower=smooth(t,.03,.52)
        const tilt=smooth(t,.46,1.87)
        const reach=smooth(t,.27,.97)
        bob=-.101*lower
        lean=.122*reach
        look=-.12-.223*lower
        bowl.position.set(.388-.028*reach,.514-.099*lower+.202*reach,.15+.138*reach)
        bowl.rotation.y=-1.23*reach
        bowl.rotation.z=-1.66*tilt
        turn=-.381*reach
        grip(left,-1)
        grip(right,1)
        // Start at the lower rim and finish at soil height. No timer
        // changes bowl ownership or soil moisture on the rendering side.
        if(wetBowl && tilt>.17) {
          stream.visible=ring.visible=true
          stream.position.set(.23,.104,0).applyQuaternion(bowl.quaternion).add(bowl.position)
          stream.rotation.y=bowl.rotation.y
          const width=(.59+.41*amount)*smooth(tilt,.17,.32)*(1-.65*smooth(t,1.83,2))
          stream.scale.set(width,Math.max(.02,stream.position.y-.22),width)
          ring.position.copy(stream.position)
          ring.position.x+=.247*width*cos(bowl.rotation.y)
          ring.position.z-=.247*width*sin(bowl.rotation.y)
          ring.position.y=.232
          ring.scale.setScalar(.303+.32*((t*4)%1))
          surface.scale.multiplyScalar(1-.94*tilt*amount/water)
        }
        break
      }
      case 'dry': {
        const cycle=t%5.4
        const kneel=smooth(cycle,0,.45)-smooth(cycle,.75,1.18)
        const plead=smooth(cycle,1.25,2.25)-smooth(cycle,4.7,5.35)
        const tipOut=smooth(cycle,2.94,3.55)-smooth(cycle,4,4.56)
        bob=-.132*kneel
        lean=.112*kneel
        look=-.23+.81*plead
        pivot=.78*faceVillage*plead
        if(cycle<1.25) {
          right.set(.315,.476-.321*kneel,.154)
          left.set(.264,.403-.222*kneel,-.094)
          clod.visible=true
          clod.position.copy(right)
          clod.position.y+=.073
          clod.scale.setScalar(1-.89*smooth(cycle,1.04,1.25))
        } else if(id===carrier || (!s.water.bowl && s.tick!==s.runtime.farm.lastPour &&
          !['bowl','scoop','water','pour','dry','blocked'].includes(s.people[carrier].motion))) {
          bowl.visible=true
          bowl.position.set(.408,.324+.271*plead,0)
          bowl.rotation.z=-.204-PI*tipOut
          grip(left,-1)
          grip(right,1)
        } else {
          // The other villager has the real bowl. Hold out empty palms.
          left.set(.274,.364+.264*plead,-.225)
          right.set(.274,.364+.264*plead,.225)
        }
        break
      }
      case 'blocked': {
        const cycle=t%4.2
        probe=sin(PI*smooth(cycle,.14,1.57))
        const point=smooth(cycle,.28,.69)-smooth(cycle,1.52,2.02)
        const show=smooth(cycle,1.8,2.43)-smooth(cycle,3.71,4.2)
        const dark=wait==='缺光'
        bowl.visible=true
        pivot=.78*faceVillage*show
        bowl.position.set(.328,.395+.174*show,-.236+.193*show)
        if(!wetBowl && !dark) bowl.rotation.z=-PI*show
        grip(left,-1)
        grip(right,1)
        right.lerp(tip.set(.458,.611,.211),point)
        if(point>.45) {
          tip.set(.608,.663,.203)
          pointer=right
        }
        if(dark && show>.2) {
          right.set(.253,.885,.132)
          tip.set(.267,.885,-.096)
          pointer=right
        }
        lean=.068*probe
        look=-.235*probe+.45*show
        turn=.22*show
        break
      }
      case 'sow': {
        // Five seconds each of loosening, dropping seed and covering.
        if(wetBowl) {
          bowl.visible=true
          bowl.position.set(.013,.114,-.456)
        }
        const scatter=t>=5 && t<10
        const sweep=t>=10
        const beat=t%1
        bob=-.104+.021*wave
        lean=.122
        look=-.42
        turn=.22*sin(1.26*t)
        right.set(.382+.121*wave,.312+.038*cos(4*t),.139+.075*wave)
        left.set(.382-.121*wave,.312-.038*cos(4*t),-.139+.075*wave)
        if(scatter) {
          const reach=sin(beat*PI)
          left.set(.203,.395,-.175)
          right.set(.204+.236*reach,.403+.138*reach,.172*wave)
          const seed=seeds[0]
          seed.visible=beat<.84
          const fall=smooth(beat,.38,.84)
          seed.position.copy(right)
          seed.position.x+=fall*.147
          seed.position.y=mix(right.y+.06,.246,fall)
        } else if(sweep) {
          left.z=-.258+.158*wave
          right.z=-left.z
        } else {
          clod.visible=true
          clod.scale.setScalar(.785)
          clod.position.set(right.x+.046,.248,right.z)
        }
        break
      }
      case 'reap': {
        const gather=smooth(t,.11,1.46)
        const cut=smooth(t,1.22,2.07)
        const lift=smooth(t,2.18,2.97)
        const lay=smooth(t,3,3.89)
        lean=.137*gather-.104*lift
        bob=-.086*(gather-lift)
        look=-.31+.26*lift
        turn=.291*lay
        left.set(.188+.264*gather-.208*lift,.406+.202*lift-.264*lay,-.112-.178*lay)
        right.set(.192+.237*gather-.216*lift,.535-.232*gather+.166*lift,.306-.186*cut+.16*lift)
        sickle.visible=true
        sickle.position.copy(right)
        sickle.rotation.set(.41+1.15*(gather-lift),.28-.76*cut,-.193-.59*(gather-lift),'YXZ')
        sheaf.visible=cut>.84
        sheaf.position.copy(left)
        sheaf.rotation.set(-.08-.95*lay,.18,-.17)
        break
      }
      case 'thresh': {
        const beat=.5-.5*cos(t*PI*2)
        const finish=smooth(t,6.09,7)
        bob=-.052*beat
        lean=.067*beat
        look=-.294+.445*finish
        sheaf.visible=true
        sheaf.position.set(.277+.108*beat,.578-.194*beat,.03)
        sheaf.rotation.set(-.086,.064,-.32-1.36*beat)
        left.copy(sheaf.position)
        right.copy(sheaf.position)
        left.z-=.099
        right.z+=.099
        seeds.forEach((grain,i)=>{
          const fall=((t+.093*i)%1)
          grain.visible=fall>.408 && fall<.84 && t<6.6
          grain.position.set(.654,.244+.227*sin((fall-.408)*PI/.432),.12*(i-1))
        })
        break
      }
      case 'thanks': {
        if(wetBowl || id===carrier && s.tick===s.runtime.farm.lastPour) {
          bowl.visible=true
          bowl.position.set(.388,.514,.15)
          if(!wetBowl) bowl.rotation.z=-1.66
          grip(left,-1)
          grip(right,1)
          look=.31
          break
        }
        const nod=sin(PI*smooth(t,0,.81))
        const hello=smooth(t,.06,.42)-smooth(t,1.26,1.88)
        lean=.098*nod
        look=.395-.592*nod
        right.set(.154,.313+.627*hello,.243+hello*(.127+.099*sin(t*13)))
        left.set(.152,.432,-.075)
        break
      }
    }
    return {bob,lean,look,turn,probe,pointer,pivot}
  }
  return {props,pose}
}
