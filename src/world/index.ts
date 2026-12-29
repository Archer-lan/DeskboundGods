import type * as T from 'three'
import type { State, UiFrame } from '../contract'
import { pools } from './light'
import { terrain } from './terrain'
import { scenery } from './scenery'
import { village } from './village'
import { tools } from './tools'
import { lamps } from './lamps'
import { overlays } from './debug'
import { vessels } from './vessels'
import { stationery } from './stationery'
import { fields } from './fields'
import { irrigation } from './irrigation'
import { sunlight } from './sun'
import { feast } from './feast'
import { buildings } from './buildings'
import { rescue } from './rescue'

/** Rendering only. World state and input ownership stay with the simulation. */
export function createWorld(scene: T.Scene) {
  const { paint, update: lighting } = pools()
  const ground = terrain(scene, paint)
  scenery(scene, paint)
  const settlement = village(scene, paint)
  const props = tools(scene, paint)
  const lights = lamps(scene, paint)
  const containers = vessels(scene, paint)
  const extras = stationery(scene, paint)
  const plots = fields(scene, paint)
  const water = irrigation(scene, paint)
  const sunlightFX = sunlight(scene, paint)
  const houses = buildings(scene, paint)
  const supper = feast(scene, paint)
  const safety = rescue(scene, paint)
  const debug = overlays(scene)
  return {
    paint,
    update(s: State, ui: UiFrame) {
      lighting(s)
      ground(s)
      settlement(s, ui)
      props(s, ui)
      lights(s, ui)
      containers(s, ui)
      extras(s, ui)
      plots(s)
      water(s)
      sunlightFX(s, ui)
      houses(s, ui)
      supper(s, ui)
      safety(s)
      debug(s, ui)
    },
  }
}
