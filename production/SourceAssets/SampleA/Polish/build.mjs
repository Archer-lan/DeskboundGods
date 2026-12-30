// Assemble an isolated art build. Neither the R4b source nor the original
// observation packages are rewritten. Only the visible meshes and camera
// range while following one person change. Leave simulation code untouched.
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {resolve,relative} from 'node:path'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const root=resolve('../../..'),game=resolve(root,'Game/Prayer'),out=resolve(root,'Builds')
const evidence=resolve(out,'SampleA_Evidence/Polish'),read=p=>readFileSync(p)
const text=p=>read(p).toString('utf8'),hash=p=>createHash('sha256').update(read(p)).digest('hex')
const esbuild=createRequire(resolve(game,'package.json'))('esbuild')
const files={body:'../Lean/CH05-lean.glb',pencil:'../PR03/PR03-fit.glb',stack:resolve(game,'public/assets/offcuts.glb')}
const sources=JSON.parse(text(resolve(out,'SampleA_Evidence/EmptyDish/build.json'))).sources
const name=p=>relative(root,resolve(p)).replaceAll('\\','/')
for(const p of Object.values(files))assert.equal(hash(p),sources[name(p)],name(p))
const data=Object.fromEntries(Object.entries(files).map(([k,v])=>[k,read(v).toString('base64')]))
const edits=[]
function edit(s,from,to){
 assert.equal(s.split(from).length,2,'Expected one match: '+from)
 edits.push(from)
 return s.replace(from,()=>to)
}
const plugin={name:'sample-a5',setup(api){
  api.onResolve({filter:/^sample-art$/},()=>({path:resolve('live.js')}))
  api.onLoad({filter:/[\\/]src[\\/]main\.ts$/},({path})=>{
    let s=text(path)
    s=edit(s,"import './style.css'","import {prepare,liveInfo,inspectCamera} from 'sample-art'")
    s=edit(s,"const build='R4b · 0.4.2'","const build='A5 · 双辫子与铅笔'")
    s=edit(s,"DeskboundGods-R4b-","DeskboundGods-A5-")
    s=edit(s,"const stack=await new GLTFLoader().loadAsync(import.meta.env.BASE_URL+'assets/offcuts.glb')",
          "const stack=await prepare(scene,new GLTFLoader())")
    s=edit(s,'__desk:{',`__desk:{
      live:()=>liveInfo(),
      budget:()=>{
        if(!manual||paused)return null
        const info=renderer.info
        const auto=info.autoReset
        const view=()=>{
          info.reset()
          renderer.render(scene,desk.camera)
          const r=info.render
          return {triangles:r.triangles,calls:r.calls}
        }
        try{
          info.autoReset=true
          const main=view()
          info.autoReset=false
          return {main,total:view(),shadows:renderer.shadowMap.enabled}
        }finally{info.autoReset=auto}
      },
      portrait:(kind='pair',fraction=0)=>{
        if(!manual||paused||!(fraction>=0&&fraction<1))return null
        const prev=clock.rest
        try{
          clock.rest=fraction*50
          draw(performance.now(),0)
          return inspectCamera(scene,desk.camera,renderer,kind)
        }finally{clock.rest=prev}
      },`)
    return {loader:'ts',contents:s}
  })
  api.onLoad({filter:/[\\/]src[\\/]actors[\\/]pose\.ts$/},({path})=>{
    const fields='s,ui,p,now,t,m,motion,assignment,distance,moving,bounce,bob,step,phase,travel,seat,sit,kick,probe,wet,urgent,lift,lean,look,turn,left,right,root,figure,held,lamp,wheel,farm,feast,rescue,tip,pointer,cue,appeal,tuck,coat,head,limbs'
    const s=edit(text(path),'    limbs.finish()',`    limbs.finish()
    if(id==='braids')artPose({${fields}})
    mealShape(s,id,index,held,portion,motion,t)`)
    return {loader:'ts',contents:"import {artPose,mealShape} from 'sample-art'\n"+s}
  })
  api.onLoad({filter:/[\\/]src[\\/]view\.ts$/},({path})=>{
    let s=text(path)
    s=edit(s,'this.seated?1:9,this.maxZoom()','this.seated?1:this.follow?3.8:Math.min(9,this.wanted),this.maxZoom()')
    return {loader:'ts',contents:s}
  })
  api.onLoad({filter:/[\\/]EmptyDish[\\/]pose\.js$/},({path})=>{
    // Continue breathing when the first prayer is left unanswered.
    const s=edit(text(path),'Math.max(0,Math.min(10,seconds))','Math.max(0,seconds)')
    return {loader:'js',contents:s}
  })
}}
const app=await esbuild.build({entryPoints:[resolve(game,'src/main.ts')],plugins:[plugin],write:false,
  bundle:true,metafile:true,target:'es2022',platform:'browser',format:'iife',minify:true,tsconfigRaw:{compilerOptions:{alwaysStrict:true}},
  nodePaths:[resolve(game,'node_modules'),resolve(game,'../node_modules')]})
const entry=resolve(game,'index.html'),css=resolve(game,'src/style.css')
let page=edit(text(entry),'第一只空碟','空碟祈愿 · A5 试装')
page=edit(page,'</head>','<style>'+text(css)+'</style></head>')
page=edit(page,'空手时缩放，','点小人跟随后可拉近看表情，空手时缩放，')
page=edit(page,'<script type="module" src="./src/main.ts"></script>',
  '<script id="local-art" type="application/json">'+JSON.stringify(data)+'</script>\n<script>'+app.outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script')+'</script>')
const dest=resolve(out,'双辫子试玩-A5.html')
mkdirSync(evidence,{recursive:true})
writeFileSync(dest,page)
const list=Object.keys(app.metafile.inputs).filter(k=>!k.includes('node_modules')).concat([entry,css,...Object.values(files),'build.mjs'])
const record={id:'A5',base:'R4b 0.4.2',sourceGame:hash(resolve(out,'试玩-R4b.html')),bytes:read(dest).length,
 sha256:hash(dest),esbuild:esbuild.version,edits,files:Object.fromEntries(list.map(p=>[name(p),hash(p)]))}
writeFileSync(resolve(evidence,'build.json'),JSON.stringify(record,null,2)+'\n')
console.log(record.id,record.bytes,record.sha256)
