"""Prepare the matching checks for the eight places and an RC49 control."""
from pathlib import Path
import sys,subprocess
base=Path(__file__).resolve().parent
prev=base.parent/'Yoke'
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
files+=['measure.mjs','relay.mjs','frame.mjs','grain.mjs','compare.py']
for file in files:
    text=(prev/file).read_text('utf8').replace('Yoke','Asterism').replace('RC49','RC50').replace('RC48','RC49').replace('../Spool/','../Yoke/')
    if file=='compare.py':text=text.replace("root/'Spool'","root/'Yoke'")
    if file=='stamps.mjs':
        text=text.replace(' const step=n=>', (base/'pinChecks.inc').read_text('utf8')+' const step=n=>')
        text=text.replace('r.spots.push(q)',"""assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#pinTrail i')].flatMap((t,i)=>t.hasAttribute('data-seen')?[i+1]:[])),q.visited)
   r.spots.push(q)""")
        text=text.replace("await verify(0,'blank')","await verify(0,'blank');await trail('empty',[],true)")
        text=text.replace("await freeze('three')","""await freeze('three');await trail('three',[2,5,6],true)
  await key('Escape',3);await trail('fold',[2,5,6],false);await freeze('fold')
  await click('#pinKey',4);await trail('reopen',[2,5,6],true)""")
        text=text.replace("await freeze('all')","""await freeze('all');await trail('full',[1,2,3,4,5,6,7,8],true)
  await key('m',2);await trail('fullFold',[1,2,3,4,5,6,7,8],false);await freeze('fullFold')""")
    if file=='room.html':
        text=text.replace('<details id="fieldGuide"', (base/'hem.html').read_text('utf8')+'<details id="fieldGuide"')
    if file=='gallery.mjs':
        start="  await check(0)\n  await p.click('#fieldGuide summary')"
        assert text.count(start)==1
        text=text.replace(start,"  await check(0)\n"+(base/'hem.mjs.inc').read_text('utf8')+"  await p.click('#fieldGuide summary')")
    target=base/file
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_text(text,'utf8')
print(len(files),'prepared')
