"""Use the shipped RC53 test drivers on the RC54 player."""
from pathlib import Path
import subprocess,sys
base=Path(__file__).resolve().parent
prev=base.parent/'Cabinet'
if not (prev/'QA/village.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['startup-bench.mjs','web.py','receipts.mjs','first.mjs','stamps.mjs','QA/embedded.mjs','QA/village.mjs','run.py','pulse.mjs','live.py','live.mjs','stream.mjs','delivery.mjs','opening.mjs','integrity.py','integrity.mjs','cards.mjs','front.css','front.html','album.html','lineage.py']
files+=['Mozilla/'+k+'.mjs' for k in ('firefox','chrome','page','test','orbit','route','night')]
files.append('Mozilla/check.py')
files+=['inspect_payload.py','orbit.mjs','compare.mjs','focus.mjs','release.mjs']
for f in files:
    src=(prev/f).read_text('utf8').replace('Cabinet','Alcove').replace('RC53','RC54').replace('RC52','RC53')
    if f=='pulse.mjs':
        src=src.replace("const draw=WebGL2RenderingContext", """raw.slow=[]
 if(PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')){
   new PerformanceObserver(list=>{
     if(raw.enabled)for(const row of list.getEntries())raw.slow.push([row.startTime,row.duration,row.blockingDuration,row.renderStart,row.scripts.map(s=>[s.sourceFunctionName,s.duration])])
   }).observe({type:'long-animation-frame'})
 }
 const draw=WebGL2RenderingContext""").replace("  assert.deepEqual(visibility,[])","  report.longFrames=longFrames;assert.deepEqual(visibility,[])")

        src=src.replace("  const {frames,events,visibility}=", """  // Same browser, same observer. Isolate the portion with the tour open.
  const walk=report.tour={stops:[],from:await p.evaluate(()=>sampleDesk.frames.length)}
  await p.keyboard.press('v')
  await p.waitForSelector('#shelfWalk')
  await wait(960)
  for(const [i,[label]] of JSON.parse(readFileSync('tour.json','utf8')).entries()){
    await p.click(i?'#shelfNext':'#shelfWalk')
    await p.waitForFunction(t=>document.body.dataset.shelf==='view'&&document.getElementById('cabinetBack').textContent===t,label)
    walk.stops.push(label)
    await wait(320)
  }
  await p.click('#shelfReturn')
  await p.waitForSelector('#shelfWalk')
  await p.keyboard.press('Home')
  await wait(2200)
  walk.to=await p.evaluate(()=>sampleDesk.frames.length)
  const {frames,events,visibility,slow:longFrames}=""").replace("  const summary=stats(intervals)", """  const tourFrames=intervals.slice(walk.from,walk.to-1)
  walk.summary=stats(tourFrames)
  walk.slow=tourFrames.filter(v=>v>50)
  const summary=stats(intervals)""").replace('and night tour.', 'night and twenty room views.')
        assert src.count('const walk=report.tour=')==1 and src.count('slow:longFrames')==1 and src.count('walk.summary=stats(')==1
    if f=='lineage.py':
        src=src.replace("assert current['source']==previous", """old=previous
previous=load(run.parent/'Cabinet/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
assert current['source']==previous""")
    if f=='inspect_payload.py':
        src=src.replace("if engine==program", "if b'shelfWalk' not in program or b'shelfNav' not in program:raise ValueError('missing study controls')\n    if engine==program")
    if f=='compare.mjs':
        src=src.replace('[52,53]', '[53,54]').replace('(52+i)','(53+i)').replace("'-52-'", "'-53-'")
    dest=base/f
    dest.parent.mkdir(exist_ok=True,parents=True)
    dest.write_text(src,'utf8')
print('Generated',len(files),'files')
