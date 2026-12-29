import * as T from 'three'
import { LAND, type State } from '../contract'
import { lightOnly } from '../sim/geometry'
import type { Paint } from './clay'
import { SUN_SLOTS } from './sun'
import { TABLE, STORE } from '../night'

// The lamp pivots at a fixed point. Cache the static blockers at table height,
// leaving the exact circle and soft penumbra to the material. This also keeps
// the lit road legible when the renderer's shadow maps are disabled.
export function pools() {
  const w = LAND.width * 6,
    h = LAND.depth * 6
  const data = new Uint8Array(w * h)
  const coverage = new T.DataTexture(data, w, h, T.RedFormat)
  coverage.minFilter = coverage.magFilter = T.LinearFilter
  const uniforms = {
    coverageMask: { value: coverage },
    beam: { value: new T.Vector3() },
    posts: { value: [new T.Vector2(), new T.Vector2(), new T.Vector2()] },
    palmSun: { value: Array.from({ length: SUN_SLOTS }, () => new T.Vector3()) },
    postCount: { value: 0 },
    supper: { value: new T.Vector2() },
  }
  let maskFor = ''

  const paint: Paint = (style = 'clay') => {
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.84 })
    m.customProgramCacheKey = () => `table-r3-${style}`
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader =
        'varying vec3 tablePos;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `#include <project_vertex>
        #ifdef USE_INSTANCING
          tablePos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        #else
          tablePos=(modelMatrix*vec4(transformed,1.)).xyz;
        #endif`,
        )
      shader.fragmentShader =
        `varying vec3 tablePos;
        uniform sampler2D coverageMask;
        uniform vec3 beam;
        uniform vec2 posts[3];
        uniform vec3 palmSun[${SUN_SLOTS}];
        uniform int postCount;
        uniform vec2 supper;
      ` +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        vec2 p=tablePos.xz*vec2(1.,-1.);
        vec2 uvBoard=p/vec2(${LAND.width}.,${LAND.depth}.)+0.5;
        float clear=mix(texture2D(coverageMask,uvBoard).r,1.,smoothstep(.36,1.8,tablePos.y));
        float d=length(p-beam.xy);
        float mainPool=(1.-smoothstep(9.4,10.4,d))*beam.z*clear;
        float smallPool=0.;
        for(int i=0;i<3;i++){
          if(i<postCount) {
            float f=length(p-posts[i]);
            smallPool=max(smallPool,(1.-smoothstep(3.6,4.2,f))*(1.-.055*f));
          }
        }
        // The table falls into shade behind the channel. A light crossing that
        // section reveals the tracks. This gradient isn't used by the sim.
        float shade=(1.-smoothstep(2.,6.7,length(p-vec2(8.95,3.95))))*(1.-smoothstep(.4,1.4,tablePos.y));
        vec3 daylight=mix(vec3(.91,.94,1.),vec3(.34,.42,.63),shade);
        float sunlight=0.;
        for(int i=0;i<${SUN_SLOTS};i++){
          if(palmSun[i].z>.5) {
            float r=length(p-palmSun[i].xy);
            sunlight=max(sunlight,1.-smoothstep(3.82,4.18,r));
          }
        }
        float lit=max(max(mainPool,smallPool),sunlight);
        outgoingLight*=mix(daylight,vec3(1.),lit);
        outgoingLight+=diffuseColor.rgb*vec3(1.,.72,.36)*
           (.40*mainPool+.83*smallPool+.18*mainPool*(1.-smoothstep(0.,9.8,d)));
        outgoingLight+=diffuseColor.rgb*vec3(.79,.47,.095)*sunlight;
        // Local, seated-height firelight. This never lights the far road.
        if(supper.x>0.){
          vec2 table=p-vec2(${TABLE.x},${TABLE.z});
          float flame=1.-smoothstep(.9,3.8,length(table*vec2(.84,1.16)));
          vec2 path=p-vec2(${STORE.x},${STORE.z});
          float lane=1.-smoothstep(.45,2.47,length(path*vec2(1.,.71)));
          float glow=max(flame,.65*lane*supper.y)*supper.x;
          vec3 fromLamp=vec3(-table.x,.83-tablePos.y,table.y);
          vec3 key=mat3(viewMatrix)*normalize(fromLamp+vec3(.12,.24,0.));
          float facing=.57+.63*max(0.,dot(normal,key));
          outgoingLight+=diffuseColor.rgb*vec3(1.,.61,.286)*glow*facing;
          outgoingLight+=vec3(.018,.006,.0004)*pow(flame,3.)*supper.x;
        }
        ${
          style === 'wood'
            ? `
          float grain=p.y*12.+.65*sin(.83*p.x+.53*p.y)+.14*sin(p.x*2.);
          float plank=fract((p.y+13.)/3.25);
          outgoingLight*=.986+.027*sin(grain)+.017*sin(3.1*grain)+.031*sin(floor((p.y+13.)/3.25)*2.);
          outgoingLight*=.79+.21*smoothstep(.001,.014,abs(plank-.5));
        `
            : ''
        }
        #include <opaque_fragment>`,
        )
    }
    return m
  }

  function update(s: State) {
    const n = s.night
    const cup = s.water.held === 'cup' ? 'moving' : s.water.cup.x + ',' + s.water.cup.z
    const key =
      cup +
      '|' +
      [
        ...n.homes,
        n.granary.done >= 0 ? n.granary.pose : null,
        n.station.done >= 0 ? n.station.pose : null,
      ]
        .map((p) => (p ? p.x + ',' + p.z + ',' + p.angle : '-'))
        .join('|')
    if (maskFor !== key) {
      const probe = { ...s, on: true, light: { x: 0, z: 0 } }
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          probe.light.x = (i + 0.5) / 6 - LAND.width / 2
          probe.light.z = (j + 0.5) / 6 - LAND.depth / 2
          data[i + w * j] = lightOnly(probe, probe.light) ? 255 : 0
        }
      coverage.needsUpdate = true
      maskFor = key
    }
    uniforms.beam.value.set(s.light.x, s.light.z, Number(s.on))
    uniforms.supper.value.set(n.setup > 0 ? (s.on ? 0.1 : 1) : 0, Math.min(1, n.setup / 80))
    uniforms.postCount.value = s.lamps.length
    s.lamps.forEach((p, i) => uniforms.posts.value[i].set(p.x, p.z))
    uniforms.palmSun.value.forEach((v, i) => {
      const q = i === 0 ? s.water.sun : s.water.priorSuns[i - 1]
      if (s.on && q && s.tick <= q.until) v.set(q.at.x, q.at.z, 1)
      else v.z = 0
    })
  }
  return { paint, update }
}
