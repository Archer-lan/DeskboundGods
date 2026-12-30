"""Keep the camera checks and route driver on the same built file."""
from pathlib import Path
import subprocess,sys,json
base=Path(__file__).resolve().parent
prev=base.parent/'Palm'
dest=base.parents[2]/'Builds/Production/Fork'
digest=json.loads((dest/'build.json').read_bytes())['sha256']
if not (prev/'foundation.py').is_file():subprocess.run([sys.executable,'prepare.py'],cwd=prev,check=True)
names=['web.py','run.py','foundation.py','open.mjs','handoff.mjs','reel.mjs','mix-audit.mjs','page.mjs','native.mjs','steer.mjs','host.py','host.mjs','mix.inc','adapters.py','return.mjs','tour.mjs','first.mjs']
names+=['QA/'+s for s in ['village.mjs','queue.mjs','embedded.mjs']]
names+=['Mozilla/'+s for s in ['firefox.mjs','page.mjs','test.mjs','orbit.mjs','night.mjs','chrome.mjs','check.py','route.mjs']]
for name in names:
    s=(prev/name).read_text('utf8').replace('RC24','RC25').replace('Production/Palm','Production/Fork').replace("'Palm/","'Fork/").replace('cfacdcb713b502c5dab598649d4346b555272183b471255a9c0aaf93740d4b85',digest)
    def once(k,v):
        global s
        assert s.count(k)==1,(name,k)
        s=s.replace(k,v)
    if name=='foundation.py':
        once('神明的桌面-空碟-RC23.html','神明的桌面-空碟-RC24.html')
    if name=='open.mjs':once('../Margins/game.html','../Palm/game.html')
    if name=='host.py':s=s.replace("'Palm'","'Fork'").replace("'Margins'","'Palm'")
    if name=='host.mjs':once("==='Palm'","==='Fork'")
    if name=='return.mjs':
        once("await p.click('#home');await delay(1120)","await p.waitForSelector('#atlas',{state:'visible',timeout:9500});await delay(340);rec('meal auto return')")
        once("await watch('看不清的路','02b-dark',2250)","await watch('看不清的路','02b-dark',5360)")
    if name=='reel.mjs':
        once("await wait(2150);await p.keyboard.press('Home');await wait(1700)","""for(const [title,marker] of [['一颗种子','sprout'],['停下的车轮','tracks']]){
      await p.waitForFunction(t=>!document.getElementById('attention').hidden&&document.getElementById('attention').innerText.includes(t),title,{timeout:21000})
      await wait(660);await p.click('#attention');log(marker);await p.mouse.move(84,311)
      await wait(5300);await p.waitForSelector('#atlas',{timeout:7700});await wait(520)
    }""")
    if name=='page.mjs':
        once('pieces.count(),9','pieces.count(),11')
        once('[0,1,2,3,4,5,6,7,8]', '[0,1,2,3,4,5,6,7,8,9,10]')
        once('actions:22','actions:24,corners:4')
        once("   await p.evaluate(()=>window.scrollTo(0,0))","""   const freeView=p.locator('#tableView')
   const boxSize=await freeView.boundingBox()
   const frameBox=()=>p.evaluate(async()=>{
     const lens=document.querySelector('#lensArea'),photo=document.querySelector('#detailView')
     await photo.decode()
     const a=photo.getBoundingClientRect(),b=document.querySelector('#crop').getBoundingClientRect()
     const c=lens.getBoundingClientRect(),d=document.querySelector('#tourMap').getBoundingClientRect()
     return {valid:c.width>0&&c.x>=d.x-1&&c.y>=d.y-1&&c.right<=d.right+1&&c.bottom<=d.bottom+1&&a.left<=b.left+1&&a.top<=b.top+1&&a.right>=b.right-1&&a.bottom>=b.bottom-1,
        coords:[lens.style.left,lens.style.top],url:photo.src}
   })
   for (const x of [6,boxSize.width-6])for(const y of [6,boxSize.height-6]){
     await freeView.click({position:{x,y}})
     const shot=await frameBox()
     assert.ok(shot.valid)
     await p.locator('#timeOfDay button').last().click()
     const night=await frameBox()
     assert.ok(night.valid&&night.url.endsWith('dusk.jpg'))
     assert.deepEqual(shot.coords,night.coords)
     await p.locator('#timeOfDay button').first().click()
   }
   await freeView.focus()
   const from=await frameBox()
   await p.keyboard.press('ArrowLeft')
   assert.notDeepEqual((await frameBox()).coords,from.coords)
   await p.keyboard.press('Escape')
   assert.ok(!await p.isVisible('#lensArea'))
   assert.equal(await words.first().getAttribute('aria-pressed'),'true')
   await p.evaluate(()=>window.scrollTo(0,0))""")
        once('   assert.equal(info.shots,3)',"""   assert.equal(info.shots,3)
   assert.equal(await p.locator('#storyTrail img').count(),6)""")
    if name=='Mozilla/test.mjs':
        # Wait until the canceled drag has been painted before testing a separate click.
        cancel="     await p.keyboard.press('Escape');await p.mouse.up()"
        once(cancel,cancel+"\n     await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))")
        k="     mark('held between clicks',"
        once(k,"     await p.waitForFunction(()=>{const h=document.getElementById('hint');return !h.hidden&&h.innerText.includes('已拿起')},null,{timeout:2700})\n"+k)
    if name=='Mozilla/route.mjs':
        once("    await frame('hold')","""    const cookie=await get(),grip=cookie.runtime.offering
    mark('contact precedes pickup',grip&&grip.piece===cookie.runtime.giftInHand&&grip.pick-grip.begin===9&&cookie.tick-grip.pick<4)
    await frame('hold')""")
    if name=='foundation.py':
        once("review['checks']==122","review['checks']==123")
    destfile=base/name
    destfile.parent.mkdir(exist_ok=True,parents=True)
    destfile.write_bytes(s.encode())
