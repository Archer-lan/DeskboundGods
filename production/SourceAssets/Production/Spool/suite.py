"""Prepare the matching checks for the eight places and an RC47 control."""
from pathlib import Path
import sys,subprocess
base=Path(__file__).resolve().parent
prev=base.parent/'Wayfinder'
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
    text=(prev/file).read_text('utf8').replace('Wayfinder','Spool').replace('RC47','RC48').replace('RC46','RC47').replace('../Handrail/','../Wayfinder/')
    target=base/file
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_text(text,'utf8')
print(len(files),'prepared')
