from pathlib import Path
import sys,subprocess
here=Path(__file__).resolve().parent
previous=here.parent/'Supperbell'
if not (previous/'QA/village.mjs').exists() or not (previous/'Mozilla/fold.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=previous,check=True)
files=[p for p in previous.glob('*') if p.suffix in {'.py','.mjs','.json'} and p.name not in {'source.py','proof.py','suite.py','build.mjs','readback.mjs'}]
for path in ['QA/village.mjs','QA/embedded.mjs',*('Mozilla/'+name for name in ['ask.mjs','fold.mjs','sunprint.mjs','chrome.mjs','firefox.mjs','night.mjs','page.mjs','orbit.mjs','test.mjs','route.mjs','check.py'])]:files.append(previous/path)
for file in files:
    rel=file.relative_to(previous)
    q=here/rel
    q.parent.mkdir(exist_ok=True,parents=True)
    s=file.read_text('utf8').replace('Supperbell','Iris').replace('Dipper','Supperbell').replace('RC70','RC71').replace('RC69','RC70')

    if file.name=='lineage.py':
        token="previous=load(run.parent/'Supperbell/build.json')"
        assert s.count(token)==1
        s=s.replace(token,"previous=load(run.parent/'Dipper/build.json')\nassert previous['source']==old['sha256'] and previous['embedded']==old['embedded']\nold=previous\n"+token)

    if not q.exists() or q.read_bytes()!=s.encode():q.write_bytes(s.encode())
