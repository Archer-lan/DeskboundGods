import * as T from 'three'
import { type ActorId, type State, type UiFrame, LAND, STEP } from '../contract'
import { ground } from '../sim/geometry'
import { publicBasketPose, STORE } from '../night'
import { interactive, Clay } from '../world/clay'
import { behind, gripX, gripY, gripZ, slot } from './cart'
import { farmKit } from './farm'
import { feastKit } from './feast'
import { asking, type PrayerCue } from './asking'
import { acknowledgement, rescueKit, touchCloth } from './rescue'
import { Limbs, makeBody, makeHead, makeLamp, makeWheel, shadow, SIDES, skin } from './models'

const { sin, cos, PI } = Math
const smooth = T.MathUtils.smoothstep
const clamp = (t: number) => T.MathUtils.clamp(t, 0, 1)
const v = () => new T.Vector3()

function displayHand() {
  const fingers = new Clay()
  fingers.add(
    new T.SphereGeometry(1, 12, 8).scale(0.092, 0.363, 0.082),
    0xffce67,
    -0.284,
    0.806,
    -0.278,
    -0.55,
    0,
    0.52,
  )
  fingers.add(
    new T.SphereGeometry(1, 12, 8).scale(0.088, 0.333, 0.083),
    0xffad49,
    -0.198,
    0.637,
    -0.431,
    -1.02,
    0,
    0.28,
  )
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0,
    roughness: 0.68,
    depthWrite: false,
    emissive: 0xffbb47,
    emissiveIntensity: 0.44,
  })
  const hand = fingers.mesh('Fingertips', mat, false)
  hand.raycast = () => {}
  return hand
}

// These short lines are a contact accent, time-locked to the two beats.
function tapMarks() {
  const ticks = new Clay()
  for (let i = -1; i <= 1; i++)
    ticks.box(0xfff5b9, 0, 0.13 - 0.03 * Math.abs(i), i * 0.105, 0.026, 0.12, 0.036, 0.012, -i * 0.58)
  const marks = ticks.mesh(
    'Tap',
    new T.MeshStandardMaterial({
      vertexColors: true,
      emissive: 0xffd843,
      emissiveIntensity: 2,
    }),
    false,
  )
  marks.raycast = () => {}
  return marks
}

export function actorModel(id: ActorId, index: number, portion: T.Mesh) {
  const child = id === 'child'
  const root = interactive(new T.Group(), id)
  root.name = id
  const figure = new T.Group()
  const { coat, sleeve, pants } = makeBody(id)
  const head = makeHead(id),
    limbs = new Limbs()
  if (child) {
    figure.scale.setScalar(0.76)
    head.scale.set(1.18, 1.08, 1.16)
  }
  const shade = shadow(0.9, 0.82)
  const focus = new T.Mesh(
    new T.TorusGeometry(0.37, 0.023, 6, 36),
    new T.MeshBasicMaterial({ color: 0xffde69, toneMapped: false }),
  )
  focus.rotation.x = Math.PI / 2
  focus.position.y = 0.035
  focus.raycast = () => {}
  const shoulderMarks = SIDES.map((side) => {
    const arc = new T.Mesh(new T.TorusGeometry(0.22, 0.019, 5, 18, 1.67), focus.material)
    arc.rotation.set(PI / 2, 0, (side * PI) / 2 - 0.835)
    arc.position.set(0, 0.492, side * 0.082)
    arc.raycast = () => {}
    return arc
  })
  const fingers = displayHand()
  const farm = farmKit()
  const feast = feastKit()
  const rescue = rescueKit()
  const held = portion.clone()
  const pray = asking(id)
  const ticks = tapMarks(),
    wheel = makeWheel()
  const { lamp, light } = makeLamp()
  wheel.scale.setScalar(1.38)
  figure.add(coat, head, limbs.mesh, held, ticks, wheel, lamp, fingers, farm.props, ...shoulderMarks)
  figure.add(feast.props, rescue.pole)
  root.add(figure, shade, focus)

  const left = v(),
    right = v(),
    elbow = v(),
    shoulder = v(),
    tip = v(),
    hip = v(),
    shoe = v()
  const parcel = v(),
    grip = v()
  const footAt = { x: 0, z: 0 },
    knee = v()
  let lift = 0,
    show = 0,
    lastTime = -1
  function pose(
    s: State,
    ui: UiFrame,
    distance: number,
    moving: boolean,
    handleDelta: number,
    cue: PrayerCue,
    dish: T.Mesh,
  ) {
    const p = s.people[id],
      m = p.motion
    const assignment = s.runtime.town.working[id]
    const setting = assignment === 'setup' && m === 'inspect'
    const transfer =
      m === 'inspect' && s.runtime.emergency.replacement === id && s.runtime.emergency.transfer >= 0
    const fetching = m === 'load' && s.night.couriers.some((c) => c.id === id)
    const dining = m === 'eat' && assignment === 'meal'
    const trial = assignment === 'granaryTrial' && !!s.runtime.town.sites.granary.sack
    const walkingWithWater = m === 'walk' && id === s.runtime.farm.carrier && s.water.bowl > 0
    const wet = m === 'drift' || m === 'cling' || m === 'climb'
    const urgent = wet || m === 'pull' || m === 'rest' || m === 'recover'
    const now = ui.time,
      t = Math.max(0, now - p.since * STEP)
    if (now < lastTime || (s.tick === 0 && !ui.lifted)) lift = show = 0
    const dt = Math.max(0, Math.min(0.1, now - lastTime))
    lastTime = now
    const working =
      urgent ||
      transfer ||
      m === 'publicBasket' ||
      m === 'push' ||
      m === 'load' ||
      m === 'unload' ||
      m === 'place' ||
      m === 'scoop' ||
      m === 'pour' ||
      m === 'reap' ||
      m === 'thresh' ||
      m === 'sow' ||
      m === 'offer' ||
      m === 'pat' ||
      m === 'set' ||
      m === 'hammer' ||
      m === 'toast' ||
      trial
    const up = ui.lifted === id && !working
    show = urgent ? 0 : clamp(show + (up ? dt / 0.12 : lift > 0 ? 0 : -dt / 0.12))
    lift = working ? 0 : clamp(lift + (up ? dt / 0.18 : -dt / 0.15))
    figure.position.y = 0.2 * smooth(lift, 0, 1)
    // A single backward step gives the child's hands room behind the lip.
    // The dish stays put and the step never affects simulation coordinates.
    const waiting =
      child &&
      cue.seated &&
      (m === 'tap' || m === 'dish' || m === 'point' || m === 'hungry') &&
      Math.hypot(p.x - LAND.altar.x, p.z - LAND.altar.z - 0.805) < 0.1
    const back = waiting ? smooth(now, 4.98, 5.55) : 0
    // Hold this position on the desk even when turning to point at the box.
    figure.position.x = 0.184 * back * sin(root.rotation.y)
    figure.position.z = -0.184 * back * cos(root.rotation.y)
    shade.position.x = focus.position.x = figure.position.x
    shade.position.z = focus.position.z = figure.position.z
    figure.rotation.y = 0
    shade.scale.setScalar(1 - 0.2 * lift)
    shade.visible = !wet
    fingers.visible = show > 0
    fingers.position.set((show - 1) * 0.25, (1 - show) * 0.32, (show - 1) * 0.3)
    fingers.material.opacity = 0.92 * show
    const hover = ui.hover === id && !ui.preview
    focus.visible = ui.follow === id
    focus.position.y = 0.035
    for (const arc of shoulderMarks) arc.visible = hover && !up

    // Stride follows actual travel, including pauses and reversing on a bridge.
    const stride = m === 'water' || walkingWithWater ? 0.269 : 0.325
    const phase = (distance * PI) / stride
    // Shorten the last half-stride so neither toe catches the altar base.
    const approach = child && cue.active && !cue.stopped && (m === 'dish' || m === 'tap')
    const step = moving && !urgent ? sin(phase) * (approach ? 1 - smooth(now, 2.8, 3.03) : 1) : 0
    const travel = (stride * Math.asin(step)) / PI
    const breath = sin(3.1 * now + index * 0.96)
    const bounce = moving ? 0.036 * Math.abs(step) : 0.009 * breath
    let bob = bounce,
      lean = 0,
      look = 0.25 + 0.04 * breath,
      turn = 0.17 * sin(1.3 * now + index)
    let probe = 0,
      seat = 0,
      sit = 0,
      kick = 0,
      pointer: T.Vector3 | null = null
    left.set(0.02 + 0.145 * step, 0.294 + bob, -0.216)
    right.set(0.02 - 0.145 * step, 0.294 + bob, 0.216)

    held.visible = lamp.visible = wheel.visible = ticks.visible = false
    ticks.rotation.y = m === 'pat' ? PI / 2 : 0
    farm.props.visible = feast.props.visible = rescue.pole.visible = false
    const motion = trial
      ? 'trial'
      : walkingWithWater
        ? 'water'
        : transfer
          ? 'push'
          : setting || fetching
            ? 'set'
            : dining
              ? 'sit'
              : m
    switch (motion) {
      case 'drift':
      case 'cling':
      case 'climb':
      case 'pull':
      case 'rest':
      case 'recover': {
        const a = rescue.pose(s, id, root, t, left, right)
        bob = a.bob
        lean = a.lean
        look = a.look
        turn = a.turn
        sit = a.sit
        kick = a.kick
        figure.position.y += a.sink
        figure.rotation.y = a.pivot
        focus.position.y = a.focusY
        break
      }
      case 'trial':
      case 'hammer':
      case 'timber':
      case 'invite':
      case 'serve':
      case 'set':
      case 'offer':
      case 'pat':
      case 'sit':
      case 'toast': {
        const action = feast.pose(s, ui, id, root, t, bounce, left, right, ticks)
        bob = action.bob
        lean = action.lean
        turn = action.turn
        look = action.look
        seat = action.seat
        figure.position.y += seat * ((child ? 0.32 : 0.22) - 0.164 * figure.scale.y)
        figure.rotation.y = action.pivot
        break
      }
      case 'sow':
      case 'reap':
      case 'thresh':
      case 'bowl':
      case 'scoop':
      case 'water':
      case 'pour':
      case 'dry':
      case 'blocked':
      case 'thanks': {
        const action = farm.pose(s, id, t, bounce, step, left, right, tip)
        bob = action.bob
        lean = action.lean
        look = action.look
        turn = action.turn
        probe = action.probe
        pointer = action.pointer
        figure.rotation.y = action.pivot
        break
      }
      case 'dish':
      case 'tap':
      case 'basket':
        // The opening is driven by the shared ritual clock, below.
        break
      case 'publicBasket': {
        const grip = publicBasketPose(s, now)
        if (grip?.id !== id) break
        const x = Math.hypot(p.x - STORE.x, p.z - STORE.z) - 0.3 * cos(grip.tilt)
        const y = grip.y - 0.3 * sin(grip.tilt)
        left.set(x, y, -0.37)
        right.set(x, y, 0.37)
        lean = 0.11 - 0.07 * grip.lift
        bob = -0.093 * (1 - grip.lift)
        look = 0.6 - 0.55 * grip.lift
        turn = 0
        break
      }
      case 'hungry':
        right.set(0.175, 0.358 + 0.035 * sin(6 * t), 0.028 + 0.075 * cos(6 * t))
        left.set(0.165, 0.314, -0.063)
        look = 0.12 + 0.3 * breath
        break
      case 'eat': {
        const bite = 0.5 + 0.5 * sin(t * 5.3)
        bob = -0.071
        held.visible = true
        held.position.set(0.303, 0.38 + 0.219 * bite, 0)
        held.scale.setScalar(0.86 - 0.47 * smooth(t, 0.5, 1.95))
        right.set(0.257, held.position.y - 0.05, 0.101)
        left.set(0.257, held.position.y - 0.05, -0.101)
        look = -0.221 + 0.183 * bite
        break
      }
      case 'push':
        left.lerp(
          grip.set(gripX + behind, gripY + handleDelta, -gripZ),
          transfer ? smooth(t, 0.09, 0.42) : 1,
        )
        right.lerp(
          grip.set(gripX + behind, gripY + handleDelta, gripZ),
          transfer ? smooth(t, 0.01, 0.29) : 1,
        )
        lean = 0.056
        turn = 0
        look = 0.026 - (transfer ? 0.39 * (1 - smooth(t, 0.57, 1.29)) : 0)
        break
      case 'carry':
        held.visible = true
        held.position.set(-0.216, 0.435 + bob, 0)
        held.scale.setScalar(1.53)
        lean = 0.072
        left.set(0.095, 0.454 + bob, -0.143)
        right.set(0.095, 0.454 + bob, 0.143)
        break
      case 'load':
      case 'unload': {
        const load = m === 'load',
          foot = s.cart.phase === 'foot'
        const u = clamp(t / (foot ? 3 : load ? 1.5 : 1))
        const f = load ? u : 1 - u
        const reach = smooth(f, 0.055, 0.649)
        const arc = sin(reach * PI)
        held.visible = true
        held.scale.setScalar(foot ? 1.42 : 1)
        grip.set(0.197 + 0.331 * reach, 0.322 + 0.277 * reach + 0.16 * arc, 0.373 * (1 - reach))
        if (foot) parcel.set(-0.216, 0.435, 0)
        else slot(parcel, s.cart.food - (load ? 0 : 1)).x += behind
        held.position.copy(grip).lerp(parcel, smooth(f, 0.65, 0.975))
        left.copy(grip)
        right.copy(grip)
        left.z -= 0.13
        right.z += 0.13
        bob = -0.08 * (1 - reach)
        lean = 0.06 + 0.089 * reach
        look = -0.27 + 0.146 * arc
        turn = -0.56 * (1 - reach)
        break
      }
      case 'inspect':
        probe = sin(PI * clamp((t % 3) / 1.45))
        bob = -0.096 + 0.084 * probe
        look = -0.42
        lean = 0.103
        right.set(0.41, 0.142 + 0.158 * probe, 0.143)
        left.set(0.075, 0.299, -0.267)
        break
      case 'wheel': {
        wheel.visible = true
        const roll = smooth(t % 3.8, 0.3, 1.35) - smooth(t % 3.8, 2.48, 3.1)
        wheel.position.set(0.34 + 0.152 * roll, 0.63 + 0.025 * sin(4 * t), 0.327)
        wheel.rotation.set(-0.43, -0.466, -2.17 * roll, 'YXZ')
        right.set(wheel.position.x - 0.043, wheel.position.y - 0.201, 0.335)
        left.set(0.36, 0.547, -0.046)
        tip.set(wheel.position.x, 0.607, 0.167)
        pointer = left
        look = -0.243 + 0.56 * roll
        turn = 0.29 * (1 - roll)
        break
      }
      case 'point':
        look = 0.06
        turn = 0
        right.set(0.438, 0.58 + 0.058 * breath, 0.215)
        tip.set(0.594, right.y + 0.023, 0.19)
        pointer = right
        if (s.runtime.farm.claimed[id] && s.runtime.farm.wait === '缺光') {
          // A saturated bed needs light. Shield the eyes towards the
          // lamp first, then turn back to the plant without an empty bowl.
          const cycle = ((s.tick - Math.max(p.since, s.replay)) * STEP) % 4.5
          const seek = smooth(cycle, 0, 0.49) - smooth(cycle, 1.46, 2.21)
          const delta = Math.atan2(s.light.z - p.z, s.light.x - p.x) - p.angle
          figure.rotation.y = Math.atan2(sin(delta), cos(delta)) * seek
          look = 0.41 * seek - 0.217 * (1 - seek)
          right.lerp(grip.set(0.264, 0.84, 0.125), seek)
          tip.lerp(grip.set(0.288, 0.846, -0.083), seek)
          left.set(0.283, 0.366 + 0.184 * seek, -0.231)
        }
        break
      case 'shade':
        right.set(0.24, 0.883 + 0.022 * breath, 0.102)
        tip.set(0.272, right.y, -0.084)
        if (s.cart.phase === 'out') left.set(gripX + behind, gripY + handleDelta, -gripZ)
        pointer = right
        look = 0.256
        turn = 0.38 * sin(t * 3)
        break
      case 'lamp':
      case 'lit':
      case 'place': {
        lamp.visible = true
        const dark = m === 'lamp'
        const placing = m === 'place'
        // Both workers approach the first post. The light passes between
        // their touching palms and is drawn by just one of them at a time.
        const together = !dark && s.people.artisan.motion === m && s.people.bun.motion === m
        if (together && (id === 'bun' ? !placing : placing)) {
          lamp.visible = false
          if (placing) {
            const withdraw = smooth(t, 0.05, 0.77)
            right.set(0.45 - 0.13 * withdraw, 0.779 - 0.294 * withdraw, -0.24 + 0.44 * withdraw)
            left.set(0.323, 0.526 + 0.06 * breath, -0.218)
          } else {
            left.set(0.24, 0.776 + bob, -0.45)
            turn = 0.47
          }
          break
        }
        if (placing) {
          const passing = together ? 1 - smooth(t, 0.06, 1.75) : 0
          const install = smooth(t, together ? 1.7 : 0.1, s.lamps.length === 1 ? 5.76 : 4.76)
          lamp.visible = !s.lamps.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 0.6)
          lamp.position.set(
            0.49 - 0.94 * passing,
            0.43 + 0.35 * passing + 0.47 * install,
            -0.24 * passing - 0.35 * sin(PI * passing),
          )
          lamp.rotation.z = -0.09 * passing
          light(true, now)
          left.copy(lamp.position)
          right.set(0.319, 0.516, 0.186).lerp(lamp.position, 1 - passing)
          right.z += 0.112 * (1 - passing)
          look = 0.32 * install
          turn = 0.64 * passing
          break
        }
        const showLamp = smooth(t, 0.1, 1.16)
        const raised = dark ? 0.388 + 0.11 * showLamp : 0.39 + 0.403 * showLamp
        lamp.position.set(
          together ? 0.24 : 0.344,
          raised + bob,
          together ? 0.45 : 0.327 + 0.086 * showLamp,
        )
        lamp.rotation.z = dark ? 0 : -0.08 - 0.116 * showLamp
        light(!dark, now)
        right.copy(lamp.position)
        right.y += 0.021
        if (!dark) {
          left.set(0.413, 0.618 + 0.069 * breath, -0.234)
          tip.set(0.532, left.y + 0.066, -0.221)
          pointer = left
        } else left.set(0.374, raised + 0.031, 0.179)
        turn = -0.48 + 0.265 * showLamp
        look = -0.139 + 0.443 * showLamp
        break
      }
      case 'walk':
        look = 0.051
        turn = 0
        break
      case 'idle':
      case 'rejoice':
        break
    }
    const appeal = !working ? pray(s, cue, root, figure, dish, ticks, left, right, bounce, breath) : null
    if (appeal) {
      lean = appeal.lean
      bob = appeal.bob
      look = appeal.look
      turn = appeal.turn
    }
    // Fold the sleeves in while slipping past the baskets and altar.
    // A glance at the driver lets the long braids pass along the aisle.
    let tuck = 0
    if (id === 'braids' && (motion === 'walk' || motion === 'carry')) {
      const driver = s.people.driver
      const dx = driver.x - root.position.x,
        dz = driver.z + root.position.z
      const glance = 1 - smooth(Math.hypot(dx, dz), 0.77, 1.14)
      const delta = Math.atan2(dz, dx) - root.rotation.y
      turn = T.MathUtils.lerp(
        turn,
        T.MathUtils.clamp(Math.atan2(sin(delta), cos(delta)), -1.22, 1.22),
        glance,
      )
      if (motion === 'walk') {
        const rim = Math.hypot(root.position.x + 2.68, root.position.z - 3.47)
        const altar = Math.hypot(root.position.x - LAND.altar.x, root.position.z + LAND.altar.z)
        tuck = 1 - smooth(Math.min(rim, altar - 0.2), 0.704, 0.924)
        left.lerp(grip.set(0.166 + 0.044 * step, 0.477 + bob, -0.109), tuck)
        right.lerp(grip.set(0.166 - 0.044 * step, 0.477 + bob, 0.109), tuck)
      }
    }
    head.close(appeal?.eyes ?? 0)
    const response = acknowledgement(s, id, now)
    if (response && !urgent) {
      const { t: elapsed, rise, nod, joint } = response
      const free = motion === 'rejoice' || motion === 'idle' || motion === 'walk' || motion === 'inspect'
      // Keep both palms on a moving cart or a full bowl. A free hand can
      // wave while a driver is stopped, without releasing the other grip.
      const one = motion === 'shade' && !s.runtime.unlit
      if (free || one) {
        const beat = Math.abs(sin(PI * elapsed * 1.56))
        const amount = motion === 'rejoice' ? 1 : rise
        right.lerp(
          grip.set(
            0.147,
            0.318 + rise * (0.54 + 0.123 * beat),
            0.21 + rise * (0.122 + 0.117 * sin(12 * elapsed)),
          ),
          amount,
        )
        if (free) {
          left.lerp(
            joint
              ? grip.set(0.158, 0.313 + rise * (0.54 + 0.123 * beat), -right.z)
              : grip.set(0.172, 0.43, -0.061),
            amount,
          )
          probe *= 1 - amount
          lean = T.MathUtils.lerp(lean, 0.129 * nod, amount)
          bob = T.MathUtils.lerp(bob, joint ? 0.062 * rise * beat : -0.028 * nod, amount)
        } else if (amount > 0.01) pointer = null
      }
      look = T.MathUtils.lerp(look, 0.48 - 0.66 * nod, rise)
    }
    // When a second trip starts immediately the free hand can still
    // acknowledge the first successful pour, without delaying departure.
    if (
      id === s.runtime.farm.carrier &&
      !walkingWithWater &&
      (m === 'bowl' || m === 'walk' || m === 'idle')
    ) {
      const elapsed = s.tick - s.runtime.farm.lastPour
      if (elapsed >= 0 && elapsed < 23) {
        const salute = sin((elapsed / 23) * PI)
        left.set(0.131, 0.284 + 0.537 * salute, -0.326)
        look = 0.31 * salute
      }
    }
    if (lift > 0) {
      look += lift * 0.326
      if (
        !held.visible &&
        !lamp.visible &&
        !wheel.visible &&
        !(child && dish.visible && !cue.seated) &&
        !farm.props.visible &&
        !feast.props.visible
      ) {
        pointer = null
        left.lerp(tip.set(0.08, 0.679, -0.373), lift)
        right.lerp(tip.set(0.08, 0.679, 0.373), lift)
        if (s.hazard.remembered.includes(id)) touchCloth(id, right, lift, bob, lean)
      }
    }
    coat.position.set(lean * 0.55, bob, 0)
    coat.rotation.z = -lean * 0.8
    head.position.set(lean, (child ? 0.708 : 0.74) + bob, 0)
    head.rotation.set(0.032 * step, turn, look, 'YXZ')
    limbs.mesh.count = 0
    const joined = (appeal?.palms ?? 0) * (1 - lift)
    const open = (appeal?.open ?? 0) * (1 - lift)
    const over = (appeal?.over ?? 0) * (1 - lift)
    for (const side of SIDES) {
      const hand = side === 1 ? right : left
      shoulder.set(lean, 0.472 + bob, 0.136 * side)
      elbow.lerpVectors(shoulder, hand, 0.483)
      elbow.z += (0.049 + 0.075 * joined) * side
      elbow.y -= 0.051 + 0.045 * joined
      if (child) elbow.y += 0.132 * over
      else if (over > 0) elbow.lerp(grip.set(0.347, 0.509, side * 0.179), over)
      if (tuck > 0) elbow.lerp(grip.set(0.07, 0.455 + bob, 0.161 * side), tuck)
      if (id === 'braids') elbow.y += 0.079 * joined
      limbs.segment(sleeve, shoulder, elbow, 0.072)
      limbs.segment(sleeve, elbow, hand, 0.063)
      limbs.oval(
        skin,
        hand,
        0.068 + 0.011 * joined + 0.036 * open,
        0.072 + 0.043 * joined - 0.025 * open,
        0.068 - 0.008 * joined + 0.015 * open,
      )
      if (joined + open > 0.01) {
        const f = joined + open
        grip.copy(hand)
        grip.x += 0.063 * joined + 0.008 * open
        grip.y += 0.012 * joined + 0.019 * open
        grip.z -= side * (0.017 * joined + 0.069 * open)
        limbs.oval(0xffb97a, grip, 0.032 * f, 0.046 * f, 0.031 * f)
      }
      hip.set(lean * 0.5, 0.24 + bob, 0.089 * side)
      const toe = side === 1 ? probe : 0
      shoe.set(
        0.033 + side * travel + 0.217 * toe,
        0.062 + 0.084 * (moving && !urgent ? Math.max(0, side * cos(phase)) : 0) + 0.126 * toe,
        0.096 * side,
      )
      if (back > 0 && back < 1) {
        const retreat = side < 0 ? smooth(now, 4.98, 5.29) : smooth(now, 5.24, 5.55)
        shoe.x += (0.184 * (back - retreat)) / figure.scale.x
        shoe.y += 0.057 * sin(PI * retreat)
      }
      if (!wet && (moving || root.position.y !== 0)) {
        // The two soles may occupy different surfaces at a bridge end.
        const angle = root.rotation.y + figure.rotation.y
        footAt.x = root.position.x + cos(angle) * shoe.x + sin(angle) * shoe.z
        footAt.z = -root.position.z + sin(angle) * shoe.x - cos(angle) * shoe.z
        shoe.y += ground(s, footAt) - root.position.y
      }
      if (sit > 0) {
        knee.set(0.213, 0.153, 0.107 * side)
        knee.lerp(hip, 1 - sit)
        shoe.x += 0.293 * sit
        limbs.segment(pants, hip, knee, 0.073)
        limbs.segment(pants, knee, shoe, 0.066)
      } else if (wet) {
        shoe.x -= 0.14 * (1 + side * kick)
        shoe.y += 0.116 * Math.max(0, kick * side)
        limbs.segment(pants, hip, shoe, 0.068)
      } else if (seat > 0) {
        knee.set(0.185, 0.211, 0.102 * side)
        knee.lerp(hip, 1 - seat)
        shoe.x += 0.203 * seat
        shoe.y -= seat * (child ? 0.049 : 0.056)
        limbs.segment(pants, hip, knee, 0.073)
        limbs.segment(pants, knee, shoe, 0.066)
      } else limbs.segment(pants, hip, shoe, 0.068)
      limbs.oval(0x583524, shoe, 0.104, 0.063, 0.077)
    }
    if (pointer) limbs.segment(skin, pointer, tip, 0.037)
    limbs.finish()
  }
  return { root, pose }
}
