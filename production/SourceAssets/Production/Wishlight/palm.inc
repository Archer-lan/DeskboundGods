base64=>{
 const src=Uint8Array.from(atob(base64),c=>c.charCodeAt(0))
 const header=new DataView(src.buffer),faces=4+6*header.getUint16(0,true)
 const out=new Uint8Array(faces+8*header.getUint16(2,true)),view=new DataView(out.buffer)
 out.set(src.subarray(0,4))
 for(let p=4,j=4;p<out.length;p+=2){
   let n=0,shift=0,b
   do{b=src[j++];n|=(b&127)<<shift;shift+=7}while(b>=128)
   const before=p<faces?p<10?0:view.getInt16(p-6,true):p===faces?0:view.getInt16(p-2,true)
   view.setInt16(p,before+((n>>>1)^-(n&1)),true)
 }
 return out
}