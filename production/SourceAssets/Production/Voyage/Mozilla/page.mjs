// Adapter for the project's pointer/keyboard route helpers. Browser-native
// WebDriver input; never call the game's intent dispatcher or edit its save.
import {writeFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
export function page(client,folder){
 const {context,send,evaluate}=client
 let x=0,y=0
 const perform=async(type,actions)=>send('input.performActions',{context,actions:[{
   id:'test-'+type,type,...type==='pointer'?{parameters:{pointerType:'mouse'}}:{},actions
 }]})
 const pointer=actions=>perform('pointer',actions)
 const moveTo=(x,y)=>({type:'pointerMove',origin:'viewport',duration:0,x:Math.round(x),y:Math.round(y)})
 const down={type:'pointerDown',button:0},up={type:'pointerUp',button:0}
 const mouse={
   async move(a,b,{steps=1}={}){
     const path=Array.from({length:steps},(_,i)=>moveTo(x+(a-x)*(i+1)/steps,y+(b-y)*(i+1)/steps))
     ;({x,y}=path.at(-1))
     await pointer(path)
   },
   down:({button}={})=>pointer([{...down,button:button==='right'?2:button==='middle'?1:0}]),up:({button}={})=>pointer([{...up,button:button==='right'?2:button==='middle'?1:0}]),
   async click(a,b){const q=moveTo(a,b);x=q.x;y=q.y;await pointer([q,down,up])},
   wheel:(deltaX,deltaY)=>perform('wheel',[{type:'scroll',origin:'viewport',x,y,deltaX,deltaY,duration:0}])
 }
 const key=k=>({Space:' ',Escape:'\ue00c',Enter:'\ue007',Home:'\ue011'})[k]??k
 const keyboard={
   down:k=>perform('key',[{type:'keyDown',value:key(k)}]),
   up:k=>perform('key',[{type:'keyUp',value:key(k)}]),
   press:k=>perform('key',[{type:'keyDown',value:key(k)},{type:'keyUp',value:key(k)}])
 }
 async function waitForFunction(fn,arg,{timeout=15000}={}){
   const deadline=Date.now()+timeout
   do{
    const v=await evaluate(fn,arg)
    if(v)return v
    await wait(40)
   }while(Date.now()<deadline)
   throw Error('Timed out '+fn.toString().slice(0,155))
 }
 async function click(id){
   const {x,y}=await waitForFunction(id=>{
     const el=document.querySelector(id)
     if(!el)return false
     const box=el.getBoundingClientRect()
     if(!box.width||!box.height)return false
     const x=box.left+box.width/2,y=box.top+box.height/2
     return el.contains(document.elementFromPoint(x,y))?{x,y}:false
   },id)
   await mouse.click(x,y)
 }
 async function frame(name){
   assert.match(name,/^[a-z0-9-]+$/)
   await wait(130)
   const s=await send('browsingContext.captureScreenshot',{context,origin:'viewport',format:{type:'image/jpeg',quality:.94}})
   const data=Buffer.from(s.data,'base64')
   assert.ok(data.length>25000)
   writeFileSync(join(folder,name+'.jpg'),data)
 }
 async function ready(){
   const state=await waitForFunction(()=>document.querySelector('#retry')?'failed':document.querySelector('#boot')?.hidden?'ready':false,null,{timeout:40000})
   assert.equal(state,'ready')
   return evaluate(()=>({
    focused:document.hasFocus(),visible:!document.hidden,size:[innerWidth,innerHeight],buffer:[document.querySelector('#desk').width,document.querySelector('#desk').height],
    title:document.title,renderer:(gl=>gl.getParameter(gl.RENDERER))(document.querySelector('#desk').getContext('webgl2')),
    timings:Object.fromEntries(performance.getEntriesByType('mark').map(e=>[e.name,+(e.startTime.toFixed(1))])),
    lab:!!window.__desk,entry:location.protocol
   }))
 }
 return {...client,click,keyboard,mouse,frame,ready,waitForFunction,waitForTimeout:wait,viewportSize:()=>({width:1920,height:1080})}
}
