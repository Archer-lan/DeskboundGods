"""Generate RC28 browser runners using the checked RC27 family."""
from pathlib import Path
import json,subprocess,sys
base=Path(__file__).resolve().parent
prev=base.parent/'Annals'
dest=base.parents[2]/'Builds/Production/Canopy'
digest=json.loads((dest/'build.json').read_bytes())['sha256']
if not (prev/'foundation.py').is_file():subprocess.run([sys.executable,'prepare.py'],cwd=prev,check=True)
names=['web.py','run.py','foundation.py','open.mjs','handoff.mjs','reel.mjs','mix-audit.mjs','page.mjs','native.mjs','steer.mjs','host.py','host.mjs','mix.inc','adapters.py','return.mjs','tour.mjs','first.mjs','trail.mjs','causes.mjs','pour.mjs','history.mjs','book-time.mjs']
names+=['QA/'+s for s in ['village.mjs','queue.mjs','embedded.mjs']]
names+=['Mozilla/'+s for s in ['firefox.mjs','page.mjs','test.mjs','orbit.mjs','night.mjs','chrome.mjs','check.py','route.mjs']]
for name in names:
    if len(sys.argv)>1 and name not in sys.argv[1:]:continue
    s=(prev/name).read_text('utf8').replace('RC27','RC28').replace('Production/Annals','Production/Canopy').replace("'Annals/","'Canopy/").replace('2bf6f33157fcbda3665d68d2c59ba044f78e013c762fd3de87986925b5e4e4fe',digest)
    def once(k,v):
        global s
        assert s.count(k)==1,(name,k)
        s=s.replace(k,v)
    if name=='foundation.py':
        once('神明的桌面-空碟-RC26.html','神明的桌面-空碟-RC27.html')
    if name=='open.mjs':once('../Brook/game.html','../Annals/game.html')
    if name=='host.py':s=s.replace("'Annals'","'Canopy'").replace("'Brook'","'Annals'")
    if name=='host.mjs':once("==='Annals'","==='Canopy'")
    if name=='page.mjs':
        once("   const pieces=p.locator", """   assert.equal(await p.locator('#followShots img').count(),6)
   const cut=p.locator('#footsteps')
   await cut.evaluate(f=>{f.muted=true;f.currentTime=24;return f.play()})
   await p.waitForFunction(()=>{const f=document.querySelector('#footsteps');return f.currentTime>24.03&&f.videoWidth===1280&&f.duration===32})
   await cut.evaluate(f=>f.pause())
   const pieces=p.locator""")
    destfile=base/name
    destfile.parent.mkdir(exist_ok=True,parents=True)
    destfile.write_bytes(s.encode())

