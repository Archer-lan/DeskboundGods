// Reversible GLB buffer filters. The binary payloads, including animation
// samplers, are compared byte by byte before accepting a candidate encoding.
import {deflateRawSync,gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const h=b=>createHash('sha256').update(b).digest('hex')
const gltf=0x46546c67, spool=0x314c5053
const cols={VEC2:2,VEC3:3,VEC4:4,SCALAR:1}
const unit={5126:4,5125:4,5123:2,5121:1}
function planes(raw,width,word,mode){
 const count=raw.length/width
 const output=Buffer.allocUnsafe(raw.length)
 for(let col=0;col<width;col+=word){
   let prev=0
   for(let i=0;i<count;i++){
     const x=raw.readUIntLE(i*width+col,word)
     const d=x-prev
     let v=mode===1?((d<<1)^(d>>31)):mode===2?x^prev:x
     if(mode===1&&word===2)v=(((d<<16)>>15)^((d<<16)>>31))
     if(mode===1&&word===1)v=(((d<<24)>>23)^((d<<24)>>31))
     prev=x
     for(let j=0;j<word;j++){
       output[(col+j)*count+i]=v&255
       v>>>=8
     }
   }
 }
 return output
}
function options(bytes,stride,word){
 const result=[{mode:-1,data:bytes,score:deflateRawSync(bytes).length}]
 for(const width of new Set([stride,word])){
   for(let mode=0;mode<3;mode++){
      const data=planes(bytes,width,word,mode)
      result.push({width,word,mode,data,score:deflateRawSync(data).length+12})
   }
 }
 return result
}
export function wrap(buffer,decode){
 const raw=gunzipSync(buffer)
 assert.equal(raw.readUInt32LE(0),gltf)
 const end=20+raw.readUInt32LE(12),bin=end+8
 const model=JSON.parse(raw.subarray(20,end).toString())
 const filtered=Buffer.from(raw),entries=[]
 const cs=[0,0,0]
 for(let [idx,view] of model.bufferViews.entries()){
   const attrs=model.accessors.filter(x=>x.bufferView===idx)
   if(attrs.length!==1||view.byteLength<512)continue
   const a=attrs[0],word=unit[a.componentType],stride=view.byteStride||word*cols[a.type]
   const offset=bin+(view.byteOffset||0),size=view.byteLength
   if(!word||!stride||stride%word||size%stride||stride>32||offset%word)continue
   assert.ok(offset+size<=raw.length)
   const bytes=raw.subarray(offset,offset+size)
   const opts=options(bytes,stride,word)
   const win=opts.reduce((a,b)=>a.score<=b.score?a:b)
   if(win.mode<0)continue
   cs[win.mode]+=size
   assert.ok(entries.every(t=>offset>=t.end||offset+size<=t.offset))
   entries.push({offset,end:offset+size,size,...win})
   win.data.copy(filtered,offset)
 }
 entries.sort((a,b)=>a.offset-b.offset)
 const head=Buffer.alloc(12+12*entries.length)
 head.writeUInt32LE(spool,0)
 head.writeUInt32LE(entries.length,4)
 head.writeUInt32LE(raw.length,8)
 for(let [i,op] of entries.entries()){
   const at=12+i*12
   head.writeUInt32LE(op.offset,at)
   head.writeUInt32LE(op.size,at+4)
   head[at+8]=op.width
   head[at+9]=op.word
   head[at+10]=op.mode
 }
 const candidates=[buffer,gzipSync(raw,{level:9}),gzipSync(Buffer.concat([head,filtered]),{level:9})]
 const best=candidates.reduce((a,b)=>a.length<=b.length?a:b)
 const encoded=gunzipSync(best)
 const decoded=Buffer.from(decode(Uint8Array.from(encoded).buffer))
 assert.ok(decoded.equals(raw))
 const woven=best===candidates[2]
 return {body:best.toString('base64'),record:{source:h(raw),bytes:raw.length,
  before:buffer.length,level9:candidates[1].length,after:best.length,
  planes:woven?cs:[0,0,0],ranges:woven?entries.length:0}}
}
