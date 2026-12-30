// node visibilityTest.mjs. Actual makeBasket(), Three.js and a local browser.
// No external page, server, image, model or fixture.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
const here=new URL('./',import.meta.url),game=new URL('../../../Game/',here)
const require=createRequire(new URL('package.json',game))
const {chromium}=require('playwright-core')
const {buildSync}=require('esbuild')
const files=['visibility.js','visibilityTest.mjs','../../../Game/src/actors/models.ts','../../../Game/src/world/clay.ts']
const sources=Object.fromEntries(files.map(f=>[
  f,createHash('sha256').update(readFileSync(new URL(f,here))).digest('hex')
]))
const bundle=buildSync({
  stdin:{resolveDir:fileURLToPath(here),contents:`
    import * as T from 'three'
    import {makeBasket} from '../../../Game/src/actors/models.ts'
    import {measurePalm} from './visibility.js'
    window.lab={T,makeBasket,measurePalm}
  `},
  nodePaths:[fileURLToPath(new URL('node_modules/',game))],
  bundle:true,platform:'browser',format:'iife',minify:true,write:false
})
const executablePath=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(f=>f&&existsSync(f))
const browser=await chromium.launch({headless:true,executablePath,
  args:['--no-first-run','--disable-background-networking','--disable-sync','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:800,height:600},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const results=await page.evaluate(()=>{
    const {T,makeBasket,measurePalm}=window.lab
    const w=400,h=300
    const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true})
    document.body.append(renderer.domElement)
    renderer.setSize(w,h)
    const gl=renderer.getContext()
    const scene=new T.Scene(),anchor=new T.Group(),basket=makeBasket()
    anchor.add(basket)
    scene.add(anchor,new T.HemisphereLight(0xffffff,0xffffff,Math.PI))
    const camera=new T.OrthographicCamera(-.625,.625,.46875,-.46875,.01,12)
    const face=(x,y,z)=>{
      camera.position.set(x,y,z)
      camera.up.set(0,0,-1)
      camera.lookAt(0,0,0)
    }
    const cream=new T.MeshBasicMaterial({color:0xf9e6bf})
    const patch=new T.Mesh(new T.BoxGeometry(1.8,.06,1.5),cream)
    patch.visible=false
    scene.add(patch)
    const positions=basket.geometry.attributes.position
    const snapshot=cam=>JSON.stringify({
      camera:cam.matrixWorld.elements,projection:cam.projectionMatrix.elements,
      draw:renderer.info.render,memory:renderer.info.memory,
      target:renderer.getRenderTarget()?.uuid,viewport:renderer.getCurrentViewport(new T.Vector4()).toArray(),
      background:renderer.getClearColor(new T.Color()).getHex(),
      posVersion:positions.version,
      objects:scene.children.map(o=>[o.uuid,o.visible,o.matrixWorld.elements,o.material?.uuid,o.geometry?.uuid]),
      basket:[basket.uuid,basket.material.uuid,basket.material.version,basket.geometry.uuid,
        basket.visible,basket.matrixWorld.elements,basket.geometry.drawRange]
    })
    function read(){
      const a=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
      gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,a)
      return a
    }
    const cases={},rays={}
    // Independent geometric cross-check. For the upright basket only, a ray's
    // nearest hit below the solid foot disk (y = -.19) and within r=.21 is on
    // the raised print. No test of pigment, vertex labels or shader output.
    function reference(cam){
      const ray=new T.Raycaster(),ndc=new T.Vector2(),hits=[]
      let pixels=0
      for(let y=96;y<204;y++)for(let x=132;x<268;x++){
        ndc.set((x+.5)*2/w-1,1-(y+.5)*2/h)
        ray.setFromCamera(ndc,cam)
        hits.length=0
        ray.intersectObject(basket,false,hits)
        if(patch.visible)ray.intersectObject(patch,false,hits)
        const hit=hits[0]
        if(hit?.object!==basket)continue
        const p=hit.point
        if(p.y<-.190001&&p.x*p.x+p.z*p.z<.21*.21)pixels++
      }
      return pixels
    }
    function test(key,cam=camera){
      renderer.render(scene,cam)
      const before=snapshot(cam),pixels=read()
      cases[key]=measurePalm(renderer,scene,cam,basket)
      const next=read()
      if(snapshot(cam)!==before||pixels.some((x,i)=>x!==next[i]))throw Error('Main scene changed at '+key)
      if(['underside','halfCovered','perspective'].includes(key))rays[key]=reference(cam)
      return cases[key]
    }
    face(0,-2,0)
    test('underside')
    patch.visible=true
    patch.position.set(0,.5,0)
    test('behind')
    patch.position.set(.9,-.50,0)
    test('halfCovered')
    patch.position.x=0
    test('creamOccluder')
    patch.layers.set(1)
    test('otherLayer')
    patch.visible=false
    anchor.visible=false
    test('hiddenParent')
    anchor.visible=true
    basket.visible=false
    test('hiddenBasket')
    basket.visible=true
    face(0,2,0)
    test('inside')
    face(2,.70,0)
    test('sideMarkOnly')
    face(2,-.45,0)
    test('grazing')
    face(.75,-2,-1.07)
    test('oblique')
    face(0,-2,0)
    renderer.setScissor(0,0,w/2,h)
    renderer.setScissorTest(true)
    test('scissored')
    renderer.setScissorTest(false)
    anchor.position.x=.625
    test('frameEdge')
    anchor.position.x=2
    test('offscreen')
    anchor.position.x=0
    anchor.rotation.x=Math.PI
    test('flippedAway')
    anchor.rotation.x=0
    renderer.setPixelRatio(2)
    renderer.setSize(w,h)
    test('doubleDpr')
    renderer.setPixelRatio(1)
    renderer.setSize(w,h)
    const perspective=new T.PerspectiveCamera(30,w/h,.01,20)
    perspective.position.set(0,-2.5,.32)
    perspective.lookAt(0,0,0)
    test('perspective',perspective)
    renderer.dispose()
    return {cases,rays,three:T.REVISION,context:gl.getParameter(gl.VERSION),width:w,height:h}
  })
  const c=results.cases
  for(const name of Object.keys(c))console.log(name,c[name].pixels,c[name].width,c[name].height,c[name].visibleFingers)
  assert.deepEqual(errors,[])
  console.log('CPU ray counts',results.rays)
  for(const [name,pixels] of Object.entries(results.rays))assert(Math.abs(c[name].pixels-pixels)<=4,name)
  assert(c.underside.pixels>3000&&c.underside.palmPixels>2100&&c.underside.visibleFingers===5)
  // Projection scale 320 px/H. Shape extents are .274 H and .296 H.
  assert(Math.abs(c.underside.width-.274*320)<2&&Math.abs(c.underside.height-.296*320)<2)
  assert.deepEqual(c.behind,c.underside)
  assert.deepEqual(c.otherLayer,c.underside)
  for(const name of ['hiddenParent','hiddenBasket','inside','sideMarkOnly','creamOccluder','offscreen','flippedAway']){
    assert.equal(c[name].pixels,0,name)
    assert.equal(c[name].width+c[name].height,0,name)
  }
  assert(c.creamOccluder.unoccludedPixels===c.underside.pixels)
  assert(c.halfCovered.pixels>0&&c.halfCovered.pixels<c.underside.pixels)
  // Looking up from below, positive world X projects to screen left.
  assert.equal(c.halfCovered.pixels+c.scissored.pixels,c.underside.pixels)
  assert.equal(c.halfCovered.visibleFingers,0)
  assert.equal(c.scissored.visibleFingers,5)
  assert.equal(c.frameEdge.pixels,c.halfCovered.pixels)
  assert(c.grazing.pixels>0&&c.grazing.pixels<c.oblique.pixels&&c.oblique.pixels<c.underside.pixels)
  assert(c.perspective.pixels>0&&c.perspective.visibleFingers===5)
  assert(Math.abs(c.doubleDpr.cssWidth-c.underside.width)<1)
  assert(Math.abs(c.doubleDpr.pixels/c.underside.pixels-4)<.06)
  for(const r of Object.values(c))assert.equal(r.pixels,r.palmPixels+r.fingerPixels.reduce((a,b)=>a+b,0))
  const report={revision:'CH05 Opening',browser:browser.version(),sources,...results,mainFrameUnchanged:true,
    method:'只标记 makeBasket 外底掌心和五指的 1008 个三角形。独立 WebGL2 单采样深度测试，篮身、自遮挡、视口、裁剪和场景不透明网格均参与。',
    units:'像素数和外接矩形按绘图缓冲区统计。坐标原点在左上，cssWidth 和 cssHeight 为画布布局尺寸换算。',
    comparison:'rays 记录独立逐像素射线的最近交点计数，按篮底凸起识别，不读取色值。',
    scope:'独立几何和遮挡对照。可见指印数按每指至少一像素计，不能替代真人辨认测试。'}
  writeFileSync(new URL('visibilityResults.json',here),JSON.stringify(report,null,2)+'\n')
}finally{await browser.close()}
