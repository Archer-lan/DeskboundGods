import * as T from 'three'
import { LAND, PEOPLE, STEP, type State } from '../contract'
import type { ritual } from '../ritual'
import { TAU, at } from './clay'

// All light here belongs to the display. It never enters the lamp, road,
// farming or sunlight checks. No extra pick target attaches to the altar.
export function wish(scene: T.Scene) {
  const root = at(new T.Group(), LAND.altar)
  root.name = 'shrine · reflected light'
  scene.add(root)
  // Keep this light registered between gestures so Three.js does not
  // recompile every material when the child joins or releases their hands.
  const bounce = new T.PointLight(0xffcf79, 0, 2.08, 0.88)
  bounce.position.set(0, 0.77, 0.018)
  root.add(bounce)

  const count = 10
  const disc = new T.CircleGeometry(1, 20)
  const geometry = new T.InstancedBufferGeometry()
  geometry.index = disc.index
  geometry.setAttribute('position', disc.getAttribute('position'))
  const centre = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4)
  const light = new T.InstancedBufferAttribute(new Float32Array(count * 2), 2)
  geometry.setAttribute('centre', centre.setUsage(T.DynamicDrawUsage))
  geometry.setAttribute('light', light.setUsage(T.DynamicDrawUsage))
  geometry.instanceCount = count
  const faces = PEOPLE.map(() => new T.Vector3())
  const silk = new T.ShaderMaterial({
    uniforms: { faces: { value: faces } },
    transparent: true,
    depthTest: true,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `
      uniform vec3 faces[6];
      attribute vec4 centre;
      attribute vec2 light;
      varying vec2 radius, intensity;
      void main(){
        vec4 eye=modelViewMatrix*vec4(centre.xyz,1.);
        float scale=mix(1.,.72+1.42*smoothstep(4.,31.,-eye.z),light.y);
        intensity=light;
        // Let the children and neighbours look up without a bright fleck
        // sliding over either eye. Test in view space for rotated cameras.
        if(light.y>.5){
          for(int i=0;i<6;i++){
            vec3 face=(viewMatrix*vec4(faces[i],1.)).xyz;
            if(face.z<eye.z&&eye.z<-.1){
              float d=length(eye.xy*(face.z/eye.z)-face.xy);
              intensity.x*=smoothstep(.115,.255,d);
            }
          }
        }
        eye.xy+=position.xy*centre.w*scale*vec2(1.,.88+.38*light.y);
        radius=position.xy;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      varying vec2 radius, intensity;
      void main(){
        float r=dot(radius,radius);
        float falloff=pow(max(0.,1.-r),3.);
        float seed=(1.-smoothstep(.004,.092,r))*intensity.y;
        vec3 honey=mix(vec3(1.,.47,.033),vec3(1.,.94,.47),seed);
        float alpha=intensity.x*(.22*falloff+.92*seed);
        gl_FragColor=vec4(honey,min(alpha,1.));
        #include <colorspace_fragment>
      }`,
  })
  const dust = new T.Mesh(geometry, silk)
  dust.name = 'prayer · pollen'
  dust.raycast = () => {}
  dust.frustumCulled = false
  dust.visible = false
  root.add(dust)

  return (s: State, c: ReturnType<typeof ritual>, hasOffering: boolean) => {
    const { smoothstep: smooth } = T.MathUtils
    const age = c.time - STEP * Math.max(s.runtime.lastPrayer, s.replay)
    const later = hasOffering ? 0.63 * smooth(age, 0.1, 0.74) * (1 - smooth(age, 1.39, 2.83)) : 0
    const open = c.seated ? c.glow : 0
    const safe = s.hazard.start < 0 || s.hazard.end >= 0
    const response = safe && s.night.setup === 0 ? 0.38 * c.thanks : 0
    const pulse = Math.max(open, later)
    const amount = Math.max(pulse, response)
    bounce.intensity = amount * (s.on ? 0.37 : 0.31)
    dust.visible = pulse > 0.001
    if (!dust.visible) return amount

    // One broad, feathered reflection at the lip. The other nine points
    // drift independently from the rim, following a repeatable motion even
    // when a replay is paused, scrubbed or resumed from a save.
    for (let i = 0; i < faces.length; i++) {
      const id = PEOPLE[i],
        person = s.people[id]
      faces[i].set(person.x, id === 'child' ? 0.566 : 0.786, -person.z)
    }
    const t = c.time
    const start = hasOffering ? 0.518 : 0.451
    centre.setXYZW(0, 0, start + 0.041, 0, 0.78)
    light.setXY(0, 0.8 * pulse, 0)
    const rise = hasOffering ? 1.0 : 1.02 + 0.21 * c.gaze
    for (let i = 1; i < count; i++) {
      const phase = (t / (1.64 + 0.124 * (i % 4)) + 0.618034 * i) % 1
      const a = TAU * (i * 0.382) + 0.27 * Math.sin(phase * 5 + i)
      const r = (0.337 + 0.022 * (i % 3)) * (1 - 0.28 * phase) + 0.057 * Math.sin(phase * 6 + 0.68 * i)
      const fade = smooth(phase, 0, 0.135) * (1 - smooth(phase, 0.58, 1))
      const drift = 0.173 * phase * Math.sin(i + phase * 3) + 0.133 * phase * Math.sin(a)
      const h = rise * phase * (0.75 + 0.145 * (i % 3)) + 0.036
      const size = (0.074 + 0.013 * (i % 3)) * (0.73 + 0.27 * fade)
      centre.setXYZW(i, r * Math.sin(a) + drift, start + h, r * Math.cos(a) + 0.024 * phase, size)
      light.setXY(i, pulse * fade, 1)
    }
    centre.needsUpdate = light.needsUpdate = true
    return amount
  }
}
