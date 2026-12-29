import type { ActorId, Point } from './contract'

export interface Victim {
  id: ActorId
  kind: 'drift' | 'cling'
  stage: 'water' | 'climb' | 'rest' | 'safe'
  start: Point
  bank: Point
  progress: number
  rescuedBy: 'self' | 'player' | ActorId | null
  landed: number
  restUntil: number
}
export interface Hazard {
  start: number
  end: number
  victims: Victim[]
  helper: ActorId | null
  target: ActorId | null
  trust: number
  fear: number
  safeTrips: number
  remembered: ActorId[]
  joint: boolean
  fieldResolved: boolean
  roadResolved: boolean
  mural: boolean
}
export const initHazard = (): Hazard => ({
  start: -1,
  end: -1,
  victims: [],
  helper: null,
  target: null,
  trust: 1,
  fear: 0,
  safeTrips: 0,
  remembered: [],
  joint: false,
  fieldResolved: false,
  roadResolved: false,
  mural: false,
})
