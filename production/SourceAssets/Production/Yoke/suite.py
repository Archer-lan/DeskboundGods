"""Prepare the matching checks for the eight places and an RC48 control."""
from pathlib import Path
import sys,subprocess
base=Path(__file__).resolve().parent
prev=base.parent/'Spool'
if not (prev/'QA/village.mjs').is_file():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['arrival.mjs','startup-bench.mjs','temper.mjs','slice.mjs','crossing.mjs','tide.mjs','freight.mjs','journey.mjs','master.py','reuse.mjs','arc.mjs','meter.inc','meter.mjs','web.py','run.py','lens.mjs','recover.mjs','history.mjs','first.mjs','portraits.mjs','tracking.mjs','tour.mjs','pour.mjs','host.mjs','host.py','mix.inc','fingers.mjs','input.mjs','scale.mjs']
files+=['QA/'+k+'.mjs' for k in ['embedded','village','queue']]
files+=['Mozilla/'+k+'.mjs' for k in ['firefox','chrome','orbit','page','test','route','night']]
files.append('Mozilla/check.py')
files+=['desk.mjs','booklet.mjs','tour-old.mjs','pins.mjs','sweep.mjs','rhythm.mjs']
files+=['pulse.mjs','flicker.mjs','base.mjs','cargo.mjs','turn.mjs','live.py','live.mjs']
files+=['keys.mjs','orbit.mjs']
files+=["paths.mjs","gesture.mjs","portage.mjs","butterfly.mjs","integrated.mjs","reveal.mjs","isolate.mjs","chip.mjs","stamps.mjs","stargaze.mjs","settle.mjs","beat.mjs","offline.mjs","letters.mjs","homecoming.mjs","probe.mjs","stalls.mjs","signs.mjs","dolly.mjs","glide.mjs","film.mjs","walk.mjs","tilt.mjs","kitten.mjs","close.mjs","room.html","gallery.mjs"]
for file in files:
    text=(prev/file).read_text('utf8').replace('Spool','Yoke').replace('RC48','RC49').replace('RC47','RC48').replace('../Wayfinder/','../Spool/')
    if file=='room.html':
        text=text.replace('#letters,#faces','#letters,#faces,#grain')
        text=text.replace('<a href="#faces">','<a href="#grain">过桥回家　↓</a><a href="#faces">')
        text=text.replace('<section id="faces">',(base/'panel.inc').read_text('utf8')+'<section id="faces">')
    if file=='gallery.mjs':
        text=text.replace('result[3]==="listen.mp4"?','result[3]==="grain.mp4"?[1280,720,18]:result[3]==="listen.mp4"?')
        text=text.replace('log.movies.length===6','log.movies.length===7')
        text=text.replace(" await p.click('[href=\"#letters\"]')", """ await p.click('[href="#grain"]')
 await p.waitForFunction(()=>location.hash==='#grain')
 assert.ok(await p.locator('#grain video').isVisible())
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 log.checks.push('grain link')
 await p.click('[href="#letters"]')""")
    target=base/file
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_text(text,'utf8')
print(len(files),'prepared')
