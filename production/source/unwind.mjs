export default data=>{
 const header=new DataView(data)
 if(header.getUint32(0,true)===0x46546c67)return data
 const count=header.getUint32(4,true),size=header.getUint32(8,true),start=12+count*12
 if(header.getUint32(0,true)!==0x314c5053||start+size!==data.byteLength)throw Error('Model block')
 const src=new Uint8Array(data,start),dst=src.slice()
 let end=0
 for(let i=0;i<count;i++){
   const h=12+12*i
   const base=header.getUint32(h,true),n=header.getUint32(h+4,true)
   const width=header.getUint8(h+8),word=header.getUint8(h+9),mode=header.getUint8(h+10)
   if(!width||![1,2,4].includes(word)||mode>2||width%word||n%width||base<end||base+n>size)throw Error('Model range')
   end=base+n
   const rows=n/width
   for(let c=0;c<width;c+=word){
     let prev=0
     for(let r=0;r<rows;r++){
       let v=0
       for(let j=0;j<word;j++)v|=src[base+(c+j)*rows+r]<<(j*8)
       const next=mode===1?prev+((v>>>1)^-(v&1)):mode===2?prev^v:v
       const at=base+c+r*width
       for(let j=0;j<word;j++)dst[at+j]=next>>>(j*8)
       prev=next|0
     }
   }
 }
 return dst.buffer
}
