// One self-contained offline page. Decode earlier groups while the browser
// is still receiving the following ones. No runtime code generation.
export function trays(data){
 const groups=[[],[],[]]
 let size=0
 for(const item of Object.entries(data)){
    groups[size<1780000?0:size<3720000?1:2].push(item)
    size+=item[1].length
 }
 const before=`window.__artReady=Array.from({length:3},()=>{let give;const ready=new Promise(ok=>give=ok);return {ready,give}});
 document.addEventListener('DOMContentLoaded',()=>{window.__artReady?.forEach(slot=>slot.give(null))},{once:true});`
 const after=groups.map((pack,i)=>'<script type="application/json">'+JSON.stringify(Object.fromEntries(pack))+'</script><script>{const el=document.currentScript.previousElementSibling;window.__artReady['+i+'].give(el.textContent);el.remove()}</script>').join('\n')
 return {before,after}
}
export const decode=`
 const models={}
 const batches=window.__artReady
 try{
   await Promise.all(batches.map(async({ready})=>{
     const json=await ready
     if(!json)throw Error('Incomplete model payload')
     await Promise.all(Object.entries(JSON.parse(json)).map(async([key,value])=>{
       let bytes
       if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(value)
       else{
         const str=atob(value)
         bytes=new Uint8Array(str.length)
         for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i)
       }
       const mesh=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
       models[key]=await loader.parseAsync(mesh,'')
     }))
   }))
 } finally {
   // On a decode failure later groups can still arrive.
   if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{delete window.__artReady},{once:true})
   else delete window.__artReady
 }
 scene.userData.preparedSamples=[models.body,models.pencil,models.stack]
`
export function samples(src,edit){
 const i=src.indexOf(' const data=JSON.parse('),j=src.indexOf(' const actor=',i)
 if(i<0||j<i)throw Error('sample loading hook missing')
 return edit(src,src.slice(i,j),` const [{scene:fit,animations},{scene:pen},stack]=scene.userData.preparedSamples
 delete scene.userData.preparedSamples
`)
}
