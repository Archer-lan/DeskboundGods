"""Recreate inherited regression drivers and add a BiDi hold in Firefox."""
from pathlib import Path
import sys,subprocess
base=Path(__file__).resolve().parent
prev=base.parent/'Carving'
if not (prev/'QA/village.mjs').is_file():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['meter.inc','meter.mjs','web.py','run.py','lens.mjs','recover.mjs','history.mjs','first.mjs','portraits.mjs','tracking.mjs','tour.mjs','pour.mjs','host.mjs','host.py','mix.inc']
files+=['QA/'+k+'.mjs' for k in ['embedded','village','queue']]
files+=['Mozilla/'+k+'.mjs' for k in ['firefox','chrome','orbit','page','test','route','night']]
files.append('Mozilla/check.py')
for file in files:
    text=(prev/file).read_text('utf8').replace('Carving','Cradle').replace('RC30','RC31')
    if file=='Mozilla/orbit.mjs':
        anchor="mark('keyboard return',Math.abs((await snap(p)).camera.pitch-38)<.01)"
        assert text.count(anchor)==1
        text=text.replace(anchor,anchor+"""
 await p.click('#pause');await p.click('[data-villager=child]')
 await p.waitForFunction(()=>__desk.snapshot().camera.follow==='child'&&__desk.snapshot().camera.zoom<7.5)
 await p.waitForTimeout(350)
 const child=await p.evaluate(()=>__desk.anchors().child)
 await p.mouse.move(child.x,child.y);await p.mouse.down()
 await p.waitForFunction(()=>__desk.snapshot().ui.lifted==='child')
 for(let j=0;j<6;j++)await advance(p,2)
 mark('held once',await p.evaluate(()=>__desk.snapshot().trace.filter(e=>e.kind==='lift').length===1&&document.querySelector('#desk').hasAttribute('data-lift')))
 await frame('smile')
 await p.mouse.up()
 for(let j=0;j<5;j++)await advance(p,2)
 mark('same follow after release',await p.evaluate(()=>{const s=__desk.snapshot();return s.camera.follow==='child'&&!s.ui.lifted&&!document.querySelector('#desk').hasAttribute('data-lift')}))
 await frame('released')""")
    target=base/file
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_text(text,'utf8')
print(len(files),'prepared')

