import * as T from 'three'
import { LAND, STEP, type ActorId, type State } from '../contract'
import type { ritual } from '../ritual'

export type PrayerCue=ReturnType<typeof ritual>
export const altarDish=new T.Vector3(LAND.altar.x,.389,-LAND.altar.z)
const {cos,sin,PI}=Math
const {smoothstep:ramp,lerp:mix}=T.MathUtils
const beat=(time:number,at:number)=>1-ramp(Math.abs(time-at),0,.134)
const delay={child:0,braids:.23,farmer:.41,bun:.59,artisan:.78,driver:.94}

// A single pass. Only replay the joined hands and the look up. Picking up a
// biscuit, hauling, working the fields or attending to danger wins instantly.
export function asking(id:ActorId){
  const rest=new T.Vector3()
  return function apply(s:State,c:PrayerCue,root:T.Group,figure:T.Group,
      dish:T.Mesh,ticks:T.Mesh,left:T.Vector3,right:T.Vector3,bounce:number,breath:number){
    const p=s.people[id],m=p.motion
    const t=c.time
    let lean=0,bob=bounce,look=.38+.037*breath,turn=.08*breath
    let palms=0,open=0,eyes=0,over=0
    if(c.thanks>0 && m==='eat' && s.night.setup===0){
      // One hand at the heart and one in greeting. No food changes hands
      // here. Only the actual arrival at the store starts this response.
      const a=c.thanks
      const nod=sin(PI*ramp(t-s.runtime.meal*STEP,1.31,2.15))
      left.lerp(rest.set(.214,.437,-.048),a)
      right.lerp(rest.set(.153,.69+.114*a,.348+.062*breath),a)
      lean=.102*nod
      bob=-.071+.061*a-.026*nod
      look=mix(-.221+.183*breath,.72-.93*nod,a)
      turn=.06*breath
      eyes=ramp(nod,.51,.95)
      open=a
      return {lean,bob,look,turn,palms,open,eyes,over}
    }
    if(!c.active)return
    const child=id==='child'
    if(child){
      if((m!=='dish'&&m!=='tap') || (c.stopped && !c.seated))return
    }else{
      if(id==='driver'||(m!=='basket'&&m!=='hungry'&&m!=='idle'))return
      if(Math.hypot(p.x-LAND.altar.x,p.z-LAND.altar.z)>3.25)return
      if(s.runtime.town.working[id])return
    }
    if(child && (!c.seated || t<5.01)){
      const arrival=ramp(t,2.20,2.95)
      const raise=ramp(t,3,3.125)-ramp(t,3.82,4)
      const hit=beat(t,3.25)+beat(t,3.72)
      const withdraw=ramp(t,4.65,5.03)
      const handY=root.position.y+figure.position.y
      const angle=root.rotation.y
      // All distances to the dish use H, even for the smaller child.
      // End the interpolation in desk space, never relative to the child.
      const arm=.657+.022*arrival
      if(!c.seated){
        dish.visible=true
        dish.position.set(root.position.x+arm*cos(angle),
          handY+.407+.051*arrival+.76*bounce-.012*hit+.032*sin(PI*c.lower),
          root.position.z-arm*sin(angle)).lerp(altarDish,c.lower)
      }
      const dx=dish.position.x-root.position.x,dz=dish.position.z-root.position.z
      const x=dx*cos(angle)-dz*sin(angle),z=dx*sin(angle)+dz*cos(angle)
      const y=dish.position.y-handY
      const u=1/figure.scale.y
      left.set(x-.366,y+.032,z-.247).multiplyScalar(u)
      right.set(x-.366,y+.032,z+.247).multiplyScalar(u)
      if(raise>0){
        const height=.11+.207*(1-hit)
        right.lerp(rest.set(x-.313,y+height,z+.239).multiplyScalar(u),raise)
        ticks.position.set(x-.313,y+.14,z+.239).multiplyScalar(u)
        ticks.visible=hit>.47
        ticks.scale.setScalar(.74+.83*hit)
      }
      left.lerp(rest.set(.19,.354,-.212),withdraw)
      right.lerp(rest.set(.19,.354,.212),withdraw)
      const lift=.104*sin(PI*withdraw)
      left.y+=lift
      right.y+=lift
      over=arrival*(1-withdraw)
      lean=.015+.023*arrival+.076*c.lower-.098*withdraw
      bob=bounce-.024*c.lower*(1-withdraw)
      look=.312-.30*arrival-.083*hit-.148*c.lower+.46*withdraw
      turn=-.268*raise
      return {lean,bob,look,turn,palms,open,eyes,over}
    }
    if(id==='braids' && m==='basket' && t<4.95){
      // Feel just inside the rim with bent elbows, then show both palms.
      // The basket stays on the ground under world/village's ownership.
      const extend=ramp(c.check,0,.71)
      const dip=ramp(c.check,.60,1)
      const empty=ramp(t,1.62,2.27)-ramp(t,3.86,4.91)
      const no=ramp(t,2.3,3.38)
      const sway=sin(PI*2*no)
      const search=sin(PI*2*ramp(t,1.04,1.61))
      over=extend
      open=empty
      bob=bounce-.070*c.check
      lean=.016+.072*c.check
      look=.24-.542*c.check+.349*empty
      figure.rotation.y=Math.atan2(.20,.67)*extend+.057*search
      turn=.457*sway+.068*search
      for(const [p,sign] of [[left,-1],[right,1]] as const){
        p.set(.109+.452*extend+.011*search*sign,
          .315+.192*extend+.108*sin(PI*extend)-.162*dip+.009*search*sign,.191*sign-.092*extend*sign)
        p.lerp(rest.set(.325,.571+.044*sway*sign,.335*sign),empty)
      }
      return {lean,bob,look,turn,palms,open,eyes,over}
    }
    // Each neighbour notices a little later than the child. Keep their
    // hands apart until after the plate has actually touched the platform.
    const wait=delay[id]
    const stagger=(x:number)=>child?x:ramp(x,wait*.80,1)
    palms=stagger(c.palms)
    const bow=stagger(c.bow)
    const gaze=stagger(c.gaze)
    if(!child && !c.seated && id!=='braids')return
    eyes=ramp(bow,.04,.60)
    const breathe=.009*breath
    bob=bounce-.034*bow+.031*gaze
    lean=.016+.077*bow-.037*gaze
    look=.343+.037*breath-.645*bow+.572*gaze
    turn=.084*breath*(1-palms)
    const forward=.363+.04*bow-.034*gaze
    const high=id==='braids'?.593:child?.496:.508
    for(const [p,sign] of [[left,-1],[right,1]] as const){
      p.set(.157,.337+breathe,.218*sign)
      p.lerp(rest.set(forward,high+bob-.016*bow+.036*gaze,.058*sign),palms)
      p.y+=.064*sin(PI*palms)
    }
    return {lean,bob,look,turn,palms,open,eyes,over}
  }
}
