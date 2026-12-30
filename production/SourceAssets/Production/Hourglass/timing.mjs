// Exercise the actual timeline closure with deterministic pulses, no renderer.
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
import {execFileSync} from 'node:child_process'
const html="../../../Builds/Production/Hourglass/game.html"
const page=execFileSync('python',['-c','from inspect_payload import unpack;import sys,pathlib;sys.stdout.buffer.write(unpack(pathlib.Path(sys.argv[1]).read_bytes())[0])',html],{encoding:'utf8',maxBuffer:5000000})
const part=(a,b)=>{const start=page.indexOf(a),end=page.indexOf(b,start);assert.ok(start>=0&&end>start);return page.slice(start,end)}
const code=part('function villageCrop(n)','function harvestNews(')+'\n'+part('const waypost=(()=>','function work(n)')
assert.ok(code.includes('function canReturn(n)')&&code.includes('function speed(now)'))
const route=({still=false,focused=true,lit=true,enabled=true}={})=>{
 const item=()=>({contains:()=>false,append(){},focus(){},hidden:false,style:{},dataset:{},lastElementChild:{},firstElementChild:{},setAttribute(){},removeAttribute(){}})
 const list={children:Array.from({length:4},item)}
 const option=item(),control={...item(),focus:()=>{},querySelector:()=>item()}
 let resume
 const document={activeElement:null,hidden:false,hasFocus:()=>ctx.focused,createElement:tag=>{const el={...item(),querySelector:q=>q==='ol'?list:option};if(tag==='button')resume=el;return el},body:{classList:{contains:()=>still}},getElementById:()=>({open:false})}
 const n={on:true,eaten:6,tick:2100,night:{invited:-1,station:{start:-1},granary:{start:-1}},bridge:{stable:true,cart:true},cart:{borrowed:false},gifts:[],lamps:[1,2,3],log:[],
   water:{plots:[],bowl:0,capLeft:0},runtime:{farm:{active:false,supplied:[0,0]},town:{sites:{station:{stopped:0}}},relay:41}}
 const ctx={document,performance:{now:()=>1200},button:control,scene:n,ke:10,Ni:()=>ctx.lit,Jt:[{},{}],focused,lit,fast:false,startedAt:0,work:()=>enabled,reset:()=>{ctx.fast=false;ctx.ui.cancel()}}
 ctx.ui=runInNewContext(code+'\nwaypost',ctx)
 ctx.ui.mount({appendChild(){}});control.hidden=false
 const step=(count,dt=50)=>{for(let i=0;i<count;i++){ctx.ui.present(n);ctx.ui.clock(dt,n,i*dt);n.tick++}}
 return {ctx,n,option,resume,step}
}
for(const opt of [{still:true},{focused:false},{enabled:false}]){
 const {ctx,step}=route(opt);step(260);assert.equal(ctx.fast,false)
}
for(const stop of ['dark','blur','hidden','pause','manual','hold','stall','invite','bridge','blocked','danger']){
 const {ctx,n,step,option}=route()
 step(159);assert.equal(ctx.fast,false);assert.ok(!option.hidden)
 step(1);assert.equal(ctx.fast,true)
 if(stop==='dark')n.on=false
 if(stop==='blur')ctx.focused=false
 if(stop==='hidden')ctx.document.hidden=true
 if(stop==='pause'){ctx.reset();ctx.ui.hide()}
 if(stop==='manual')option.onclick()
 if(stop==='hold')n.pending=true
 if(stop==='invite')n.night.invited=n.tick
 if(stop==='bridge')n.bridge.stable=false
 if(stop==='blocked'){n.runtime.town.builder='station';n.night.station.blocked=true}
 if(stop==='danger')n.water.danger=true
 step(1,stop==='stall'?550:50)
 assert.equal(ctx.fast,false,stop)
 n.on=true;ctx.focused=true;ctx.document.hidden=false;n.pending=null;n.night.invited=-1;n.bridge.stable=true;n.water.danger=false
 step(205);assert.equal(ctx.fast,false,stop+' should not rearm')
}
{
 const {ctx,n,step}=route()
 step(160)
 n.runtime.cartIndependent=true;n.night.station.start=n.tick
 step(1);assert.equal(ctx.fast,true)
 n.runtime.town.builder='station'
 step(1);assert.equal(ctx.fast,true)
}
{
 const {ctx,n,step}=route()
 n.runtime.relay=0;n.runtime.farm.active=true
 const q={planted:true,water:20,first:true,growth:1120,assisted:true}
 n.water.plots=[q,{water:0,planted:true}]
 step(201);assert.equal(ctx.fast,false)
 q.assisted=false;n.runtime.farm.supplied[0]=10
 step(201);assert.equal(ctx.fast,false)
 n.runtime.farm.supplied[0]=20;n.runtime.farm.wait='缺水'
 step(160);assert.equal(ctx.fast,true)
 ctx.lit=false;step(1);assert.equal(ctx.fast,false)
}
console.log('Checked countdown, handoff, choice, harvest, low motion, interruption and return')

for(const start of [88,160]){
 for(const how of ['resume','reject','blur','hidden','danger','modal','work','obstacle','letter','skip','close','dark','restart','abandon','task']){
   const {n,ctx,step,resume,option}=route()
   step(start);step(1,500)
   assert.ok(resume.hidden,'500ms allowed')
   step(1,501);step(215)
   assert.equal(ctx.fast,false)
   assert.ok(!resume.hidden&&option.hidden)
   assert.equal(resume.firstElementChild.textContent,start===160?'已回原速':'保持原速')
   if(how==='blur')ctx.focused=false
   if(how==='hidden')ctx.document.hidden=true
   if(how==='danger')n.water.danger=true
   if(how==='letter')n.night.invited=n.tick
   if(how==='modal')ctx.document.getElementById=()=>({open:true})
   if(how==='work')ctx.work=()=>null
   if(how==='obstacle')n.runtime.obstructed=true
   if(how==='dark')n.on=false
   if(how==='skip')ctx.ui.skip(n)
   if(how==='close')ctx.ui.hide()
   if(how==='reject')ctx.reset()
   if(how==='restart')ctx.scene={...n}
   if(how==='task')n.pending=true
   if(how==='abandon')n.runtime.closed=true
   if(how==='restart')step(1)
   resume.onclick()
   assert.equal(ctx.fast,how==='resume',how)
   assert.ok(resume.hidden)
   if(how==='resume'){
      assert.ok(!option.hidden)
      step(1,750)
      assert.ok(!ctx.fast&&!resume.hidden)
      resume.onclick();assert.ok(ctx.fast)
      option.onclick();step(200);assert.ok(!ctx.fast&&resume.hidden&&option.hidden)
   }
 }
}
console.log('Recovery on both sides of the countdown, 500/501 boundary, rejection, safety changes and second interruption passed')
