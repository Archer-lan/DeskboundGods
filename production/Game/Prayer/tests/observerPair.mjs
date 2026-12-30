import {go,save} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
await go(async(_,browser)=>{
 const p=await browser.newPage({acceptDownloads:true})
 const err=[]
 p.on('pageerror',e=>err.push(e.message))
 await p.goto(pathToFileURL(resolve('../../Builds/静音试玩-R4b/观察员.html')).href)
 await p.selectOption('#slot','F1')
 assert.ok(await p.isVisible('#endQ'))
 const pop=p.waitForEvent('popup')
 await p.click('#launch')
 const game=await pop
 await game.waitForSelector('#boot',{state:'hidden'})
 assert.ok(game.url().includes('R4b.html?observe=1'))
 await game.mouse.move(1129,166)
 await game.mouse.down()
 await game.mouse.move(532,550,{steps:7})
 await game.mouse.up()
 // The real first errand now routes around the grounded basket and altar.
 await game.waitForTimeout(6200)
 await game.click('#pause')
 const download=game.waitForEvent('download')
 await game.keyboard.press('F8')
 const file=await download
 const path=await file.path()
 await game.close()
 await p.setInputFiles('#facts',path)
 await p.waitForFunction(()=>document.getElementById('review').textContent.includes('首次分食'),null,{timeout:2500})
 const form=p.waitForEvent('download')
 await p.locator('form button').click()
 const data=await form
 const stream=await data.createReadStream()
 let raw=''
 for await(const chunk of stream)raw+=chunk.toString()
 const test=JSON.parse(raw)
 assert.equal(test.slot,'F1');assert.equal(test.round,'R4b')
 assert.ok(test.milestones.includes('首次分食'))
 assert.deepEqual(err,[])
 save('observer-pair-test.json',{source:'Automated export and import test only',handoff:true,events:['eat'],errors:err})
 console.log('Offline observation pair OK')
})
