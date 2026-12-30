from audit70 import verify_origin, base, here, sha, load, hashfile, stats
from pathlib import Path
import subprocess,sys,json
_,stamps=verify_origin()
result={'sha256':sha,'observer':hashfile(here/'lens70.mjs'),'script':hashfile(Path(__file__)),'cases':{}}
for profile in ['apu','rtx']:
    path=base/'runs'/(profile+'-lens-1.json')
    if not path.exists():
        subprocess.run(['node','lens70.mjs',profile,'cart','1'],cwd=here,check=True)
    a=load(path)
    assert a['sha256']==sha and a['script']==result['observer'] and a['complete'] and not a['errors']
    assert not a['trace']['occlusion'] and a['bookmark']==stamps['cart']['sha256']
    assert a['duration']>30000 and a['finish']['trip']>0 and a['gpu']['name'] in a['device']['renderer']
    assert a['device']['detail']==('true' if profile=='rtx' else 'false')
    assert any('满载' in caption for t,caption in a['trace']['labels'])
    samples=[]
    for ev in a['trace']['events']:
        if ev['kind']=='orbit':
            assert ev['target']=='sunLens' and abs(ev['dx'])>4
            samples.append(a['trace']['frames'][ev['frame']][2]-ev['start'])
    assert len(samples)==21
    result['cases'][profile]={'interval':stats(samples),'file':path.name,'hash':hashfile(path),'drawn':a['raf'],'started':a['started'],'ended':a['ended']}
result['scope']='Single separate foreground run per device. 21 viewfinder drags, measured from crossing 4 horizontal CSS pixels until the next submitted drawing. Excludes monitor latency.'
(base/'lens.json').write_text(json.dumps(result,indent=2,ensure_ascii=False),'utf8')
