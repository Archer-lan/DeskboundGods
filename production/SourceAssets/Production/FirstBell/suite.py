"""Retain original tests and repeat all seven visits with early document checks."""
from pathlib import Path
import sys,subprocess
base=Path(__file__).resolve().parent
prev=base.parent/'Graphite'
if not (prev/'QA/village.mjs').is_file():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['slice.mjs','crossing.mjs','tide.mjs','freight.mjs','journey.mjs','master.py','reuse.mjs','arc.mjs','meter.inc','meter.mjs','web.py','run.py','lens.mjs','recover.mjs','history.mjs','first.mjs','portraits.mjs','tracking.mjs','tour.mjs','pour.mjs','host.mjs','host.py','mix.inc','fingers.mjs','input.mjs','scale.mjs']
files+=['QA/'+k+'.mjs' for k in ['embedded','village','queue']]
files+=['Mozilla/'+k+'.mjs' for k in ['firefox','chrome','orbit','page','test','route','night']]
files.append('Mozilla/check.py')
for file in files:
    text=(prev/file).read_text('utf8').replace('Graphite','FirstBell').replace('RC34','RC35')
    if file in ('slice.mjs','crossing.mjs'):text=text.replace('../Shortbread/game.html','../Graphite/game.html')
    if file=='arc.mjs':
        text=text.replace('RC33','RC34')
        text=text.replace("'乘风去寄信']","'乘风去寄信','小站长']").replace(':[0,1,2,3,4,5,6]',':baseline?[0,1,2,3,4,5,6]:[0,1,2,3,7,4,5,6]').replace('nth(k)','nth(n.indexOf(k))')
    if file=='tour.mjs':
        old=text.replace("file=resolve(root,'game.html')","file=resolve(root,'../Graphite/game.html')").replace("sha('tour.mjs')","sha('tour-old.mjs')")
        (base/'tour-old.mjs').write_text(old,'utf8')
        text=text.replace("'乘风去寄信']]","'乘风去寄信'],[11.247,-9.938,1.18,'小站长']]")
    if file=='Mozilla/orbit.mjs':
        text=text.replace("[12.22,'盛星星的勺子'", "[9.96,'小站长','halt'],[12.22,'盛星星的勺子'")
    target=base/file
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_text(text,'utf8')
print(len(files),'prepared')
