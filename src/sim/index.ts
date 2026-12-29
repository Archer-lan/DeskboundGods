import { createSchedule } from './schedule'
import { collectible, evacuate, relay } from './board'
import { haul } from './haul'
import { phase, record } from './state'
import { village } from './village'
import { flow } from '../water'
import { farm } from './farm'
import { inspectRoad, waitAtFlood } from './flood'
import { construct, returnHelper } from './construction'
import { feast } from './feast'
import { claimed, needsFood, reserve, reserved } from './town'
import { beforeInspect, rescue } from './emergency'
import { eventProgress, gratitude } from './gratitude'

export { create } from './state'
export { dispatch } from './board'
export { bridgePose, evaluate, ground, lightOnly, lit, toolHeights, valid } from './geometry'

export const step = createSchedule({
  collectible,
  evacuate,
  relay,
  haul,
  phase,
  record,
  village,
  flow,
  farm,
  inspectRoad,
  waitAtFlood,
  construct,
  returnHelper,
  feast,
  claimed,
  needsFood,
  reserve,
  reserved,
  beforeInspect,
  rescue,
  eventProgress,
  gratitude,
})
