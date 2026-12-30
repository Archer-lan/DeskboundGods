"""Prepare the matching checks for the eight places and an RC35 control."""
from pathlib import Path
import sys,subprocess
base=Path(__file__).resolve().parent
prev=base.parent/'FirstBell'
if not (prev/'QA/village.mjs').is_file():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['arrival.mjs','startup-bench.mjs','temper.mjs','slice.mjs','crossing.mjs','tide.mjs','freight.mjs','journey.mjs','master.py','reuse.mjs','arc.mjs','meter.inc','meter.mjs','web.py','run.py','lens.mjs','recover.mjs','history.mjs','first.mjs','portraits.mjs','tracking.mjs','tour.mjs','pour.mjs','host.mjs','host.py','mix.inc','fingers.mjs','input.mjs','scale.mjs']
files+=['QA/'+k+'.mjs' for k in ['embedded','village','queue']]
files+=['Mozilla/'+k+'.mjs' for k in ['firefox','chrome','orbit','page','test','route','night']]
files.append('Mozilla/check.py')
for file in files:
    text=(prev/file).read_text('utf8').replace('FirstBell','Prelude').replace('RC35','RC36').replace('RC34','RC35')
    if file in ('slice.mjs','crossing.mjs','temper.mjs'):text=text.replace('../Graphite/game.html','../FirstBell/game.html')
    if file=='arc.mjs':
        text=text.replace('baseline?[0,1,2,3,4,5,6]:','')
    if file=='tour.mjs':
        old=text.replace("file=resolve(root,'game.html')","file=resolve(root,'../FirstBell/game.html')").replace("sha('tour.mjs')","sha('tour-old.mjs')")
        (base/'tour-old.mjs').write_text(old,'utf8')
    if file=='Mozilla/orbit.mjs':
        anchor=" await p.click('#edgeWalk')"
        text=text.replace(anchor,""" await p.click('#pinKey')
 await p.waitForFunction(()=>document.querySelectorAll('#postmarks button:not([hidden])').length===8&&!document.getElementById('postmarks').hidden)
 await p.waitForTimeout(510)
 await frame('map')
 await p.click('#postmarks button:nth-child(5)')
 await p.waitForFunction(()=>__desk.snapshot().camera.zoom===9.96)
 mark('select station by map',await p.evaluate(()=>document.getElementById('edgeName').innerText==='小站长'))
 await p.keyboard.press('Escape')
 await ready()
 await p.waitForFunction(()=>!document.getElementById('postmarks').hidden)
 mark('rear map restored',Math.abs((await snap(p)).camera.yaw-row.views.rear.camera.yaw)<.002)
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>document.getElementById('postmarks').hidden)
 mark('close pins only',await p.evaluate(()=>!document.getElementById('note').open))
"""+anchor)
    if file=='journey.mjs':
        start=text.index('  const scene=label')
        end=text.index('  end=Date.now()',start)
        text=text[:start]+(base/'visits.inc').read_text('utf8').rstrip()+'\n'+text[end:]
    if file in ('journey.mjs','master.py'):text=text.replace('Starbridge','EightPlaces')
    target=base/file
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_text(text,'utf8')
print(len(files),'prepared')
