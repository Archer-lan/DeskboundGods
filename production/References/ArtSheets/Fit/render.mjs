// New dimensional drawings from temporary solids. No model files or input
// bitmaps are used to draw these orthographic views.
import {fileURLToPath} from 'node:url'
import {readFileSync as read,writeFileSync as write,mkdirSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const deps=createRequire(resolve('../../../Game/Prayer/package.json'))
const {chromium}=deps('playwright-core')
const {buildSync}=deps('esbuild')
const catalog=JSON.parse(read('../Manifest.json'))
const program=buildSync({stdin:{contents:`
import * as T from 'three'
import {desktop} from './desktop.js'
import {staging,verifySeating} from './staging.js'
import {rituals} from './rituals.js'
const pieces={...desktop,...staging,...rituals}
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false})
renderer.setSize(1024,1024)
renderer.setClearColor(0xffffff)
renderer.outputColorSpace=T.SRGBColorSpace
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const point=(...a)=>new T.Vector3(...a)
const top=point(0,1,0)
const directions={front:[0,0,1],right:[1,0,0],back:[0,0,-1],top:[0,1,0],bottom:[0,-1,0],study:[.58,.86,1.24]}
window.measure=verifySeating
window.draw=(id,name)=>{
 const obj=pieces[id](),scene=new T.Scene()
 obj.traverse(n=>{if(n.isMesh){n.castShadow=n.receiveShadow=true}})
 scene.add(obj)
 const box=new T.Box3().setFromObject(obj,true)
 const center=box.getCenter(point()),size=box.getSize(point())
 const radius=Math.max(...size.toArray())
 const eye=point(...directions[name]).normalize()
 const up=eye.y===1?point(0,0,-1):eye.y===-1?point(0,0,1):top
 const lateral=up.clone().cross(eye).normalize(),height=eye.clone().cross(lateral).normalize()
 const key=new T.DirectionalLight(0xfff6e9,1.62)
 key.target.position.copy(center)
 key.position.copy(center).addScaledVector(eye,1.9*radius).addScaledVector(lateral,-1.62*radius).addScaledVector(height,2.35*radius)
 key.castShadow=true
 Object.assign(key.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:radius*.2,far:radius*6})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.mapSize.set(2048,2048)
 key.shadow.bias=-.00015
 key.shadow.normalBias=radius*.0008
 key.shadow.radius=3
 const rim=new T.DirectionalLight(0xffe3be,.79)
 rim.target.position.copy(center)
 rim.position.copy(center).addScaledVector(eye,-radius*1.4).addScaledVector(lateral,2.02*radius).addScaledVector(height,radius)
 const fill=new T.HemisphereLight(0xfffefd,0xf1dbcd,1.68)
 fill.position.copy(height)
 scene.add(key,key.target,rim,rim.target,fill)
 const span=(name==='study'?1.54:1.16)*radius*.5
 const camera=new T.OrthographicCamera(-span,span,span,-span,.01,radius*9)
 camera.up.copy(up)
 camera.position.copy(center).addScaledVector(eye,4*radius)
 camera.lookAt(center)
 renderer.render(scene,camera)
 const result={size:[size.x,size.z,size.y],origin:[center.x,center.z,box.min.y],meta:obj.userData,png:renderer.domElement.toDataURL().split(',')[1]}
 obj.traverse(n=>{if(n.isMesh){n.geometry.dispose();n.material.dispose()}})
 key.shadow.dispose()
 return result
}
`,resolveDir:resolve('.')},write:false,bundle:true,target:'es2022',nodePaths:[resolve('../../../Game/node_modules'),resolve('../../../Game/Prayer/node_modules')]}).outputFiles[0].text
const exe=[process.env.CHROME,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(a=>a&&existsSync(a))
const browser=await chromium.launch({executablePath:exe,headless:true,args:['--disable-background-networking','--enable-unsafe-swiftshader','--disable-sync']})
const result={}
try{
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await p.setContent('<!doctype html><meta charset=utf-8><title>尺寸校稿</title>')
 await p.addScriptTag({content:program})
 mkdirSync('Views',{recursive:true})
 for(const row of catalog.objects.filter(x=>x.fit.join()!==[x.w,x.d,x.h].join())){
   const {id,fit,batch}=row
   const views={},hashes={}
   const item={id,fit,batch,views,hashes}
   for(const axis of ['front','right','back','top',...(id==='WK03'?['bottom']:[]),'study']){
     const {size,origin,png,meta}=await p.evaluate(([id,axis])=>window.draw(id,axis),[id,axis])
     assert.ok(size.every((v,i)=>Math.abs(v-fit[i])<.00001),id+': dimensions '+size)
     assert.ok(origin.every(x=>Math.abs(x)<.00001),id+': origin '+origin)
     item.measured=size;item.base=origin;item.details=meta
     const path='Views/'+id+'-'+axis+'.png'
     const b=Buffer.from(png,'base64')
     assert.ok(b.length>1700)
     write(path,b)
     views[axis]='Fit/'+path
     hashes[views[axis]]=createHash('sha256').update(b).digest('hex')
   }
   // Maintain the image roles in the production plan. A study is never
   // a substitute for a side. Keep an extra view of the basket underside.
   item.inputs=row.modelInputs?Object.fromEntries(Object.entries(row.modelInputs).map(([slot,file])=>[slot,views[file.split('-').pop().slice(0,-4)]])):null
   result[id]=item
   console.log(id,fit, Object.keys(views).length)
 }
 assert.equal(Object.keys(result).length,8)
 assert.deepEqual(errors,[])
 const layout=await p.evaluate(()=>window.measure())
 assert.ok(Math.abs(layout.plots.gap-.29)<.0001&&layout.gift.needHand)
 write('Placement.json',JSON.stringify(layout,null,2)+'\n')
 write('Views.json',JSON.stringify(result,null,2)+'\n')
}finally{await browser.close()}
