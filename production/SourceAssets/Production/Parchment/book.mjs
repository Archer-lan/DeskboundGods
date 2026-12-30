// Binary transport inside a UTF-8 HTML raw-text element. Two printable digits
// carry 13 bits. HTML delimiters and all whitespace are outside the alphabet.
export const alphabet = Array.from({length:94},(_,i)=>String.fromCharCode(33+i)).filter(c=>!'&<>'.includes(c)).join('')
export function pack(bytes){
 const out=Buffer.alloc(2*Math.ceil(bytes.length*8/13))
 let bits=0,n=0,j=0
 for(const v of bytes){
   bits|=v<<n;n+=8
   if(n<13)continue
   const q=bits&8191
   out[j++]=alphabet.charCodeAt(q%91);out[j++]=alphabet.charCodeAt(q/91|0)
   n-=13;bits>>>=13
 }
 if(n>0){out[j++]=alphabet.charCodeAt(bits%91);out[j++]=alphabet.charCodeAt(bits/91|0)}
 if(j!==out.length)throw Error('packing length')
 return out.toString('ascii')
}
