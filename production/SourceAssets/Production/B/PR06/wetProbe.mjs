// Offline, isolated shader test using the real game shade hook and GLB.
import {createRequire} from 'node:module'
import {writeFileSync,readFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const dir=fileURLToPath(new URL('.',import.meta.url))
const game=resolve(dir,'../../../../Game')
const req=createRequire(resolve(game,'Prayer/package.json'))
const {chromium}=req('playwright-core')
const exe=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(a=>a&&existsSync(a))
const bundle=req('esbuild').buildSync({stdin:{resolveDir:dir,contents:`
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {pools} from '../../../../Game/Prayer/src/world/light.ts'
import {setupWet} from './wet.js'
window.shot=async function(data){
  const glb=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
  const model=await new GLTFLoader().parseAsync(glb.buffer,'')
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  const w=500,h=428
  r.setSize(w*3,h)
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.43,1.43,1.23,-1.23,.05,50)
  camera.position.set(.14,4.8,1.62)
  camera.lookAt(0,0,0)
  const shade=pools().paint()
  const item=new T.Group()
  const ref=new T.Mesh(new T.BoxGeometry(2.55,.10,2.10),shade.clone())
  ref.material.visible=false
  const patch=new T.Mesh(new T.BoxGeometry(2.45,.015,2.02),shade)
  patch.name='absorbed into paper'
  item.add(ref,patch)
  const paper=model.scene
  paper.position.y=-.05
  ref.add(paper)
  scene.add(item,new T.AmbientLight(0xffffff,3.0))
  const key=new T.DirectionalLight(0xfffeef,.7)
  key.position.set(1,4,2)
  scene.add(key)
  scene.background=new T.Color(0x563526)
  paper.traverse(o=>{if(o.isMesh){
    o.material=o.material.clone()
    o.material.onBeforeCompile=shade.onBeforeCompile
    o.material.customProgramCacheKey=shade.customProgramCacheKey
  }})
  const update=setupWet(paper,ref)
  const frames=[]
  const gl=r.getContext()
  r.setScissorTest(true)
  for(const [i,f] of [.135,.66,1].entries()){
    patch.scale.set(f,1,f)
    patch.position.set(-1.218*(1-f),0,-.985*(1-f))
    update()
    r.setScissor(w*i,0,w,h)
    r.setViewport(w*i,0,w,h)
    r.render(scene,camera)
    const bytes=new Uint8Array(4*w*h)
    gl.readPixels(w*i,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
    let blue=0
    for(let p=0;p<bytes.length;p+=4)if(bytes[p]+18<bytes[p+2])blue++
    const j=4*(Math.floor(h/2)*w+Math.floor(w/2))
    frames.push({f,blue,center:[...bytes.slice(j,j+3)],triangles:r.info.render.triangles,calls:r.info.render.calls})
  }
  return {frames,image:r.domElement.toDataURL().split(',')[1]}
}`},bundle:true,platform:'browser',write:false,nodePaths:[resolve(game,'Prayer/node_modules'),resolve(game,'node_modules')]}).outputFiles[0].text
const browser=await chromium.launch({headless:true,executablePath:exe,args:['--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader','--disable-sync']})
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('console',msg=>{if(msg.type()==='error'){errors.push(msg.text());console.error(msg.text())}})
 page.on('pageerror',msg=>errors.push(msg.message))
 await page.addScriptTag({content:bundle})
 const result=await page.evaluate(data=>window.shot(data),readFileSync(resolve(dir,'PR06-play.glb')).toString('base64'))
 const {frames,image}=result
 console.log(frames)
 assert.deepEqual(errors,[])
 assert.ok(frames[0].blue>0&&frames[1].blue>frames[0].blue*10&&frames[2].blue>frames[1].blue*1.8)
 assert.ok(frames.every(t=>t.calls===1&&t.triangles===900))
 writeFileSync(resolve(dir,'PR06-moisture.png'),Buffer.from(image,'base64'))
 writeFileSync(resolve(dir,'PR06-moisture.json'),JSON.stringify({setup:'Isolated Three check. R4b paint hook with neutral inspection lights and exact paper transform, three absorption rectangles.',frames},null,2)+'\n')
}finally{await browser.close()}
