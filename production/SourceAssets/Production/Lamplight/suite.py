"""Prepare the matching checks for the eight places and an RC36 control."""
from pathlib import Path
import sys,subprocess
base=Path(__file__).resolve().parent
prev=base.parent/'Prelude'
if not (prev/'QA/village.mjs').is_file():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['arrival.mjs','startup-bench.mjs','temper.mjs','slice.mjs','crossing.mjs','tide.mjs','freight.mjs','journey.mjs','master.py','reuse.mjs','arc.mjs','meter.inc','meter.mjs','web.py','run.py','lens.mjs','recover.mjs','history.mjs','first.mjs','portraits.mjs','tracking.mjs','tour.mjs','pour.mjs','host.mjs','host.py','mix.inc','fingers.mjs','input.mjs','scale.mjs']
files+=['QA/'+k+'.mjs' for k in ['embedded','village','queue']]
files+=['Mozilla/'+k+'.mjs' for k in ['firefox','chrome','orbit','page','test','route','night']]
files.append('Mozilla/check.py')
files+=['lineage.py','tour-old.mjs','pins.mjs','sweep.mjs','rhythm.mjs']
for file in files:
    text=(prev/file).read_text('utf8').replace('Prelude','Lamplight').replace('RC36','RC37').replace('RC35','RC36').replace('../FirstBell/game.html','../Prelude/game.html')
    if file=='Mozilla/orbit.mjs':
        anchor=" await frame('back')"
        assert text.count(anchor)==1
        text=text.replace(anchor,anchor+'\n'+(base/'orbit.inc').read_text('utf8'))
    if file=='journey.mjs':
        start=text.index('  const scene=label')
        end=text.index('  end=Date.now()',start)
        text=text[:start]+(base/'take.inc').read_text('utf8').rstrip()+'\n'+text[end:]
    if file in ('journey.mjs','master.py'):text=text.replace('EightPlaces','LanternRoute')
    target=base/file
    target.parent.mkdir(parents=True,exist_ok=True)
    # Keep separately authored excerpts byte-identical to the sources used during playtesting.
    if file in ('Mozilla/orbit.mjs','journey.mjs'):
        block=(base/'orbit.inc').read_text('utf8') if file=='Mozilla/orbit.mjs' else (base/'take.inc').read_text('utf8')
        if file=='Mozilla/orbit.mjs':block='\n'+block
        assert text.count(block)==1
        pre,post=text.split(block)
        target.write_bytes((pre.replace('\n','\r\n')+block+post.replace('\n','\r\n')).encode())
    else:
        target.write_text(text,'utf8')
print(len(files),'prepared')
