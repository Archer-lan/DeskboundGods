import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const req=createRequire(resolve('../../../Game/Prayer/package.json'))
const b=await req('playwright-core').chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1280,height:960},offline:true})
 const dir=resolve('../../../Builds/Production/Playback')
 const rows=['f01a-meal','f01b-seed','f04-water','fchoice','r01d-wheel','r02-crossings','raim-bridge','raim-field','rafter-stall','r05-letter','r07-feast','r09-ending','f05-letter','f07-feast','f09-ending','r03-bridge']
 const page=resolve(dir,'checks.html')
 fs.writeFileSync(page,'<style>body{margin:0}img{width:425px;vertical-align:top}</style>'+rows.map(v=>'<img src="'+(v[0]==='r'?'road-rtx-01':'farm-apu-01')+'/'+v.slice(1)+'.jpg">').join(''))
 await p.goto(pathToFileURL(page).href);await p.screenshot({path:resolve(dir,'checks.jpg'),fullPage:true,quality:90})
}finally{await b.close()}
