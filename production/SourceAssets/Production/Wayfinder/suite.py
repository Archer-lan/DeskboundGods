"""Prepare the matching checks for the eight places and an RC46 control."""
from pathlib import Path
import sys,subprocess
base=Path(__file__).resolve().parent
prev=base.parent/'Handrail'
if not (prev/'QA/village.mjs').is_file():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['arrival.mjs','startup-bench.mjs','temper.mjs','slice.mjs','crossing.mjs','tide.mjs','freight.mjs','journey.mjs','master.py','reuse.mjs','arc.mjs','meter.inc','meter.mjs','web.py','run.py','lens.mjs','recover.mjs','history.mjs','first.mjs','portraits.mjs','tracking.mjs','tour.mjs','pour.mjs','host.mjs','host.py','mix.inc','fingers.mjs','input.mjs','scale.mjs']
files+=['QA/'+k+'.mjs' for k in ['embedded','village','queue']]
files+=['Mozilla/'+k+'.mjs' for k in ['firefox','chrome','orbit','page','test','route','night']]
files.append('Mozilla/check.py')
files+=['lineage.py','tour-old.mjs','pins.mjs','sweep.mjs','rhythm.mjs']
files+=['pulse.mjs','flicker.mjs','base.mjs','cargo.mjs','turn.mjs','live.py','live.mjs']
files+=['keys.mjs','orbit.mjs']
files+=["paths.mjs","gesture.mjs","portage.mjs","butterfly.mjs","integrated.mjs","reveal.mjs","isolate.mjs","chip.mjs","stamps.mjs","stargaze.mjs","settle.mjs","beat.mjs","offline.mjs","letters.mjs","homecoming.mjs","probe.mjs","stalls.mjs","signs.mjs","dolly.mjs","glide.mjs","film.mjs","walk.mjs","tilt.mjs","kitten.mjs","close.mjs","room.html","gallery.mjs"]
for file in files:
    text=(prev/file).read_text('utf8').replace('Handrail','Wayfinder').replace('RC46','RC47').replace('RC45','RC46').replace('../Laneway/','../Handrail/')
    if file=='gesture.mjs':
        point='  await p.goto('
        assert text.count(point)==1
        text=text.replace(point,(base/'fixed.inc').read_text('utf8')+point)
    if file=='Mozilla/orbit.mjs':
        cue=" await frame('released')"
        assert text.count(cue)==1
        text=text.replace(cue,cue+'\n'+(base/'firefly.inc').read_text('utf8').rstrip())
    if file=='room.html':
        spot='<video aria-label="八次到达和一封星笺"'
        assert text.count(spot)==1
        help='<details id="fieldGuide" style="margin:0 0 18px"><summary style="cursor:pointer;color:#ffdb92">翻看手记里的寻景提示</summary><p>暂停后打开「操作指南」，翻到「书房八景」。下一处没去过的地方会写在本局足迹旁边。还在村里时，也可以从这里选「继续并俯瞰」。</p><img style="display:block;width:100%;border-radius:12px" src="booklet/__ID__/day-three.jpg" alt="手记中第 1、4、6 处已亮星，下一处提示去看画家的脚印"></details>'
        text=text.replace(spot,help+'\n'+spot)
    if file=='gallery.mjs':
        mark='  await check(0)'
        assert text.count(mark)==1
        text=text.replace(mark,mark+"""
  await p.click('#fieldGuide summary')
  assert.ok(await p.isVisible('#fieldGuide img'))
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.click('#fieldGuide summary')
  await p.evaluate(()=>scrollTo(0,0))""")
    if file=='QA/village.mjs':
        pause="   const saved=await snap(p)"
        seated="   const seated=actors.map(id=>s.people[id])"
        assert text.count(pause)==text.count(seated)==1
        text=text.replace(pause,(base/'dinner.inc').read_text('utf8')+pause).replace(seated,"   await pause(false)\n"+seated)
    target=base/file
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_text(text,'utf8')
print(len(files),'prepared')
