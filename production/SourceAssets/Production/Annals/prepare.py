"""Generate RC27 browser runners using the checked RC26 family."""
from pathlib import Path
import json,subprocess,sys
base=Path(__file__).resolve().parent
prev=base.parent/'Brook'
dest=base.parents[2]/'Builds/Production/Annals'
digest=json.loads((dest/'build.json').read_bytes())['sha256']
if not (prev/'foundation.py').is_file():subprocess.run([sys.executable,'prepare.py'],cwd=prev,check=True)
names=['web.py','run.py','foundation.py','open.mjs','handoff.mjs','reel.mjs','mix-audit.mjs','page.mjs','native.mjs','steer.mjs','host.py','host.mjs','mix.inc','adapters.py','return.mjs','tour.mjs','first.mjs','trail.mjs','causes.mjs','pour.mjs']
names+=['QA/'+s for s in ['village.mjs','queue.mjs','embedded.mjs']]
names+=['Mozilla/'+s for s in ['firefox.mjs','page.mjs','test.mjs','orbit.mjs','night.mjs','chrome.mjs','check.py','route.mjs']]
for name in names:
    if len(sys.argv)>1 and name not in sys.argv[1:]:continue
    s=(prev/name).read_text('utf8').replace('RC26','RC27').replace('Production/Brook','Production/Annals').replace("'Brook/","'Annals/").replace('f481d5b76d88d3928e9c35bce0e9fa47261a018c90a51910e0702960e2ba5c16',digest)
    def once(k,v):
        global s
        assert s.count(k)==1,(name,k)
        s=s.replace(k,v)
    if name=='foundation.py':
        once('神明的桌面-空碟-RC25.html','神明的桌面-空碟-RC26.html')
    if name=='open.mjs':once('../Fork/game.html','../Brook/game.html')
    if name=='host.py':s=s.replace("'Brook'","'Annals'").replace("'Fork'","'Brook'")
    if name=='host.mjs':once("==='Brook'","==='Annals'")
    if name=='Mozilla/page.mjs':
        once("   const {x,y}=await waitForFunction(id=>{","   console.log('locate',id)\n   const {x,y}=await waitForFunction(id=>{")
    if name=='Mozilla/test.mjs':
        once("     await p.click('#settingsButton')","""     if(mode==='normal'){
       await p.click('#turnPages')
       mark('annals opened',await p.evaluate(()=>!document.querySelector('#memories').hidden&&!!document.querySelector('[data-leaf=book]')))
       await p.click('[data-leaf=book]')
       mark('paper village',await p.evaluate(()=>document.querySelector('#historyTitle').innerText==='一本小小的书'&&!!document.querySelector('#historyPicture svg')))
       await frame('annals')
       await p.keyboard.press('Escape')
       mark('annals return',await p.evaluate(()=>document.querySelector('#note').open&&document.querySelector('#memories').hidden&&!document.querySelector('#menu').hidden))
       await wait(250)
     }
     await p.click('#settingsButton')""")
    if name=='foundation.py':
        once("review['checks']==128 and review['frames']==48","review['checks']==131 and review['frames']==49")
    if name=='reel.mjs':
        once("await wait(420);await p.click('#snap');log('postcard')","""await wait(540)
    await p.click('#turnPages');log('annals');await p.mouse.move(108,380);await wait(1800)
    await p.click('[data-leaf=meal]');await p.mouse.move(108,380);await wait(1730)
    await p.click('[data-leaf=book]');await p.mouse.move(108,380);await wait(1760)
    await p.keyboard.press('Escape');await wait(480)
    await p.click('#snap');log('postcard')""")
        once("await p.click('#resume');log('resume')","""await p.click('#turnPages');await p.keyboard.press('End');await wait(630)
    await p.click('#historyLive');log('resume')
    await p.mouse.move(74,324);await wait(1000);log('paper')
    await wait(7100)
    await p.waitForSelector('#atlas',{timeout:7300})""")
    if name=='return.mjs':
        once(" rec('cup returned',{cupsAt,wetAt,wetEnd,cupsEnd})",""" rec('cup returned',{cupsAt,wetAt,wetEnd,cupsEnd})
 await p.click('#pause')
 await p.click('#turnPages')
 await p.keyboard.press('End')
 assert.equal(await p.innerText('#historyTitle'),'一本小小的书')
 await delay(430)
 const paperStart=await now()
 await p.click('#historyLive')
 await p.mouse.move(76,304)
 await delay(2690)
 assert.ok(await p.isVisible('#home')&&!await p.isVisible('#note'))
 await p.waitForSelector('#atlas',{timeout:11000})
 const paperEnd=await now()
 assert.ok(paperEnd-paperStart>=8700&&paperEnd-paperStart<11800)
 rec('paper village round trip',{paperStart,paperEnd})""")
        once('log.intervals={pour:slice','log.intervals={paper:slice(paperStart,paperEnd-paperStart),pour:slice')
    if name=='page.mjs':
        once('pieces.count(),12','pieces.count(),14')
        once('8,9,10,11])','8,9,10,11,12,13])')
        once('actions:25','actions:27')
        once("   const pieces=p.locator", """   assert.equal(await p.locator('#historyShots img').count(),6)
   const pieces=p.locator""")
    destfile=base/name
    destfile.parent.mkdir(exist_ok=True,parents=True)
    destfile.write_bytes(s.encode())

