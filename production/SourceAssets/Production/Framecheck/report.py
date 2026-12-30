"""Check actual timed traces against the player bytes, source and input saves."""
from pathlib import Path
import json,math,sys
from hashlib import sha256
here=Path(__file__).resolve().parent
game=here.parents[2]/'Builds'
out=game/'Production'/'Framecheck'
h=lambda f:sha256(f.read_bytes()).hexdigest()
load=lambda f:json.loads(f.read_text('utf8'))
def stats(data):
    a=sorted(data)
    return dict(n=len(a),median=round(a[math.ceil(.50*len(a))-1],2),p95=round(a[math.ceil(.95*len(a))-1],2),maximum=round(max(a),2),over50=sum(round(x,2)>50 for x in a),over100=sum(round(x,2)>100 for x in a))
def read(rc,device,name):
    uid=h(game/f'神明的桌面-空碟-RC{rc}.html')
    base=out/uid[:10]
    check=load(base/'origin/result.json')
    assert check['complete'] and not check['errors'] and check['sha256']==uid
    assert check['script']==h(here/('origin.mjs' if rc==67 else 'origin68.mjs'))
    assert check['steps'][-1]['event']=='restart' and check['steps'][-2]['seated']
    paths=[base/'runs'/f'{device}-{name}-{i}.json' for i in [1,2,3]]
    data=[load(f) for f in paths]
    raw={};stamps=[];buttons={};ranges=[]
    for f,v in zip(paths,data):
        assert v['complete'] and not v['errors'] and not v['trace']['occlusion'] and v['sha256']==uid
        assert v['script']==h(here/('foreground.mjs' if rc==67 else 'candidate.mjs'))
        assert v['duration']>30000 and v['steps']>=590
        assert v['gpu']['name'] in v['device']['renderer'] and v['profile']==device and v['name']==name
        assert v['device']['detail']==('true' if device=='rtx' else 'false')
        if name!='hands':
            assert v['bookmark']==h(base/'origin'/(name+'.json'))
            assert any(s['event']=='bookmark-'+name and s['hash']==v['bookmark'] for s in check['steps'])
        for file,digest in v['images'].items():assert h(f.parent/file)==digest
        raw[f.name]=h(f)
        frames=v['trace']['frames']
        spans=[b[0]-a[0] for a,b in zip(frames,frames[1:])]
        stamps.extend(spans)
        ranges.append(dict(start=v['started'],end=v['ended'],wall=v['duration'],steps=v['steps'],frames=stats(spans),callback=v['draw'],storage=v['storage'],finish=v['done']))
        for e in v['trace']['events']:
            buttons.setdefault(e['kind'],[]).append(e['interval'])
            if e['kind']=='photo':
                buttons.setdefault('feedback',[]).append(e['indicated'])
                buttons.setdefault('jpeg',[]).append(e['confirmed'])
    if name=='cart':assert len(buttons['photo'])==len(buttons['jpeg'])==len(buttons['feedback'])==21
    if name=='water':assert len(buttons['release'])==21
    if name=='hands':assert all(len(buttons[k])>=21 for k in ['cup','pencil','biscuit','spin','cancel'])
    return dict(sha256=uid,device=data[0]['device'],browser=data[0]['browser'],system=data[0]['cpu'],cases=ranges,raf=stats(stamps),inputs={k:stats(a) for k,a in buttons.items()},checksums=raw)
names=sys.argv[1:] or ['cart']
table={}
for rc in (67,68):
    for dev in ('apu','rtx'):
        for name in names:
            if rc==67 and name!='cart':continue
            key=f'RC{rc}-{dev}-{name}'
            row=read(rc,dev,name)
            table[key]=row
            print(key,row['raf'],row['inputs'].get('feedback',row['inputs'].get('release',{})),row['inputs'].get('jpeg',{}))
times=sorted((s['start'],s['end']) for r in table.values() for s in r['cases'])
assert all(prev[1]<=later[0] for prev,later in zip(times,times[1:]))
result=dict(scope='Headless Chrome on two physical adapters in one PC. RAF timestamps, input to JS draw, UI acknowledgement and JPEG readiness. No monitor measurement or user study.',tool=h(Path(__file__)),runs=table)
(out/('timing-'+'-'.join(names)+'.json')).write_text(json.dumps(result,indent=2,ensure_ascii=False),'utf8')
