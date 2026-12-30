"""Keep the camera checks and route driver on the same built file."""
from pathlib import Path
import subprocess,sys,json
base=Path(__file__).resolve().parent
prev=base.parent/'Margins'
dest=base.parents[2]/'Builds/Production/Palm'
digest=json.loads((dest/'build.json').read_bytes())['sha256']
if not (prev/'foundation.py').is_file():subprocess.run([sys.executable,'prepare.py'],cwd=prev,check=True)
names=['web.py','run.py','foundation.py','open.mjs','handoff.mjs','reel.mjs','mix-audit.mjs','page.mjs','native.mjs','steer.mjs','host.py','host.mjs','mix.inc','adapters.py','return.mjs','tour.mjs']
names+=['QA/'+s for s in ['village.mjs','queue.mjs','embedded.mjs']]
names+=['Mozilla/'+s for s in ['firefox.mjs','page.mjs','test.mjs','orbit.mjs','night.mjs','chrome.mjs','check.py','route.mjs']]
for name in names:
    s=(prev/name).read_text('utf8').replace('RC23','RC24').replace('Production/Margins','Production/Palm').replace("'Margins/","'Palm/").replace('1e7f3ed091fc8b1224de1f518c74de695e901070bdfa38f7c3501df85a6fd442',digest)
    def once(k,v):
        global s
        assert s.count(k)==1,(name,k)
        s=s.replace(k,v)
    if name=='foundation.py':
        once('神明的桌面-空碟-RC22.html','神明的桌面-空碟-RC23.html')
        once("review['checks']==118 and review['frames']==45","review['checks']==122 and review['frames']==47")
    if name=='open.mjs':once('../Folio/game.html','../Margins/game.html')
    if name=='host.py':s=s.replace("'Margins'","'Palm'").replace("'Folio'","'Margins'")
    if name=='host.mjs':once("==='Margins'","==='Palm'")
    if name=='return.mjs':
        once('await p.mouse.down();await p.mouse.move(564,456,{steps:19})','await p.mouse.click(1129,166);await delay(320);rec("picked by click",{hint:await p.innerText("#hint")});await p.mouse.move(564,456,{steps:19})')
        once("assert.match(await p.innerText('#hint'),/放到碟里/)\n await p.mouse.up()", "assert.match(await p.innerText('#hint'),/放到碟里[\\s\\S]*轻点放下/)\n await p.mouse.click(564,456)")
    if name=='Mozilla/test.mjs':
        k="     await frame('cookie')\n     await p.keyboard.press('Escape');await p.mouse.up()"
        once(k,k+"""
     await p.mouse.move(1694,249);await p.mouse.down();await p.mouse.up();await wait(300)
     mark('held between clicks',await p.evaluate(()=>document.getElementById('hint').innerText.includes('已拿起')))
     await p.mouse.move(846,684,{steps:9});await wait(300)
     // A direct start can reach the plate before the child has set it down.
     row.earlyLabel=await p.evaluate(()=>document.getElementById('hint').innerText)
     await p.waitForFunction(()=>document.getElementById('hint').innerText.includes('放到碟里'),null,{timeout:9500})
     mark('drop label',await p.evaluate(()=>document.getElementById('hint').innerText.includes('轻点放下')))
     await frame('tap')
     await p.keyboard.press('Escape')""")
    if name=='reel.mjs':
        k="    await p.click('#atlas');log('overhead')"
        once(k,"""    await p.waitForFunction(()=>!document.getElementById('attention').hidden&&document.getElementById('attention').innerText.includes('黄帽子'),null,{timeout:15500})
    await wait(600);await p.click('#attention');log('wish');await p.mouse.move(82,327)
    await wait(3200);await p.waitForSelector('#atlas',{timeout:7400});await wait(550)
"""+k)
        once("await p.mouse.down();log('first grab')","await p.mouse.click(1129,166);log('first grab');await wait(565)")
        once("await p.mouse.up();log('place on dish'","assert.match(hint,/轻点放下/);await p.mouse.click(564,456);log('place on dish'")
    if name=='page.mjs':
        once('pieces.count(),8','pieces.count(),9')
        once('[0,1,2,3,4,5,6,7]', '[0,1,2,3,4,5,6,7,8]')
        once('actions:21','actions:22')
        once('   assert.equal(info.shots,3)',"""   assert.equal(info.shots,3)
   assert.equal(await p.locator('#mealSequence img').count(),4)
   assert.ok((await p.innerText('#meal')).includes('再点放下'))""")
    destfile=base/name
    destfile.parent.mkdir(exist_ok=True,parents=True)
    destfile.write_bytes(s.encode())
