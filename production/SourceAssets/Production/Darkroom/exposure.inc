// Transfer a snapshot of the composed WebGL frame, never a future draw.
// On a slow graphics device, even a signaled pack buffer can block a read.
function developFrame(){
 self.onmessage=async ev=>{
   const {image,width,height}=ev.data
   try{
     const surface=new OffscreenCanvas(width,height)
     const ctx=surface.getContext('2d',{alpha:false,willReadFrequently:true})
     ctx.imageSmoothingQuality='high'
     ctx.drawImage(image,0,0,width,height)
     const pixels=ctx.getImageData(0,0,width,height).data
     let max=0
     for(let i=0;i<pixels.length;i+=4324)max=Math.max(max,pixels[i],pixels[i+1],pixels[i+2])
     if(max<6)throw Error('Empty photo')
     const encode=quality=>surface.convertToBlob({type:'image/jpeg',quality})
     let jpeg=await encode(.91)
     if(jpeg.size>167220)jpeg=await encode(.81)
     self.postMessage(jpeg)
   }catch{self.postMessage(null)}finally{image.close()}
 }
 self.postMessage('ready')
}
function collectExposure(canvas){
 const w=canvas.width,h=canvas.height
 if(!w||!h||canvas.getContext('webgl2').isContextLost())throw Error('No frame')
 const width=Math.min(1200,w),height=Math.round(width*h/w)
 function read(blob){
   return new Promise((resolve,reject)=>{
     if(!blob?.size||blob.type!=='image/jpeg'){reject(Error('No photo'));return}
     const reader=new FileReader()
     reader.onerror=reader.onabort=()=>reject(Error('Read failed'))
     reader.onload=()=>resolve(reader.result)
     reader.readAsDataURL(blob)
   })
 }
 function direct(image){
   const surface=document.createElement('canvas')
   surface.width=width;surface.height=height
   const ctx=surface.getContext('2d',{alpha:false,willReadFrequently:true})
   ctx.imageSmoothingQuality='high'
   ctx.drawImage(image,0,0,width,height)
   const pixels=ctx.getImageData(0,0,width,height).data
   let max=0
   for(let i=0;i<pixels.length;i+=4324)max=Math.max(max,pixels[i],pixels[i+1],pixels[i+2])
   if(max<6)throw Error('Empty photo')
   const encode=q=>new Promise(resolve=>surface.toBlob(resolve,'image/jpeg',q))
   return encode(.91).then(b=>b?.size>167220?encode(.81):b).then(read)
 }
 if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function'||typeof createImageBitmap!=='function'||!OffscreenCanvas.prototype.convertToBlob)return direct(canvas)
 let worker,url,image
 try{
   url=URL.createObjectURL(new Blob(['('+developFrame.toString()+')()'],{type:'text/javascript'}))
   worker=new Worker(url)
   image=createImageBitmap(canvas)
 }catch{
   worker?.terminate()
   if(url)URL.revokeObjectURL(url)
   return direct(canvas)
 }
 // A browser may block the worker asynchronously. Keep the bitmap here
 // until the worker actually starts so that local printing is still possible.
 let timer,boot
 const ready=new Promise(resolve=>{
   boot=setTimeout(()=>resolve(false),1500)
   worker.onmessage=e=>resolve(e.data==='ready')
   worker.onerror=e=>{e.preventDefault();resolve(false)}
 })
 return Promise.all([image,ready]).then(([bitmap,ok])=>{
   if(ok){
     const printed=new Promise((resolve,reject)=>{
       timer=setTimeout(()=>reject(Error('Print expired')),6500)
       worker.onmessage=e=>resolve(e.data)
       worker.onerror=e=>{e.preventDefault();reject(Error('Print failed'))}
     })
     try{
       worker.postMessage({image:bitmap,width,height},[bitmap])
       return printed.then(read)
     }catch{clearTimeout(timer)}
   }
   try{return direct(bitmap)}finally{bitmap.close()}
 }).finally(()=>{clearTimeout(boot);clearTimeout(timer);worker.terminate();URL.revokeObjectURL(url)})
}
