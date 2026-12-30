from pathlib import Path
import sys,subprocess
here=Path(__file__).resolve().parent
previous=here.parent/'Kindlewing'
if not (previous/'QA/village.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=previous,check=True)
files=[p for p in previous.glob('*') if p.suffix in {'.py','.mjs','.json'} and p.name not in {'source.py','proof.py','suite.py','build.mjs'}]
for path in ['QA/village.mjs','QA/embedded.mjs',*('Mozilla/'+name for name in ['chrome.mjs','firefox.mjs','night.mjs','page.mjs','orbit.mjs','test.mjs','route.mjs','check.py'])]:files.append(previous/path)
for file in files:
    rel=file.relative_to(previous)
    q=here/rel
    q.parent.mkdir(exist_ok=True,parents=True)
    s=file.read_text('utf8').replace('Kindlewing','Sunprint').replace('Reedlight','Kindlewing').replace('RC65','RC66').replace('RC64','RC65')
    if file.name=='lineage.py':
        token="previous=load(run.parent/'Kindlewing/build.json')"
        assert s.count(token)==1
        s=s.replace(token,"""previous=load(run.parent/'Reedlight/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
"""+token)
    if rel.as_posix()=='QA/village.mjs':
        # A drop changes state during the pointer event. Build the next
        # visible list before using its world anchors, without advancing time.
        token="   const second=await drag(p,'cookie',dish,.427)"
        assert s.count(token)==1
        s=s.replace(token,"""   const afterDrop=s.tick
   assert.ok(await advance(p,0),'Draw the settled plate')
   assert.equal((await snap(p)).s.tick,afterDrop,'Picking uses the very same world tick')
   const second=await drag(p,'cookie',dish,.427)""")
    if not q.exists() or q.read_bytes()!=s.encode():q.write_bytes(s.encode())
