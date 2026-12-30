from pathlib import Path
import sys,subprocess
here=Path(__file__).resolve().parent
previous=here.parent/'Darkroom'
if not (previous/'QA/village.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=previous,check=True)
files=[p for p in previous.glob('*') if p.suffix in {'.py','.mjs','.json'} and p.name not in {'source.py','proof.py','suite.py','build.mjs','readback.mjs'}]
for path in ['QA/village.mjs','QA/embedded.mjs',*('Mozilla/'+name for name in ['fold.mjs','sunprint.mjs','chrome.mjs','firefox.mjs','night.mjs','page.mjs','orbit.mjs','test.mjs','route.mjs','check.py'])]:files.append(previous/path)
for file in files:
    rel=file.relative_to(previous)
    q=here/rel
    q.parent.mkdir(exist_ok=True,parents=True)
    s=file.read_text('utf8').replace('Darkroom','Dipper').replace('Thimble','Darkroom').replace('RC68','RC69').replace('RC67','RC68')

    if file.name=='lineage.py':
        token="previous=load(run.parent/'Darkroom/build.json')"
        assert s.count(token)==1
        s=s.replace(token,"previous=load(run.parent/'Thimble/build.json')\nassert previous['source']==old['sha256'] and previous['embedded']==old['embedded']\nold=previous\n"+token)
    if not q.exists() or q.read_bytes()!=s.encode():q.write_bytes(s.encode())
