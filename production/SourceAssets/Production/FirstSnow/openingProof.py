"""Compare unchanged normal-entry pages in independent sessions on the production PC."""
from pathlib import Path
from hashlib import sha256
from math import ceil
from statistics import median
from collections import defaultdict
import json

here=Path(__file__).resolve().parent
root=here.parents[2]/'Builds/Production'
stage=root/'FirstSnow'
read=lambda f:json.loads(f.read_text('utf8'))
h=lambda f:sha256(f.read_bytes()).hexdigest()
cfg=read(stage/'build.json')
uid=cfg['sha256']
old=cfg['source']
folder=stage
def stats(values):
    s=sorted(round(v,3) for v in values)
    return dict(n=len(s),median=round(median(s),2),p95=round(s[ceil(.95*len(s))-1],2),maximum=round(s[-1],2),
        over50=sum(v>50 for v in s),over100=sum(v>100 for v in s))

def series(stage,uid,passes,latest):
    dest=folder/uid[:10]
    result={}
    assert h(stage/'game.html')==uid
    for profile in ['apu','rtx']:
        for height in [720,1080]:
            for reduced in [False,True]:
                name=f"{profile}-{height}-"+('still' if reduced else 'movie')
                gaps=[];counts=[];sizes=[];changed=0;ready=[];traces={}
                for index in range(1,passes+1):
                    path=dest/'ease'/f"{name}-{index}.json"
                    v=read(path)
                    assert v['complete'] and not v['errors'] and v['name']==path.stem
                    assert v['profile']==profile and v['reduced']==reduced and v['index']==index
                    assert v['sha256']==uid and v['script']==h(here/'warm.mjs') and v['image']==h(path.with_suffix('.jpg'))
                    info=v['info']
                    assert info['css']==[height*16//9,height]
                    assert info['visible'] and info['clean'] and not info['hidden'] and v['gpu'] in info['renderer']
                    assert not info['errors'] and info['choice']=='true'
                    timeline=dict(info['marks'])
                    assert timeline['desk-presented']<timeline['desk-ready']<timeline['desk-start']
                    rows=[f for f in info['frames'] if f[3] and f[2]>=timeline['desk-ready']]
                    assert rows[-1][1]-timeline['desk-start']>2100 and len(rows)>=30
                    first=rows[0][4:6]
                    sizes.append(first)
                    delta=[b[0]-a[0] for a,b in zip(rows,rows[1:])]
                    counts.append(round(max(delta),2))
                    gaps.extend(delta)
                    changed+=int(any(f[4:6]!=first for f in rows))
                    ready.append(timeline['desk-ready'])
                    traces[path.name]=h(path)
                    assert sorted(r[3] for r in info['queue'] if r[0]=='fenceSync')==sorted(r[3] for r in info['queue'] if r[0]=='deleteSync')
                    if latest:
                        expect=[1280,720] if profile=='apu' else ([1664,936] if height==720 else [1920,1080])
                        assert 'desk-fit-end' in timeline and timeline['desk-fit-end']<timeline['desk-ready']
                        assert first==info['res']==expect and not changed,(name,first,info['res'],changed)
                        assert info['option']==str(profile=='rtx').lower()
                        assert ('desk-fit-light' in timeline)==(profile=='apu')
                result[name]=dict(gaps=stats(gaps),worstEach=counts,ready=stats(ready),resolution=sizes,switched=changed,hashes=traces)
    return result

def verify_entry(gpu,enc,stage,uid,dest):
    f=dest/'opening'/(gpu+'-'+enc+'-five.json')
    j=read(f)
    assert j['sha256']==uid and j['sameFile'] and j['scriptSha256']==h(here/'arrival.mjs') and not j.get('failure')
    assert not j['quick'] and not j['control'] and j['profileName']==gpu
    assert j['setup']['encoding']==('gzip' if enc=='gzip' else 'identity')
    assert enc=='plain'
    body=player=stage/'game.html'
    assert j['bodySHA256']==h(body)==uid
    actual=j['runs']
    assert len(actual)==20 and j['setup']['repetitions']==5 and not j['setup']['serverGap']
    assert j['setup']['profiles']==[dict(mbit=20,rttMs=80,goalMs=6000),dict(mbit=8,rttMs=150,goalMs=12000)]
    checks=[];rate=[];restarts=[];games=[]
    for mbit in (20,8):
        for warm in (False,True):
            series=[r for r in actual if r['profile']==mbit and r['warm']==warm]
            assert sorted(r['iteration'] for r in series)==[1,2,3,4,5]
            for r in series:
                assert r['verified'] and not r['issues'] and r['noLab'] and r['skip'] and not r['visibility']
                assert r['env']['focused'] and r['env']['visibility']=='visible'
                assert j['gpu']['name'] in r['env']['gpu']
                assert r['env']['css']==[1280,720] and r['env']['devicePixelRatio']==1
                assert r['fetches']==int(not warm) and r['cacheHit']==warm
                assert all(ev['trusted'] for ev in r['events'])
                assert r['events'][0]['kind']=='pointerdown' and r['events'][1]['distance']==4
                assert not r['events'][1]['edge'] and r['events'][2]['edge'] and r['events'][2]['distance']==12
                assert r['events'][2]['stamp']==r['edgeMs'] and r['edgeMs']>=r['readyMs']
                assert r['marks']['cookie-presented']==r['cookieSubmitMs']>=r['edgeMs']
                assert r['readyMs']==r['marks']['desk-ready'] and r['firstFeedbackMs']==r['paint']['first-contentful-paint']
                assert not [v for v in r['resources'] if v['encoded']>0]
                if warm:
                    assert r['doc']['transferSize']==0 and r['restart']['closed'] and r['restart']['trusted'] and r['restart']['clears']>0
                    restarts.append(r['restart']['eventToResetMs'])
                else:
                    assert r['doc']['encodedBodySize']==body.stat().st_size and r['doc']['decodedBodySize']==player.stat().st_size
                frames=r['frames']
                assert len(frames)==len(r['rafGapsMs'])+1
                assert all(abs((b['t']-a['t'])-dt)<0.02 for a,b,dt in zip(frames,frames[1:],r['rafGapsMs']))
                assert r['automatic']=='true'
                if stage==folder:
                    assert r['detail']=='false' and all((f['w'],f['h'])==(1280,720) for f in frames)
                rate.extend(r['rafGapsMs'])
                checks.append(r['cookieSubmitMs']-r['edgeMs'])
            target=3000 if warm else (6000 if mbit==20 else 12000)
            slowest=max(series,key=lambda a:a['cookieSubmitMs'])
            games.append(dict(mbit=mbit,warm=warm,goal=target,passed=sum(r['cookieSubmitMs']<=target for r in series),
                feedback=stats(r['firstFeedbackMs'] for r in series),ready=stats(r['readyMs'] for r in series),
                action=stats(r['cookieSubmitMs'] for r in series),samples=[round(r['cookieSubmitMs'],1) for r in series],
                worst=dict(n=slowest['iteration'],response=slowest['doc']['responseStart'],end=slowest['doc']['responseEnd'],
                       ready=slowest['readyMs'],action=slowest['cookieSubmitMs'])))
    return dict(file=f.relative_to(dest).as_posix(),hash=h(f),gpu=j['gpu']['name'],browser=j['device']['browser'],
        cpu=j['device']['cpu'],device=j['device']['page'],ram=j['device']['memoryGiB'],encoding=enc,body=body.stat().st_size,
        timings=games,raf=stats(rate),input=stats(checks),reset=stats(restarts),started=j['started'],ended=j['finished'])

def choices():
    choices={}
    for k in ['apu','rtx','narrow','tall']:
        f=folder/uid[:10]/'controls'/(k+'.json')
        v=read(f)
        assert v['complete'] and not v['errors'] and v['name']==k and v['sha256']==uid and v['script']==h(here/'preferences.mjs')
        for pic,dg in v['images'].items():assert h(f.parent/pic)==dg
        e=v['events']
        assert e['opening']['tick']==e['restored']['tick']<e['kept']['tick']
        for step,r in e.items():
            assert not r['scroll'] and r['real'] and v['gpu'] in r['gpu']
            assert r['auto']==(step in ('opening','unlocked','automatic','new-run'))
            assert r['calm']==((k in ['tall','narrow'])!=(step not in ['opening','lock','switch']))
            assert r['high']==(step=='unlocked' or ((k!='apu')!=(step in ['switch','motion','restored','kept'])))
        choices[k]=dict(sha256=h(f),events=list(e),first=e['opening']['resolution'],manual=e['restored']['resolution'])
    return choices

record=dict(game=uid,previous=old,script=h(here/'openingProof.py'),scope='Single PC. Normal gameplay with a local browser driver. Frame gaps are rAF samples, not display measurements. HTTP results use emulated network conditions on loopback.')
for label,stage,game,n in [('before',root/'Span',old,2),('now',folder,uid,3)]:
    d=series(stage,game,n,label=='now')
    print(label,'opening',sum(r['switched'] for r in d.values()),'resizes',max(r['gaps']['maximum'] for r in d.values()),'ms')
    record[label]=dict(sessions=d,network=verify_entry('apu','plain',stage,game,folder/game[:10]))
record['preferences']=choices()
(folder/'opening.json').write_bytes(json.dumps(record,ensure_ascii=False,indent=2).encode('utf8'))
print('New cold and warm runs',[(d['mbit'],d['warm'],d['passed']) for d in record['now']['network']['timings']])
