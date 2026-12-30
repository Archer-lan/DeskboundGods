// Use the table the player is about to see, with its normal shadows and
// depth of field. Only submit draw calls. Never step the village clock.
async function openingBudget(gl,render,resize){
 if(deskResolution.manual()||gl.isContextLost()||document.hidden)return
 const width=gl.drawingBufferWidth,height=gl.drawingBufferHeight
 const pixels=width*height
 if(pixels<=921600)return
 const pause=()=>new Promise(resolve=>setTimeout(resolve,4))
 const now=()=>performance.now()
 async function wait(limit,onSlow){
   const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
   if(!fence)return false
   try{
     gl.flush()
     while(!document.hidden&&!gl.isContextLost()&&now()<limit){
       await pause()
       if(document.hidden||gl.isContextLost()||now()>=limit)return false
       const answer=gl.clientWaitSync(fence,0,0)
       if(answer===gl.WAIT_FAILED)return false
       if(answer!==gl.TIMEOUT_EXPIRED)return true
       if(onSlow&&onSlow())return false
     }
     return false
   }finally{gl.deleteSync(fence)}
 }
 // Drain work from shader preparation. A slow download or a task stalled
 // on the CPU cannot by itself select the lower drawing resolution.
 performance.mark?.('desk-settle')
 if(!await wait(now()+420))return
 const changed=()=>document.hidden||gl.isContextLost()||deskResolution.manual()||gl.drawingBufferWidth!==width||gl.drawingBufferHeight!==height
 if(changed())return
 const start=now()
 performance.mark?.('desk-fit')
 for(let i=0;i<3;i++)render()
 const submitted=now()
 let slow=false
 await wait(start+100,()=>{
    if(now()-start<47||now()-submitted<28)return false
    slow=true;return true
 })
 performance.mark?.('desk-fit-end')
 if(!slow||changed())return
 deskResolution.lower(resize)
 render()
 performance.mark?.('desk-fit-light')
 await wait(now()+95)
}
