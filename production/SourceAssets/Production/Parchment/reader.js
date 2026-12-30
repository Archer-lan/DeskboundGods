// Runs in the static document. There is no external script or player input.
function openBook(letters,chapters){
 const digits=new Uint8Array(128).fill(255)
 for(let i=0;i<letters.length;i++)digits[letters.charCodeAt(i)]=i
 function bytes(body,length){
   if(body.length!==2*Math.ceil(length*8/13))throw Error('length')
   const out=new Uint8Array(length)
   let bits=0,n=0,k=0
   for(let j=0;j<body.length;j+=2){
     const x=digits[body.charCodeAt(j)],y=digits[body.charCodeAt(j+1)]
     const word=x+y*91
     if(!(x<91&&y<91&&word<8192))throw Error('digit')
     bits|=word<<n
     n+=13
     while(n>=8&&k<length){
       out[k++]=bits&255
       bits>>>=8;n-=8
     }
   }
   if(bits||k!==length)throw Error('end of record')
   return out
 }
 function base64(part){
   if(part.toBase64)return part.toBase64()
   let data=''
   for(let i=0;i<part.length;i+=8192)data+=String.fromCharCode(...part.subarray(i,i+8192))
   return btoa(data)
 }
 function unpack(id,text){
   if(api.stopped)return null
   try{
     const entries=chapters[id]
     const parts=bytes(text,entries.reduce((a,c)=>a+c[1],0))
     const v=Object.create(null)
     let off=0
     for(const [key,size] of entries){
       v[key]=base64(parts.subarray(off,off+size))
       off+=size
     }
     return JSON.stringify(v)
   }catch{api.fail('file');return null}
 }
 // Only the built-in, fixed program block is inflated, never a URL, input
 // or saved value. Retain the same inline-script policy as the parent page.
 async function boot(block,nonce,packed,raw,sha){
   if(!window.DecompressionStream){api.fail('browser');return}
   try{
     const data=bytes(block.textContent,packed)
     block.remove()
     const input=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
     const buf=await new Response(input).arrayBuffer()
     if(buf.byteLength!==raw)throw Error('program length')
     if(globalThis.crypto?.subtle){
       const digest=await globalThis.crypto.subtle.digest('SHA-256',buf)
       if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==sha)throw Error('program bytes')
     }
     if(api.stopped)return
     const script=document.createElement('script')
     if(nonce)script.nonce=nonce
     script.textContent=new TextDecoder('utf-8',{fatal:true}).decode(buf)
     document.head.appendChild(script)
     script.remove()
     if(!api.stage&&!api.stopped)api.fail('scene')
   }catch{api.fail('file')}
 }
 return {unpack,boot}
}