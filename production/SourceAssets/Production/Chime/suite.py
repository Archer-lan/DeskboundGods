"""Generate the test runners for this build from RC50. No player code or fixtures are changed."""
from pathlib import Path
import subprocess,sys
base=Path(__file__).resolve().parent
prev=base.parent/'Asterism'
if not (prev/'QA/village.mjs').is_file():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['startup-bench.mjs','web.py','lineage.py','receipts.mjs','first.mjs','stamps.mjs','QA/embedded.mjs','QA/village.mjs','run.py','pulse.mjs','live.py','live.mjs']
files+=['Mozilla/'+k+'.mjs' for k in ('firefox','chrome','page','test','orbit','route','night')]
files.append('Mozilla/check.py')
for f in files:
    src=(prev/f).read_text('utf8').replace('Asterism','Chime').replace('RC50','RC51').replace('RC49','RC50')
    if f=='lineage.py':
        src=src.replace("previous=load(run.parent/'Yoke/build.json')","""previous=load(run.parent/'Asterism/build.json')
yoke=load(run.parent/'Yoke/build.json')
assert previous['source']==yoke['sha256'] and previous['embedded']==yoke['embedded']""")
        src=src.replace("packedMeta['sha256']==previous['source']","packedMeta['sha256']==yoke['source']")
    if f=='startup-bench.mjs':
        src=src.replace("const isolated=args.includes('--isolated20')","""const gap=args.includes('--gap')
if(gap)assert.ok(!compressed&&!quick)
const isolated=gap||args.includes('--isolated20')""")
        src=src.replace("(isolated?'isolated20.json'", "(gap?'gap.json':isolated?'isolated20.json'")
        src=src.replace("  res.end(body)","""  if(!gap){res.end(body);return}
  // Simulate an interrupted connection after the first paintable section.
  res.write(body.subarray(0,114688))
  setTimeout(()=>{if(!res.destroyed)res.end(body.subarray(114688))},1100)""")
        src=src.replace("setup:{profiles,", "setup:{profiles,serverGap:gap?{afterBytes:114688,delay:1100}:null,")
        assert src.count('subarray(114688)')==1
    p=base/f
    p.parent.mkdir(parents=True,exist_ok=True)
    p.write_text(src,'utf8')
script=(prev/'gallery.mjs').read_text('utf8')
part=script.index
r=script[:part('const root=')]+"const root=resolve(process.argv[2]),id=process.argv[3]\n"+script[part('const h='):part('const build=')]+script[part('const page='):part('const tour=')]+script[part('const log='):]
r=r.replace('RC50','RC51').replace('movies.length===7','movies.length===8').replace('result[3]==="constellation.mp4"?','result[3]==="letter.mp4"?[1280,720,20]:result[3]==="constellation.mp4"?')
r=r.replace('  async function check(k,night=false){',"""  await p.locator('a[href="#arrival"]').first().click()
  const frame=await p.locator('#arrival video').boundingBox()
  assert.ok(frame.width>180&&frame.x>=0&&frame.x+frame.width<=width+1)
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.evaluate(()=>scrollTo(0,0))
  async function check(k,night=false){""")
(base/'gallery.mjs').write_text(r,'utf8')
print(len(files)+1,'checks prepared')
