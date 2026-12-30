import {lightKit} from './gold.mjs'
import {handArt,supportDetail,describeGrip} from './touch.mjs'
import {finish} from './finish.mjs'
import {shoulder,wall} from './shoulder.mjs'
import {director,hold} from './compose.mjs'
import {offering} from '../Offering/combine.mjs'
import {trays,decode,samples} from '../Stream/trays.mjs'
import {child,braids,speed} from '../Stream/latency.mjs'
import {refineWrist} from '../Stream/Director/grip.mjs'
// RC12. Compile the release candidate without modifying the source of the playtest builds.
import {frameView,cameraSave} from '../Stream/Director/rack.mjs'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {resolve,relative} from 'node:path'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('../Stage/',import.meta.url)))
const root=resolve('../../..'),game=resolve(root,'Game/Prayer'),out=resolve(root,'Builds')
const variant='hearth', read=p=>readFileSync(p)
const branch=resolve('../Assembly')
const only=process.argv.find(x=>x.startsWith('--only='))?.slice(7)
const groups=only?[only]:['tools','scene']
assert.ok(groups.every(x=>['tools','scene','base'].includes(x)))
const draft=process.argv.find(k=>k.startsWith('--draft='))?.slice(8)
if(draft)assert.ok(['Garden','Light','Hands','Director'].includes(draft))
const preview=process.argv.includes('--preview')
const evidence=preview?resolve('../Hearth/QA/test-output'):draft?resolve('../Stream',draft,'test-output'):resolve(out,'Production/Hearth')
const at=resolve('../Stream')
const members=['Garden','Hands','Light','Director'].filter(m=>existsSync(resolve(at,m,'index.js'))&&(!draft||!process.argv.includes('--skip='+m)))
const local=(m,p)=>resolve(at,m,p)
const additions=[resolve(at,'latency.mjs'),resolve(at,'trays.mjs')]
const stage=resolve('.'),direct=resolve('../Direct'),polish=resolve('../../SampleA/Polish')
const active={}
const imports=[],hooks=[],poses=[],globals=[]
function group(name,ids,setup,pose){
 for(const id of ids)active[id]=resolve('../B',id,id+'-fit.glb')
 imports.push('import {'+setup+','+pose+"} from './"+name+".js'")
 hooks.push('  '+setup+'('+(name==='kid'?'models.CH01':'models')+')')
 poses.push((name==='kid'?"if(id==='child')":"if(id!=='child'&&id!=='braids')")+pose+'(params)')
 globals.push(pose)
}
group('kid',['CH01'],'setupKid','kidPose')
group('adults',['CH02','CH03','CH04','CH06'],'setupAdults','adultPose')
{
 imports.push("import {setupProps,updateProps} from './props.js'")
 const list=JSON.parse(readFileSync('use.json','utf8'))
 hooks.push("  setupProps(scene,Object.fromEntries("+JSON.stringify(list)+".map(id=>[id,models[id]])))")
 for(const id of list){
  let path=['B','C'].flatMap(b=>['play','fit'].map(k=>resolve('..',b,id,id+'-'+k+'.glb'))).find(p=>existsSync(p))
  if(!path)throw Error(id)
  active[id]=path
 }
}
const ticks=['updateProps(s,ui)']
{
 imports.push("import {setupCups} from './cups.js'")
 hooks.push('  cups=setupCups(scene)')
 ticks.push('cups()')
}
active.RT06=resolve('../B/RT06/RT06-fit.glb')
{
 imports.push("import {setupClay,moveClay} from './clay.js'")
 imports.push('export {setupClay}')
 ticks.push('moveClay(ui.time)')
}
for(const [feature,ids] of [['gift',[]],['treat',['PR04','PR04a']]]){
 for(const id of ids)active[id]=resolve('../B',id,id+'-service.glb')
 const suffix=feature[0].toUpperCase()+feature.slice(1)
 imports.push("import {setup"+suffix+",frame"+suffix+"} from './"+feature+".js'")
 hooks.push("  setup"+suffix+"(scene,models)")
 ticks.push('frame'+suffix+'(s,ui)')
}
for(const key of groups){
 if(key==='base')continue
 const json=resolve(branch,key,'assets.json')
 additions.push(json)
 const slots=JSON.parse(readFileSync(json,'utf8'))
 for(const [id,file] of Object.entries(slots)){
   assert.ok(!active[id]&&/^[A-Z]{2}\d{2}[a-z]?$/.test(id),id)
   active[id]=resolve(branch,key,file)
 }
 imports.push("import {install as install_"+key+"} from '../Assembly/"+key+"/index.js'")
 hooks.push("  frame_"+key+"=install_"+key+"(scene,models)")
 ticks.push("frame_"+key+"(s,ui)")
}
const edits=[]
const supplement=imports.join('\n')+`
let cups,frame_tools,frame_scene
export {gesture,listen,hush,sit} from '../Rehearsal/sound.js'
export {${globals.join(',')}}
export function frameArt(s,ui){${ticks.join(';')}}
export async function prepareArt(scene,loader){
${edit(edit(decode,"   await Promise.all(batches.map(async({ready})=>{","   let arrived=0; await Promise.all(batches.map(async({ready})=>{"),"models[key]=await loader.parseAsync(mesh,'')",`models[key]=await loader.parseAsync(mesh,'')
       if((key==='body'||/^CH0[12346]$/.test(key))&&++arrived===6){
         const sign=document.getElementById('worklight'),loaderCard=document.getElementById('boot')
         if(sign&&loaderCard?.dataset.phase==='village'){
           sign.textContent='村民到齐了'
           loaderCard.dataset.phase='home'
         }
       }`)}
${hooks.join('\n')}
}
`
const text=p=>read(p).toString('utf8'),hash=p=>createHash('sha256').update(read(p)).digest('hex')
const esbuild=createRequire(resolve(game,'package.json'))('esbuild')
const files={body:resolve(polish,'../Lean/CH05-lean.glb'),pencil:resolve(polish,'../PR03/PR03-fit.glb'),stack:resolve(game,'public/assets/offcuts.glb')}
const sources=JSON.parse(text(resolve(out,'SampleA_Evidence/EmptyDish/build.json'))).sources
const name=p=>relative(root,resolve(p)).replaceAll('\\','/')
for(const p of Object.values(files))assert.equal(hash(p),sources[name(p)],name(p))
Object.assign(files,active)
const data=Object.fromEntries(Object.entries(files).map(([k,v])=>[k,gzipSync(read(v),{level:9}).toString('base64')]))
const audio={},tracks=[]
for(const dir of ['../Audio/','../Assembly/Score/']){
 tracks.push(dir+'mix.json')
 for(const c of JSON.parse(text(dir+'mix.json')).clips){
   const k=c.file.split('.')[0]
   assert.ok(!audio[k] && c.file===k+'.mp3')
   if(c.sha256)assert.equal(hash(dir+c.file),c.sha256)
   audio[k]=read(dir+c.file).toString('base64')
   tracks.push(dir+c.file)
 }
}

const seatFile=resolve(at,'Light/seat.mjs')
const seatFix=members.includes('Light')&&existsSync(seatFile)?(additions.push(seatFile),await import('../Stream/Light/seat.mjs')):null
function edit(s,from,to){
 assert.equal(s.split(from).length,2,'Expected one match: '+from)
 edits.push(from)
 return s.replace(from,()=>to)
}
additions.push(resolve('../Hearth/touch.mjs'))
const plugin={name:'offering-entry',setup(api){
  api.onLoad({filter:/[\\/]src[\\/]sim[\\/]geometry\.ts$/},({path})=>({loader:'ts',contents:supportDetail(text(path),edit)}))
  // Keep the red pull legible behind the driver's face at the low viewpoint.
  api.onLoad({filter:/[\\/]Stream[\\/]Light[\\/]lens\.js$/},({path})=>{
    const contents=edit(text(path),'uniforms.aperture.value=frame.review||frame.seated?.36:1',
     'uniforms.aperture.value=frame.review||frame.seated?.36:1-.84*(1-T.MathUtils.smoothstep(frame.pitch,3,12))*T.MathUtils.smoothstep(frame.zoom,3,4.85)')
    return {loader:'js',contents}
  })
  api.onLoad({filter:/[\\/]Hearth[\\/]inheritance\.inc$/},({path})=>({loader:'js',contents:text(path)}))
  additions.push(resolve('../Hearth/ember.inc'))
  api.onLoad({filter:/[\\/]world[\\/]sun\.ts$/},({path})=>{
    let s=edit(text(path),'  scene.add(holder)','  scene.add(holder)\n'+text('../Hearth/ember.inc'))
    s=edit(s,'    ring.visible=!!drag?.valid',"    kindle(ui.time,ready&&!drag,ui.hover==='sun')\n    ring.visible=!!drag?.valid")
    return {loader:'ts',contents:s}
  })
  api.onResolve({filter:/^dock-turn$/},()=>({path:resolve('../Hearth/bend.mjs')}))
  additions.push(resolve('../Hearth/roof.inc'))
  api.onLoad({filter:/[\\/]Assembly[\\/]scene[\\/]index\.js$/},({path})=>{
    let contents=edit(text(path),'      mount(original,id)(layer)\n      mount(preview,id)(layer)',[
      '      const fitted=mount(original,id)(layer),ghostPart=mount(preview,id)(layer)',
      "      if(kind==='station' && layer==='roof'){coatStation(fitted);coatStation(ghostPart)}"
    ].join('\n'))
    contents="import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'\nimport { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'\n"+contents+'\n'+text('../Hearth/roof.inc')
    return {loader:'js',contents}
  })
  api.onLoad({filter:/[\\/]world[\\/]buildings\.ts$/},({path})=>{
    const contents=edit(text(path),'      v.scale.y=complete?1:Math.max(.047,f)',[
      "      if(i===3){",
      "        const u=complete?1:T.MathUtils.smoothstep(f,0,1)",
      "        v.scale.x=.16+.84*u",
      "        v.position.x=(id==='station'?1:-1)*1.28*(1-u)",
      "      }else v.scale.y=complete?1:Math.max(.047,f)"
    ].join('\n'))
    return {loader:'ts',contents}
  })
  additions.push(resolve('../Hearth/shoulder.mjs'))
  api.onLoad({filter:/[\\/]sim[\\/]construction\.ts$/},({path})=>({loader:'ts',contents:shoulder(text(path))}))
  api.onLoad({filter:/[\\/]sim[\\/]haul\.ts$/},({path})=>({loader:'ts',contents:wall(text(path),'LAND.station')}))
  // The scene lights install once. A landed wafer is made later. Use the
  // original lit skin as its template so the first drop cannot introduce a
  // separate, unlit shader variant. Every piece keeps its own hover tint.
  api.onLoad({filter:/[\\/]Stage[\\/]treat\.js$/},({path})=>{
    let s=edit(text(path),' const addVisual=(parent,mode)=>{',' let glazed\n const addVisual=(parent,mode)=>{')
    s=edit(s,'   const material=skin(wafer,parent.material,ghost)',[
      "   const material=skin(wafer,parent.material,ghost)",
      "   if(mode==='source')glazed=material",
      "   if(mode==='landed'){",
      "     material.onBeforeCompile=glazed.onBeforeCompile",
      "     material.customProgramCacheKey=glazed.customProgramCacheKey",
      "     material.roughness=glazed.roughness",
      "   }"
    ].join('\n'))
    return {contents:s,loader:'js'}
  })
  additions.push(resolve('../Hearth/gold.mjs'))
  lightKit(api,{resolve,text,edit,additions})
  additions.push(resolve('../Hearth/walk.inc'),resolve('../Hearth/palms.inc'))
  api.onLoad({filter:/[\\/]src[\\/]sim[\\/]board\.ts$/},({path})=>({loader:'ts',contents:edit(text(path),'function peg(s: State','export function peg(s: State')}))
  api.onResolve({filter:/^village-parade$/},()=>({path:resolve('../Hearth/parade.js')}))
  api.onResolve({filter:/^village-moments$/},()=>({path:resolve('../Hearth/moments.js')}))
  additions.push(resolve('../Hearth/compose.mjs'),resolve('../Hearth/finish.mjs'))
  api.onResolve({filter:/^village-(letter|tokens)$/},({path})=>({path:resolve('../Hearth/'+path.slice(8)+'.js')}))
  api.onLoad({filter:/[\\/]Stream[\\/]Director[\\/]postcard\.js$/},({path})=>{
    let s="import {offerLetter} from 'village-letter'\n"+text(path)
    s=edit(s,'   show()', "   id('reply').hidden=true;id('turnCard').hidden=true;id('turnCard').onclick=null;save.onclick=null;save.textContent='保存明信片';page.querySelector('h1').textContent='桌边留念'\n   show()")
    s=edit(s,'   }catch(e){message.textContent=', "     offerLetter(page,paper,s,title)\n   }catch(e){message.textContent=")
    return {loader:'js',contents:s}
  })
  const overlay=file=>{
    const original=text(file)
    if(file===local('Hands','controls.ts'))return describeGrip(original,edit)
    if(file===local('Hands','index.js'))return edit(handArt(original,edit,text('../Hearth/crumb.inc')),
       'if(age>=380&&age<(hand.known(ui.hover)?1750:2900))message=hoverHint(s,ui,hand)',
       "const reading=ui.hover==='altar' && (s.prayer && s.replay>=0 && s.tick-s.replay<80 || document.getElementById('chapterNote')?.hidden===false)\n        if(!reading&&age>=380&&age<(hand.known(ui.hover)?1750:2900))message=hoverHint(s,ui,hand)")
    return file===local('Director','index.js')||file===local('Director','story.js')?director(file,original,edit):original
  }
  offering(api,{resolve,edit,text:overlay,additions,local})
  api.onLoad({filter:/[\\/]Rehearsal[\\/]sound\.js$/},({path})=>{
    let s=edit(text(path),'async function decode(c){',`async function decode(c){
      // The soundtrack is the final block of the streaming HTML.
      if(document.readyState==='loading')await new Promise(ok=>document.addEventListener('DOMContentLoaded',ok,{once:true}))
    `)
    s=edit(s,'const bytes=Uint8Array.from(atob(encoded),x=>x.charCodeAt(0))',`let bytes
    if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(encoded)
    else {
      const text=atob(encoded)
      bytes=new Uint8Array(text.length)
      for(let k=0;k<text.length;k++)bytes[k]=text.charCodeAt(k)
    }`)
    return {contents:s,loader:'js'}
  })
  api.onResolve({filter:/^stream\//},({path})=>({path:resolve(at,path.slice(7)+(path.endsWith('/display')?'.js':'/index.js'))}))
  api.onLoad({filter:/[\\/]src[\\/]session\.ts$/},({path})=>{
    // A frame reconstructed by reloading the parent receives "navigate".
    // Limit the exception to that embedded session and keep the paused restore sheet.
    const contents=edit(text(path),"if(nav?.type!=='reload')","if(nav?.type!=='reload' && (window.top===window||nav?.type!=='navigate'))")
    return {loader:'ts',contents:members.includes('Director')?cameraSave(contents,edit):contents}
  })
  api.onLoad({filter:/[\\/]src[\\/](?:world[\\/][^\\/]+|controls)\.ts$/},({path})=>{
    const file=local(path.endsWith('controls.ts')?'Hands':'Garden',relative(resolve(game,'src'),path))
    if(existsSync(file)&&(!draft||!process.argv.includes('--skip='+(path.endsWith('controls.ts')?'Hands':'Garden')))){additions.push(file);return {contents:text(file),loader:'ts',resolveDir:resolve(path,'..')}}
  })
  api.onLoad({filter:/[\\/]Polish[\\/]live\.js$/},({path})=>{
    const src=edit(braids(text(path),edit),'const next=prayer?', 'if(!hasBowl||prayer)water.release()\n    const next=prayer?')
    const contents=samples(src,edit)
    return {contents,loader:'js'}
  })
  api.onLoad({filter:/[\\/]Polish[\\/]water\.js$/},()=>({loader:'js',resolveDir:polish,contents:text('../Direct/Arm/water.js')}))
  api.onLoad({filter:/[\\/]Stage[\\/]gift\.js$/},({path})=>{
    additions.push(local('Director','grip.mjs'))
    // Only the child's mounted dish is inside the scene when Light.install
    // dresses its materials. Reuse that finish on each socket but keep the
    // three independent emissive channels, including the final gift.
    const src=refineWrist(text(path),edit)
    const contents=edit(src,'   for(const [i,m] of faces.entries())m.material=mats[i]',[
      '   const glazed=skin.get(start)',
      '   for(const [i,m] of faces.entries()){',
      '     const next=mats[i],source=glazed[i]',
      '     if(next!==source){',
      '       next.onBeforeCompile=source.onBeforeCompile',
      '       next.customProgramCacheKey=source.customProgramCacheKey',
      '       next.roughness=source.roughness',
      '     }',
      '     m.material=next',
      '   }'
    ].join('\n'))
    return {loader:'js',contents}
  })
  api.onLoad({filter:/[\\/]src[\\/]cinema\.ts$/},({path})=>{
    const file=local('Director','reel.ts')
    additions.push(file)
    const contents=edit(text(path),'return cut(from,to,(t-beg)/(end-beg))','return passage(keys,i,t)')+'\n'+text(file)
    return {loader:'ts',contents}
  })
  api.onLoad({filter:/[\\/]Stage[\\/]kid\.js$/},({path})=>{
    const old=child(text(path),edit)
    const marks=old.match(/      if\(ticks.visible\)\{[\s\S]*?      \}/)[0]
    const contents=edit(old,marks,text('../Direct/chime.inc'))
    let pose=edit(contents,'    const center=v(0,.407','    ticks.rotation.x=0\n    const center=v(0,.407')
    if(members.includes('Director')){
      pose="import {opening} from '../Stream/Director/opening.js'\n"+pose
      pose=edit(pose,'apply(rest.Head,ry(k.turn*.90).multiply(rx(nod)))',
        'apply(rest.Head,ry(k.turn*.90+opening.turn).multiply(rx(nod+opening.tilt)))')
      pose=edit(pose,'mood.set(close,Math.max','mood.set(Math.max(close,opening.blink),Math.max')
      pose=edit(pose,"k.motion==='toast'?1:0","k.motion==='toast'?1:k.s.night.taken>=0&&k.seat?ramp(k.now-(k.s.night.taken+k.s.night.reviewLength)/20,-.9,.14):0")
      pose=edit(pose,'      const elbow=joint(shoulder,wrist,arm,fore,pole)',`      // Return the wave once, after the camera arrives at the empty place.
      const dinner=k.s.night
      if(s<0&&k.seat>.98&&dinner.taken>=0&&motion==='sit'&&dinner.review<0&&!k.urgent&&!lift){
        const sec=t-(dinner.taken+dinner.reviewLength)/20
        const a=band(sec,.18,.69,2.12,2.7)
        if(a>0){
          const swing=sin((sec-.42)*8.2)
          wrist.lerp(v(-.244+.019*swing,.387+.010*cos(sec*9),.075),a)
          hand.slerp(rz(-half+.34*swing).multiply(rx(-half)),a)
          pole.lerp(v(-1,-.94,0),a)
          thumb=mix(thumb,-.33,a)
        }
      }
      const elbow=joint(shoulder,wrist,arm,fore,pole)`)
    }
    pose="import {look as seeOffering} from 'offering-watch'\n"+pose
    pose=edit(pose,"    apply(rest.Head,ry(k.turn*.90+opening.turn).multiply(rx(nod+opening.tilt)))",
      "    const seen=k.seen=seeOffering(k)\n    apply(rest.Head,ry(mix(k.turn*.90,seen?.turn??0,seen?.w??0)+opening.turn).multiply(rx(mix(nod,seen?.pitch??0,seen?.w??0)+opening.tilt)))")
    pose=edit(pose,'Math.max(k.cue.thanks,','Math.max(k.cue.thanks,k.seen?.smile??0,')
    return {loader:'js',contents:seatFix?seatFix.seat(pose,edit):pose}
  })
  api.onResolve({filter:/^sample-art$/},()=>({path:resolve(polish,'live.js')}))
  api.onResolve({filter:/^stage-art$/},()=>({path:resolve('stage.js')}))
  api.onLoad({filter:/[\\/]Stage[\\/]stage\.js$/},()=>({contents:supplement,loader:'js',resolveDir:stage}))
  api.onLoad({filter:/[\\/]src[\\/]main\.ts$/},({path})=>{
    let s=text(path)
    s=edit(s,"import './style.css'","import {prepareArt,frameArt,setupClay} from 'stage-art'\nimport {prepare,liveInfo,inspectCamera} from 'sample-art'")
    s=edit(s,'  function draw(t:number,dt:number){','  let presented=false,firstDrag=false\n  function draw(t:number,dt:number){')
    s=edit(s,'sun.shadow.mapSize.set(2048,2048)','sun.shadow.mapSize.set(1024,1024)')
    s=edit(s,'  await renderer.compileAsync(scene,desk.camera)',`  await renderer.compileAsync(scene,desk.camera)
  // Resolve queued GPU work before handing the first drag to the player.
  // All warm-up draws stay on tick zero and the loading sheet covers them.
  if(!manual&&!loaded&&!document.hidden){
    boot.classList.add('set')
    const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    gl.flush()
    const startWarm=performance.now()
    try{
      for(let i=0;i<8&&!document.hidden&&performance.now()-startWarm<550;i++){
        await new Promise(requestAnimationFrame)
        draw(performance.now(),0)
        if(i>=3&&(!sync||gl.clientWaitSync(sync,0,0)!==gl.TIMEOUT_EXPIRED))break
      }
    }finally{if(sync)gl.deleteSync(sync)}
  }`)
    s=edit(s,'renderer.setPixelRatio(Math.min(low?1:1.65,devicePixelRatio))','renderer.setPixelRatio(Math.min(1,devicePixelRatio,Math.sqrt(2073600/Math.max(1,innerWidth*innerHeight))))')
    s=edit(s,"  boot.textContent='桌面未能打开。请使用支持 WebGL 2 的浏览器，从本地服务器访问游戏。'+String(e)",`  boot.hidden=false
  boot.innerHTML='<section><h1>桌面未能打开</h1><p>请确认浏览器支持 WebGL 2 并开启硬件加速，或换用新版 Chrome 或 Edge。</p><button id="retry">再试一次</button></section>'
  if(e instanceof Error&&e.message==="Incomplete model payload")boot.querySelector("p")!.textContent="村庄没有下载完整。请检查连接，或重新打开完整的游戏文件。"
  get('retry').onclick=()=>location.reload()`)
    s=edit(s,'0xdfc0a2:0x967283','0xded3c8:0x967283')
    s=edit(s,'0xfff6e8:0xb3cde9','0xf5f7ff:0xb3cde9')
    s=edit(s,'0xfff0dc:0xb5c9ff','0xfff4e6:0xb5c9ff')
    s=edit(s,'sun.shadow.normalBias=.022','sun.shadow.normalBias=.017;sun.shadow.radius=3')
    s=edit(s,"const build='R4b · 0.4.2'","const build='B1 · 同桌'")
    s=edit(s,"DeskboundGods-R4b-","DeskboundGods-B1-")
    s=edit(s,"const stack=await new GLTFLoader().loadAsync(import.meta.env.BASE_URL+'assets/offcuts.glb')",
          "await prepareArt(scene,new GLTFLoader())\n  const stack=await prepare(scene,new GLTFLoader())")
    s=edit(s,'    renderer.render(scene,desk.camera)','    frameArt(s,ui)\n    renderer.render(scene,desk.camera)\n    if(!presented){presented=true;performance.mark("desk-presented")}\n    if(!firstDrag&&ui.preview?.id==="cookie"){firstDrag=true;performance.mark("cookie-presented")}')
    s=edit(s,'__desk:{',`__desk:{
      ${preview?'framePreview:f=>{desk.settle(f);draw(performance.now(),0)},':''}
      art:()=>Object.keys(scene.userData), 
      visibleArt:()=>{
        const ids=new Set()
        scene.traverseVisible(o=>{
          const {tripo,parts}=o.userData
          if(tripo)ids.add(tripo)
          if(Array.isArray(parts))for(const id of parts)if(typeof id==='string')ids.add(id)
        })
        return [...ids].sort()
      },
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
    {
      s="import {gesture,listen,hush,sit} from 'stage-art'\n"+s
      s=edit(s,"B1 · 同桌","RC12 · 空碟")
      s=edit(s,"DeskboundGods-B1-","DeskboundGods-RC12-")
      s=edit(s,'  dispatch(s,intent)','  dispatch(s,intent)\n  gesture(intent)')
      s=edit(s,'    frameArt(s,ui)','    frameArt(s,ui)\n    listen(s,ui.time)\n    if(!presented)renderer.compile(scene,desk.camera)')
      s=edit(s,'controls.cancel();paused=true;saveNow()','controls.cancel();paused=true;hush(true);saveNow()')
      s=edit(s,'paused=false;note.close();last=','paused=false;note.close();hush(false);last=')
      s=edit(s,'  if(loaded){','  if(loaded){\n    await sit(canvas,true,lab&&!options.has("score")||observe)')
      s=edit(s,'  boot.hidden=true','  boot.hidden=true\n  if(!loaded)await sit(canvas,false,lab&&!options.has("score")||observe)\n  last=lastDraw=performance.now()\n  performance.mark("desk-ready")')
    }
    s=members.map(m=>"import * as "+m+" from 'stream/"+m+"'").join('\n')+'\n'+s
    s=edit(s,'  const signal=rescueButton',members.map(m=>'  const update'+m+'='+m+'.install({scene,desk,renderer,sun,ambient,low,manual,lab,observe,controls,canvas,state:()=>s, command, pause, resume, resize, paused:()=>paused, ui})').join('\n')+'\n  const signal=rescueButton')
    s=edit(s,'    listen(s,ui.time)', members.map(m=>'    update'+m+'(s,ui,dt)').join('\n')+'\n    listen(s,ui.time)')
    if(members.includes('Light')&&/export\s+(?:function|const|let)\s+paint\b/.test(text(local('Light','index.js'))))
      s=edit(s,'    renderer.render(scene,desk.camera)\n    if(!presented)', '    Light.paint(renderer,scene,desk.camera)\n    if(!presented)')
    if(members.includes('Director'))s=transform(s,edit,members.includes('Light'))
    if(members.includes('Director'))s=speed(s,edit)
    // A callback queued on the cover can arrive after the click carrying an
    // earlier timestamp. Never move the reset clock back before the click.
    s=edit(s,'  function frame(t:number){','  function frame(t:number){\n    t=Math.max(t,last)')
    additions.push(resolve('../Hearth/actors.inc'))
    s=edit(s,'  await Light.prepare(renderer,scene,desk.camera)',text('../Hearth/actors.inc')+'\n  await Light.prepare(renderer,scene,desk.camera)')
    if(members.includes('Director'))s=edit(s,'    controls.tick(t)','    if(updateDirector.filming())controls.quietTransit()\n    controls.tick(t)')
    if(process.argv.includes('--trace')){
      s=edit(s,'      art:()=>Object.keys(scene.userData),',`      programs:()=>renderer.info.programs.map(p=>[p.id,p.name,p.cacheKey,p.usedTimes]),art:()=>Object.keys(scene.userData),`)
      const mark=tag=>'performance.mark('+JSON.stringify(tag)+');'
      for(const [key,label] of [['const renderer=new T.WebGLRenderer','renderer'],['const world=createWorld','world'],['await prepareArt','art'],['const stack=await prepare','braids'],['stack.scene.position','stack'],['const updateGarden=','garden'],['const updateLight=','illumination'],['const signal=rescueButton','signal'],['updateDirector.open(','cover'],['await Light.prepare','prewarm'],['const startWarm=','fence']])s=edit(s,key,mark(label)+key)
      s=edit(s,'    Light.paint(renderer,scene,desk.camera)\n    if(!presented)','    if(!presented)performance.mark("before-first-draw")\n    Light.paint(renderer,scene,desk.camera)\n    if(!presented)')
    }
    return {loader:'ts',contents:s}
  })
  api.onLoad({filter:/[\\/]src[\\/]actors[\\/]pose\.ts$/},({path})=>{
    const fields='id,index,dish,ticks,back,response,s,ui,p,now,t,m,motion,assignment,distance,moving,bounce,bob,step,phase,travel,seat,sit,kick,probe,wet,urgent,lift,lean,look,turn,left,right,root,figure,held,lamp,wheel,farm,feast,rescue,tip,pointer,cue,appeal,tuck,coat,head,limbs'
    const basePose=members.includes('Director')?edit(text(path),'const hover=ui.hover===id && !ui.preview','const hover=ui.hover===id && !ui.preview && s.night.review<0 && s.night.served<0'):text(path)
    const withPalms="import {peg as pin} from '../sim/board'\n"+edit(edit(basePose,'    held.visible=lamp.visible=',"    lamp.scale.setScalar(1)\n    held.visible=lamp.visible="),'        const placing=m===\'place\'',"        const placing=m==='place'\n"+text('../Hearth/palms.inc'))
    const firstSeat=edit(withPalms,"        lamp.rotation.z=-.09*passing",`        if(id==='bun'&&s.runtime.relay>=105&&s.runtime.relay<=160){
          const fixed=pin(s,3.6)
          const dx=fixed.x-root.position.x,dz=fixed.z+root.position.z
          const c=cos(root.rotation.y),sn=sin(root.rotation.y)
          const x=c*dx+sn*dz,z=sn*dx-c*dz
          const k=smooth(s.runtime.relay+clamp(now/STEP-s.tick),111,154)*(1-smooth(Math.hypot(x-.42,z),.29,.67))
          lamp.position.x+=(x-lamp.position.x)*k
          lamp.position.y+=(.949-root.position.y-lamp.position.y)*k
          lamp.position.z+=(z-lamp.position.z)*k
          if(s.runtime.relay===160)lamp.visible=false
        }
        lamp.rotation.z=-.09*passing`)
    const s=edit(firstSeat,'    limbs.finish()',`    limbs.finish()
    const params={${fields}}
    if(id==='braids')artPose(params)
    ${poses.join('\n    ')}
    mealShape(s,id,index,held,portion,motion,t)`)
    return {loader:'ts',contents:"import {"+globals.join(',')+"} from 'stage-art'\nimport {artPose,mealShape} from 'sample-art'\n"+s}
  })
  api.onLoad({filter:/[\\/]src[\\/]actors[\\/]index\.ts$/},({path})=>{
    let base="import {dock} from 'dock-turn'\n"+text(path)
    base=edit(base,'    axle.x=c.pose.x','    const atDock=dock(s,c.pose)\n    axle.x=c.pose.x')
    base=edit(base,'        p.pose.z=person.z+c.pose.z-s.cart.z',[
      '        p.pose.z=person.z+c.pose.z-s.cart.z',
      '        if(atDock){',
      '          p.pose.x=c.pose.x-.66*Math.cos(c.pose.angle)',
      '          p.pose.z=c.pose.z-.66*Math.sin(c.pose.angle)',
      '          p.pose.angle=c.pose.angle',
      '        }'
    ].join('\n'))
    base="import {peg as pin} from '../sim/board'\n"+edit(base,'      const y=ground(s,p.pose)',text('../Hearth/walk.inc')+'\n      const y=ground(s,p.pose)')
    const s=edit(base,'      const y=ground(s,p.pose)',`      // The trial waypoint is the bin centre in the simulation. The carrier
      // stops beside it. Ease the offset away on the westward return path.
      if((a.id==='farmer'||a.id==='driver')&&
          (s.runtime.town.working[a.id]==='granaryTrial'||person.motion==='walk'||person.motion==='thanks')){
        const dx=p.pose.x+2.27,dz=p.pose.z+2.22
        if(dx<.38&&Math.abs(dz)<1.65&&a.id!==s.cart.driver){
          const w=1-T.MathUtils.smoothstep(Math.hypot(dx,dz),0,1.6)
          const edge=1-T.MathUtils.smoothstep(dx,.02,.38)
          p.pose.x-=.97*w*edge
        }
      }
      const y=ground(s,p.pose)`)
    return {loader:'ts',contents:s}
  })
  api.onLoad({filter:/[\\/]src[\\/]view\.ts$/},({path})=>{
    let s=text(path)
    if(members.includes('Director'))s=edit(s,'this.follow=id;this.wanted=12','this.follow=id;this.wanted=8.4')
    s=edit(s,'this.seated?1:9,this.maxZoom()','this.seated?1:this.follow?3.8:Math.min(9,this.wanted),this.maxZoom()')
    if(members.includes('Director'))s=hold(frameView(s,edit),edit)
    return {loader:'ts',contents:s}
  })
  api.onLoad({filter:/[\\/]EmptyDish[\\/]pose\.js$/},({path})=>{
    // Continue breathing when the first prayer is left unanswered.
    const s=edit(text(path),'Math.max(0,Math.min(10,seconds))','Math.max(0,seconds)')
    return {loader:'js',contents:s}
  })
}}
const {transform,shell}=existsSync(resolve(at,'compose.mjs'))?await import('../Stream/compose.mjs'):{shell:x=>x,transform:x=>x}
const app=await esbuild.build({entryPoints:[resolve(game,'src/main.ts')],plugins:[plugin],write:false,
  bundle:true,metafile:true,target:'es2022',platform:'browser',format:'iife',minify:true,tsconfigRaw:{compilerOptions:{alwaysStrict:true}},
  nodePaths:[resolve(game,'node_modules'),resolve(game,'../node_modules')]})
const entry=resolve(game,'index.html'),css=resolve(game,'src/style.css')
let page=edit(text(entry),'第一只空碟','第一章 · 空碟')
page=edit(page,'</head>','<style>'+text(css)+text('../Rehearsal/sound.css')+text('../Direct/boot.css')+'</style></head>')
page=edit(page,'</body>','<script id="cues" type="application/json">'+JSON.stringify(audio)+'</script></body>')
page=edit(page,'正在摆好小村庄…',text('../Direct/boot.html'))
page=edit(page,'空手时缩放，','点小人跟随后可拉近看表情，空手时缩放，')
for(const m of members){
 const css=local(m,'style.css')
 if(existsSync(css)){additions.push(css);page=edit(page,'</head>','<style>'+text(css)+'</style></head>')}
}
if(members.includes('Director')) page=shell(page,edit,path=>{const p=resolve(at,'Director',path);additions.push(p);return text(p)})
// The previous four-stop alpha gradient caused a GPU pipeline stall the
// first time text was composited. A solid translucent ribbon keeps both
// the six-pixel gold inlays and the timed fade, on the same DOM element.
page=edit(page,'background:linear-gradient(90deg,#35211800,#2a1a12b5 12%,#2b1c15c1 88%,#35211800)','background:#2f2019d6')
// Keep the hand prompt on a solid cream stock, with a narrow pressed edge.
page=edit(page,'</head>','<style>#hint{background:#fff5d9;border:1px solid #83471f;border-bottom-width:3px;border-radius:20px;box-shadow:none}#hint b{border-radius:50%;transform:none;box-shadow:none}#hint kbd{box-shadow:none;border-bottom-width:2px}#attention{background:#ffefc9;box-shadow:none;border-bottom-width:3px;animation:none}</style></head>')
if(members.includes('Director')){
 const file=resolve('../Hearth/storyseed.css')
 additions.push(file)
 page=finish(page,edit)
 page=edit(page,'</head>','<style>'+text(file)+'</style></head>')
}
const dawn=resolve('../Hearth/dawn.css'), sprout=resolve('../Hearth/sprout.svg')
additions.push(dawn,sprout,resolve('../Hearth/crumb.inc'))
page=edit(page,'</head>','<style>'+text(dawn)+'</style></head>')
page=edit(page,'<g fill="#ffda85" class="gleam">',text(sprout)+'<g fill="#ffda85" class="gleam">')
 // isolate the loading illustration from the in-game stamp
const from=page.indexOf('id="dawn-land"')
const end=page.indexOf('</svg>',from)
const art=page.slice(from,end)
page=edit(page,art,edit(art,'<path d="M169 95V86','<g class="shine" fill="#ffe58d"><circle cx="175" cy="89" r="16" opacity=".24"/><circle cx="175" cy="89" r="10" opacity=".36"/></g><path class="window" d="M169 95V86'))
const packed=trays(data)
page=edit(page,'<script type="module" src="./src/main.ts"></script>',
  '<script>'+packed.before+'\n'+app.outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script')+'</script>\n'+packed.after)
const dest=preview||only||draft?resolve(evidence,'game.html'):resolve(out,'神明的桌面-空碟-RC12.html')
mkdirSync(evidence,{recursive:true})
writeFileSync(dest,page)
if(!preview&&!only&&!draft)writeFileSync(resolve(evidence,'game.html'),page)
const list=Object.keys(app.metafile.inputs).filter(p=>!p.endsWith('stage.js')).filter(k=>!k.includes('node_modules')).concat([entry,css,...Object.values(files),'../Hearth/build.mjs','../Offering/combine.mjs',...additions,'use.json','../Direct/boot.css','../Direct/boot.html'])
list.push('../Direct/Arm/water.js','../Direct/chime.inc','../Rehearsal/sound.css',...tracks)
if(existsSync(resolve(at,'compose.mjs')))list.push('../Stream/compose.mjs')
list.push('../Stream/Director/rack.mjs')
const record={members,id:'RC12',groups,variant,installed:['PR03','CH05',...Object.keys(active)].sort(),base:'R4b 0.4.2',sourceGame:hash(resolve(out,'试玩-R4b.html')),bytes:read(dest).length,
 sha256:hash(dest),esbuild:esbuild.version,edits,files:Object.fromEntries(list.map(p=>[name(p),hash(p)]))}
writeFileSync(resolve(evidence,'build.json'),JSON.stringify(record,null,2)+'\n')
console.log(record.id,record.bytes,record.sha256)


