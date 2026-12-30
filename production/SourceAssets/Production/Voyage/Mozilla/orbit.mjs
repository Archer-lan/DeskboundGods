import {sha} from './firefox.mjs'
import {fileURLToPath} from 'node:url'
export async function route({p,row,frame,mark,snap,advance,tickTo}){
 row.routeDriver=sha(fileURLToPath(import.meta.url))
 row.clock='Manual 20 Hz simulation with real Bidi gestures and browser-clock camera'
 await p.click('#whole');await tickTo(p,253)
 const corners=async label=>{
    const result=await p.evaluate(()=>{
      const camera=__desk.snapshot().camera
      const vertices=[[-19,-13],[19,-13],[19,13],[-19,13]].map(([x,z])=>__desk.screen({x,z},0))
      return {vertices,camera,inside:vertices.every(q=>q.x>=0&&q.y>=0&&q.x<=innerWidth&&q.y<=innerHeight)}
    })
    ;(row.views??={})[label]=result
    mark(label+' contains the entire desktop',result.inside)
    await frame(label)
 }
 const ready=()=>p.waitForFunction(()=>__desk.snapshot().camera.pitch===60&&__desk.snapshot().camera.zoom>=52.5)
 await p.click('#atlas');await ready();await corners('wide')
 const turn=async dx=>{
    const x=dx<0?1630:110
    await p.mouse.move(x,420);await p.mouse.down({button:'right'})
    await p.mouse.move(x+dx,420,{steps:14});await p.mouse.up({button:'right'});await advance(p,1)
 }
 await turn(-474);await corners('side')
 mark('east',Math.abs(row.views.side.camera.yaw-90)<1)
 await turn(-473);await corners('rear')
 mark('reverse',Math.abs(row.views.rear.camera.yaw)>179)
 await p.keyboard.press('Home')
 await p.waitForFunction(()=>{const a=__desk.snapshot().camera.yaw;return a>71&&a<140})
 await p.click('#pause')
 const before=await snap(p)
 mark('in flight',before.paused&&Math.abs(before.camera.yaw)>10)
 await p.send('browsingContext.reload',{context:p.context,wait:'complete'})
 await p.ready()
 const after=await snap(p)
 mark('paused on same frame',after.paused&&after.s.tick===before.s.tick&&Math.abs(after.camera.yaw-before.camera.yaw)<.01)
 row.restored={before:before.camera,after:after.camera}
 await p.click('#resume')
 await p.waitForFunction(()=>__desk.snapshot().camera.yaw===0&&__desk.snapshot().camera.zoom===32)
 await frame('back')
 const switcher=await p.evaluate(()=>__desk.anchors().switch)
 await p.mouse.click(switcher.x,switcher.y);await advance(p,28)
 mark('switch works after restore',!(await snap(p)).s.on)
 await p.keyboard.press('v');await ready()
 await corners('dusk')
 await p.keyboard.press('v')
 await p.waitForFunction(()=>__desk.snapshot().camera.zoom===32)
 mark('keyboard return',Math.abs((await snap(p)).camera.pitch-38)<.01)
}
