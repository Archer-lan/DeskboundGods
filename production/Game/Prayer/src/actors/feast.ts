import * as T from 'three'
import { STEP, type ActorId, type Point, type State, type UiFrame } from '../contract'
import { EMPTY, PLATES, SEATS, TABLE, TABLE_Y } from '../night'
import { Clay } from '../world/clay'
import { bundle } from '../world/buildings'
import { dishWorld } from '../world/dish'
import { serving } from '../world/menu'
import { clay, SIDES } from './models'
import { touchCloth } from './rescue'

const { sin,cos,PI }=Math
const smooth=T.MathUtils.smoothstep
const clamp=T.MathUtils.clamp
const mix=T.MathUtils.lerp
const wrap=(a:number)=>Math.atan2(sin(a),cos(a))
const pulse=(t:number,center:number,r:number)=>1-smooth(Math.abs(t-center),0,r)

function tools() {
  const hammer=new Clay()
  hammer.cylinder(0x753321,0,.085,0,.037,.047,.419,10)
  hammer.box(0xd48d42,0,.315,0,.364,.182,.192,.045)
  for(const side of SIDES)
    hammer.cylinder(0xffcb7c,.177*side,.315,0,.086,.086,.021,12,0,0,PI/2)

  const timber=bundle(()=>clay)
  timber.rotation.y=PI/2

  const sack=new Clay()
  sack.ball(0xcb9359,0,0,0,.133,.19,.171)
  sack.cylinder(0xe1b87e,0,.171,0,.1,.063,.092,12)
  sack.ring(0x975431,0,.143,0,.079,.014)
  for(let i=-1;i<=1;i++) sack.ball(0xebad34,0,.215,.048*i,.041,.036,.031)

  const tray=new Clay()
  tray.cylinder(0xb2522f,0,0,0,.253,.159,.115,22)
  tray.ring(0xffdfa6,0,.061,0,.249,.022)

  const mug=new Clay()
  mug.ball(0xc66b2f,0,0,0,.104,.103,.103)
  mug.cylinder(0xf5b057,0,.075,0,.097,.087,.066,16)
  mug.ring(0xffe6aa,0,.11,0,.09,.012)
  mug.cylinder(0x794022,0,.11,0,.08,.079,.005,16)
  return {
    hammer:hammer.mesh('Mallet',clay), timber,
    sack:sack.mesh('Trial sack',clay), tray:tray.mesh('Serving bowl',clay),
    cup:mug.mesh('Toast',clay), plot:serving('plot',clay), trip:serving('trip',clay),
  }
}

const templates=tools()
export function feastKit() {
  const props=new T.Group()
  const hammer=templates.hammer.clone(), timber=templates.timber.clone()
  const sack=templates.sack.clone(), tray=templates.tray.clone(), cup=templates.cup.clone()
  const food={plot:templates.plot.clone(),trip:templates.trip.clone()}
  props.add(hammer,timber,sack,tray,cup,food.plot,food.trip)
  props.visible=false
  const target=new T.Vector3()

  function pose(s:State,ui:UiFrame,id:ActorId,root:T.Group,t:number,bounce:number,
    left:T.Vector3,right:T.Vector3,ticks:T.Mesh) {
    const p=s.people[id], night=s.night
    const child=id==='child', scale=child ? .76 : 1
    const job=night.couriers.find(c=>c.id===id)
    const angle=root.rotation.y
    const aim=(to:Point)=>wrap(Math.atan2(to.z+root.position.z,to.x-root.position.x)-angle)
    const distance=(to:Point)=>Math.hypot(to.x-root.position.x,to.z+root.position.z)
    // A single conversion for the hands, the serving and the actual target.
    function local(out:T.Vector3,to:Point,y:number) {
      const dx=to.x-root.position.x,dz=to.z+root.position.z
      return out.set(dx*cos(angle)+dz*sin(angle),y-root.position.y,dx*sin(angle)-dz*cos(angle))
    }
    let bob=bounce, lean=0, turn=0, look=.055, seat=0, pivot=0
    props.visible=true
    for(const item of props.children) item.visible=false

    switch(p.motion) {
      case 'hammer': {
        hammer.visible=true
        const phase=t%1.32
        const hit=smooth(phase,.41,.74)-smooth(phase,.81,1.24)
        const lift=sin(PI*smooth(phase,0,.47))
        lean=.044+.094*hit
        bob=-.076*hit+.024*lift
        look=-.13-.259*hit+.18*lift
        right.set(.186+.128*hit,.536+.19*lift-.218*hit,.242)
        left.set(.399,.265-.095*hit,-.175)
        hammer.position.copy(right)
        hammer.rotation.z=.26*lift-1.75*hit
        break
      }
      case 'timber': {
        const {granary,station}=s.runtime.town.sites
        const journey=(granary.porter===id ? granary : station).journey
        timber.visible=journey>0
        const raise=smooth(journey,80,103)-smooth(journey,210,239)
        const y=.05+.177*raise+.61*bounce
        timber.position.set(.334,y,0)
        left.set(.297,y,-.244)
        right.set(.297,y,.244)
        lean=.032+.055*(1-raise)
        look=.015-.261*(1-raise)
        break
      }
      case 'point':
      case 'carry':
        sack.visible=true
        sack.position.set(-.192,.414+bounce,0)
        lean=.078
        left.set(.07,.431+bounce,-.147)
        right.set(.07,.431+bounce,.147)
        if(p.motion==='point') {
          right.set(.481,.527+.07*sin(4*t),.212)
          look=.32
        }
        break
      case 'invite': {
        // Only the lantern pull owns the moon card.
        const glance=smooth(t,.15,.91)
        const reach=s.on ? smooth(t,.77,1.39)-smooth(t,2.46,2.97) : 0
        const pull=smooth(t,1.48,2.16)
        look=-.189+.852*glance
        pivot=aim(TABLE)*(1-glance)
        right.set(.126+.113*reach,.32+(.69-.291*pull)*reach,.263)
        left.set(.217,.391+.165*reach,-.271)
        break
      }
      case 'inspect':
      case 'load':
      case 'serve':
      case 'set': {
        if(!job?.food) {
          // Arranging a place or reaching into storage has no portion yet.
          const picking=job?.phase==='pick'
          const bend=picking ? sin(PI*clamp(job.work/30,0,1)) : .5-.5*cos(4*t)
          const y=picking ? .521-.156*bend : .55*smooth(night.setup,0,100)+.034
          left.set(.239+.145*bend,y,-.201)
          right.set(.312,y+.082*bend,.237)
          lean=.039+.068*bend
          look=-.174-.128*bend
          break
        }
        const meal=food[job.food.source]
        tray.visible=meal.visible=true
        // Work is measured in completed simulation steps. In particular
        // relighting the desk freezes an unfinished setting gesture.
        const progress=job.phase==='set' ? clamp(job.work/30,0,1) : 0
        const extend=smooth(progress,.04,.53)
        // At step 29 the tray still owns this portion, but it is already
        // resting on the plate. At step 30 the scenery takes it over.
        const slide=smooth(progress,.38,29/30)
        const settle=sin(PI*slide)
        const rest=s.on && job.phase!=='set' ? .13 : 0
        const gift=job.target===6 ? dishWorld(s) : null
        const destination=gift??PLATES[job.target]
        const reach=clamp((distance(destination)-.62)*.37,0,.16)*extend
        tray.position.set(.354+.093*extend+reach,.524+.142*extend-rest,0)
        tray.rotation.z=-.27*settle
        meal.position.copy(tray.position)
        meal.position.y+=.058
        if(job.phase==='set') {
          const y=gift ? gift.y+.043 : TABLE_Y+.055
          meal.position.lerp(local(target,destination,y),slide)
          meal.position.y+=.076*settle
        }
        left.set(tray.position.x-.04,tray.position.y-.041,-.217)
        right.set(tray.position.x-.04,tray.position.y-.041,.217)
        right.x+=.154*settle
        right.y+=.139*settle
        lean=.029+.093*extend+.55*reach
        look=-.266*extend
        break
      }
      case 'offer': {
        // Track both palms along the same rim used by the pickable dish.
        const g=dishWorld(s), d=distance(g)
        const time=night.offer*STEP
        const rub=sin(PI*clamp(time,0,1))
        pivot=aim(g)
        look=-.176+.29*smooth(time,.98,1.9)
        turn=clamp(wrap(aim(EMPTY)-pivot),-.71,.71)*smooth(time,1,2)
        lean=clamp((d-.61)*.474,0,.241)
        const palm=(hand:T.Vector3,z:number)=>{
          const x=d-Math.sqrt(.405*.405-z*z)
          hand.set(clamp(x,.072,.755),g.y+.014-root.position.y,z)
        }
        palm(left,-.157)
        palm(right,.164-.133*rub)
        if(s.hazard.remembered.includes(id))
          touchCloth(id,right,smooth(time,0,.26)-smooth(time,.57,.88),bob,lean)
        break
      }
      case 'pat': {
        const time=(night.offer-40)*STEP
        const hit=pulse(time,.9,.222)+pulse(time,1.6,.222)
        const reach=smooth(time,.056,.689)
        const contact=clamp((distance(EMPTY)-.232)/scale,.194,.622)
        pivot=aim(EMPTY)
        lean=.105*reach+.079*hit
        bob=-.062*hit
        look=-.29+.69*smooth(time,.99,1.48)
        right.set(mix(.166,contact,reach),mix(.621,.223/scale+.072,hit),.105)
        left.set(.243,.451,-.276)
        ticks.visible=hit>.51
        ticks.position.copy(right)
        ticks.position.y+=.056
        ticks.scale.setScalar(.57+hit)
        break
      }
      case 'eat':
      case 'sit':
      case 'toast': {
        const atSeat=distance(SEATS[id])<.29
        const back=night.review-(night.reviewLength-80)
        // Only the remembered villager repeats their gesture as the camera
        // comes back. A skipped review ends the gesture immediately.
        const memory=night.review>=0 && atSeat && back>=0 && back<60 && s.hazard.remembered.includes(id)
        const toast=p.motion==='toast' || memory
        seat=atSeat ? smooth(night.setup,74,111)*(p.motion==='sit' ? smooth(t,0,.44) : 1) : 0
        const rise=seat*((child ? .32 : .22)-.164*scale)
        const rest=(TABLE_Y+.064-rise)/scale
        const bring=night.served>=0 ? pulse((ui.time+SEATS[id].x)%4,1.66,.749) : 0
        left.set(.237,rest,-.177)
        right.set(.263,rest+.129*bring,.156-.124*bring)
        bob=.006*sin(2*t)
        look=-.058-.159*bring
        turn=.196*sin(1.42*t+SEATS[id].x)
        if(child && night.served<0) {
          const last=night.couriers.find(c=>c.target===6)
          if(last) turn=clamp(aim(s.people[last.id]),-.942,.942)
        }
        if(child && atSeat && night.served>=0 && !toast) {
          // Keep the child's eyes on the dish until the last half-second
          // of the seat shot, and leave the eye contact intact on arrival.
          const eye=ui.eye
          const elapsed=night.review
          const ending=elapsed>=0 && night.reviewLength>0
            ? smooth(elapsed,night.reviewLength-11,night.reviewLength-1)
            : Number(night.taken>=0 && !!eye && distance(eye)<2.7)
          const start=aim(dishWorld(s))
          const to=eye ? aim(eye) : aim(EMPTY)
          const facing=wrap(start+wrap(to-start)*ending)
          pivot=facing*.48
          turn=facing-pivot
          look=mix(-.153,.188,ending)
        }
        if(toast) {
          const time=memory ? back*STEP : t
          const reach=memory ? .77 : 0
          const raise=smooth(time-reach,.17,.87)-smooth(time,2.19,2.91)
          right.set(.297,rest+.313*raise,.214+.129*raise)
          if(memory) touchCloth(id,right,smooth(time,0,.24)-smooth(time,.46,reach),bob)
          cup.visible=time>=reach
          cup.position.copy(right)
          cup.position.y+=.094
          cup.rotation.z=.099*raise
          look=.14+.193*raise
          turn=-.151
        }
        break
      }
    }
    return {bob,lean,turn,look,seat,pivot}
  }
  return {props,pose}
}
