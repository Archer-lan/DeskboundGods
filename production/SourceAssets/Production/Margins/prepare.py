"""Keep the camera checks and route driver on the same built file."""
from pathlib import Path
import subprocess,sys,json
base=Path(__file__).resolve().parent
prev=base.parent/'Folio'
dest=base.parents[2]/'Builds/Production/Margins'
digest=json.loads((dest/'build.json').read_bytes())['sha256']
if not (prev/'foundation.py').is_file():subprocess.run([sys.executable,'prepare.py'],cwd=prev,check=True)
names=['web.py','run.py','foundation.py','open.mjs','handoff.mjs','reel.mjs','mix-audit.mjs','page.mjs','native.mjs','steer.mjs','host.py','host.mjs','mix.inc','adapters.py','return.mjs']
names+=['QA/'+s for s in ['village.mjs','queue.mjs','embedded.mjs']]
names+=['Mozilla/'+s for s in ['firefox.mjs','page.mjs','test.mjs','orbit.mjs','night.mjs','chrome.mjs','check.py','route.mjs']]
for name in names:
    s=(prev/name).read_text('utf8').replace('RC22','RC23').replace('Production/Folio','Production/Margins').replace("'Folio/","'Margins/").replace('c151e18fd2d97880d84c701d8d83886eb1103c5255e8c59e1958977639480b97',digest)
    def once(k,v):
        global s
        assert s.count(k)==1,(name,k)
        s=s.replace(k,v)
    if name=='foundation.py':
        once('神明的桌面-空碟-RC21.html','神明的桌面-空碟-RC22.html')
        once("review['checks']==115 and review['frames']==43","review['checks']==118 and review['frames']==45")
    if name=='open.mjs':once('../Loupe/game.html','../Folio/game.html')
    if name=='host.py':s=s.replace("'Folio'","'Margins'").replace("'Loupe'","'Folio'")
    if name=='host.mjs':once("==='Folio'","==='Margins'")
    if name=='native.mjs':
        k="   await frame('reverse')" if "   await frame('reverse')" in s else "   await p.mouse.move(Math.round(w*.32)"
        once(k,"""   await p.click('#edgeWalk')
   await wait(3180);await frame('robin')
   await p.click('#edgeNext');await wait(3420);await frame('mouse')
   await p.keyboard.press('Escape');await wait(2680)
   assert.ok(await p.evaluate(()=>document.getElementById('edgeRibbon').hidden))
"""+k)
        once('log.shots)).size,9','log.shots)).size,11')
    if name=='Mozilla/orbit.mjs':
        k=' const inspect=()=>'
        once(k,""" await p.click('#edgeWalk')
 await p.waitForFunction(()=>__desk.snapshot().camera.zoom===6.42)
 await p.waitForTimeout(1150)
 mark('nest seen from the rear',await p.evaluate(()=>document.getElementById('edgeName').innerText==='书顶的蓝鸟'))
 await frame('nest')
 await p.click('#edgeNext')
 await p.waitForFunction(()=>__desk.snapshot().camera.zoom===4.85)
 await p.waitForTimeout(1200)
 mark('paint mouse',await p.evaluate(()=>document.getElementById('edgeName').innerText==='画家的脚印'))
 await frame('mouse')
 await p.keyboard.press('Escape')
 await ready()
 mark('return to original angle',Math.abs((await snap(p)).camera.yaw-row.views.rear.camera.yaw)<.002)
"""+k)
    if name=='reel.mjs':
        k="    await p.mouse.move(120,310)"
        once(k,"""    log('friends')
    await p.click('#edgeWalk');await p.mouse.move(50,312);await wait(4470)
    for(const step of ['paint','post','jam']){
      log(step);await p.keyboard.press('ArrowRight');await wait(4780)
    }
    await p.keyboard.press('Escape');await wait(2760)
    assert.ok(!await p.isVisible('#edgeRibbon'))
"""+k)
    if name=='return.mjs':
        k=" await p.keyboard.press('Home');await delay(2330)"
        once(k,""" const now=()=>p.evaluate(()=>performance.now())
 const markers=[]
 for(let i=0;i<4;i++){
   markers.push(await now())
   await p.click(i?'#edgeNext':'#edgeWalk')
   await delay(3220)
   assert.equal(await p.innerText('#edgeName'),['书顶的蓝鸟','画家的脚印','最后一班邮车','果酱小偷'][i])
 }
 markers.push(await now())
 await p.click('#edgeBack');await delay(2600)
 markers.push(await now())
 assert.ok(await p.isVisible('#edgeWalk'))
"""+k)
        k=" log.frames=runs;"
        once(k,""" for(const [i,n] of ['robin','paint','post','jam','back'].entries())log.intervals[n]=slice(markers[i],markers[i+1]-markers[i])
"""+k)
    if name=='page.mjs':
        once('pieces.count(),7','pieces.count(),8')
        k="   const map=p.locator"
        once(k,"""   for (const i of [1,0]){
     await p.locator('#lit button').nth(i).click()
     const art=await p.evaluate(async()=>{
       const items=Array.from(document.querySelectorAll('#visitorGrid img'))
       await Promise.all(items.map(im=>im.decode()))
       return items.map(im=>[im.src,im.naturalWidth,im.naturalHeight])
     })
     assert.equal(art.length,4)
     for(const [url,w,h] of art){
       assert.ok(url.includes(i?'-night-':'-day-')&&url.startsWith('file:'))
       assert.ok(w===1280&&h===720)
       targets.add(url)
     }
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
"""+k)
        once('[0,1,2,3,4,5,6]', '[0,1,2,3,4,5,6,7]')
    destfile=base/name
    destfile.parent.mkdir(exist_ok=True,parents=True)
    destfile.write_bytes(s.encode())
