"""Compare unchanged normal-entry pages in independent sessions on the production PC."""
from pathlib import Path
from hashlib import sha256
from math import ceil
from statistics import median
from collections import defaultdict
import json

here=Path(__file__).resolve().parent
root=here.parents[2]/'Builds/Production'
stage=root/'Iris'
read=lambda f:json.loads(f.read_text('utf8'))
h=lambda f:sha256(f.read_bytes()).hexdigest()
cfg=read(stage/'build.json')
uid=cfg['sha256']
old=cfg['source']
dest=stage/uid[:10]
prior=root/'Framecheck'/old[:10]
assert h(stage/'game.html')==uid and h(root/'Supperbell/game.html')==old
ref=read(prior/'report.json')
assert ref['build']==old
logic=read(stage/'logic.json')
assert logic['player']==uid and logic['part']==h(here/'resolution.inc') and logic['script']==h(here/'logic.mjs')
assert len(logic['checks'])>=30
paths={'baseline':h(prior/'report.json'),'logic':h(stage/'logic.json')}
summary=dict(player=uid,previous=old,script=h(Path(__file__)),timings={},checks=len(logic['checks']),settings={},files=paths)
def evidence(path,script,player=uid):
    a=read(path)
    assert a['complete'] and not a['errors'] and a['sha256']==player and h(script)==a['script'],path
    for name,dg in a['images'].items():assert h(path.parent/name)==dg
    paths[path.relative_to(root).as_posix()]=h(path)
    return a
for k in ['apu','rtx','narrow','tall']:
    r=evidence(dest/'controls'/(k+'.json'),here/'preferences.mjs')
    x=r['events']
    assert len(x)==9
    for tag,v in x.items():
        assert v['real'] and not v['scroll'] and r['gpu'] in v['gpu']
        assert v['auto']==(tag in ('opening','unlocked','automatic','new-run'))
        high=k!='apu'
        assert v['high']==(True if tag=='unlocked' else high if tag in ['lock','opening','automatic','new-run'] else not high)
    assert x['opening']['tick']==x['restored']['tick']<x['kept']['tick']
    assert x['motion']['calm']==x['new-run']['calm']!=x['opening']['calm']
    summary['settings'][k]=dict(css=x['opening']['css'],default=x['opening']['resolution'],manual=x['kept']['resolution'],verified=list(x))
def stats(values):
    s=sorted(round(v,3) for v in values)
    return dict(n=len(s),median=round(median(s),2),p95=round(s[ceil(.95*len(s))-1],2),maximum=round(s[-1],2),
        over50=sum(v>50 for v in s),over100=sum(v>100 for v in s))
def deltas(rows,col=0):return [b[col]-a[col] for a,b in zip(rows,rows[1:])]
stamp=ref['stamps']['service']
snapshot=prior/'origin/service.json'
assert h(snapshot)==stamp['sha256']
body=sha256(json.dumps(read(snapshot)['snapshot'],separators=(',',':'),ensure_ascii=False).encode()).hexdigest()
groups=[('service',adapter,build) for adapter in ['rtx','apu'] for build in ['RC70','RC71']]
groups.extend([('hands',k,'RC70' if k=='stock' else 'RC71') for k in ['stock','apu','rtx']])
sessions=[]
for scene,k,build in groups:
    gpu='apu' if k=='stock' else k
    name=build+'-'+gpu+'-'+scene
    service=scene=='service'
    older=build=='RC70'
    records=[]
    gaps=[];callbacks=[];raster=[];inputs=defaultdict(list)
    for i in [1,2,3]:
        if service:
            folder=(prior if older else dest)/'runs'
            script=here.parent/'Framecheck/service70.mjs' if older else here/'eveningCheck.mjs'
        else:folder=dest/'comparison';script=here/'compare.mjs'
        path=folder/f'{k}-{scene}-{i}.json'
        a=evidence(path,script,old if older else uid)
        assert a['profile']==k and a['name']==scene and int(a['index'])==i
        assert a['duration']>=30000 and a['headless'] and a['gpu']['name'] in a['device']['renderer']
        assert a['gpu']['vendor']==(4098 if gpu=='apu' else 4318)
        assert a['device']['css']==([1280,720] if gpu=='apu' else [1920,1080])
        assert a['device']['resolution']==([1664,936] if k=='stock' else a['device']['css'])
        sessions.append((a['started'],a['ended'],a['browser'],a['os'],a['cpu']))
        t=a['trace']
        assert not t['occlusion'] and not t['errors']
        frames=t['frames']
        intervals=deltas(frames)
        local=stats(intervals)
        assert abs(local['maximum']-a['raf']['max'])<.01 and abs(local['p95']-a['raf']['p95'])<.01
        gaps+=intervals;callbacks+=deltas(frames,2);raster+=[r[2]-r[1] for r in frames]
        record=dict(index=i,seconds=round(a['duration']/1000,2),interval=local,callbackMax=stats(deltas(frames,2))['maximum'])
        bucket=defaultdict(list)
        for ev in t['events']:
            frame=frames[ev['frame']]
            dt=frame[2]-ev['start']
            assert dt>=0 and abs(dt-ev['interval'])<.01
            bucket[ev['kind']].append(ev);inputs[ev['kind']].append(dt)
        if service:
            assert a['bookmark']==stamp['sha256'] and a['start']['tick']==stamp['tick']+9  # 450 ms after resume, at 20 steps/s
            if not older:assert a['body']==body
            assert a['finish']['taken']<0 and a['finish']['plates']==6 and a['finish']['offering']=='trip'
            assert a['start']['stock']-a['finish']['stock']==7
            assert [e['pressed'] for e in bucket['ring']]==['true','false']*3+['true']
            assert [e['place'] for e in bucket['plate']]==['farmer','artisan','bun','braids','driver','child','farmer']
        else:
            for job,count in [('spin',14),('biscuit',7),('cup',7),('pencil',7),('cancel',21)]:assert len(bucket[job])==count
            buffers=t['buffers']
            assert len(buffers)==(2 if k=='apu' else 1) and all(not row[3] and not row[4] for row in buffers)
            assert buffers[-1][1:3]==a['device']['resolution']
            assert buffers[0][1:3]==([1920,1080] if k=='rtx' else [1664,936])
            lead=t['lead']
            record.update(initial=buffers[0][1:3],final=buffers[-1][1:3],settling=stats(deltas(lead)))
            if k=='apu':
                pos=min(range(len(lead)),key=lambda j:abs(lead[j][2]-buffers[1][0]))
                assert 1<pos<len(lead)-2 and abs(lead[pos][2]-buffers[1][0])<5
                record.update(changeMs=round(buffers[1][0]-buffers[0][0],1),changeWindowMax=stats(deltas(lead[pos-2:pos+4]))['maximum'])
        records.append(record)
    result=dict(runs=records,interval=stats(gaps),callbackEnd=stats(callbacks),callbackCost=stats(raster),inputs={j:stats(v) for j,v in inputs.items()})
    if service and older:assert result['interval']==ref['runs'][gpu+'-service']['raf']
    summary['timings'][name]=result
    print(name,result['interval'])
sessions.sort()
assert all(a[1]<=b[0] for a,b in zip(sessions,sessions[1:]))
assert len(set(v[2:] for v in sessions))==1
summary.update(sessions=len(sessions),chrome=sessions[0][2],os=sessions[0][3],cpu=sessions[0][4].strip())
summary['scope']='One desktop, two GPUs, offline headless Chrome. RAF intervals and event timestamp to JS frame completion, not physical display latency. Hands start after settling. Dinner uses the same normal-play snapshot at both resolutions. RC70 cold-load and other tests are separate.'
def verify_entry(gpu,enc):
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

summary['startup']=verify_entry('apu','plain')
assert summary['startup']['started']>=sessions[-1][1] and summary['startup']['browser']==summary['chrome']
paths['opening']=summary['startup']['hash']
(dest/'contrast.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),'utf8')