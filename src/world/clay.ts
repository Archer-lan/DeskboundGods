import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Point, Target } from '../contract'

// Geometry in a batch uses local Three coordinates. Conversion of table
// coordinates happens once, at the pose of the whole object.
export function at<TObject extends T.Object3D>(o: TObject, p: Point, y = 0, angle = 0) {
  o.position.set(p.x, y, -p.z)
  o.rotation.y = angle
  return o
}

export function interactive<TObject extends T.Object3D>(o: TObject, id: Target) {
  o.userData.pick = id
  o.userData.anchor = true
  return o
}

type RGB = number
export const TAU = Math.PI * 2
export type Paint = (style?: 'wood' | 'clay') => T.MeshStandardMaterial

// Parts that always move together share one draw and one shadow draw.
// Only the pickable part, e.g. a protruding biscuit, gets its own material.
export class Clay {
  private parts: T.BufferGeometry[] = []

  add(g: T.BufferGeometry, color: RGB, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (g.index) g = g.toNonIndexed()
    if (rx || ry || rz)
      g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')))
    g.translate(x, y, z)
    g.deleteAttribute('uv')
    const rgb = new T.Color(color)
    const colors = new Float32Array(g.getAttribute('position').count * 3)
    for (let i = 0; i < colors.length; i += 3) rgb.toArray(colors, i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    this.parts.push(g)
  }

  box(
    color: RGB,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    this.add(
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
      color,
      x,
      y,
      z,
      rx,
      ry,
      rz,
    )
  }

  ball(color: RGB, x: number, y: number, z: number, rx: number, ry = rx, rz = rx) {
    this.add(new T.SphereGeometry(1, 12, 8).scale(rx, ry, rz), color, x, y, z)
  }

  cylinder(
    color: RGB,
    x: number,
    y: number,
    z: number,
    top: number,
    bottom: number,
    h: number,
    n = 24,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    this.add(new T.CylinderGeometry(top, bottom, h, n), color, x, y, z, rx, ry, rz)
  }

  ring(color: RGB, x: number, y: number, z: number, r: number, tube: number, rx = TAU / 4, ry = 0) {
    this.add(new T.TorusGeometry(r, tube, 6, 24), color, x, y, z, rx, ry)
  }

  mesh(name: string, material: T.MeshStandardMaterial, cast = true) {
    const g = mergeGeometries(this.parts)
    this.parts = []
    const obj = new T.Mesh(g, material)
    obj.name = name
    obj.castShadow = cast
    obj.receiveShadow = true
    return obj
  }
}
