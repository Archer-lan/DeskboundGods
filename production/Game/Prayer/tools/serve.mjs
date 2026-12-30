import {createServer} from 'node:http'
import {statSync, createReadStream} from 'node:fs'
import {extname,resolve,relative,isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
export const dir=fileURLToPath(new URL('../dist/',import.meta.url))
export const prefix='/play/desk/r4/'
const contentTypes={'.html':'text/html; charset=utf-8','.json':'application/json','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.glb':'model/gltf-binary','.webp':'image/webp','.svg':'image/svg+xml','.wav':'audio/wav','.ogg':'audio/ogg'}
export function serve(folder=dir,port=0){
 const server=createServer((req,res)=>{
   try{
     const url=new URL(req.url,'http://127.0.0.1')
     if(url.pathname==='/'){res.writeHead(302,{Location:prefix+url.search});res.end();return}
     if(!url.pathname.startsWith(prefix)||!['HEAD','GET'].includes(req.method))throw Error('unavailable')
     const full=resolve(folder,decodeURIComponent(url.pathname.slice(prefix.length))||'index.html')
     const rel=relative(folder,full)
     if(isAbsolute(rel)||rel.startsWith('..'))throw Error('unavailable')
     const stat=statSync(full)
     if(!stat.isFile())throw Error('missing')
     res.writeHead(200,{'Content-Type':contentTypes[extname(full)]||'application/octet-stream','Cache-Control':'no-cache','Content-Length':stat.size})
     if(req.method==='HEAD')res.end()
     else createReadStream(full).on('error',()=>res.destroy()).pipe(res)
   }catch{res.writeHead(404);res.end('Not found')}
 })
 return new Promise((ok,fail)=>{
   server.on('error',fail)
   server.listen(port,'127.0.0.1',()=>ok({server,url:'http://127.0.0.1:'+server.address().port+prefix}))
 })
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1])){
  const {url}=await serve(process.argv[2]?resolve(process.argv[2]):dir,Number(process.argv[3])||4193)
  console.log('Open '+url+'  (Ctrl+C to stop)')
}
