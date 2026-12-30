import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const {chromium}=createRequire(new URL('../../../Game/Prayer/package.json',import.meta.url))('playwright-core')
const root=new URL('../../../Builds/神明的桌面-空碟-'+(process.argv[2]||'RC19')+'.html',import.meta.url)
const browser=await chromium.launch({headless:true,executablePath:process.env.RC19_BROWSER||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader','--disable-sync']})
const report={build:createHash('sha256').update(readFileSync(root)).digest('hex'),frames:[],errors:[]}
try{
const p=await browser.newPage({offline:true,viewport:{width:1330,height:920}})
p.on('pageerror',e=>{console.log(e);report.errors.push(String(e))})
p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,650));report.errors.push(m.text().slice(0,650))}})
await p.addInitScript(()=>{
 const api=window.__THREE_DEVTOOLS__=new EventTarget()
 api.addEventListener('observe',e=>{
   if(e.detail.isWebGLRenderer){
     const r=window.renderer=e.detail,render=r.render.bind(r)
     r.render=(scene,camera)=>{
       if(scene.getObjectByName('Village crafts'))window.inspectScene={scene,camera}
       return render(scene,camera)
     }
   }
 })
})
await p.goto(root.href+'?lab=1&manual=1&shadows&intro')
await p.waitForFunction(()=>document.getElementById('boot').hidden,null,{timeout:27000})
await p.waitForTimeout(430)
report.titleBench=await p.evaluate(()=>window.inspectScene.scene.getObjectByName('Carpenter trestle').visible)
assert.equal(report.titleBench,false)

await p.click('#whole')

await p.evaluate(()=>__desk.advance(353))
for(const [key,x,z,h,length,angle] of [['top',0,0,54,.01,0],['back',0,-1,26,40,180],['left',-9,0,23,29,-77],['right',9,0,23,29,77],['front',0,6,26,33,0]]){
 const data=await p.evaluate(({x,z,h,length,angle})=>{
    let {scene,camera}=window.inspectScene,c=camera.clone(),a=angle*Math.PI/180
    c.position.set(x+length*Math.sin(a),h,z+length*Math.cos(a))
    c.fov=30;c.lookAt(x,0,z);c.updateMatrixWorld(true);c.updateProjectionMatrix()
    window.renderer.render(scene,c)
    return window.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
 },{x,z,h,length,angle})
 writeFileSync((process.argv[2]||'RC19')+'-'+key+'.jpg',Buffer.from(data,'base64'))
}
assert.deepEqual(report.errors,[])
}finally{await browser.close()}