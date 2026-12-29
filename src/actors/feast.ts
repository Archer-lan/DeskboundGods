import * as T from 'three'
import { STEP, type ActorId, type Point, type State, type UiFrame } from '../contract'
import { EMPTY, PLATES, SEATS, TABLE, TABLE_Y } from '../night'
import { Clay } from '../world/clay'
import { bundle } from '../world/buildings'
import { dishWorld } from '../world/dish'
import { serving } from '../world/menu'
import { clay, SIDES } from './models'
import { touchCloth } from './rescue'

const { sin, cos, PI } = Math
const smooth = T.MathUtils.smoothstep
const clamp = T.MathUtils.clamp
const mix = T.MathUtils.lerp
const wrap = (a: number) => Math.atan2(sin(a), cos(a))
const pulse = (t: number, center: number, r: number) => 1 - smooth(Math.abs(t - center), 0, r)

function tools() {
  const hammer = new Clay()
  hammer.cylinder(0x753321, 0, 0.085, 0, 0.037, 0.047, 0.419, 10)
  hammer.box(0xd48d42, 0, 0.315, 0, 0.364, 0.182, 0.192, 0.045)
  for (const side of SIDES)
    hammer.cylinder(0xffcb7c, 0.177 * side, 0.315, 0, 0.086, 0.086, 0.021, 12, 0, 0, PI / 2)

  const timber = bundle(() => clay)
  timber.rotation.y = PI / 2

  const sack = new Clay()
  sack.ball(0xcb9359, 0, 0, 0, 0.133, 0.19, 0.171)
  sack.cylinder(0xe1b87e, 0, 0.171, 0, 0.1, 0.063, 0.092, 12)
  sack.ring(0x975431, 0, 0.143, 0, 0.079, 0.014)
  for (let i = -1; i <= 1; i++) sack.ball(0xebad34, 0, 0.215, 0.048 * i, 0.041, 0.036, 0.031)

  const tray = new Clay()
  tray.cylinder(0xb2522f, 0, 0, 0, 0.253, 0.159, 0.115, 22)
  tray.ring(0xffdfa6, 0, 0.061, 0, 0.249, 0.022)

  const mug = new Clay()
  mug.ball(0xc66b2f, 0, 0, 0, 0.104, 0.103, 0.103)
  mug.cylinder(0xf5b057, 0, 0.075, 0, 0.097, 0.087, 0.066, 16)
  mug.ring(0xffe6aa, 0, 0.11, 0, 0.09, 0.012)
  mug.cylinder(0x794022, 0, 0.11, 0, 0.08, 0.079, 0.005, 16)
  return {
    hammer: hammer.mesh('Mallet', clay),
    timber,
    sack: sack.mesh('Trial sack', clay),
    tray: tray.mesh('Serving bowl', clay),
    cup: mug.mesh('Toast', clay),
    plot: serving('plot', clay),
    trip: serving('trip', clay),
  }
}

const templates = tools()
export function feastKit() {
  const props = new T.Group()
  const hammer = templates.hammer.clone(),
    timber = templates.timber.clone()
  const sack = templates.sack.clone(),
    tray = templates.tray.clone(),
    cup = templates.cup.clone()
  const food = { plot: templates.plot.clone(), trip: templates.trip.clone() }
  props.add(hammer, timber, sack, tray, cup, food.plot, food.trip)
  props.visible = false
  const target = new T.Vector3()

  function pose(
    s: State,
    ui: UiFrame,
    id: ActorId,
    root: T.Group,
    t: number,
    bounce: number,
    left: T.Vector3,
    right: T.Vector3,
    ticks: T.Mesh,
  ) {
    const p = s.people[id],
      night = s.night
    const child = id === 'child',
      scale = child ? 0.76 : 1
    const job = night.couriers.find((c) => c.id === id)
    const angle = root.rotation.y
    const aim = (to: Point) => wrap(Math.atan2(to.z + root.position.z, to.x - root.position.x) - angle)
    const distance = (to: Point) => Math.hypot(to.x - root.position.x, to.z + root.position.z)
    // A single conversion for the hands, the serving and the actual target.
    function local(out: T.Vector3, to: Point, y: number) {
      const dx = to.x - root.position.x,
        dz = to.z + root.position.z
      return out.set(
        dx * cos(angle) + dz * sin(angle),
        y - root.position.y,
        dx * sin(angle) - dz * cos(angle),
      )
    }
    let bob = bounce,
      lean = 0,
      turn = 0,
      look = 0.055,
      seat = 0,
      pivot = 0
    props.visible = true
    for (const item of props.children) item.visible = false

    switch (p.motion) {
      case 'hammer': {
        hammer.visible = true
        const phase = t % 1.32
        const hit = smooth(phase, 0.41, 0.74) - smooth(phase, 0.81, 1.24)
        const lift = sin(PI * smooth(phase, 0, 0.47))
        lean = 0.044 + 0.094 * hit
        bob = -0.076 * hit + 0.024 * lift
        look = -0.13 - 0.259 * hit + 0.18 * lift
        right.set(0.186 + 0.128 * hit, 0.536 + 0.19 * lift - 0.218 * hit, 0.242)
        left.set(0.399, 0.265 - 0.095 * hit, -0.175)
        hammer.position.copy(right)
        hammer.rotation.z = 0.26 * lift - 1.75 * hit
        break
      }
      case 'timber': {
        const { granary, station } = s.runtime.town.sites
        const journey = (granary.porter === id ? granary : station).journey
        timber.visible = journey > 0
        const raise = smooth(journey, 80, 103) - smooth(journey, 210, 239)
        const y = 0.05 + 0.177 * raise + 0.61 * bounce
        timber.position.set(0.334, y, 0)
        left.set(0.297, y, -0.244)
        right.set(0.297, y, 0.244)
        lean = 0.032 + 0.055 * (1 - raise)
        look = 0.015 - 0.261 * (1 - raise)
        break
      }
      case 'point':
      case 'carry':
        sack.visible = true
        sack.position.set(-0.192, 0.414 + bounce, 0)
        lean = 0.078
        left.set(0.07, 0.431 + bounce, -0.147)
        right.set(0.07, 0.431 + bounce, 0.147)
        if (p.motion === 'point') {
          right.set(0.481, 0.527 + 0.07 * sin(4 * t), 0.212)
          look = 0.32
        }
        break
      case 'invite': {
        // Only the lantern pull owns the moon card.
        const glance = smooth(t, 0.15, 0.91)
        const reach = s.on ? smooth(t, 0.77, 1.39) - smooth(t, 2.46, 2.97) : 0
        const pull = smooth(t, 1.48, 2.16)
        look = -0.189 + 0.852 * glance
        pivot = aim(TABLE) * (1 - glance)
        right.set(0.126 + 0.113 * reach, 0.32 + (0.69 - 0.291 * pull) * reach, 0.263)
        left.set(0.217, 0.391 + 0.165 * reach, -0.271)
        break
      }
      case 'inspect':
      case 'load':
      case 'serve':
      case 'set': {
        if (!job?.food) {
          // Arranging a place or reaching into storage has no portion yet.
          const picking = job?.phase === 'pick'
          const bend = picking ? sin(PI * clamp(job.work / 30, 0, 1)) : 0.5 - 0.5 * cos(4 * t)
          const y = picking ? 0.521 - 0.156 * bend : 0.55 * smooth(night.setup, 0, 100) + 0.034
          left.set(0.239 + 0.145 * bend, y, -0.201)
          right.set(0.312, y + 0.082 * bend, 0.237)
          lean = 0.039 + 0.068 * bend
          look = -0.174 - 0.128 * bend
          break
        }
        const meal = food[job.food.source]
        tray.visible = meal.visible = true
        // Work is measured in completed simulation steps. In particular
        // relighting the desk freezes an unfinished setting gesture.
        const progress = job.phase === 'set' ? clamp(job.work / 30, 0, 1) : 0
        const extend = smooth(progress, 0.04, 0.53)
        // At step 29 the tray still owns this portion, but it is already
        // resting on the plate. At step 30 the scenery takes it over.
        const slide = smooth(progress, 0.38, 29 / 30)
        const settle = sin(PI * slide)
        const rest = s.on && job.phase !== 'set' ? 0.13 : 0
        const gift = job.target === 6 ? dishWorld(s) : null
        const destination = gift ?? PLATES[job.target]
        const reach = clamp((distance(destination) - 0.62) * 0.37, 0, 0.16) * extend
        tray.position.set(0.354 + 0.093 * extend + reach, 0.524 + 0.142 * extend - rest, 0)
        tray.rotation.z = -0.27 * settle
        meal.position.copy(tray.position)
        meal.position.y += 0.058
        if (job.phase === 'set') {
          const y = gift ? gift.y + 0.043 : TABLE_Y + 0.055
          meal.position.lerp(local(target, destination, y), slide)
          meal.position.y += 0.076 * settle
        }
        left.set(tray.position.x - 0.04, tray.position.y - 0.041, -0.217)
        right.set(tray.position.x - 0.04, tray.position.y - 0.041, 0.217)
        right.x += 0.154 * settle
        right.y += 0.139 * settle
        lean = 0.029 + 0.093 * extend + 0.55 * reach
        look = -0.266 * extend
        break
      }
      case 'offer': {
        // Track both palms along the same rim used by the pickable dish.
        const g = dishWorld(s),
          d = distance(g)
        const time = night.offer * STEP
        const rub = sin(PI * clamp(time, 0, 1))
        pivot = aim(g)
        look = -0.176 + 0.29 * smooth(time, 0.98, 1.9)
        turn = clamp(wrap(aim(EMPTY) - pivot), -0.71, 0.71) * smooth(time, 1, 2)
        lean = clamp((d - 0.61) * 0.474, 0, 0.241)
        const palm = (hand: T.Vector3, z: number) => {
          const x = d - Math.sqrt(0.405 * 0.405 - z * z)
          hand.set(clamp(x, 0.072, 0.755), g.y + 0.014 - root.position.y, z)
        }
        palm(left, -0.157)
        palm(right, 0.164 - 0.133 * rub)
        if (s.hazard.remembered.includes(id))
          touchCloth(id, right, smooth(time, 0, 0.26) - smooth(time, 0.57, 0.88), bob, lean)
        break
      }
      case 'pat': {
        const time = (night.offer - 40) * STEP
        const hit = pulse(time, 0.9, 0.222) + pulse(time, 1.6, 0.222)
        const reach = smooth(time, 0.056, 0.689)
        const contact = clamp((distance(EMPTY) - 0.232) / scale, 0.194, 0.622)
        pivot = aim(EMPTY)
        lean = 0.105 * reach + 0.079 * hit
        bob = -0.062 * hit
        look = -0.29 + 0.69 * smooth(time, 0.99, 1.48)
        right.set(mix(0.166, contact, reach), mix(0.621, 0.223 / scale + 0.072, hit), 0.105)
        left.set(0.243, 0.451, -0.276)
        ticks.visible = hit > 0.51
        ticks.position.copy(right)
        ticks.position.y += 0.056
        ticks.scale.setScalar(0.57 + hit)
        break
      }
      case 'eat':
      case 'sit':
      case 'toast': {
        const atSeat = distance(SEATS[id]) < 0.29
        const back = night.review - (night.reviewLength - 80)
        // Only the remembered villager repeats their gesture as the camera
        // comes back. A skipped review ends the gesture immediately.
        const memory =
          night.review >= 0 && atSeat && back >= 0 && back < 60 && s.hazard.remembered.includes(id)
        const toast = p.motion === 'toast' || memory
        seat = atSeat ? smooth(night.setup, 74, 111) * (p.motion === 'sit' ? smooth(t, 0, 0.44) : 1) : 0
        const rise = seat * ((child ? 0.32 : 0.22) - 0.164 * scale)
        const rest = (TABLE_Y + 0.064 - rise) / scale
        const bring = night.served >= 0 ? pulse((ui.time + SEATS[id].x) % 4, 1.66, 0.749) : 0
        left.set(0.237, rest, -0.177)
        right.set(0.263, rest + 0.129 * bring, 0.156 - 0.124 * bring)
        bob = 0.006 * sin(2 * t)
        look = -0.058 - 0.159 * bring
        turn = 0.196 * sin(1.42 * t + SEATS[id].x)
        if (child && night.served < 0) {
          const last = night.couriers.find((c) => c.target === 6)
          if (last) turn = clamp(aim(s.people[last.id]), -0.942, 0.942)
        }
        if (child && atSeat && night.served >= 0 && !toast) {
          // Keep the child's eyes on the dish until the last half-second
          // of the seat shot, and leave the eye contact intact on arrival.
          const eye = ui.eye
          const elapsed = night.review
          const ending =
            elapsed >= 0 && night.reviewLength > 0
              ? smooth(elapsed, night.reviewLength - 11, night.reviewLength - 1)
              : Number(night.taken >= 0 && !!eye && distance(eye) < 2.7)
          const start = aim(dishWorld(s))
          const to = eye ? aim(eye) : aim(EMPTY)
          const facing = wrap(start + wrap(to - start) * ending)
          pivot = facing * 0.48
          turn = facing - pivot
          look = mix(-0.153, 0.188, ending)
        }
        if (toast) {
          const time = memory ? back * STEP : t
          const reach = memory ? 0.77 : 0
          const raise = smooth(time - reach, 0.17, 0.87) - smooth(time, 2.19, 2.91)
          right.set(0.297, rest + 0.313 * raise, 0.214 + 0.129 * raise)
          if (memory) touchCloth(id, right, smooth(time, 0, 0.24) - smooth(time, 0.46, reach), bob)
          cup.visible = time >= reach
          cup.position.copy(right)
          cup.position.y += 0.094
          cup.rotation.z = 0.099 * raise
          look = 0.14 + 0.193 * raise
          turn = -0.151
        }
        break
      }
    }
    return { bob, lean, turn, look, seat, pivot }
  }
  return { props, pose }
}
