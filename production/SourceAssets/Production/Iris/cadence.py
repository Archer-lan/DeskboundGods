"""Standalone offline view. Only include measurements from verified sessions."""
from pathlib import Path
from hashlib import sha256
import json
here=Path(__file__).resolve().parent
root=here.parents[2]/'Builds/Production'
base=root/'Iris'
read=lambda p:json.loads(p.read_text('utf8'))
h=lambda p:sha256(p.read_bytes()).hexdigest()
uid=h(base/'game.html')
stage=base/uid[:10]
a=read(stage/'contrast.json')
assert a['player']==uid and a['script']==h(here/'compareProof.py')
view={'chrome':a['chrome'],'cpu':a['cpu'],'startup':a['startup'],'timings':a['timings'],'settings':a['settings']}
for key,data in view['timings'].items():
    build,gpu,scene=key.split('-')
    for sample in data['runs']:
        test=gpu if build=='RC71' or scene=='service' else 'stock'
        f=f"{test}-{scene}-{sample['index']}.json"
        if scene=='hands':place=stage/'comparison'
        elif build=='RC70':place=root/'Framecheck'/a['previous'][:10]/'runs'
        else:place=stage/'runs'
        assert a['files'][(place/f).relative_to(root).as_posix()]==h(place/f)
        r=read(place/f)
        frames=r['trace']['frames']
        path='../'+place.relative_to(root).as_posix()+'/'
        shot=next(iter(r['images']))
        assert h(place/shot)==r['images'][shot]
        sample['shot']=path+shot
        sample['file']=path+f
        curve=[]
        for prev,cur in zip(frames,frames[1:]):
            j=int((cur[0]-frames[0][0])//100)
            while len(curve)<=j:curve.append(None)
            curve[j]=max(curve[j] or 0,round(cur[0]-prev[0],1))
        sample['peak']=curve.index(max(x for x in curve if x))
        sample['curve']=curve
        assert abs(max(x for x in curve if x)-sample['interval']['maximum'])<.06
style=(here.parent/'Framecheck/timings.html').read_text('utf8').split('<style>')[1].split('</style>')[0]
page=(here/'cadence.html').read_text('utf8').replace('__BASE__',style).replace('__KEY__',uid[:10]).replace('__REPORT__',json.dumps(view,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c'))
(base/'cadence.html').write_bytes(page.encode('utf8'))
print(h(base/'cadence.html'))
