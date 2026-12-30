// Render just the closing DOM with the actual cascade in Chrome. Compare at constant
// brightness so moving characters and world animation do not swamp the measurement.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {shade} from './shade.mjs'
const base=resolve('../../../Builds/Production/Vellum')
const {chromium}=createRequire(resolve('../../../Game/Prayer/package.json'))('playwright-core')
const browser=await chromium.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true})
const sha=s=>createHash('sha256').update(s).digest('hex')
const page=readFileSync(resolve(base,'game.html'),'utf8')
const styles=page.slice(0,page.indexOf('</head>')).match(/<style[^>]*>[\s\S]*?<\/style>/g).join('\n')
const html=page.match(/<div id="epilogue"[\s\S]*?<\/div>\s*<\/div>/)?.[0].replace(' hidden','')
assert.ok(html&&html.length<2400&&html.includes('closing'))
const rec={version:browser.version(),source:sha(page),css:sha(shade()),cases:[],complete:false}
try{
 for(const [width,height] of [[1280,720],[1920,1080],[1024,768],[680,680],[420,780]]){
    const p=await browser.newPage({offline:true,viewport:{width,height}})
    await p.setContent('<!doctype html><meta charset="utf-8">'+styles+'<style>body{background:rgb(162,105,62)!important}#epilogue{opacity:1!important}</style>'+html)
    await p.evaluate(()=>document.querySelector('.closing strong').textContent='一穗麦，七份饭')
    const dims=()=>p.evaluate(()=>[...document.querySelectorAll('#epilogue,#epilogue *')].map(node=>node.getBoundingClientRect().toJSON()))
    const original=await dims()
    const first=await p.screenshot()
    await p.addStyleTag({content:shade()})
    const after=await p.screenshot()
    const second=await dims()
    assert.deepEqual(original,second)
    const result=await p.evaluate(async data=>{
     const images=await Promise.all(data.map(async url=>{
        const el=new Image();el.src='data:image/png;base64,'+url;await el.decode()
        const canvas=document.createElement('canvas')
        canvas.width=el.width;canvas.height=el.height
        const ctx=canvas.getContext('2d')
        ctx.drawImage(el,0,0)
        return ctx.getImageData(0,0,canvas.width,canvas.height).data
     }))
     let sum=0,max=0,count=0
     for(let i=0;i<images[0].length;i++)if(i%4!==3){
         const diff=Math.abs(images[0][i]-images[1][i])
         sum+=diff;max=Math.max(max,diff);count++
     }
     const text=document.querySelector('.closing strong')
     return {mean:sum/count,max,visible:text.offsetWidth>0,changed:getComputedStyle(document.getElementById('epilogue')).backgroundImage.indexOf('data:image/png')!==-1}
    },[first,after].map(v=>v.toString('base64')))
    rec.cases.push({width,height,first:sha(first),second:sha(after),bounds:second[0],...result})
    console.log(width,result)
    assert.ok(result.visible&&result.changed===(width>height))
    assert.ok(result.max<=6&&result.mean<=1.5&&(width>height||result.max===0))
    await p.close()
 }
 rec.complete=true
}finally{
 writeFileSync(resolve(base,'tones.json'),JSON.stringify(rec,null,2))
 await browser.close()
}
