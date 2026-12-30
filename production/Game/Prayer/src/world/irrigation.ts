import * as T from 'three'
import { along, ROAD_ANGLE, type State } from '../contract'
import { U, SHOAL, channel } from '../hydro'
import { at, Clay, type Paint } from './clay'

// The channel advances in 0.1-H pieces; draw just the occupied runs,
// including any tail already downstream of a newly placed paper edge.
function ditch(scene:T.Scene,paint:Paint) {
  // Soil from the front edge of each furrow to the common overflow notch.
  const inlet=new Clay()
  inlet.box(0xb47b46,-4.85,.011,.739,5.56,.048,.52,.024)
  inlet.box(0x895032,-4.69,.036,.858,4.26,.023,.128,.011)
  for(const x of [-6.5,-4]){
    inlet.box(0x895032,x,.036,.656,.17,.024,.449,.011)
  }
  for(let i=0;i<24;i++){
    const x=-7.5+.214*i
    inlet.ball(i%3===0?0xc58d4e:0xac733e,x,.027,.997+.026*Math.sin(i),.17,.045,.09)
  }
  inlet.ball(0xb17843,-2.66,.024,.896,.321,.021,.284)
  scene.add(inlet.mesh('furrow outlet',paint(),false))
  const lip=new Clay()
  lip.box(0x875530,0,.005,0,1,.024,.24,.011)
  for(const side of [-1,1])lip.box(0xc28b4d,0,.022,side*.153,1,.053,.077,.026)
  const ditchMat=paint()
  const straight=lip.mesh('overflow groove',ditchMat,false)
  const ramp=straight.clone()
  scene.add(straight,ramp)
  const water=new Clay()
  water.box(0x28bacc,0,.029,0,1,.02,.219,.01)
  water.box(0x97e8ee,0,.041,.075,1,.009,.038)
  const part=water.mesh('water front',paint(),false)
  const runs=new T.InstancedMesh(part.geometry,part.material,32)
  runs.frustumCulled=false
  runs.name='channel flow'
  const tmp=new T.Object3D()
  scene.add(runs)

  const edge=6-1.35/Math.cos(ROAD_ANGLE)
  function shape(o:T.Object3D,from:number,to:number,depth:number) {
    const y0=-Math.max(0,from-edge)*depth/(6-edge)
    const y1=-Math.max(0,to-edge)*depth/(6-edge)
    at(o,channel((from+to)/2),(y0+y1)/2)
    o.rotation.z=Math.atan2(y1-y0,to-from)
    o.scale.x=Math.hypot(to-from,y1-y0)
    o.updateMatrix()
  }
  shape(straight,0,edge,0)
  return (s:State)=>{
    const depth=s.runtime.roadRise+(s.seed==='support'?.2:0)
    shape(ramp,edge,6,depth)
    const a=s.water.channel
    let i=0,n=0
    function strip(start:number,end:number) {
      if(end<=start)return
      shape(tmp,start,end,depth)
      runs.setMatrixAt(n++,tmp.matrix)
    }
    while(i<a.length){
      if(a[i]<=0){i++;continue}
      const from=i
      while(i<a.length&&a[i]>0)i++
      strip(.1*from,Math.min(edge,.1*i))
      strip(Math.max(edge,.1*from),.1*i)
    }
    runs.instanceMatrix.needsUpdate=true
    runs.count=n
  }
}

function ford(scene:T.Scene,paint:Paint) {
  // A second crossing on the front side of the low bridge. Both raised
  // approaches are visible whether the central 3-H span is wet or dry.
  const banks=new Clay()
  for(const side of [-1,1]) {
    banks.box(0xd1a477,2*side,-.164,0,1,.338,1.5,.076)
    banks.box(0xe5be87,2*side,-.016,0,.986,.061,1.48,.029)
    for(const x of [-.31,.04,.36])banks.ball(0xb8855c,2*side+x,.017,side*.598,.095,.046,.085)
  }
  banks.box(0xcba373,0,-.086,0,3.06,.19,1.52,.087)
  for(let i=0;i<6;i++){
    const x=i*.458-1.146
    banks.ball(0xefd4a2,x,.007,Math.sin(i)*.224,.268,.019,.235)
  }
  scene.add(at(banks.mesh('ford · 3H',paint(),false),SHOAL,0,ROAD_ANGLE))
  const c=new Clay()
  c.box(0x36c2cb,0,0,0,3,.07,1.5,.034)
  c.ball(0xc1f3e8,-.86,.036,.28,.239,.011,.038)
  c.ball(0xc1f3e8,.94,.036,-.36,.38,.011,.042)
  const pool=c.mesh('shallow crossing',paint(),false)
  pool.material.transparent=true
  pool.material.depthWrite=false
  pool.renderOrder=1
  // Keep the exposed ruler top (y=.05) above this separate shallow pool.
  scene.add(at(pool,SHOAL,.026,ROAD_ANGLE))
  return (s:State)=>{
    const f=Math.min(1,s.water.shoal/(3.6*U))
    pool.visible=f>0
    pool.scale.x=.08+.92*Math.sqrt(f)
    pool.scale.y=.05+.45*f
    pool.material.opacity=.51+.4*f
  }
}

// Shared by the pool, people's hands, floating wood and the high-water mark.
// One bowl reaches the ruts. Three just cover the low pencil deck.
export function bridgeWaterY(s:State) {
  const f=s.water.flood/U
  return f<=1 ? -.32+.325*f : f<3 ? .005+.0175*(f-1) : .041+.095*(f-3)
}

function inundation(scene:T.Scene,paint:Paint) {
  const flooding=new Clay()
  flooding.box(0x25bed3,0,0,0,1.48,.035,1.56,.017)
  flooding.box(0x90f0e0,-.713,.02,0,.035,.009,1.45)
  const wetTracks=flooding.mesh('flood · wheel marks',paint(),false)
  wetTracks.material.transparent=true
  wetTracks.material.depthWrite=false
  wetTracks.material.opacity=.74
  wetTracks.renderOrder=2
  scene.add(at(wetTracks,along(3.23),.025,ROAD_ANGLE))
  const backwash=new Clay()
  // Keep the central eddies around the drifting plank inside the cut-out.
  // Beyond the curved channel, the water only spreads over the low shelves.
  const bankEdge=[[3.85,2.19],[2.5,2.19],[2.22,2.62],[-2.22,2.62],[-2.5,2.19],[-3.85,2.19]]
  const edge=[...bankEdge,...bankEdge.map(([x,z])=>[-x,-z])]
  const sheet=new T.Shape(edge.map(([x,z])=>new T.Vector2(x,z)))
  backwash.add(new T.ShapeGeometry(sheet).rotateX(-Math.PI/2),0x2ac1d1,0,.0165)
  for(const sign of [-1,1]){
    backwash.box(0xa8f7e6,sign*3.169,.017,2.15,1.31,.01,.06)
    backwash.box(0xb2f3ed,sign*3.169,.017,-2.15,1.31,.01,.06)
    backwash.ball(0xa1eeec,sign*1.41,.019,2.53*sign,.626,.007,.047)
  }
  backwash.ball(0x9aeee7,-2.87,.017,.63,.21,.01,.029)
  backwash.ball(0x9aeee7,.67,.017,-1.15,.33,.01,.039)
  const over=backwash.mesh('flood · bridge',paint(),false)
  over.material.transparent=true
  over.material.opacity=.57
  over.material.depthWrite=false
  over.renderOrder=1
  scene.add(at(over,along(7),0,ROAD_ANGLE))

  return (s:State)=>{
    const f=s.water.flood/U
    over.visible=f>0
    const y=bridgeWaterY(s)
    over.position.y=y-.0165
    over.scale.z=Math.min(1,.42+f*.29)
    wetTracks.visible=f>=1
    wetTracks.scale.x=Math.min(1,.11+(f-1)*.54)
    wetTracks.scale.z=Math.min(1,.35+f*.26)
    at(wetTracks,along(3.17-wetTracks.scale.x*.74),Math.max(.011,y-.015),ROAD_ANGLE)
  }
}

function spills(scene:T.Scene,paint:Paint) {
  const c=new Clay()
  c.add(new T.CylinderGeometry(.079,.069,.018,8),0x2fbacb)
  const tile=c.mesh('spilled water',paint(),false)
  let pool=new T.InstancedMesh(tile.geometry,tile.material,512)
  scene.add(pool)
  const tmp=new T.Object3D()
  return (s:State)=>{
    const cells=Object.values(s.water.cells)
    if(cells.length>pool.instanceMatrix.count){
      scene.remove(pool)
      pool.dispose()
      pool=new T.InstancedMesh(tile.geometry,tile.material,cells.length*2)
      scene.add(pool)
    }
    pool.count=cells.length
    pool.frustumCulled=false
    pool.name='water · 0.1H cells'
    for(let i=0;i<cells.length;i++){
      const cell=cells[i]
      const size=Math.min(1,.33+.14*Math.sqrt(cell.amount))
      at(tmp,cell,.016)
      tmp.scale.set(size,Math.min(4,.6+cell.amount/300),size)
      tmp.updateMatrix()
      pool.setMatrixAt(i,tmp.matrix)
    }
    if(cells.length)pool.instanceMatrix.needsUpdate=true
  }
}

export function irrigation(scene:T.Scene,paint:Paint) {
  const update=[ditch(scene,paint),ford(scene,paint),inundation(scene,paint),spills(scene,paint)]
  return (s:State)=>update.forEach(f=>f(s))
}
