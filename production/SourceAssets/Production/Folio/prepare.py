"""Keep the camera checks and route driver on the same built file."""
from pathlib import Path
import subprocess,sys,json
base=Path(__file__).resolve().parent
prev=base.parent/'Loupe'
dest=base.parents[2]/'Builds/Production/Folio'
digest=json.loads((dest/'build.json').read_bytes())['sha256']
if not (prev/'foundation.py').is_file():subprocess.run([sys.executable,'prepare.py'],cwd=prev,check=True)
names=['web.py','run.py','foundation.py','open.mjs','handoff.mjs','reel.mjs','mix-audit.mjs','page.mjs','native.mjs','steer.mjs']
names+=['QA/'+s for s in ['village.mjs','queue.mjs','embedded.mjs']]
names+=['Mozilla/'+s for s in ['firefox.mjs','page.mjs','test.mjs','orbit.mjs','night.mjs','chrome.mjs','check.py','route.mjs']]
for name in names:
    s=(prev/name).read_text('utf8').replace('RC21','RC22').replace('Production/Loupe','Production/Folio').replace("'Loupe/","'Folio/").replace('8157a42382c29a93da645d2122c8e2acf9afc2963ebd6c5a2ba5e25b3162afae',digest)
    if name=='foundation.py':s=s.replace('神明的桌面-空碟-RC20c.html','神明的桌面-空碟-RC21.html')
    if name=='open.mjs':s=s.replace('../Rim/game.html','../Loupe/game.html')
    if name=='QA/village.mjs':
        k="   await still('seated')"
        assert s.count(k)==1
        s=s.replace(k,k+'\n'+(base/'letter.inc').read_text('utf8'))
    if name=='Mozilla/route.mjs':
        k=" row.trace=clean("
        assert s.count(k)==1
        s=s.replace(k,(base/'cross.inc').read_text('utf8')+'\n'+k)
    if name=='foundation.py':
        s=s.replace("review['checks']==103 and review['frames']==40","review['checks']==115 and review['frames']==43")
    if name=='reel.mjs':
        s=s.replace('../Compass/mix.inc','./mix.inc')
        k='await wait(4670)'
        assert s.count(k)==1
        s=s.replace(k,k+'\n'+(base/'film.inc').read_text('utf8'))
        s=s.replace("  await p.click('#pause')\n  const state", """  const stamp=name=>report.timeline.find(x=>x.name===name).ms
  const ms=i=>firstSound-start+i*1000/report.sampleRate
  for(const [a,b] of timing.counter.silent){
    assert.ok(ms(a)>stamp('pause')-150 && ms(b)<stamp('resume')+240,'Missing channels outside journal')
    assert.ok(samples.subarray(2*a,2*b).every(x=>x===0))
  }
  await p.click('#pause')
  const state""")
    if name=='page.mjs':
        s=s.replace('pieces.count(),6','pieces.count(),7').replace('[0,1,2,3,4,5]', '[0,1,2,3,4,5,6]')
    if name=='native.mjs':
        k="   await p.send('browsingContext.reload'"
        assert s.count(k)==1
        s=s.replace(k,"""   await p.click('#snap')
   await p.waitForFunction(()=>document.getElementById('readCard').getClientRects().length>0)
   await p.click('#readCard')
   await frame('reader')
   await p.click('#readInk')
   await frame('words')
   await p.keyboard.press('Escape')
   await p.waitForFunction(()=>document.activeElement.id==='readCard')
   await p.keyboard.press('Escape')
   await p.waitForFunction(()=>document.getElementById('resume').getClientRects().length>0)
"""+k).replace('log.shots)).size,7','log.shots)).size,9')
    destfile=base/name
    destfile.parent.mkdir(exist_ok=True,parents=True)
    destfile.write_bytes(s.encode())
