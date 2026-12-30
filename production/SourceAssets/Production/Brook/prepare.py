"""Generate RC26 browser runners using the checked RC25 family."""
from pathlib import Path
import json,subprocess,sys
base=Path(__file__).resolve().parent
prev=base.parent/'Fork'
dest=base.parents[2]/'Builds/Production/Brook'
digest=json.loads((dest/'build.json').read_bytes())['sha256']
if not (prev/'foundation.py').is_file():subprocess.run([sys.executable,'prepare.py'],cwd=prev,check=True)
names=['web.py','run.py','foundation.py','open.mjs','handoff.mjs','reel.mjs','mix-audit.mjs','page.mjs','native.mjs','steer.mjs','host.py','host.mjs','mix.inc','adapters.py','return.mjs','tour.mjs','first.mjs','trail.mjs','causes.mjs']
names+=['QA/'+s for s in ['village.mjs','queue.mjs','embedded.mjs']]
names+=['Mozilla/'+s for s in ['firefox.mjs','page.mjs','test.mjs','orbit.mjs','night.mjs','chrome.mjs','check.py','route.mjs']]
for name in names:
    s=(prev/name).read_text('utf8').replace('RC25','RC26').replace('Production/Fork','Production/Brook').replace("'Fork/","'Brook/").replace('00ee5229ebdb51b138737001a56bfa4e97635647724d7660e9db65a570ef23c6',digest)
    def once(k,v):
        global s
        assert s.count(k)==1,(name,k)
        s=s.replace(k,v)
    if name=='foundation.py':
        once('神明的桌面-空碟-RC24.html','神明的桌面-空碟-RC25.html')
    if name=='open.mjs':once('../Palm/game.html','../Fork/game.html')
    if name=='host.py':s=s.replace("'Fork'","'Brook'").replace("'Palm'","'Fork'")
    if name=='host.mjs':once("==='Fork'","==='Brook'")
    if name=='Mozilla/test.mjs':
        once("     await frame('tap')","""     await frame('tap')
     if(mode==='normal'){
       await p.keyboard.press('Escape')
       await wait(430)
       const word=async t=>await p.waitForFunction(t=>{
          const el=document.getElementById('hint')
          return !el.hidden&&el.innerText.includes(t)
       },t,{timeout:4500})
       await p.mouse.move(227,199)
       await word('涟漪');await p.mouse.click(227,199);await wait(160)
       mark('touch cup rim',await p.evaluate(()=>document.getElementById('atlas').getClientRects().length>0))
       await p.mouse.click(226,360)
       await word('端稳了');mark('lift by body')
       await p.mouse.move(682,555,{steps:10})
       await word('田畦');mark('aim plot')
       await p.keyboard.down('Space')
       await word('停水');await wait(630)
       await frame('jet');mark('pour held')
       await p.keyboard.up('Space')
       await word('收回');mark('stopped')
     }""")
    if name=='foundation.py':
        once("review['checks']==123 and review['frames']==47", "review['checks']==128 and review['frames']==48")
    if name=='reel.mjs':
        k="    await p.mouse.move(846,171,{steps:13})"
        once(k,"""    log('brook')
    await p.mouse.move(152,133,{steps:12});await wait(630);await p.mouse.click(152,133);await wait(930)
    await p.mouse.move(151,240,{steps:12});await wait(680);await p.mouse.click(151,240)
    await p.waitForFunction(()=>document.getElementById('hint').innerText.includes('端稳了'),null,{timeout:2800})
    log('handled');await wait(480)
    const watering=Date.now()
    for(let j=1;j<=62;j++){
      const u=j/62,v=u*u*(3-2*u)
      await p.mouse.move(151+304*v,240+130*v+Math.sin(Math.PI*v)*30)
      const n=watering+1320*u-Date.now()
      if(n>0)await wait(n)
    }
    await wait(600);await p.keyboard.down('Space');log('water')
    await p.waitForFunction(()=>/水够了|浇透/.test(document.querySelector('#hint').innerText),null,{timeout:7200})
    await p.keyboard.up('Space');log('soaked')
    await wait(980);await p.keyboard.press('Escape');await p.mouse.move(55,442);await wait(1350)
"""+k)
        once("  assert.equal(state.eaten,6)", "  assert.ok(state.cup<8*32000&&state.cup>4*32000);assert.equal(state.eaten,6)")
    if name=='page.mjs':
        once('pieces.count(),11','pieces.count(),12')
        once('[0,1,2,3,4,5,6,7,8,9,10]','[0,1,2,3,4,5,6,7,8,9,10,11]')
        once('actions:24','actions:25')
        once("   const pieces=p.locator('#chapters button')","""   assert.equal(await p.locator('#waterShots img').count(),4)
   const pieces=p.locator('#chapters button')""")
    if name=='return.mjs':
        once(" const {runs,homeKeys,reads,device,visibility}=await p.evaluate",""" const cupsAt=await now()
 await p.mouse.click(151,240)
 await p.waitForFunction(()=>document.querySelector('#hint').innerText.includes('端稳了'))
 await p.mouse.move(455,370,{steps:24})
 await p.waitForFunction(()=>document.querySelector('#hint').innerText.includes('田畦'))
 await p.keyboard.down('Space')
 const wetAt=await now()
 await p.waitForFunction(()=>/水够了|浇透/.test(document.querySelector('#hint').innerText),null,{timeout:8000})
 await p.keyboard.up('Space')
 const wetEnd=await now()
 await delay(400);await p.keyboard.press('Escape');await delay(280)
 const cupsEnd=await now()
 assert.ok(await p.isVisible('#atlas'))
 rec('cup returned',{cupsAt,wetAt,wetEnd,cupsEnd})
 const {runs,homeKeys,reads,device,visibility}=await p.evaluate""")
        once('log.intervals={dark:', 'log.intervals={pour:slice(wetAt,wetEnd-wetAt),cup:slice(cupsAt,cupsEnd-cupsAt),dark:')
    destfile=base/name
    destfile.parent.mkdir(exist_ok=True,parents=True)
    destfile.write_bytes(s.encode())

