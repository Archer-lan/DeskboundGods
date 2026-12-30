from pathlib import Path
import sys,subprocess
here=Path(__file__).resolve().parent
previous=here.parent/'Thimble'
if not (previous/'QA/village.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=previous,check=True)
files=[p for p in previous.glob('*') if p.suffix in {'.py','.mjs','.json'} and p.name not in {'source.py','proof.py','suite.py','build.mjs'}]
for path in ['QA/village.mjs','QA/embedded.mjs',*('Mozilla/'+name for name in ['fold.mjs','sunprint.mjs','chrome.mjs','firefox.mjs','night.mjs','page.mjs','orbit.mjs','test.mjs','route.mjs','check.py'])]:files.append(previous/path)
for file in files:
    rel=file.relative_to(previous)
    q=here/rel
    q.parent.mkdir(exist_ok=True,parents=True)
    s=file.read_text('utf8').replace('Thimble','Darkroom').replace('Sunprint','Thimble').replace('RC67','RC68').replace('RC66','RC67')

    if file.name=='lineage.py':
        token="previous=load(run.parent/'Thimble/build.json')"
        assert s.count(token)==1
        s=s.replace(token,"previous=load(run.parent/'Sunprint/build.json')\nassert previous['source']==old['sha256'] and previous['embedded']==old['embedded']\nold=previous\n"+token)
    wait="await p.waitForFunction(()=>!document.getElementById('sunWalk').hasAttribute('aria-busy'),undefined,{timeout:4000})"
    if file.name=='shoot.mjs':
        token="check(JSON.stringify(await state())===JSON.stringify(before),'Photo never plays"
        assert s.count(token)==1
        s=s.replace(token,wait+'\n '+token)
    if file.name=='reprint.mjs':
        token="const take=async()=>{await p.keyboard.press('Space');await advance(p,0)"
        assert s.count(token)==1
        s=s.replace(token,token+';'+wait)
    if file.name=='ride.mjs':
        for token in ["await frames('pencil',94)","await frames('carry',54)","await frames('roof',41)"]:
            assert s.count(token)==1
            s=s.replace(token,token+'\n '+wait)
    if not q.exists() or q.read_bytes()!=s.encode():q.write_bytes(s.encode())
