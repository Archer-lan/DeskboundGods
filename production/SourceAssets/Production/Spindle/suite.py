"""Retain original tests and extend the tour from four to seven stops."""
from pathlib import Path
import sys,subprocess
base=Path(__file__).resolve().parent
prev=base.parent/'Cradle'
if not (prev/'QA/village.mjs').is_file():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['meter.inc','meter.mjs','web.py','run.py','lens.mjs','recover.mjs','history.mjs','first.mjs','portraits.mjs','tracking.mjs','tour.mjs','pour.mjs','host.mjs','host.py','mix.inc','fingers.mjs','input.mjs','scale.mjs']
files+=['QA/'+k+'.mjs' for k in ['embedded','village','queue']]
files+=['Mozilla/'+k+'.mjs' for k in ['firefox','chrome','orbit','page','test','route','night']]
files.append('Mozilla/check.py')
for file in files:
    text=(prev/file).read_text('utf8').replace('Cradle','Spindle').replace('RC31','RC32')
    if file=='Mozilla/orbit.mjs':
        at="await frame('mouse')"
        assert text.count(at)==1
        text=text.replace(at,at+"""
 for(const [zoom,title,scene] of [[7.195,'缝星星的小兔','stitch'],[6.76,'最后一班邮车','post'],[12.22,'盛星星的勺子','dipper'],[4.92,'果酱小偷','jam'],[13.376,'乘风去寄信','balloon']]){
   await p.click('#edgeNext')
   await p.waitForFunction(z=>__desk.snapshot().camera.zoom===z,zoom)
   await p.waitForTimeout(1150)
   mark('arrived '+scene,await p.evaluate(()=>document.getElementById('edgeName').innerText)===title)
   await frame(scene)
 }""")
    if file=='tour.mjs':
        text=text.replace("'果酱小偷']]","'果酱小偷'],[-12.78,-7.57,1.409,'缝星星的小兔'],[15.678,-10.224,2.395,'盛星星的勺子'],[2.096,10.353,2.169,'乘风去寄信']]")
        text=text.replace('for(let i=0;i<4;i++)','for(let i=0;i<targets.length;i++)')
        text=text.replace("same(r.spots[3].focus,await camera()),'wrap left'","same(r.spots[6].focus,await camera()),'wrap left'")
        text=text.replace("await click('#edgeNext',11)","""await key('ArrowLeft',65)
   check(same(r.spots[3].focus,await camera()),'jam mouse')
   await key('ArrowRight',65)
   await click('#edgeNext',11)""")
    target=base/file
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_text(text,'utf8')
print(len(files),'prepared')
