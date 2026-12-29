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
  const b = new Clay()
  const outer = [
    [0, -0.112],
    [0.107, -0.112],
    [0.171, -0.071],
    [0.219, 0.018],
    [0.24, 0.105],
  ]
  const inner = [
    [0.24, 0.105],
    [0.207, 0.105],
    [0.179, 0.014],
    [0.14, -0.053],
    [0.101, -0.07],
    [0, -0.07],
  ]
  b.add(
    new T.LatheGeometry(
      outer.map(([r, y]) => new T.Vector2(r, y)),
      24,
    ),
    0xb95534,
  )
  b.add(
    new T.LatheGeometry(
      inner.map(([r, y]) => new T.Vector2(r, y)),
      24,
    ),
    0xfff1d4,
  )
  b.ring(0xffdfa9, 0, 0.098, 0, 0.227, 0.018)
  // The dry-soil and obstructed-path gestures show the same drop on the cup.
  b.ball(0x3a8ba2, -0.009, -0.113, 0, 0.055, 0.006, 0.046)
  b.cylinder(0x3a8ba2, 0.039, -0.113, 0, 0, 0.046, 0.083, 10, 0, 0, -PI / 2)
  return b.mesh('Water bowl', clay)
}

function sickleModel() {
  const tool = new Clay()
  tool.cylinder(0x884021, 0, 0.088, 0, 0.042, 0.046, 0.347, 10)
  tool.cylinder(0xf4b648, 0, 0.212, 0, 0.05, 0.05, 0.065, 10)
  tool.add(new T.TorusGeometry(0.214, 0.041, 7, 17, PI * 1.21), 0xcecebd, 0.128, 0.384, 0, 0, 0, 0.24)
  return tool.mesh('Sickle', clay)
}

function sheafModel() {
  const straw = new Clay()
  for (let i = -1; i <= 1; i++) {
    straw.cylinder(0xdf8c1a, 0.042 * i, 0.094, 0, 0.024, 0.02, 0.598, 8, 0, 0, -i * 0.161)
    for (let j = 0; j < 3; j++) {
      const x = (0.07 + 0.019 * j) * i
      straw.ball(j % 2 ? 0xffb321 : 0xffcf40, x, 0.284 + 0.054 * j, 0, 0.064, 0.057, 0.065)
    }
  }
  straw.cylinder(0xac4d2e, 0, 0.018, 0, 0.102, 0.098, 0.083, 12)
  return straw.mesh('Cut wheat', clay)
}

// Every holder reuses the same local meshes. Only the current pose is visible.
const bowlShape = ceramic(),
  sickleShape = sickleModel(),
  sheafShape = sheafModel()
const looseSeed = new Clay()
looseSeed.ball(0xffc14d, 0, 0, 0, 0.068, 0.043, 0.047)
looseSeed.ball(0xd37f23, 0.037, 0.026, 0, 0.043, 0.016, 0.019)
const seedShape = looseSeed.mesh('Seed', clay)
const soil = new Clay()
soil.ball(0x9b5027, 0, 0, 0, 0.095, 0.069, 0.081)
soil.ball(0xb77842, -0.043, 0.043, 0.022, 0.055)
const clodShape = soil.mesh('Dry soil', clay)
const liquid = new Clay()
liquid.cylinder(blue, 0, 0, 0, 1, 1, 0.006, 24)
liquid.ring(0x99f8fc, 0, 0.003, 0, 0.95, 0.034)
const surfaceShape = liquid.mesh('Bowl water', clay, false)
const wet = new T.MeshStandardMaterial({ color: blue, roughness: 0.4, emissive: 0x095265 })
const jet = new T.TubeGeometry(
  new T.QuadraticBezierCurve3(
    new T.Vector3(),
    new T.Vector3(0.176, -0.16, 0),
    new T.Vector3(0.247, -1, 0),
  ),
  9,
  0.038,
  7,
  false,
)
const ripple = new T.TorusGeometry(0.23, 0.013, 5, 24)
const bright = new T.MeshBasicMaterial({ color: 0xb5faff })

export function farmKit() {
  const props = new T.Group()
  const bowl = bowlShape.clone(),
    surface = surfaceShape.clone()
  const sickle = sickleShape.clone(),
    sheaf = sheafShape.clone(),
    clod = clodShape.clone()
  const stream = new T.Mesh(jet, wet)
  const ring = new T.Mesh(ripple, bright)
  stream.name = 'Pouring'
  ring.name = 'Ripple'
  ring.rotation.x = PI / 2
  ring.raycast = stream.raycast = () => {}
  const seeds = [seedShape.clone(), seedShape.clone(), seedShape.clone()]
  bowl.add(surface)
  props.add(bowl, sickle, sheaf, clod, stream, ring, ...seeds)
  props.visible = false

  // The side grips follow the ceramic, including the turn of the wrist.
  function grip(hand: T.Vector3, side: number) {
    hand
      .set(-0.036, -0.019, 0.207 * side)
      .applyQuaternion(bowl.quaternion)
      .add(bowl.position)
  }

  function pose(
    s: State,
    id: ActorId,
    t: number,
    bounce: number,
    step: number,
    left: T.Vector3,
    right: T.Vector3,
    tip: T.Vector3,
  ) {
    const motion = s.people[id].motion
    props.visible = true
    for (const item of props.children) item.visible = false
    let bob = bounce,
      lean = 0,
      look = 0.047,
      turn = 0,
      probe = 0,
      pivot = 0
    let pointer: T.Vector3 | null = null
    const wave = sin(4 * t)
    const { carrier, wait, field } = s.runtime.farm
    const water = carrier === id ? s.water.bowl / U : 0
    // Turn the cup towards the village briefly, then face the actual
    // destination again before pointing to the soil or the broken route.
    const delta = -PI / 2 - s.people[id].angle
    const faceVillage = Math.atan2(sin(delta), cos(delta))
    const wetBowl = water > 0
    surface.visible = wetBowl
    const level = mix(-0.055, 0.084, water)
    const radius = mix(0.133, 0.197, water)
    surface.position.set(0, level, 0)
    surface.scale.set(radius, 1, radius)
    bowl.rotation.set(0, 0, 0, 'YXZ')
    if (
      (motion === 'blocked' || motion === 'dry') &&
      (s.prayer === 3 || s.prayer === 4 || s.prayer === 8) &&
      s.replay >= s.people[id].since
    )
      t = (s.tick - s.replay) * STEP
    switch (motion) {
      case 'bowl':
        bowl.visible = true
        bowl.position.set(0.108 + 0.098 * step, 0.308 + bounce, 0.422)
        bowl.rotation.z = 0.24 - 0.14 * step
        grip(right, -1)
        break
      case 'scoop': {
        bowl.visible = true
        const reach = smooth(t, 0, 0.71)
        const kneel = smooth(t, 0.4, 1.34) - smooth(t, 1.53, 2)
        const dip = smooth(t, 0.76, 1.38) - smooth(t, 1.64, 2)
        const level = 0.095 + (0.33 * s.water.capLeft) / (2.5 * U)
        // Dip the lip below the actual cap waterline. A ripple is visual
        // only. The bowl stays empty up to the simulation's transfer tick.
        const tilt = 1.31 * dip
        const rimY = 0.105 * cos(tilt) - 0.23 * sin(tilt)
        const y = mix(0.32, 0.64, reach)
        bowl.position.set(
          0.132 + 0.345 * reach + 0.128 * dip,
          mix(y, level - 0.046 - rimY, dip),
          0.422 - 0.243 * reach,
        )
        bowl.rotation.z = -tilt
        bob = -0.126 * kneel
        lean = 0.098 * reach + 0.105 * kneel
        look = -0.16 - 0.24 * dip
        grip(left, -1)
        grip(right, 1)
        if (bowl.position.y + rimY < level && s.water.held !== 'cap') {
          ring.visible = true
          ring.position.set(bowl.position.x + 0.122, level + 0.008, bowl.position.z)
          ring.scale.setScalar(0.71 + 0.65 * ((t * 2) % 1))
        }
        break
      }
      case 'walk':
      case 'water':
      case 'pour': {
        // If the player has watered the bed during the trip, the extra
        // water stays in the bowl until a later delivery.
        const needed = field >= 0 ? Math.max(0, 2 * U - s.water.plots[field].water) : 0
        const amount = Math.min(water, needed / U)
        // A loaded bowl stays level while the shoulders move independently.
        bowl.visible = true
        bowl.position.set(0.388, 0.514, 0.15)
        grip(left, -1)
        grip(right, 1)
        lean = 0.024
        look = 0.098 - 0.097 * sin(t * 2)
        if (motion !== 'pour' || amount === 0) break
        const lower = smooth(t, 0.03, 0.52)
        const tilt = smooth(t, 0.46, 1.87)
        const reach = smooth(t, 0.27, 0.97)
        bob = -0.101 * lower
        lean = 0.122 * reach
        look = -0.12 - 0.223 * lower
        bowl.position.set(
          0.388 - 0.028 * reach,
          0.514 - 0.099 * lower + 0.202 * reach,
          0.15 + 0.138 * reach,
        )
        bowl.rotation.y = -1.23 * reach
        bowl.rotation.z = -1.66 * tilt
        turn = -0.381 * reach
        grip(left, -1)
        grip(right, 1)
        // Start at the lower rim and finish at soil height. No timer
        // changes bowl ownership or soil moisture on the rendering side.
        if (wetBowl && tilt > 0.17) {
          stream.visible = ring.visible = true
          stream.position.set(0.23, 0.104, 0).applyQuaternion(bowl.quaternion).add(bowl.position)
          stream.rotation.y = bowl.rotation.y
          const width =
            (0.59 + 0.41 * amount) * smooth(tilt, 0.17, 0.32) * (1 - 0.65 * smooth(t, 1.83, 2))
          stream.scale.set(width, Math.max(0.02, stream.position.y - 0.22), width)
          ring.position.copy(stream.position)
          ring.position.x += 0.247 * width * cos(bowl.rotation.y)
          ring.position.z -= 0.247 * width * sin(bowl.rotation.y)
          ring.position.y = 0.232
          ring.scale.setScalar(0.303 + 0.32 * ((t * 4) % 1))
          surface.scale.multiplyScalar(1 - (0.94 * tilt * amount) / water)
        }
        break
      }
      case 'dry': {
        const cycle = t % 5.4
        const kneel = smooth(cycle, 0, 0.45) - smooth(cycle, 0.75, 1.18)
        const plead = smooth(cycle, 1.25, 2.25) - smooth(cycle, 4.7, 5.35)
        const tipOut = smooth(cycle, 2.94, 3.55) - smooth(cycle, 4, 4.56)
        bob = -0.132 * kneel
        lean = 0.112 * kneel
        look = -0.23 + 0.81 * plead
        pivot = 0.78 * faceVillage * plead
        if (cycle < 1.25) {
          right.set(0.315, 0.476 - 0.321 * kneel, 0.154)
          left.set(0.264, 0.403 - 0.222 * kneel, -0.094)
          clod.visible = true
          clod.position.copy(right)
          clod.position.y += 0.073
          clod.scale.setScalar(1 - 0.89 * smooth(cycle, 1.04, 1.25))
        } else if (
          id === carrier ||
          (!s.water.bowl &&
            s.tick !== s.runtime.farm.lastPour &&
            !['bowl', 'scoop', 'water', 'pour', 'dry', 'blocked'].includes(s.people[carrier].motion))
        ) {
          bowl.visible = true
          bowl.position.set(0.408, 0.324 + 0.271 * plead, 0)
          bowl.rotation.z = -0.204 - PI * tipOut
          grip(left, -1)
          grip(right, 1)
        } else {
          // The other villager has the real bowl. Hold out empty palms.
          left.set(0.274, 0.364 + 0.264 * plead, -0.225)
          right.set(0.274, 0.364 + 0.264 * plead, 0.225)
        }
        break
      }
      case 'blocked': {
        const cycle = t % 4.2
        probe = sin(PI * smooth(cycle, 0.14, 1.57))
        const point = smooth(cycle, 0.28, 0.69) - smooth(cycle, 1.52, 2.02)
        const show = smooth(cycle, 1.8, 2.43) - smooth(cycle, 3.71, 4.2)
        const dark = wait === '缺光'
        bowl.visible = true
        pivot = 0.78 * faceVillage * show
        bowl.position.set(0.328, 0.395 + 0.174 * show, -0.236 + 0.193 * show)
        if (!wetBowl && !dark) bowl.rotation.z = -PI * show
        grip(left, -1)
        grip(right, 1)
        right.lerp(tip.set(0.458, 0.611, 0.211), point)
        if (point > 0.45) {
          tip.set(0.608, 0.663, 0.203)
          pointer = right
        }
        if (dark && show > 0.2) {
          right.set(0.253, 0.885, 0.132)
          tip.set(0.267, 0.885, -0.096)
          pointer = right
        }
        lean = 0.068 * probe
        look = -0.235 * probe + 0.45 * show
        turn = 0.22 * show
        break
      }
      case 'sow': {
        // Five seconds each of loosening, dropping seed and covering.
        if (wetBowl) {
          bowl.visible = true
          bowl.position.set(0.013, 0.114, -0.456)
        }
        const scatter = t >= 5 && t < 10
        const sweep = t >= 10
        const beat = t % 1
        bob = -0.104 + 0.021 * wave
        lean = 0.122
        look = -0.42
        turn = 0.22 * sin(1.26 * t)
        right.set(0.382 + 0.121 * wave, 0.312 + 0.038 * cos(4 * t), 0.139 + 0.075 * wave)
        left.set(0.382 - 0.121 * wave, 0.312 - 0.038 * cos(4 * t), -0.139 + 0.075 * wave)
        if (scatter) {
          const reach = sin(beat * PI)
          left.set(0.203, 0.395, -0.175)
          right.set(0.204 + 0.236 * reach, 0.403 + 0.138 * reach, 0.172 * wave)
          const seed = seeds[0]
          seed.visible = beat < 0.84
          const fall = smooth(beat, 0.38, 0.84)
          seed.position.copy(right)
          seed.position.x += fall * 0.147
          seed.position.y = mix(right.y + 0.06, 0.246, fall)
        } else if (sweep) {
          left.z = -0.258 + 0.158 * wave
          right.z = -left.z
        } else {
          clod.visible = true
          clod.scale.setScalar(0.785)
          clod.position.set(right.x + 0.046, 0.248, right.z)
        }
        break
      }
      case 'reap': {
        const gather = smooth(t, 0.11, 1.46)
        const cut = smooth(t, 1.22, 2.07)
        const lift = smooth(t, 2.18, 2.97)
        const lay = smooth(t, 3, 3.89)
        lean = 0.137 * gather - 0.104 * lift
        bob = -0.086 * (gather - lift)
        look = -0.31 + 0.26 * lift
        turn = 0.291 * lay
        left.set(
          0.188 + 0.264 * gather - 0.208 * lift,
          0.406 + 0.202 * lift - 0.264 * lay,
          -0.112 - 0.178 * lay,
        )
        right.set(
          0.192 + 0.237 * gather - 0.216 * lift,
          0.535 - 0.232 * gather + 0.166 * lift,
          0.306 - 0.186 * cut + 0.16 * lift,
        )
        sickle.visible = true
        sickle.position.copy(right)
        sickle.rotation.set(
          0.41 + 1.15 * (gather - lift),
          0.28 - 0.76 * cut,
          -0.193 - 0.59 * (gather - lift),
          'YXZ',
        )
        sheaf.visible = cut > 0.84
        sheaf.position.copy(left)
        sheaf.rotation.set(-0.08 - 0.95 * lay, 0.18, -0.17)
        break
      }
      case 'thresh': {
        const beat = 0.5 - 0.5 * cos(t * PI * 2)
        const finish = smooth(t, 6.09, 7)
        bob = -0.052 * beat
        lean = 0.067 * beat
        look = -0.294 + 0.445 * finish
        sheaf.visible = true
        sheaf.position.set(0.277 + 0.108 * beat, 0.578 - 0.194 * beat, 0.03)
        sheaf.rotation.set(-0.086, 0.064, -0.32 - 1.36 * beat)
        left.copy(sheaf.position)
        right.copy(sheaf.position)
        left.z -= 0.099
        right.z += 0.099
        seeds.forEach((grain, i) => {
          const fall = (t + 0.093 * i) % 1
          grain.visible = fall > 0.408 && fall < 0.84 && t < 6.6
          grain.position.set(0.654, 0.244 + 0.227 * sin(((fall - 0.408) * PI) / 0.432), 0.12 * (i - 1))
        })
        break
      }
      case 'thanks': {
        if (wetBowl || (id === carrier && s.tick === s.runtime.farm.lastPour)) {
          bowl.visible = true
          bowl.position.set(0.388, 0.514, 0.15)
          if (!wetBowl) bowl.rotation.z = -1.66
          grip(left, -1)
          grip(right, 1)
          look = 0.31
          break
        }
        const nod = sin(PI * smooth(t, 0, 0.81))
        const hello = smooth(t, 0.06, 0.42) - smooth(t, 1.26, 1.88)
        lean = 0.098 * nod
        look = 0.395 - 0.592 * nod
        right.set(0.154, 0.313 + 0.627 * hello, 0.243 + hello * (0.127 + 0.099 * sin(t * 13)))
        left.set(0.152, 0.432, -0.075)
        break
      }
    }
    return { bob, lean, look, turn, probe, pointer, pivot }
  }
  return { props, pose }
}
