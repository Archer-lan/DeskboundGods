import * as T from 'three'
import { LAND } from '../contract'
import { at, Clay, TAU, type Paint } from './clay'

export function cottage(paint: Paint) {
  const c = new Clay()
  c.box(0xac8365, 0, 0.15, 0, 2.42, 0.3, 2.42, 0.13)
  c.box(0xffebc6, 0, 0.96, 0, 2.34, 1.6, 2.31, 0.16)
  const gable = new T.Shape([
    new T.Vector2(-1.14, 1.62),
    new T.Vector2(1.14, 1.62),
    new T.Vector2(0, 2.45),
  ])
  c.add(
    new T.ExtrudeGeometry(gable, {
      depth: 2.2,
      bevelSize: 0.045,
      bevelThickness: 0.045,
      bevelSegments: 1,
    }),
    0xffebc6,
    0,
    0,
    -1.1,
  )
  for (const side of [-1, 1]) {
    c.box(0xc44f38, 0.7 * side, 2.05, 0, 1.8, 0.23, 2.78, 0.11, 0, 0, -0.57 * side)
    for (let i = -2; i <= 2; i++)
      c.box(
        i % 2 ? 0xf77654 : 0xea6246,
        0.72 * side,
        2.15,
        i * 0.537,
        1.77,
        0.27,
        0.57,
        0.13,
        0,
        0,
        -0.57 * side,
      )
  }
  c.box(0xe75d3b, 0, 2.6, 0, 0.42, 0.32, 2.8, 0.15)
  c.box(0xffdcac, 0.72, 2.36, -0.65, 0.43, 0.92, 0.43, 0.07)
  c.box(0xffe4bb, 0.72, 2.83, -0.65, 0.57, 0.21, 0.57, 0.075)
  c.box(0x754736, 0.72, 2.94, -0.65, 0.32, 0.04, 0.32)
  c.box(0x814631, -0.41, 0.76, 1.155, 0.85, 1.24, 0.15, 0.07)
  c.cylinder(0x814631, -0.41, 1.32, 1.155, 0.426, 0.426, 0.15, 16, TAU / 4)
  c.box(0xb67649, -0.41, 0.76, 1.22, 0.68, 1.2, 0.08, 0.04)
  c.cylinder(0xb67649, -0.41, 1.32, 1.22, 0.34, 0.34, 0.08, 16, TAU / 4)
  c.ball(0x4d3022, -0.19, 0.83, 1.28, 0.073)
  c.box(0x8a5136, 0.57, 0.96, 1.16, 0.65, 0.76, 0.14, 0.07)
  c.box(0xffc45a, 0.57, 0.96, 1.238, 0.52, 0.63, 0.04, 0.02)
  c.box(0x87492f, 0.57, 0.96, 1.268, 0.058, 0.65, 0.048)
  c.box(0x87492f, 0.57, 0.96, 1.268, 0.56, 0.062, 0.048)
  c.box(0xd8bb91, -0.41, 0.08, 1.36, 1.09, 0.15, 0.46, 0.06)
  return c.mesh('cottage', paint())
}

function gardens(scene: T.Scene, paint: Paint) {
  // Broad colour patches keep the three roofs separate from the workshop area.
  const yards = new Clay()
  for (const [i, p] of LAND.houses.entries()) {
    yards.ball(i === 1 ? 0x97ad53 : 0xa9bd61, p.x, -0.096, -p.z, 2.04, 0.135, 1.96)
    for (const sign of [-1, 1]) {
      yards.ball(0x8ca944, p.x + sign * 1.25, 0.17, -p.z + 1.03, 0.41, 0.4, 0.45)
      yards.ball(0xb5c856, p.x + sign * 1.4, 0.11, -p.z + 1.25, 0.23, 0.23, 0.28)
    }
  }
  for (const [x, z, h] of [
    [-2.36, 6.6, 1.9],
    [1.47, 6.48, 1.65],
    [3.65, 6.61, 1.29],
  ]) {
    yards.cylinder(0x96613e, x, 0.55 * h, -z, 0.18, 0.28, h, 8)
    yards.ball(0x789946, x, h, -z, 0.89, 0.91, 0.88)
    yards.ball(0x92b14b, x - 0.39, h - 0.05, -z + 0.34, 0.59, 0.56, 0.58)
    yards.ball(0xa0b853, x + 0.4, h + 0.1, -z + 0.27, 0.57, 0.66, 0.63)
  }
  scene.add(yards.mesh('yards', paint()))
}

function leftSide(scene: T.Scene, paint: Paint) {
  const field = new Clay()
  for (let i = 0; i < 6; i++) {
    const x = -8.05 + i * 0.84
    field.cylinder(0xad794a, x, 0.273, -2.08, 0.094, 0.106, 0.55, 8)
  }
  field.box(0xc5915c, -5.95, 0.313, -2.1, 4.45, 0.17, 0.095, 0.037)
  scene.add(field.mesh('field fence', paint()))
}

function rightSide(scene: T.Scene, paint: Paint) {
  const b = new Clay()
  for (const y of [0.185, 0.906]) b.box(0x3c687e, 0, y, 0, 6.7, 0.178, 4.4, 0.086)
  b.box(0xf4ddb9, 0.03, 0.54, 0, 6.41, 0.62, 4.12, 0.13)
  b.box(0x32566c, -3.22, 0.536, 0, 0.27, 0.88, 4.35, 0.13)
  b.box(0xbb5244, 0.64, 0.515, 2.33, 0.46, 0.06, 1, 0.027)
  scene.add(at(b.mesh('book · fixed', paint()), LAND.book))

  const tin = new Clay()
  tin.box(0xab4938, 0, 0.75, 0, 4, 1.5, 3.8, 0.3)
  tin.box(0xffd283, 0, 1.437, 0, 4.02, 0.17, 3.82, 0.085)
  tin.box(0x703633, 0, 1.5, 0, 3.82, 0.07, 3.61, 0.034)
  tin.box(0xffc48e, 0, 0.39, 0, 4.01, 0.14, 3.812, 0.066)
  for (let i = 0; i < 3; i++)
    for (let k = 0; k < 3; k++) {
      const x = (i - 1) * 1.14,
        z = (k - 1) * 1.095
      tin.cylinder(0xf5ad53, x, 1.57, z, 0.554, 0.54, 0.23, 14)
      tin.cylinder(0xffcb76, x, 1.696, z, 0.47, 0.49, 0.055, 14)
      for (let j = 0; j < 3; j++)
        tin.ball(
          0x985539,
          x + 0.25 * Math.cos(2 * j + i),
          1.72,
          z + 0.25 * Math.sin(2 * j + i),
          0.078,
          0.047,
          0.076,
        )
    }
  tin.box(0xb94d3d, 0, 2.03, -1.76, 4.02, 1.41, 0.21, 0.098, -0.24)
  tin.box(0xffda98, 0, 2.03, -1.64, 3.74, 1.15, 0.074, 0.034, -0.24)
  scene.add(at(tin.mesh('open biscuit tin · fixed', paint()), { x: 16.3, z: 9.2 }))
}

export function scenery(scene: T.Scene, paint: Paint) {
  gardens(scene, paint)
  leftSide(scene, paint)
  rightSide(scene, paint)
}
