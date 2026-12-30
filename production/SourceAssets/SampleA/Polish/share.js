// A chip and a toasted edge identify the same biscuit on both sides of the
// collect event. Reuse each villager's existing meal mesh. Never spawn food.
import * as T from 'three'
import {Clay} from '../../../Game/Prayer/src/world/clay.ts'
import {PEOPLE} from '../../../Game/Prayer/src/contract.ts'

function sixth(i){
  const clay=new Clay(), half=Math.PI/6
  const edge=(radius,y,angle)=>[radius*Math.cos(angle)-.155,y,radius*Math.sin(angle)]
  // A 60 degree sector with two short, uneven edges where the biscuit broke.
  const level=(r,y)=>[[-.155,y,0],[-.10,y,-.043],[-.063,y,-.041],[-.013,y,-.088],
    ...[-1,-.5,0,.5,1].map(a=>edge(r,y,half*a)),
    [-.029,y,.069],[-.051,y,.069],[-.085,y,.032]]
  function layer(r0,y0,r1,y1,color){
     const a=level(r0,y0),b=level(r1,y1)
     const flat=[]
     for(let j=0;j<a.length;j++){
        const k=(j+1)%a.length
        flat.push(...a[j],...b[j],...a[k],...a[k],...b[j],...b[k])
        flat.push(.025,y0,0,...a[j],...a[k],.025,y1,0,...b[k],...b[j])
     }
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(flat,3))
     g.computeVertexNormals()
     clay.add(g,color)
  }
  layer(.312,-.0745,.306,-.004,0xca6e2d)
  layer(.321,-.004,.295,.0745,0xffbf59)
  // Five chips on the original. The sixth piece gets the plain edge.
  if(i!==3)clay.ball(0x7c422c,.021+.031*Math.sin(i*3),.079,.024*Math.cos(i*1.4),.041,.026,.041)
  const g=clay.mesh('Share',null).geometry
  g.name='Biscuit share '+i
  g.rotateZ(-.81)
  return g
}
const shares=PEOPLE.map((_,i)=>sixth(i))
export function mealShape(s,id,index,held,portion,motion,t){
  if(id!=='braids')held.geometry=portion.geometry
  if(motion!=='eat'||!held.visible||s.night.setup||s.runtime.meal<0||s.tick-s.runtime.meal>=64)return
  // Mixed meals keep the original portion when the source for that
  // particular villager isn't known. Shared visuals never affect the ledger.
  if(!s.log.some(e=>e.step===s.runtime.meal&&e.kind==='collect'&&e.source==='gift'&&e.served===6))return
  held.geometry=shares[index]
  if(id!=='braids'){
    // Put the last bite down before that same hand rises for the salute.
    held.scale.multiplyScalar(1-T.MathUtils.smoothstep(t,1.21,1.48))
    if(held.scale.x<.001)held.visible=false
  }
}
