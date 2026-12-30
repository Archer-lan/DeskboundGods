from pathlib import Path
import sys,subprocess
here=Path(__file__).resolve().parent
previous=here.parent/'FirstSnow'
if not (previous/'QA/village.mjs').exists() or not (previous/'Mozilla/fold.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=previous,check=True)
files=[p for p in previous.glob('*') if p.suffix in {'.py','.mjs','.json'} and p.name not in {'source.py','proof.py','suite.py','build.mjs','warm.mjs','guard.mjs','soundCheck.mjs','openingProof.py','readback.mjs','preferences.mjs','paired.py','compare.mjs','compareProof.py','logic.mjs','arrival.mjs','eveningCheck.mjs','meal.py','cadence.py','cadence.mjs'}]
for path in ['QA/village.mjs','QA/embedded.mjs',*('Mozilla/'+name for name in ['ask.mjs','fold.mjs','sunprint.mjs','chrome.mjs','firefox.mjs','night.mjs','page.mjs','orbit.mjs','test.mjs','route.mjs','check.py'])]:files.append(previous/path)
for file in files:
    rel=file.relative_to(previous)
    q=here/rel
    q.parent.mkdir(exist_ok=True,parents=True)
    s=file.read_text('utf8').replace('FirstSnow','Waypost').replace('Span','FirstSnow').replace('RC73','RC74').replace('RC72','RC73')

    if file.name=='lineage.py':
        token="previous=load(run.parent/'FirstSnow/build.json')"
        assert s.count(token)==1
        s=s.replace(token,"previous=load(run.parent/'Span/build.json')\nassert previous['source']==old['sha256'] and previous['embedded']==old['embedded']\nold=previous\n"+token)

    if '&&!window.mixLevels' in s:
        s=s.replace('&&!window.mixLevels','')
        s=s.replace('let prev=this.context.currentTime', '(window.meterLog??=[]).push(d)\n       let prev=this.context.currentTime')
        s=s.replace('perSecond:[]}\n       (window.meterLog','perSecond:[]};\n       (window.meterLog')
        s=s.replace('log.mix=await p.evaluate(()=>window.mixLevels)','log.meters=await p.evaluate(()=>window.meterLog);log.mix=log.meters.at(-1)')
        assert 'perSecond:[]};' in s and 'log.meters.at(-1)' in s,file
    if not q.exists() or q.read_bytes()!=s.encode():q.write_bytes(s.encode())
