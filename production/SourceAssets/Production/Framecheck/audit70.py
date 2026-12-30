"""Recompute metrics and validate evidence for the unmodified RC70 build."""
from pathlib import Path
from hashlib import sha256
from statistics import median
from math import ceil
import gzip,json,sys
from zipfile import ZipFile

here=Path(__file__).resolve().parent
builds=here.parents[2]/'Builds'
player=builds/'神明的桌面-空碟-RC70.html'
production=builds/'Production/Supperbell'
digest=lambda data:sha256(data).hexdigest()
hashfile=lambda path:digest(path.read_bytes())
load=lambda path:json.loads(path.read_text('utf8'))
sha=hashfile(player)
base=builds/'Production/Framecheck'/sha[:10]
proof=load(production/'progression.json')
assert sha=='3345b434a16131d6f2c48ce2424daff32a34ca4e64f3a2b6ee654a8b8e95e487'
assert sha==proof['player']==hashfile(production/'game.html')
web=builds/load(production/'web.json')['name']
assert hashfile(web)==proof['web']
with ZipFile(web) as z:
    assert z.testzip() is None and digest(z.read('index.html'))==sha
    unpacked=sum(e.file_size for e in z.infolist())
    count=len(z.infolist())
def stats(values):
    a=sorted(values)
    if not a:return dict(n=0)
    return dict(n=len(a),median=round(median(a),2),p95=round(a[ceil(.95*len(a))-1],2),
        maximum=round(max(a),2),over50=sum(round(v,2)>50 for v in a),over100=sum(round(v,2)>100 for v in a))
def verify_origin():
    d=base/'origin'
    data=load(d/'result.json')
    assert data['script']==hashfile(here/'origin70.mjs')
    assert data['sha256']==sha and data['complete'] and not data['errors'] and data['entry']=='local file'
    assert data['steps'][-1]['event']=='restart' and data['steps'][-1]['stock']==0
    assert data['steps'][-2]['seated'] and data['title']=='灯火过桥'
    for f,h in data['shots'].items():assert hashfile(d/f)==h
    stamps={}
    for event in data['steps']:
        if event['event'].startswith('bookmark-'):
            name=event['event'][9:]
            f=d/(name+'.json')
            obj=load(f)
            assert hashfile(f)==event['hash'] and obj['snapshot']['tick']==event['tick']
            assert obj['key'].endswith('/game')
            stamps[name]={'sha256':event['hash'],'tick':event['tick']}
    assert set(stamps)=={'cart','water','service','supper'}
    return data,stamps
def verify_entry(gpu,enc):
    f=base/'opening'/(gpu+'-'+enc+'-five.json')
    j=load(f)
    assert j['sha256']==sha and j['sameFile'] and j['scriptSha256']==hashfile(here/'arrival70.mjs') and not j.get('failure')
    assert not j['quick'] and not j['control'] and j['profileName']==gpu
    assert j['setup']['encoding']==('gzip' if enc=='gzip' else 'identity')
    body=player if enc=='plain' else production/'index.html.gz'
    assert j['bodySHA256']==hashfile(body)
    if enc=='gzip':assert digest(gzip.decompress(body.read_bytes()))==sha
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
    return dict(file=f.relative_to(base).as_posix(),hash=hashfile(f),gpu=j['gpu']['name'],browser=j['device']['browser'],
        cpu=j['device']['cpu'],device=j['device']['page'],ram=j['device']['memoryGiB'],encoding=enc,body=body.stat().st_size,
        timings=games,raf=stats(rate),input=stats(checks),reset=stats(restarts),started=j['started'],ended=j['finished'])
scenario=['hands','water','service','cart','supper']
def verify_run(gpu,name,i,stamps):
    f=base/'runs'/f'{gpu}-{name}-{i}.json'
    a=load(f)
    assert a['complete'] and not a['errors'] and not a['trace']['occlusion'] and not a['trace']['errors'],f
    assert a['script']==hashfile(here/('service70.mjs' if name=='service' else 'measures70.mjs')) and a['sha256']==sha
    assert a['prefix']==f.stem and a['name']==name and a['profile']==gpu and int(a['index'])==i
    assert a['gpu']['name'] in a['device']['renderer'] and a['device']['detail']==('true' if gpu=='rtx' else 'false')
    assert a['device']['resolution']==a['device']['css']==([1920,1080] if gpu=='rtx' else [1280,720])
    assert a['device']['devicePixelRatio']==1 and a['device']['scale']==1
    if name!='hands':
        # setup() checks the exact simulation tick before clicking Resume.
        # start is the most recent storage sample after 450 ms of play. A
        # periodic save at a multiple of 100 can already be newer.
        assert a['bookmark']==stamps[name]['sha256']
        gap=a['start']['tick']-stamps[name]['tick']
        assert gap==0 or 0<gap<=14 and a['start']['tick']%100==0
    pic=f.stem+'-finish.jpg'
    assert hashfile(f.parent/pic)==a['images'][pic]
    tr=a['trace']
    frames=tr['frames']
    duration=frames[-1][0]-frames[0][0]
    assert duration>=30000 and abs(duration-a['duration'])<.001
    assert a['steps']==a['finish']['tick']-a['start']['tick']>=590
    stamps=[y[0]-x[0] for x,y in zip(frames,frames[1:])]
    assert min(stamps)>0 and len(stamps)==a['raf']['n']
    ends=[y[2]-x[2] for x,y in zip(frames,frames[1:])]
    assert min(ends)>=0
    errors=[];events={};points=[]
    for ev in tr['events']:
        key=ev['kind']
        frame=frames[ev['frame']]
        delay=frame[2]-ev['start']
        assert abs(ev['interval']-delay)<.001 and delay>=0
        if key in ('cup','pencil','biscuit'):assert frame[3]==1
        if key=='cancel':assert frame[3]==0
        if key=='release':assert ev['hint'] and '停水' not in ev['hint']
        events.setdefault(key,[]).append(delay)
        points.append([round(ev['start']-frames[0][0],1),key,round(delay,2)])
        if key=='photo':
            assert 0<ev['indicated']<=ev['confirmed']
            for elem in ['confirmed','indicated']:events.setdefault(elem,[]).append(ev[elem])
    if name=='hands':
        assert all(len(events[k])==n for k,n in [('biscuit',7),('cup',7),('pencil',7),('spin',14),('cancel',21)])
    if name=='cart':
        assert len(events['photo'])==7 and len(events['follow'])==1 and a['finish']['trip']>0 and any('满载' in s for t,s in tr['labels'])
    if name=='water':assert len(events['release'])==len(events['cup'])==7
    if name=='service':
        assert [ev['pressed'] for ev in tr['events'] if ev['kind']=='ring']==['true','false','true','false','true','false','true']
        assert [ev['place'] for ev in tr['events'] if ev['kind']=='plate']==['farmer','artisan','bun','braids','driver','child','farmer']
        assert a['finish']['plates']==6 and a['finish']['offering']=='trip' and a['finish']['taken']<0
        assert a['start']['stock']==a['finish']['stock']+7
    if name=='supper':
        assert a['finish']['taken']>=0 and a['finish']['seated'] and a['title']=='灯火过桥'
        assert a['start']['taken']==-1 and a['start']['plates']==6
    for j,span in enumerate(stamps):
        if round(span,2)>50 or round(ends[j],2)>50:
            ms=frames[j][0]
            errors.append(dict(index=j,at=round(ms-frames[0][0],1),gap=round(span,2),cpuEndGap=round(ends[j],2),
                nearby=[ev['kind'] for ev in tr['events'] if abs(ev['start']-ms)<span+80],
                writes=[it[2] for it in tr['writes'] if abs(it[0]-ms)<span+80],
                longFrames=[it for it in tr['delays'] if abs(it[0]-ms)<span+80]))
    writes=tr['writes']
    # This duration starts at JSON.stringify. Construction of the object precedes it.
    serial=[]
    for at,cost,size in tr['encoded']:
        w=next((w for w in writes if w[0]>=at and w[2]=='village' and w[3]==size),None)
        assert w and w[0]-at<200
        serial.append(w[0]+w[1]-at)
    assert len(serial)==sum(w[2]=='village' for w in writes)
    device={key:a[key] for key in ['cpu','ramGiB','os','browser','device']}
    record=dict(path=f.relative_to(base).as_posix(),hash=hashfile(f),shot='runs/'+pic,duration=round(duration,1),
         seconds=round(duration/1000,3),steps=a['steps'],began=a['started'],ended=a['ended'],raf=stats(stamps),cpuEnd=stats(ends),
         storage=stats(serial),inputs={k:stats(v) for k,v in events.items()},labels=tr['labels'],spikes=errors,events=points,
         timeline=[[round(frames[k][0]-frames[0][0],1),round(gap,2),round(ends[k],2)] for k,gap in enumerate(stamps)])
    return record,device,events,stamps,ends,serial
def suite(names,devices=('apu','rtx')):
    origin,stamps=verify_origin()
    runs={};series=[];time=[];hardware={}
    for gpu in devices:
        for name in names:
            records=[];inputs={};frames=[];ends=[];saves=[]
            for i in [1,2,3]:
                r,dev,ee,gg,ff,vv=verify_run(gpu,name,i,stamps)
                if gpu not in hardware:hardware[gpu]=dev
                assert dev==hardware[gpu]
                records.append(r)
                time.append((r['began'],r['ended']))
                for k,v in ee.items():inputs.setdefault(k,[]).extend(v)
                frames.extend(gg);ends.extend(ff);saves.extend(vv)
            limits=(17.5,20,50) if gpu=='rtx' else (33.5,36,83)
            target=['biscuit','pencil','cup'] if name=='hands' else ['release'] if name=='water' else []
            for r in records:r['meetsFrameTime']=r['raf']['median']<=limits[0] and r['raf']['p95']<=limits[1]
            rr=dict(gpu=gpu,scene=name,durations=[r['seconds'] for r in records],raf=stats(frames),cpuEnd=stats(ends),
                storage=stats(saves),inputs={k:stats(v) for k,v in inputs.items()},series=records,
                withinFrameTime=all(r['meetsFrameTime'] for r in records),limits=limits)
            rr['withinInput']=all(rr['inputs'][k]['n']>=20 and rr['inputs'][k]['p95']<=limits[2] for k in target) if target else None
            runs[gpu+'-'+name]=rr
    for mode in ['apu-plain','apu-gzip','rtx-plain','rtx-gzip']:
        if (base/'opening'/(mode+'-five.json')).exists():
            c=verify_entry(*mode.split('-'));series.append(c)
            time.append((c['started'],c['ended']))
    time.sort()
    assert all(a[1]<=b[0] for a,b in zip(time,time[1:]))
    return dict(build=sha,web=proof['web'],gameBytes=player.stat().st_size,zipBytes=web.stat().st_size,
          files=count,unpacked=unpacked,stamps=stamps,sourceRecord=hashfile(base/'origin/result.json'),
          tooling={f:hashfile(here/f) for f in ['audit70.py','measures70.mjs','service70.mjs','arrival70.mjs','serial70.py','queue70.py','origin70.mjs']},
          hardware=hardware,load=series,runs=runs)
if __name__=='__main__':
    report=suite(scenario)
    assert len(report['runs'])==10 and len(report['load'])>=1
    for k,v in report['runs'].items():print(k,v['raf'],v['withinFrameTime'],v['withinInput'])
    (base/'report.json').write_text(json.dumps(report,ensure_ascii=False,separators=(',',':'))+'\n','utf8')
