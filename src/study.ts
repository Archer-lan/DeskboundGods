import * as T from 'three'
import { type UiFrame, type State } from './contract'
import { ritual } from './ritual'

// Additional inspection angles for the local art review. No change to
// camera bookmarks, game controls or simulation timing.
export function study(
  scene: T.Scene,
  renderer: T.WebGLRenderer,
  cam: T.PerspectiveCamera,
  state: State,
  ui: UiFrame,
  lens: string,
) {
  const a = ritual(state, ui)
  const t = a.time
  const blend = T.MathUtils.smoothstep
  const eye = cam.clone()
  function aim(x: number, y: number, z: number, yaw: number, pitch: number, d: number) {
    const k = d * Math.cos(pitch)
    eye.position.set(x + Math.sin(yaw) * k, y + Math.sin(pitch) * d, z + Math.cos(yaw) * k)
    eye.lookAt(x, y, z)
    eye.updateMatrixWorld()
  }
  if (lens === 'basket') aim(-2.57, 0.44, 2.94, 0.48, 0.4, 3.12)
  else if (lens === 'eyes') aim(-1.2, 0.52, 2.39, -0.28, 0.58, 2.68)
  else if (lens === 'side') aim(-1.2, 0.45, 2.65, 1.29, 0.42, 3.18)
  else if (lens === 'wide') aim(-1.45, 0.45, 2.62, -0.12, 0.54, 6.13)
  else if (lens === 'walk') {
    const distance = blend(t, 0, 3.25)
    aim(
      -1.39,
      0.415,
      0.35 + distance * 2.24,
      0.78 - 0.51 * distance,
      0.28 + 0.12 * distance,
      4.9 - 0.42 * distance,
    )
  } else if (lens === 'stage') {
    const d = blend(t, 1.24, 3.94),
      gaze = blend(t, 4.3, 8.7),
      answer = blend(t, 8.1, 9.8),
      back = blend(t, 10.1, 12.7)
    const home = blend(t, 12.8, 15.8)
    aim(
      -2.28 + 1.07 * d - 1.23 * answer + 0.56 * back + 0.23 * home,
      0.465 + 0.069 * gaze - 0.1 * answer,
      2.83 - 0.23 * d + 1.32 * answer - 1.11 * back,
      0.55 - 0.16 * d - 0.62 * gaze + 0.34 * answer - 0.12 * back,
      0.51 + 0.056 * d + 0.082 * gaze + 0.017 * answer - 0.19 * back,
      4.78 - 0.82 * d - 0.69 * gaze + 3.04 * answer + 0.79 * back + 0.36 * home,
    )
  } else if (lens !== 'desk') throw Error('Unknown inspection angle')
  renderer.render(scene, eye)
  const visible: { name: string; at: number[]; owner: string | null }[] = []
  scene.traverseVisible((o) => {
    if (!o.name || !/rim|basket|altar|dish|eyes|pollen|empty|prayer|offering|ritual/i.test(o.name))
      return
    let owner = null
    for (let p: T.Object3D | null = o; p; p = p.parent)
      if (p.userData.pick) {
        owner = p.userData.pick
        break
      }
    visible.push({ name: o.name, at: o.getWorldPosition(new T.Vector3()).toArray(), owner })
  })
  return {
    visible,
    cues: a,
    at: eye.position.toArray(),
    quaternion: eye.quaternion.toArray(),
    calls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
  }
}
