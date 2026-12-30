// Sample the old CSS radial falloff in premultiplied sRGB. Work in normalized
// screen space so the vignette stays aligned at any landscape aspect ratio.
// A small RGBA lookup avoids compiling a new radial gradient while playing.
import {deflateSync,crc32} from 'node:zlib'
const u32=n=>{const out=Buffer.alloc(4);out.writeUInt32BE(n);return out}
function chunk(tag,data=Buffer.alloc(0)){
 const body=Buffer.concat([Buffer.from(tag),data])
 return Buffer.concat([u32(data.length),body,u32(crc32(body))])
}
export function shade(w=192,h=108){
 const key=[[39,20,20,201],[51,25,14,137],[49,24,8,0]],payload=[]
 for(let y=0;y<h;y++){
    payload.push(0)
    for(let x=0;x<w;x++){
       const r=Math.hypot(((x+.5)/w-.92)/.59,((y+.5)/h-.25)/.81)
       const i=r<.48?0:1,t=i?Math.min(1,(r-.48)/.43):r/.48
       const a=key[i],b=key[i+1],L=(1-t)*a[3],R=t*b[3],alpha=L+R
       for(let c=0;c<3;c++)payload.push(alpha?Math.round((L*a[c]+R*b[c])/alpha):0)
       payload.push(Math.round(alpha))
    }
 }
 const data=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
  chunk('IHDR',Buffer.concat([u32(w),u32(h),Buffer.from([8,6,0,0,0])])),
  chunk('IDAT',deflateSync(Buffer.from(payload),{level:9})),chunk('IEND')]).toString('base64')
 return '@media (aspect-ratio > 1/1){#epilogue{background:url(data:image/png;base64,'+data+') center/100% 100% no-repeat}}'
}

import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)writeFileSync(new URL('./closing.css',import.meta.url),'#epilogue:not([hidden]){will-change:opacity}\n'+shade()+'\n')
